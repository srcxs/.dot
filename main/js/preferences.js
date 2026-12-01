(function () {
  var backgrounds = [
    "/main/img/bkg1.png",
    "/main/img/bkg2.png",
    "/main/img/bkg3.png",
    "/main/img/bkg4.png",
    "/main/img/bkg5.png",
    "/main/img/bkg6.png",
    "/main/img/bkg7.png",
    "/main/img/bkg8.png"
  ];
  var legacyBackgrounds = {
    "/main/img/background.png": "/main/img/bkg1.png",
    "/main/img/backgroudn2.png": "/main/img/bkg2.png",
    "/main/img/background3.png": "/main/img/bkg3.png",
    "/main/img/background4.png": "/main/img/bkg4.png",
    "/main/img/background5.png": "/main/img/bkg5.png",
    "/main/img/background6.png": "/main/img/bkg6.png",
    "/main/img/background7.png": "/main/img/bkg7.png",
    "/main/img/background8.png": "/main/img/bkg8.png"
  };
  var themes = {
    "/main/img/bkg1.png": {
      accent: "rgb(244, 145, 180)",
      base: "#30121e",
      overlay: "rgba(36, 10, 23, 0.48)",
      surface: "rgba(89, 39, 57, 0.82)",
      surfaceStrong: "rgba(48, 20, 33, 0.94)",
      border: "rgba(245, 168, 193, 0.55)",
      navbar: "rgba(57, 27, 40, 0.94)"
    },
    "/main/img/bkg2.png": {
      accent: "rgb(190, 202, 214)",
      base: "#191c22",
      overlay: "rgba(15, 17, 22, 0.48)",
      surface: "rgba(47, 51, 59, 0.84)",
      surfaceStrong: "rgba(27, 30, 36, 0.95)",
      border: "rgba(190, 202, 214, 0.52)",
      navbar: "rgba(35, 38, 44, 0.95)"
    },
    "/main/img/bkg3.png": {
      accent: "rgb(211, 161, 111)",
      base: "#20140e",
      overlay: "rgba(23, 13, 7, 0.54)",
      surface: "rgba(66, 45, 29, 0.86)",
      surfaceStrong: "rgba(39, 25, 16, 0.95)",
      border: "rgba(211, 161, 111, 0.52)",
      navbar: "rgba(48, 32, 21, 0.95)"
    },
    "/main/img/bkg4.png": {
      accent: "rgb(115, 165, 235)",
      base: "#071020",
      overlay: "rgba(2, 8, 24, 0.57)",
      surface: "rgba(16, 29, 52, 0.86)",
      surfaceStrong: "rgba(7, 17, 35, 0.95)",
      border: "rgba(115, 165, 235, 0.52)",
      navbar: "rgba(10, 21, 40, 0.95)"
    },
    "/main/img/bkg5.png": {
      accent: "#f4eaff",
      base: "#100521",
      overlay: "rgba(12, 0, 27, 0.4)",
      surface: "rgba(35, 9, 67, 0.82)",
      surfaceStrong: "rgba(20, 4, 42, 0.95)",
      border: "rgba(190, 120, 255, 0.66)",
      navbar: "rgba(23, 5, 48, 0.94)"
    },
    "/main/img/bkg6.png": {
      accent: "#fff0cf",
      base: "#261304",
      overlay: "rgba(35, 16, 0, 0.42)",
      surface: "rgba(83, 39, 5, 0.82)",
      surfaceStrong: "rgba(47, 21, 2, 0.95)",
      border: "rgba(255, 188, 94, 0.62)",
      navbar: "rgba(54, 25, 3, 0.94)"
    },
    "/main/img/bkg7.png": {
      accent: "#e5e5e8",
      base: "#151515",
      overlay: "rgba(8, 8, 8, 0.42)",
      surface: "rgba(52, 52, 54, 0.84)",
      surfaceStrong: "rgba(27, 27, 29, 0.96)",
      border: "rgba(210, 210, 218, 0.58)",
      navbar: "rgba(34, 34, 36, 0.95)"
    },
    "/main/img/bkg8.png": {
      accent: "#ff6578",
      base: "#17050a",
      overlay: "rgba(20, 0, 4, 0.48)",
      surface: "rgba(63, 8, 18, 0.84)",
      surfaceStrong: "rgba(31, 3, 9, 0.96)",
      border: "rgba(255, 78, 100, 0.62)",
      navbar: "rgba(42, 4, 12, 0.95)"
    }
  };

  window.applyDotPreferences = function () {
    localStorage.removeItem("dot-custom-background");
    localStorage.removeItem("dot-accent");
    localStorage.removeItem("dot-custom-accent");
    var background = localStorage.getItem("dot-background");
    background = (background || "").replace(/^\/img\//, "/main/img/");
    if (legacyBackgrounds[background]) {
      background = legacyBackgrounds[background];
      localStorage.setItem("dot-background", background);
    } else if (backgrounds.includes(background)) {
      localStorage.setItem("dot-background", background);
    }
    if (!backgrounds.includes(background)) {
      background = backgrounds[0];
      localStorage.setItem("dot-background", background);
    }

    var theme = themes[background] || themes[backgrounds[0]];
    var overlay = Number(localStorage.getItem("dot-overlay"));
    var scale = Number(localStorage.getItem("dot-ui-scale"));
    var blur = Number(localStorage.getItem("dot-glass-blur"));
    if (!Number.isFinite(overlay) || overlay < 0 || overlay > 80) overlay = 42;
    if (!Number.isFinite(scale) || scale < 0.85 || scale > 1.2) scale = 1;
    if (!Number.isFinite(blur) || blur < 0 || blur > 16) blur = 0;
    var overlayColor = "rgba(0, 0, 0, " + (overlay / 100) + ")";

    document.documentElement.style.setProperty("--theme-base", theme.base);
    document.documentElement.style.setProperty("--theme-overlay", overlayColor);
    document.documentElement.style.setProperty("--theme-surface", theme.surface);
    document.documentElement.style.setProperty("--theme-surface-strong", theme.surfaceStrong);
    document.documentElement.style.setProperty("--theme-border", theme.border);
    document.documentElement.style.setProperty("--theme-navbar", theme.navbar);
    document.documentElement.style.setProperty("--col", theme.accent);
    document.documentElement.style.setProperty("--theme-glass-blur", blur + "px");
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
