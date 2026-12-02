import { defaultConfigDev } from "@mercuryworkshop/scramjet";
import { Controller } from "@mercuryworkshop/scramjet-controller";
import EpoxyTransport from "@mercuryworkshop/epoxy-transport";

const addressForm = document.getElementById("addressForm");
const addressInput = document.getElementById("address");
const browserShell = document.querySelector(".browser-shell");
const browserFrame = document.getElementById("browser");
const status = document.getElementById("status");
const browserClock = document.getElementById("browserClock");
const wispServerSelect = document.getElementById("wispServer");
const searchEngineSelect = document.getElementById("searchEngine");
const browserTagline = document.getElementById("browserTagline");
const taglines = [
  "lolol",
  "yoskii",
  "srcxs/sxlvm the goat",
  "this browser is wip",
  "welcome 2027",
  "inspired by utopia, and cherri",
  "also isnpired by arctic a little",
];
const searchEngines = {
  google: { search: "https://www.google.com/search", home: "https://www.google.com/" },
  duckduckgo: { search: "https://duckduckgo.com/", home: "https://duckduckgo.com/" },
  bing: { search: "https://www.bing.com/search", home: "https://www.bing.com/" },
  brave: { search: "https://search.brave.com/search", home: "https://search.brave.com/" },
  startpage: { search: "https://www.startpage.com/sp/search", queryParam: "query", home: "https://www.startpage.com/" },
  ecosia: { search: "https://www.ecosia.org/search", home: "https://www.ecosia.org/" },
  yahoo: { search: "https://search.yahoo.com/search", queryParam: "p", home: "https://search.yahoo.com/" },
  qwant: { search: "https://www.qwant.com/", home: "https://www.qwant.com/" },
  mojeek: { search: "https://www.mojeek.com/search", home: "https://www.mojeek.com/" },
};
const searchEngineStorageKey = "dot.searchEngine";
const assetRoot = "/main/scramjet-assets";
const controllerConfig = {
  scramjetPath: `${assetRoot}/scramjet/scramjet.js`,
  injectPath: `${assetRoot}/controller/controller.inject.js`,
  wasmPath: `${assetRoot}/scramjet/scramjet.wasm`,
};

