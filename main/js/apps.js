(function () {
  var list = document.getElementById("quickLinkList");
  var status = document.getElementById("quickLinkStatus");
  if (!list || !status) return;

  if (localStorage.getItem("quick_links") === "false") {
    status.textContent = "Quick Links are turned off. Enable them in Settings to show saved links here.";
    return;
  }

  var savedLinks = localStorage.getItem("quickLinkDetails");
  if (!savedLinks) {
    status.textContent = "No saved Quick Links yet. Add some in Settings.";
    return;
  }

  var links;
  try {
    links = JSON.parse(savedLinks);
  } catch (error) {
    console.error("Could not read saved Quick Links.", error);
    status.textContent = "Saved Quick Links could not be read. Remove and add them again in Settings.";
    return;
  }

  if (!Array.isArray(links)) {
    status.textContent = "Saved Quick Links have an invalid format. Remove and add them again in Settings.";
    return;
  }

  links.forEach(function (item) {
    if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== "string" || typeof item[1] !== "string") {
      return;
    }

    var link = document.createElement("a");
    link.href = "/service/" + encodeUrl(item[0]);
    link.textContent = item[1];
    link.addEventListener("click", function (event) {
      event.preventDefault();
      openUV(item[0]).catch(function (error) {
        console.error("Could not open Quick Link.", error);
        status.textContent = "Could not open this Quick Link. Please try again.";
      });
    });
    list.appendChild(link);
  });

  status.textContent = list.childElementCount ? "" : "No valid saved Quick Links. Manage them in Settings.";

  function encodeUrl(value) {
    return encodeURIComponent(value.split("").map(function (character, index) {
      return index % 2 ? String.fromCharCode(character.charCodeAt(0) ^ 2) : character;
    }).join(""));
  }
})();
