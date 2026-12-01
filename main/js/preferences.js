(function () {
  var backgrounds = [
    "/main/img/background.png",
    "/main/img/backgroudn2.png",
    "/main/img/background3.png",
    "/main/img/background4.png"
  ];
  var themes = {
    "/main/img/background.png": {
      accent: "rgb(244, 145, 180)",
      base: "#30121e",
      overlay: "rgba(36, 10, 23, 0.48)",
      surface: "rgba(89, 39, 57, 0.82)",
      surfaceStrong: "rgba(48, 20, 33, 0.94)",
      border: "rgba(245, 168, 193, 0.55)",
      navbar: "rgba(57, 27, 40, 0.94)"
    },
    "/main/img/backgroudn2.png": {
      accent: "rgb(190, 202, 214)",
      base: "#191c22",
      overlay: "rgba(15, 17, 22, 0.48)",
      surface: "rgba(47, 51, 59, 0.84)",
      surfaceStrong: "rgba(27, 30, 36, 0.95)",
      border: "rgba(190, 202, 214, 0.52)",
      navbar: "rgba(35, 38, 44, 0.95)"
    },
    "/main/img/background3.png": {
      accent: "rgb(211, 161, 111)",
      base: "#20140e",
      overlay: "rgba(23, 13, 7, 0.54)",
      surface: "rgba(66, 45, 29, 0.86)",
      surfaceStrong: "rgba(39, 25, 16, 0.95)",
      border: "rgba(211, 161, 111, 0.52)",
      navbar: "rgba(48, 32, 21, 0.95)"
    },
    "/main/img/background4.png": {
      accent: "rgb(115, 165, 235)",
      base: "#071020",
      overlay: "rgba(2, 8, 24, 0.57)",
      surface: "rgba(16, 29, 52, 0.86)",
      surfaceStrong: "rgba(7, 17, 35, 0.95)",
      border: "rgba(115, 165, 235, 0.52)",
      navbar: "rgba(10, 21, 40, 0.95)"
    }
  };
  var accents = {
    teal: "rgb(90, 190, 190)",
    purple: "rgb(180, 125, 235)",
    pink: "rgb(235, 125, 180)",
    blue: "rgb(115, 165, 235)",
    green: "rgb(104, 190, 132)",
    orange: "rgb(239, 157, 91)",
    red: "rgb(232, 104, 110)",
    yellow: "rgb(226, 194, 94)",
    cyan: "rgb(90, 190, 210)",
    lavender: "rgb(167, 153, 235)"
  };

  function readUploadedBackground() {
    var image = localStorage.getItem("dot-custom-background");
    if (image && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image)) {
      return image;
    }
    return "";
  }

  window.applyDotPreferences = function () {
    var background = localStorage.getItem("dot-background");
    if (backgrounds.includes((background || "").replace(/^\/img\//, "/main/img/"))) {
      background = background.replace(/^\/img\//, "/main/img/");
      localStorage.setItem("dot-background", background);
    }
    if (background === "custom-upload") {
      background = readUploadedBackground() || backgrounds[0];
    } else if (!backgrounds.includes(background)) {
      background = backgrounds[0];
    }

    var theme = themes[background] || themes[backgrounds[0]];
    var customAccent = localStorage.getItem("dot-custom-accent");
    if (!/^#[0-9a-f]{6}$/i.test(customAccent || "")) customAccent = "";
    var accent = customAccent || accents[localStorage.getItem("dot-accent")] || theme.accent;
    var overlay = Number(localStorage.getItem("dot-overlay"));
    var scale = Number(localStorage.getItem("dot-ui-scale"));
    if (!Number.isFinite(overlay) || overlay < 0 || overlay > 80) overlay = 42;
    if (!Number.isFinite(scale) || scale < 0.85 || scale > 1.2) scale = 1;
    var overlayColor = "rgba(0, 0, 0, " + (overlay / 100) + ")";

    document.documentElement.style.setProperty("--theme-base", theme.base);
    document.documentElement.style.setProperty("--theme-overlay", overlayColor);
    document.documentElement.style.setProperty("--theme-surface", theme.surface);
    document.documentElement.style.setProperty("--theme-surface-strong", theme.surfaceStrong);
    document.documentElement.style.setProperty("--theme-border", theme.border);
    document.documentElement.style.setProperty("--theme-navbar", theme.navbar);
    document.documentElement.style.setProperty("--col", accent);
    document.documentElement.style.fontSize = (scale * 100) + "%";
    document.documentElement.classList.toggle("reduce-motion", localStorage.getItem("reduce_motion") === "true");
    document.documentElement.classList.toggle("extra-large-icons", localStorage.getItem("large_icons") === "true");
    document.documentElement.classList.toggle("compact-layout", localStorage.getItem("compact_layout") === "true");
    if (document.body) {
      document.body.style.backgroundImage = "linear-gradient(" + overlayColor + ", " + overlayColor + "), url(\"" + background + "\")";
      document.body.style.backgroundColor = theme.base;
      document.body.style.backgroundAttachment = "fixed";
      document.body.style.backgroundPosition = "center";
      document.body.style.backgroundRepeat = "no-repeat";
      document.body.style.backgroundSize = "cover";
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.applyDotPreferences, { once: true });
  } else {
    window.applyDotPreferences();
  }
})();