const wispServers = [
  { group: "Local", name: "This server", id: "local" },
  { group: "PGIS Wisp", name: "Main", url: "wss://pgis-wisp.joytree.site/" },
  { group: "PGIS Wisp", name: "1. Frankfurt (EU Central)", url: "wss://pgis-wisp.onrender.com/" },
  { group: "PGIS Wisp", name: "2. Ohio (US East)", url: "wss://pgis-wisp-2.onrender.com/" },
  { group: "PGIS Wisp", name: "3. Singapore (Southeast Asia)", url: "wss://pgis-wisp-3.onrender.com/" },
  { group: "PGIS Wisp", name: "4. Oregon (US West)", url: "wss://pgis-wisp-4.onrender.com/" },
  { group: "PGIS Wisp", url: "wss://pgis-wisp.bonto.run/" },
  { group: "PGIS Wisp", url: "wss://pgis-wisp.getvoroa.com/" },
  { group: "Other", name: "MercuryWorkshop", id: "mercury", url: "wss://wisp.mercurywork.shop/" },
  { group: "Other", name: "PGIS proxy", url: "wss://homework--spmspy0800.replit.app/wisp/" },
  { group: "PeteZah Games", url: "wss://petezahgames.com/wisp/" },
  { group: "PeteZah Games", url: "wss://3658729.ritebooks.com/wisp/" },
  { group: "PeteZah Games", url: "wss://info.videnom.com/wisp/" },
  { group: "PeteZah Games", url: "wss://sciencepark.cc/wisp/" },
  { group: "PeteZah Games", url: "wss://sciencenews.cc/wisp/" },
  { group: "PeteZah Games", url: "wss://homeworkhelp.cc/wisp/" },
  { group: "PeteZah Games", url: "wss://businessschool.cc/wisp/" },
  { group: "PeteZah Games", url: "wss://crypto-college.cc/wisp/" },
  { group: "PeteZah Games", url: "wss://fulcrumtheatreinc.com/wisp/" },
  { group: "PeteZah Games", url: "wss://info.hotelsunrisegrand.com/wisp/" },
  { group: "PeteZah Games", url: "wss://info.shop1stoponline.com/wisp/" },
  { group: "Space", url: "wss://gointospace.app/wisp/" },
  { group: "Space", url: "wss://places.vjason.com/wisp/" },
  { group: "Space", url: "wss://space.kkmsilvia.com/wisp/" },
  { group: "Space", url: "wss://space.asirargentina.com.ar/wisp/" },
  { group: "Space", url: "wss://space.colegioitalocomposto.cl/wisp/" },
  { group: "TungTung", url: "wss://tungtung.best/wisp/" },
  { group: "TungTung", url: "wss://triplet.bumon.ar/wisp/" },
  { group: "TungTung", url: "wss://tungtung.kkmsilvia.com/wisp/" },
  { group: "TungTung", url: "wss://tungtung.asirargentina.com.ar/wisp/" },
  { group: "Study Hub", url: "wss://studyhub.hadtea.com/wisp/" },
  { group: "Study Hub", url: "wss://studyhub.colegioitalocomposto.cl/wisp/" },
  { group: "Study Hub", url: "wss://studyhub.kkmsilvia.com/wisp/" },
  { group: "Study Hub", url: "wss://studyhub.asirargentina.com.ar/wisp/" },
  { group: "Lunar", url: "wss://lunaron.top/w/" },
  { group: "Lunar", url: "wss://lunar.colegioitalocomposto.cl/w/" },
  { group: "Lunar", url: "wss://lunar.kkmsilvia.com/w/" },
  { group: "Lunar", url: "wss://lunar.asirargentina.com.ar/w/" },
  { group: "Lunar", url: "wss://lunar.globalscholarpress.com/w/" },
];

const defaultWispServer = "mercury";
const wispServerStorageKey = "dot.scramjet.wispServer";

let taglineIndex = 0;
window.setInterval(() => {
  taglineIndex = (taglineIndex + 1) % taglines.length;
  browserTagline.textContent = taglines[taglineIndex];
}, 4000);

function updateClock() {
  const now = new Date();
  browserClock.dateTime = now.toISOString();
  browserClock.textContent = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
}

function showHome() {
  browserShell.classList.add("browser-home");
  addressInput.value = "";
  const currentUrl = new URL(window.location.href);
  currentUrl.searchParams.delete("url");
  window.history.replaceState(null, "", currentUrl.href);
  setStatus("Gelatin home");
  updateClock();
}

updateClock();
window.setInterval(updateClock, 1000);

function populateWispServers() {
  const groups = new Map();
  for (const server of wispServers) {
    let group = groups.get(server.group);
    if (!group) {
      group = document.createElement("optgroup");
      group.label = server.group;
      groups.set(server.group, group);
      wispServerSelect.append(group);
    }

    const option = document.createElement("option");
    option.value = server.id || server.url;
    option.textContent = server.name || new URL(server.url).hostname;
    group.append(option);
  }

  const savedServer = localStorage.getItem(wispServerStorageKey);
  const availableServer = wispServers.find(server => (server.id || server.url) === savedServer);
  const selectedServer = availableServer ? (availableServer.id || availableServer.url) : defaultWispServer;
  wispServerSelect.value = selectedServer;
  return wispServers.find(server => (server.id || server.url) === selectedServer);
}

function normalizeUrl(value) {
  const input = value.trim();
  if (!input) return "";
  if (!/^[a-z][a-z\d+.-]*:/i.test(input) &&
      !input.includes(".") && !/^localhost(?::\d+)?(?:\/|$)/i.test(input)) {
    const searchUrl = new URL(searchEngines[searchEngineSelect.value].search);
    searchUrl.searchParams.set(searchEngines[searchEngineSelect.value].queryParam || "q", input);
    return searchUrl.href;
  }

  const parsed = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : "https://" + input);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new TypeError("Only HTTP and HTTPS URLs are supported.");
  }
  return parsed.href;
}

