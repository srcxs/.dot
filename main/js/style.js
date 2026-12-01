(function () {
  var appearanceTabs = Array.prototype.slice.call(document.querySelectorAll(".page-tabs [data-panel]"));
  var backgroundButtons = document.querySelectorAll("[data-background]");
  var resetButton = document.getElementById("resetAppearance");
  var overlayInput = document.getElementById("backgroundOverlay");
  var overlayValue = document.getElementById("backgroundOverlayValue");
  var scaleInput = document.getElementById("interfaceScale");
  var scaleValue = document.getElementById("interfaceScaleValue");
  var blurInput = document.getElementById("interfaceBlur");
  var blurValue = document.getElementById("interfaceBlurValue");
  var defaultEngineSelect = document.getElementById("defaultBrowserEngine");
  var searchEngineSelect = document.getElementById("defaultSearchEngine");

  function activateTab(button, focus) {
    appearanceTabs.forEach(function (tab) {
      var selected = tab === button;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(tab.dataset.panel);
      if (panel) panel.hidden = !selected;
    });
    if (focus) button.focus();
  }

  appearanceTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab, false);
    });
    tab.addEventListener("keydown", function (event) {
      var nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % appearanceTabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + appearanceTabs.length) % appearanceTabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = appearanceTabs.length - 1;
      else return;
      event.preventDefault();
      activateTab(appearanceTabs[nextIndex], true);
    });
  });

  function updateSelected() {
    var background = localStorage.getItem("dot-background") || "/main/img/bkg1.png";

    backgroundButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.background === background));
    });
    if (overlayInput) overlayInput.value = localStorage.getItem("dot-overlay") || "42";
    if (overlayValue && overlayInput) overlayValue.textContent = overlayInput.value + "%";
    if (scaleInput) scaleInput.value = localStorage.getItem("dot-ui-scale") || "1";
    if (scaleValue && scaleInput) scaleValue.textContent = Math.round(Number(scaleInput.value) * 100) + "%";
    if (blurInput) blurInput.value = localStorage.getItem("dot-glass-blur") || "0";
    if (blurValue && blurInput) blurValue.textContent = blurInput.value + "px";
    if (defaultEngineSelect) defaultEngineSelect.value = localStorage.getItem("dot.browserEngine") === "uv" ? "uv" : "scramjet";
    if (searchEngineSelect) {
      var searchEngine = localStorage.getItem("dot.searchEngine");
      searchEngineSelect.value = ["google", "duckduckgo", "bing"].includes(searchEngine) ? searchEngine : "google";
    }
  }

  backgroundButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      localStorage.setItem("dot-background", this.dataset.background);
      window.applyDotPreferences();
      updateSelected();
    });
  });

  if (overlayInput) {
    overlayInput.addEventListener("input", function () {
      localStorage.setItem("dot-overlay", this.value);
      window.applyDotPreferences();
      updateSelected();
    });
  }

  if (scaleInput) {
    scaleInput.addEventListener("input", function () {
      localStorage.setItem("dot-ui-scale", this.value);
      window.applyDotPreferences();
      updateSelected();
    });
  }

  if (blurInput) {
    blurInput.addEventListener("input", function () {
      localStorage.setItem("dot-glass-blur", this.value);
      if (blurValue) blurValue.textContent = this.value + "px";
      window.applyDotPreferences();
    });
  }

  if (defaultEngineSelect) {
    defaultEngineSelect.addEventListener("change", function () {
      localStorage.setItem("dot.browserEngine", this.value);
    });
  }

  if (searchEngineSelect) {
    searchEngineSelect.addEventListener("change", function () {
      localStorage.setItem("dot.searchEngine", this.value);
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      [
        "dot-background",
        "dot-overlay",
        "dot-ui-scale",
        "dot-glass-blur",
        "dot.browserEngine",
        "dot.searchEngine"
      ].forEach(function (key) {
        localStorage.removeItem(key);
      });
      window.applyDotPreferences();
      updateSelected();
    });
  }

  if (window.location.hash === "#backgrounds" && appearanceTabs.length) {
    var backgroundTab = appearanceTabs.find(function (tab) {
      return tab.dataset.panel === "appearanceBackgroundPanel";
    });
    if (backgroundTab) activateTab(backgroundTab, false);
  }

  window.applyDotPreferences();
  updateSelected();
})();
