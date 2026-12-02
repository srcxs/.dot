var searchbar = document.getElementById("gsearchbar");
var resultElem = document.querySelector(".results");
var gameLinks = Array.prototype.slice.call(document.querySelectorAll("#glist a[href]"));
var gmshelfStatus = document.getElementById("gmshelfStatus");
var gmshelfLists = document.getElementById("gmshelfLists");
var gmshelfLoadedCount = 0;
var gmshelfGameCount = 0;
var repositories = [
  {
    name: "Seraph",
    directory: "seraph",
    manifest: "https://gcore.jsdelivr.net/gh/gmshelf/seraph@main/seraph.json"
  },
  {
    name: "UGS",
    directory: "ugs",
    manifest: "https://gcore.jsdelivr.net/gh/gmshelf/ugs@main/ugs.json"
  },
  {
    name: "Truffled",
    directory: "truffled",
    manifest: "https://gcore.jsdelivr.net/gh/gmshelf/truffled@main/truffled.json"
  },
  {
    name: "CKV",
    directory: "ckv",
    manifest: "https://gcore.jsdelivr.net/gh/gmshelf/ckv@main/ckv.json"
  }
];

var categoryDescriptions = {
  html5games: "Play this browser game right here.",
  gameboyadvance: "Load a Game Boy Advance game file in the emulator.",
  genesismastersystem: "Load a Genesis or Master System game file in the emulator.",
  nintendo64: "Load a Nintendo 64 game file in the emulator.",
  nes: "Load an NES game file in the emulator.",
  supernintendo: "Load a Super Nintendo game file in the emulator.",
  flashgames: "Play this classic Flash game with the built-in player."
};

function decorateGameLink(link, description) {
  var title = link.dataset.name || link.textContent.trim();
  var category = link.parentElement && link.parentElement.id;
  description = description || categoryDescriptions[category] || "Choose this game to start playing.";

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
}

gameLinks.forEach(function (link) {
  decorateGameLink(link);
});