function setStatus(message) {
  status.textContent = message;
}

function waitForController(registration) {
  if (navigator.serviceWorker.controller) {
    return Promise.resolve(navigator.serviceWorker.controller);
  }

  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      navigator.serviceWorker.removeEventListener("controllerchange", onChange);
      if (registration.active) resolve(registration.active);
      else reject(new Error("The Scramjet service worker did not activate."));
    }, 10000);

    function onChange() {
      window.clearTimeout(timeout);
      navigator.serviceWorker.removeEventListener("controllerchange", onChange);
      if (navigator.serviceWorker.controller) resolve(navigator.serviceWorker.controller);
      else reject(new Error("The Scramjet service worker became unavailable."));
    }

    navigator.serviceWorker.addEventListener("controllerchange", onChange, { once: true });
  });
}

async function start() {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Scramjet requires a browser with service worker support.");
  }

  const selectedWispServer = populateWispServers();
  if (!selectedWispServer) {
    throw new Error("The selected Wisp server is unavailable.");
  }

  const savedSearchEngine = localStorage.getItem(searchEngineStorageKey);
  searchEngineSelect.value = Object.hasOwn(searchEngines, savedSearchEngine) ? savedSearchEngine : "google";
  searchEngineSelect.addEventListener("change", () => {
    localStorage.setItem(searchEngineStorageKey, searchEngineSelect.value);
  });

  wispServerSelect.addEventListener("change", () => {
    localStorage.setItem(wispServerStorageKey, wispServerSelect.value);
    const currentUrl = new URL(window.location.href);
    if (browserShell.classList.contains("browser-home") || !addressInput.value) {
      currentUrl.searchParams.delete("url");
    } else {
      currentUrl.searchParams.set("url", addressInput.value);
    }
    window.location.assign(currentUrl.href);
  });

  const registration = await navigator.serviceWorker.register("/scramjet-sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  const serviceworker = await waitForController(registration);
  const wispUrl = selectedWispServer.id === "local"
    ? `${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}/wisp/`
    : selectedWispServer.url;
  const controller = new Controller({
    serviceworker,
    transport: new EpoxyTransport({ wisp: wispUrl }),
    config: controllerConfig,
    scramjetConfig: defaultConfigDev,
  });
  await controller.wait();

  const frame = controller.createFrame(browserFrame);
  setStatus("Scramjet is ready.");

  const initialUrl = new URLSearchParams(location.search).get("url");
  if (initialUrl) {
    addressInput.value = normalizeUrl(initialUrl);
    browserShell.classList.remove("browser-home");
    frame.go(addressInput.value);
  }

  addressForm.addEventListener("submit", event => {
    event.preventDefault();
    try {
      const url = normalizeUrl(addressInput.value);
      if (!url) {
        setStatus("Enter an address or search term.");
        return;
      }
      addressInput.value = url;
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set("url", url);
      window.history.replaceState(null, "", currentUrl.href);
      browserShell.classList.remove("browser-home");
      frame.go(url);
      setStatus("Loading…");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The address is invalid.");
    }
  });

  document.getElementById("back").addEventListener("click", () => frame.back());
  document.getElementById("forward").addEventListener("click", () => frame.forward());
  document.getElementById("reload").addEventListener("click", () => {
    if (browserShell.classList.contains("browser-home")) updateClock();
    else frame.reload();
  });
  document.getElementById("home").addEventListener("click", showHome);

  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      addressInput.focus();
      addressInput.select();
    } else if (event.altKey && event.key === "ArrowLeft") {
      event.preventDefault();
      frame.back();
    } else if (event.altKey && event.key === "ArrowRight") {
      event.preventDefault();
      frame.forward();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "r") {
      event.preventDefault();
      frame.reload();
    }
  });
}

start().catch(error => {
  console.error("Could not start Scramjet.", error);
  setStatus(error instanceof Error ? error.message : "Scramjet could not start.");
});
