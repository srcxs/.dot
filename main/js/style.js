(function () {
  var appearanceTabs = Array.prototype.slice.call(document.querySelectorAll(".page-tabs [data-panel]"));
  var backgroundButtons = document.querySelectorAll("[data-background]");
  var accentButtons = document.querySelectorAll("[data-accent]");
  var resetButton = document.getElementById("resetAppearance");
  var customBackgroundChoice = document.getElementById("customBackgroundChoice");
  var customBackgroundPreview = document.getElementById("customBackgroundPreview");
  var backgroundInput = document.getElementById("backgroundUpload");
  var removeBackgroundButton = document.getElementById("removeBackground");
  var uploadStatus = document.getElementById("backgroundUploadStatus");
  var customAccentInput = document.getElementById("customAccent");
  var overlayInput = document.getElementById("backgroundOverlay");
  var overlayValue = document.getElementById("backgroundOverlayValue");
  var scaleInput = document.getElementById("interfaceScale");
  var scaleValue = document.getElementById("interfaceScaleValue");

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

  function uploadedBackground() {
    var image = localStorage.getItem("dot-custom-background");
    return image && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image) ? image : "";
  }

  function updateSelected() {
    var background = localStorage.getItem("dot-background") || "/main/img/background.png";
    var accent = localStorage.getItem("dot-accent") || "";
    var customAccent = localStorage.getItem("dot-custom-accent") || "";
    var image = uploadedBackground();

    backgroundButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.background === background));
    });
    accentButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(!customAccent && button.dataset.accent === accent));
    });
    if (customBackgroundChoice) {
      customBackgroundChoice.hidden = !image;
      customBackgroundChoice.setAttribute("aria-pressed", String(background === "custom-upload" && Boolean(image)));
      if (customBackgroundPreview && image) customBackgroundPreview.src = image;
    }
    if (customAccentInput) customAccentInput.value = /^#[0-9a-f]{6}$/i.test(customAccent) ? customAccent : "#f491b4";
    if (overlayInput) overlayInput.value = localStorage.getItem("dot-overlay") || "42";
    if (overlayValue && overlayInput) overlayValue.textContent = overlayInput.value + "%";
    if (scaleInput) scaleInput.value = localStorage.getItem("dot-ui-scale") || "1";
    if (scaleValue && scaleInput) scaleValue.textContent = Math.round(Number(scaleInput.value) * 100) + "%";
  }

  backgroundButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      localStorage.setItem("dot-background", this.dataset.background);
      window.applyDotPreferences();
      updateSelected();
    });
  });

  if (customBackgroundChoice) {
    customBackgroundChoice.addEventListener("click", function () {
      localStorage.setItem("dot-background", "custom-upload");
      window.applyDotPreferences();
      updateSelected();
    });
  }

  accentButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      localStorage.setItem("dot-accent", this.dataset.accent);
      localStorage.removeItem("dot-custom-accent");
      window.applyDotPreferences();
      updateSelected();
    });
  });

  if (customAccentInput) {
    customAccentInput.addEventListener("input", function () {
      if (!/^#[0-9a-f]{6}$/i.test(this.value)) return;
      localStorage.setItem("dot-custom-accent", this.value);
      localStorage.removeItem("dot-accent");
      window.applyDotPreferences();
      updateSelected();
    });
  }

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

  if (backgroundInput) {
    backgroundInput.addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        uploadStatus.textContent = "Choose a PNG, JPEG, or WebP image.";
        this.value = "";
        return;
      }
      if (file.size > 1572864) {
        uploadStatus.textContent = "Choose an image smaller than 1.5 MB.";
        this.value = "";
        return;
      }

      var reader = new FileReader();
      reader.addEventListener("load", function () {
        var imageData = typeof reader.result === "string" ? reader.result : "";
        if (!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(imageData)) {
          uploadStatus.textContent = "That image could not be loaded.";
          return;
        }

        var preview = new Image();
        preview.addEventListener("load", function () {
          try {
            localStorage.setItem("dot-custom-background", imageData);
          } catch (error) {
            console.error("Could not save uploaded appearance image.", error);
            uploadStatus.textContent = "The image could not be saved in this browser.";
            return;
          }
          localStorage.setItem("dot-background", "custom-upload");
          uploadStatus.textContent = "Uploaded background saved on this device.";
          window.applyDotPreferences();
          updateSelected();
        });
        preview.addEventListener("error", function () {
          uploadStatus.textContent = "That image could not be loaded.";
        });
        preview.src = imageData;
      });
      reader.addEventListener("error", function () {
        uploadStatus.textContent = "The selected image could not be read.";
      });
      reader.readAsDataURL(file);
      this.value = "";
    });
  }

  if (removeBackgroundButton) {
    removeBackgroundButton.addEventListener("click", function () {
      localStorage.removeItem("dot-custom-background");
      if (localStorage.getItem("dot-background") === "custom-upload") {
        localStorage.removeItem("dot-background");
      }
      uploadStatus.textContent = "Uploaded background removed.";
      window.applyDotPreferences();
      updateSelected();
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      [
        "dot-background",
        "dot-custom-background",
        "dot-accent",
        "dot-custom-accent",
        "dot-overlay",
        "dot-ui-scale"
      ].forEach(function (key) {
        localStorage.removeItem(key);
      });
      uploadStatus.textContent = "";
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

  updateSelected();
})();
