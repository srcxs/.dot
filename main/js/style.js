(function () {
  var backgroundButtons = document.querySelectorAll("[data-background]");
  var accentButtons = document.querySelectorAll("[data-accent]");
  var resetButton = document.getElementById("resetAppearance");

  function updateSelected() {
    var background = localStorage.getItem("dot-background") || "/img/background.png";
    var accent = localStorage.getItem("dot-accent") || "";

    backgroundButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.background === background));
    });
    accentButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.accent === accent));
    });
  }

  backgroundButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      localStorage.setItem("dot-background", this.dataset.background);
      localStorage.removeItem("dot-accent");
      window.applyDotPreferences();
      updateSelected();
    });
  });

  accentButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      localStorage.setItem("dot-accent", this.dataset.accent);
      window.applyDotPreferences();
      updateSelected();
    });
  });

  resetButton.addEventListener("click", function () {
    localStorage.removeItem("dot-background");
    localStorage.removeItem("dot-accent");
    window.applyDotPreferences();
    updateSelected();
  });

  updateSelected();
})();
