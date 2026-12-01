var search = document.getElementById("search");
var loading = document.querySelector("#loading");
var proxyEngine = document.getElementById("proxyEngine");
var proxyEngineStorageKey = "dot.browserEngine";
var searchEngines = {
  google: "https://www.google.com/search",
  duckduckgo: "https://duckduckgo.com/",
  bing: "https://www.bing.com/search"
};

if (proxyEngine) {
  var savedProxyEngine = localStorage.getItem(proxyEngineStorageKey);
  proxyEngine.value = savedProxyEngine === "uv" ? "uv" : "scramjet";
  proxyEngine.addEventListener("change", function () {
    localStorage.setItem(proxyEngineStorageKey, proxyEngine.value);
  });
}

function submitUrl(prx){
  if (search && /\S/.test(search.value)) quickGo(search.value, prx);
}

if(/*localStorage.getItem("ab_cloak") == "true" && */window.top.location.href != "about:blank") {
  //document.getElementById("blank").style.display = "inline-block";
} else {
  //document.getElementById("disc").style.marginTop = "-30px";
  //document.getElementById("blank").style.display = "none";
}

/*document.getElementById("blank").onclick = function (){
  var tab = window.open('about:blank', '_blank');
  tab.document.documentElement.innerHTML = '<!DOCTYPE html><html><head><title>' + /*(localStorage.getItem("tabCloakTitle") ? localStorage.getItem("tabCloakTitle") : ".dot")*/'.dot' + '</title><link rel="icon" type="image/png" href="' + /*(localStorage.getItem("tabCloakIcon") ? localStorage.getItem("tabCloakIcon") : window.location.origin + "/favicon.ico")*/window.location.origin + "/favicon.ico" + '"><style>body {margin:0;overflow:hidden}</style></head><body><iframe width="100%" height="100%" src="' + window.location.href + '" frameborder="0"></iframe></body></html>';
  /*tab.document.close();
  
  window.top.location.replace("https://www.google.com");
}*/

if (search) {
  search.addEventListener("keydown", function (event) {
    if (event.key === "Enter") quickGo(search.value, proxyEngine && proxyEngine.value);
    if (event.key === "Escape") search.blur();
  });
}

function quickGo(url, prx){
  var normalizedUrl = normalizeUrl(url);
  if (!normalizedUrl) {
    var status = loading && loading.querySelectorAll("span")[1];
    if (loading) loading.style.display = "flex";
    if (status) status.innerText = "Enter a valid HTTP(S) address or search term.";
    return;
  }

  if (prx === "scramjet") {
    window.location.href = "/scramjet.html?url=" + encodeURIComponent(normalizedUrl);
    return;
  }

  uv(normalizedUrl);
}

function normalizeUrl(value) {
  var input = value.trim();
  if (!input) return "";
  if (!/^[a-z][a-z\d+.-]*:/i.test(input) &&
      !input.includes(".") && !/^localhost(?::\d+)?(?:\/|$)/i.test(input)) {
    var provider = localStorage.getItem("dot.searchEngine");
    var searchUrl = new URL(Object.prototype.hasOwnProperty.call(searchEngines, provider)
      ? searchEngines[provider]
      : searchEngines.google);
    searchUrl.searchParams.set("q", input);
    return searchUrl.href;
  }

  try {
    var parsed = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : "https://" + input);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.href;
  } catch (error) {
    return "";
  }
}

/* BUTTON FUNCTIONS */
/*
function ggl() { // Google
  quickGo("https://google.com");
}

function yt() { // Youtube
  quickGo("https://youtube.com");
}

function invds() { // Invidious
  quickGo("https://yewtu.be");
}

function rbt() { // Rebbit
  quickGo("https://reddit.com"); //window.top.location = "url";
}

function cr(url) { // Open Corrosion
  window.location.href = "/beta/" + encodeB64(url);
}
*/
function uv(url) {
  var loadingMessage = loading && loading.querySelectorAll("span")[1];
  if (loading) loading.style.display = "flex";
  if (loadingMessage) loadingMessage.innerText = "loading content";
  window.setTimeout(function(){
    if (loadingMessage) loadingMessage.innerText = "heavy server load may cause slowness";
  }, 2500);
  window.setTimeout(function(){
    if (loadingMessage) loadingMessage.innerText = "there might be an error; please try again";
  }, 15000);
  if (!navigator.serviceWorker) {
    if (loadingMessage) loadingMessage.innerText = "Ultraviolet requires a browser with service worker support.";
    return;
  }
  navigator.serviceWorker.register('/sw.js', {
    scope: __uv$config.prefix
  }).then(() => {
    var destination = __uv$config.prefix + __uv$config.encodeUrl(url);
    if (localStorage.getItem("ab_cloak") === "true") {
      var tab = window.open("about:blank", "_blank");
      if (!tab) throw new Error("The browser blocked the new tab.");
      tab.document.title = ".dot";
      tab.document.body.style.margin = "0";
      var frame = tab.document.createElement("iframe");
      frame.src = new URL(destination, window.location.origin).href;
      frame.title = "Ultraviolet browser";
      frame.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0";
      tab.document.body.appendChild(frame);
      window.top.location.replace("https://www.google.com");
    } else {
      window.location.href = destination;
    }
  }).catch(function (error) {
    console.error("Could not start Ultraviolet.", error);
    if (loadingMessage) loadingMessage.innerText = "Ultraviolet could not start. Check that this site is served over HTTPS or localhost.";
  });
}