function searchGames() {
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

  document.querySelectorAll(".gmshelf-repository").forEach(function (repository) {
    var hasVisibleGames = repository.querySelector(".gmshelf-game-card:not([hidden])") !== null;
    var heading = repository.querySelector("h3");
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

function getCatalogGames(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.games)) return data.games;
  throw new TypeError("The catalog must contain a game list.");
}

function encodeUrl(value) {
  return encodeURIComponent(value.toString().split("").map(function (character, index) {
    return index % 2 ? String.fromCharCode(character.charCodeAt(0) ^ 2) : character;
  }).join(""));
}

function getCatalogUrl(repository, reference, requiredDirectory) {
  if (typeof reference !== "string" || !reference.startsWith("/") || reference.startsWith("//")) return null;

  var parsed;
  try {
    parsed = new URL(reference, "https://catalog.invalid");
  } catch {
    return null;
  }
  if (parsed.origin !== "https://catalog.invalid") return null;
  if (/%2f|%5c/i.test(parsed.pathname)) return null;

  var pathSegments = parsed.pathname.split("/").filter(Boolean);
  if (pathSegments.some(function (segment) {
    try {
      var decoded = decodeURIComponent(segment);
      return segment === "." || segment === ".." || decoded === "." || decoded === ".." ||
        decoded.includes("/") || decoded.includes("\\");
    }
    catch { return true; }
  })) return null;
  if (requiredDirectory && pathSegments[0] !== requiredDirectory) return null;
  if (!pathSegments.length) return null;

  return repository.base + parsed.pathname + parsed.search + parsed.hash;
}

function createRepositorySection(repository) {
  var section = document.createElement("section");
  section.className = "gmshelf-repository";
  section.id = "gmshelf-" + repository.directory;

  var heading = document.createElement("h3");
  var sourceLink = document.createElement("a");
  sourceLink.href = "https://github.com/gmshelf/" + repository.directory;
  sourceLink.target = "_blank";
  sourceLink.rel = "noopener noreferrer";
  sourceLink.textContent = repository.name + " game library";
  heading.append(sourceLink);

  var status = document.createElement("p");
  status.className = "gmshelf-repository-status";
  status.setAttribute("role", "status");
  status.textContent = "Loading catalog…";

  var games = document.createElement("div");
  games.className = "gmshelf-games";
  section.append(heading, status, games);
  gmshelfLists.append(section);
  return { section: section, status: status, games: games };
}

function addCatalogGame(repository, game, container) {
  if (!game || typeof game.name !== "string" || !game.name.trim()) return false;
  var gameUrl = getCatalogUrl(repository, game.url, repository.directory);
  if (!gameUrl) return false;

  var card = document.createElement("a");
  card.className = "gmshelf-game-card";
  card.href = gameUrl;
  card.dataset.gameUrl = gameUrl;
  card.dataset.name = game.name.trim();

  var cover;
  if (typeof game.img === "string" && game.img !== "/img/placeholder.png") {
    var imageUrl = getCatalogUrl(repository, game.img);
    if (imageUrl) {
      cover = document.createElement("img");
      cover.className = "gmshelf-cover";
      cover.src = imageUrl;
      cover.alt = "";
      cover.loading = "lazy";
      cover.decoding = "async";
      cover.referrerPolicy = "no-referrer";
      cover.addEventListener("error", function () { cover.remove(); }, { once: true });
    }
  }

  container.append(card);
  decorateGameLink(card, "Game from the " + repository.name + " collection. Served by gcore.jsdelivr.net.");
  if (cover) card.prepend(cover);
  card.classList.remove("game-card");
  card.classList.add("gmshelf-game-card");
  card.dataset.gameUrl = gameUrl;
  return true;
}

async function loadRepository(repository) {
  repository.base = "https://gcore.jsdelivr.net/gh/gmshelf/" + repository.directory + "@main";
  var elements = createRepositorySection(repository);
  try {
    var response = await fetch(repository.manifest, { cache: "no-cache" });
    if (!response.ok) throw new Error("Catalog request returned HTTP " + response.status + ".");

    var games = getCatalogGames(await response.json());
    var added = 0;
    games.forEach(function (game) {
      if (addCatalogGame(repository, game, elements.games)) added++;
    });
    if (!added) throw new Error("The catalog did not contain any valid game entries.");

    elements.status.textContent = added + " games";
    gmshelfLoadedCount++;
    gmshelfGameCount += added;
    gameLinks = gameLinks.concat(Array.prototype.slice.call(elements.games.querySelectorAll("a[href]")));
    searchGames();
  } catch (error) {
    console.error("Could not load the " + repository.name + " game catalog.", error);
    elements.status.textContent = "Could not load this catalog: " +
      (error instanceof Error ? error.message : "Unknown catalog error.");
  }
}

if (searchbar) searchbar.addEventListener("input", searchGames);

Promise.all(repositories.map(loadRepository)).then(function () {
  gmshelfStatus.textContent = "Loaded " + gmshelfGameCount + " games from " +
    gmshelfLoadedCount + " of " + repositories.length + " GMShelf libraries.";
});

document.addEventListener("click", function (event) {
  var gameLink = event.target.closest && event.target.closest("#glist a[href], .gmshelf-games a[href]");
  if (!gameLink) return;

  if (gameLink.dataset.gameUrl) {
    event.preventDefault();
    var route = "/gams.html#" + encodeURIComponent(gameLink.dataset.gameUrl);
    if (window.parent !== window && typeof window.parent.singlefileNavigate === "function") {
      window.parent.singlefileNavigate(route);
    } else {
      window.location.href = route;
    }
    return;
  }

  event.preventDefault();
  if (!gameLink.id) {
    window.location.href = "/gams.html#" + gameLink.pathname;
    return;
  }

  window.navigator.serviceWorker.register("/sw.js", {
    scope: __uv$config.prefix
  }).then(function () {
    var target = gameLink.id;
    if (!target.startsWith("http")) target = window.location.origin + target.replace(/\\\//g, "/");
    else target = target.replace(/\\\//g, "/");
    window.location.href = "/gams.html#" + __uv$config.prefix + encodeUrl(target);
  }).catch(function (error) {
    console.error("Could not prepare the browser service worker for this game.", error);
  });
});
