var gameFrame = document.querySelector(".gam");
var gmshelfGamePattern = /^\/gh\/gmshelf\/(seraph|ugs|truffled|ckv)@main\/.+\.html$/i;
var gmshelfLoadSequence = 0;

function getGmshelfUrl(value) {
  try {
    var url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "gcore.jsdelivr.net" ||
        url.username || url.password || !gmshelfGamePattern.test(url.pathname)) return null;
    return url;
  } catch {
    return null;
  }
}

function insertGmshelfDocumentHelpers(source, baseUrl) {
  var escapedBase = baseUrl.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  var base = '<base href="' + escapedBase + '">';
  var navigationScript = `<script>
    document.addEventListener("click", function (event) {
      var link = event.target.closest && event.target.closest("a[href]");
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      try {
        var target = new URL(link.href);
        if (target.hostname !== "gcore.jsdelivr.net" ||
            !/^\\/gh\\/gmshelf\\/(seraph|ugs|truffled|ckv)@main\\/.+\\.html$/i.test(target.pathname)) return;
        event.preventDefault();
        parent.postMessage({ type: "gmshelf-game-navigation", url: target.href }, "*");
      } catch (error) {
        console.error("Could not follow this game link.", error);
      }
    }, true);
  </script>`;

  if (/<base\b[^>]*>/i.test(source)) source = source.replace(/<base\b[^>]*>/i, base);
  else if (/<head\b[^>]*>/i.test(source)) source = source.replace(/<head\b[^>]*>/i, function (head) {
    return head + base + navigationScript;
  });
  else source = "<head>" + base + navigationScript + "</head>" + source;

  if (source.indexOf(navigationScript) === -1) {
    source = source.replace(/<base\b[^>]*>/i, function (baseTag) {
      return baseTag + navigationScript;
    });
  }
  return source;
}

async function loadGmshelfGame(url) {
  var sequence = ++gmshelfLoadSequence;
  gameFrame.removeAttribute("src");
  gameFrame.srcdoc = "<!doctype html><meta charset='utf-8'><title>Loading game</title>" +
    "<body style='margin:0;padding:24px;background:#111;color:#eee;font:16px system-ui'>" +
    "Loading game from gcore.jsdelivr.net…</body>";

  try {
    var response = await fetch(url.href, { headers: { Accept: "text/html, */*" } });
    if (!response.ok) throw new Error("Game request returned HTTP " + response.status + ".");
    var source = await response.text();
    if (!source.trim()) throw new Error("The game page was empty.");
    if (sequence !== gmshelfLoadSequence) return;
    var baseUrl = new URL(".", url).href;
    gameFrame.setAttribute("sandbox", "allow-scripts allow-forms allow-pointer-lock allow-downloads");
    gameFrame.srcdoc = insertGmshelfDocumentHelpers(source, baseUrl);
  } catch (error) {
    if (sequence !== gmshelfLoadSequence) return;
    console.error("Could not load the GMShelf game.", error);
    var message = error instanceof Error ? error.message : "Unknown loading error.";
    gameFrame.srcdoc = "<!doctype html><meta charset='utf-8'><title>Game unavailable</title>" +
      "<body style='margin:0;padding:24px;background:#111;color:#eee;font:16px system-ui'>" +
      "<h1>Game unavailable</h1><p>" + message.replace(/[&<>"]/g, function (character) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character];
      }) + "</p><p>Check your connection and try again.</p></body>";
  }
}

window.addEventListener("message", function (event) {
  if (event.source !== gameFrame.contentWindow || !event.data ||
      event.data.type !== "gmshelf-game-navigation" || typeof event.data.url !== "string") return;
  var url = getGmshelfUrl(event.data.url);
  if (url) loadGmshelfGame(url);
});

if (location.hash) {
  var hash = location.hash.substring(1);
  try { hash = decodeURIComponent(hash); }
  catch (error) { console.error("Could not decode the selected game URL.", error); }

  var gmshelfUrl = getGmshelfUrl(hash);
  if (gmshelfUrl) {
    loadGmshelfGame(gmshelfUrl);
  } else if (hash.startsWith("/")) {
    gameFrame.src = window.location.origin + hash;
  } else {
    console.error("The selected game URL is not supported.");
  }
}
