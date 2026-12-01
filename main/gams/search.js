var searchbar = document.getElementById("gsearchbar");
var resultElem = document.querySelector(".results");
var gameLinks = Array.prototype.slice.call(document.querySelectorAll("#glist a[href]"));

var categoryDescriptions = {
  html5games: "Play this browser game right here.",
  gameboyadvance: "Load a Game Boy Advance game file in the emulator.",
  genesismastersystem: "Load a Genesis or Master System game file in the emulator.",
  nintendo64: "Load a Nintendo 64 game file in the emulator.",
  nes: "Load an NES game file in the emulator.",
  supernintendo: "Load a Super Nintendo game file in the emulator.",
  flashgames: "Play this classic Flash game with the built-in player."
};

gameLinks.forEach(function (link) {
  var title = link.textContent.trim();
  var category = link.parentElement && link.parentElement.id;
  var description = categoryDescriptions[category] || "Choose this game to start playing.";

  if (title === "Upload ROM") description = "Choose a local ROM file to play in the emulator.";
  if (title === "Upload SWF") description = "Choose a local SWF file to play.";

  var titleElement = document.createElement("span");
  titleElement.className = "game-title";
  titleElement.textContent = title;

  var descriptionElement = document.createElement("span");
  descriptionElement.className = "game-description";
  descriptionElement.textContent = description;

  link.replaceChildren(titleElement, descriptionElement);
  link.classList.add("game-card");
  link.setAttribute("aria-label", title + ". " + description);
  link.dataset.search = (title + " " + description).toLowerCase();
});

function searchGams() {
  var query = searchbar.value.trim().toLowerCase();
  var visible = 0;

  gameLinks.forEach(function (link) {
    var matches = !query || link.dataset.search.includes(query);
    link.hidden = !matches;
    if (matches) visible++;
  });

  document.querySelectorAll("#glist > span").forEach(function (category) {
    var heading = category.previousElementSibling;
    var hasVisibleGames = category.querySelector("a:not([hidden])") !== null;
    if (heading) heading.hidden = Boolean(query) && !hasVisibleGames;
  });

  if (query) {
    resultElem.hidden = false;
    resultElem.textContent = "Results found: " + visible;
  } else {
    resultElem.hidden = true;
    resultElem.textContent = "";
  }
}

if (searchbar) {
  searchbar.addEventListener("input", searchGams);
}

function encodeUrl(str) {
  if (!str) return str;
  return encodeURIComponent(str.toString().split("").map(function (char, index) {
    return index % 2 ? String.fromCharCode(char.charCodeAt(0) ^ 2) : char;
  }).join(""));
}

gameLinks.forEach(function (game) {
  game.addEventListener("click", function (event) {
    event.preventDefault();
    if (!this.id) {
      window.location.href = "/gams.html#" + this.pathname;
      return;
    }

    window.navigator.serviceWorker.register("/sw.js", {
      scope: __uv$config.prefix
    }).then(function () {
      var target = game.id;
      if (!target.startsWith("http")) target = window.location.origin + target.replace(/\\\//g, "/");
      else target = target.replace(/\\\//g, "/");
      window.location.href = "/gams.html#" + __uv$config.prefix + encodeUrl(target);
    }).catch(function (error) {
      console.error("Could not prepare the browser service worker for this game.", error);
    });
  });
});
