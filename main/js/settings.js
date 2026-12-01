var ab_cloak = document.getElementById("ab_cloak");
var tab_cloak = document.getElementById("tab_cloak");
var quick_links = document.getElementById("quick_links");
var auto_cloak = document.getElementById("auto_cloak");
var anti_close = document.getElementById("anti_close");
var allSettings = document.querySelectorAll("input[type='checkbox']");
var tabPresets = document.querySelectorAll("#details .tab");
var customTab = document.querySelectorAll("#detailBtn")[0];
var cancelBtn = document.querySelector("#removeBtn");
var openBlank = document.querySelector("#openBlank");
var openLinks = document.querySelector(".quickies");
var dropdownLinks = document.querySelector(".dropdown-links");
var settingsTabs = Array.prototype.slice.call(document.querySelectorAll(".settings-tabs [data-panel]"));

function activateSettingsTab(button, focus) {
    settingsTabs.forEach(function (tab) {
        var selected = tab === button;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(tab.dataset.panel);
        if (panel) panel.hidden = !selected;
    });
    if (focus) button.focus();
}

settingsTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
        activateSettingsTab(tab, false);
    });
    tab.addEventListener("keydown", function (event) {
        var nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % settingsTabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + settingsTabs.length) % settingsTabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = settingsTabs.length - 1;
        else return;
        event.preventDefault();
        activateSettingsTab(settingsTabs[nextIndex], true);
    });
});

if (window.location.hash === "#quickLinksSetting" && settingsTabs.length) {
    activateSettingsTab(settingsTabs[0], false);
}

saveTabCloak(localStorage.getItem("tabCloakTitle"), localStorage.getItem("tabCloakIcon"));

if(localStorage.getItem("tabCloakTitle") || localStorage.getItem("tabCloakIcon") || (localStorage.getItem("tabCloakTitle") && localStorage.getItem("tabCloakIcon"))) {
    cancelBtn.style.display = "inline";
}

if(localStorage.getItem("ab_cloak") == "true" && window.top.location.href != "about:blank"){
    openBlank.style.display = "block";
}

if(localStorage.getItem("quick_links") == "true"){
    openLinks.style.display = "block";
}

function isUrl(val = ''){ // quick links
    if (/^http(s?):\/\//.test(val) || val.includes('.') && val.substr(0, 1) !== ' ') return true;
    return false;
};

function isNumeric(value) {
    return /^-?\d+$/.test(value);
}

function updateLinks() {
    if (!dropdownLinks) return;
    if(localStorage.getItem("quickLinkDetails") != null) {
        this.links = JSON.parse(localStorage.getItem("quickLinkDetails"));
    } else {return;}
    if(this.links.length == 0) {
        dropdownLinks.innerHTML = '<a href="/apps.html"><span class="material-symbols-outlined" style="font-size:14px;">apps</span>&nbsp;Open Apps</a>';
        return;
    }
    dropdownLinks.innerHTML = "";
    for(var i=0;i<this.links.length;i++){
        this.newLink = document.createElement("a");
        this.newLink.href = "#";
        this.newLink.dataset.url = this.links[i][0];
        this.newLink.innerText = this.links[i][1];
        dropdownLinks.appendChild(this.newLink);

        this.newLink.onclick = function () {
            openUV(this.dataset.url).catch(function (error) {
                console.error("Could not open Quick Link.", error);
                alert("Could not open this Quick Link. Check that service workers are available for this site.");
            });
        }
    }
}

openLinks.querySelector(".add").onclick = function(){
    this.quickLinkUrl = prompt("Enter the url you want to add to your quick links (ex. google.com). Click CANCEL to go back:");
    if(this.quickLinkUrl == null){return}
    this.quickLinkUrl = this.quickLinkUrl.trim();
    if (!isUrl(this.quickLinkUrl)) this.quickLinkUrl = 'https://www.google.com/search?q=' + this.quickLinkUrl;
    if (!(this.quickLinkUrl.startsWith('https://') || this.quickLinkUrl.startsWith('http://'))) this.quickLinkUrl = 'http://' + this.quickLinkUrl;
    this.quickLinkName = prompt("Enter the name you want for that URL (ex. Google). The name will be shown in 'Quick Links.' Click CANCEL to exit:");
    if(this.quickLinkName == null){return}
    this.currentLinks = localStorage.getItem("quickLinkDetails") == null ? [] : JSON.parse(localStorage.getItem("quickLinkDetails"));
    if (this.quickLinkName == "") this.quickLinkName = "No name set";
    this.currentLinks.push([this.quickLinkUrl, this.quickLinkName]);
    localStorage.setItem("quickLinkDetails", JSON.stringify(this.currentLinks));
    alert("Successfully added quick link.");

    updateLinks();
}

openLinks.querySelector(".rm").onclick = function(){
    if(localStorage.getItem("quickLinkDetails") == null) {
        alert("You have no quick links set.");
        return;
    }
    this.promptTxt = "Type the NUMBER of the quick link you want to remove. Below is a list of the your quick links:\n";
    for(var i=0;i<JSON.parse(localStorage.getItem("quickLinkDetails")).length;i++){
        this.promptTxt += "\n" + (i+1) + ": " + JSON.parse(localStorage.getItem("quickLinkDetails"))[i][1] + " - " + JSON.parse(localStorage.getItem("quickLinkDetails"))[i][0];
    }
    this.num = prompt(this.promptTxt);
    if((isNumeric(this.num) && this.num>0 && this.num <= JSON.parse(localStorage.getItem("quickLinkDetails")).length && JSON.parse(localStorage.getItem("quickLinkDetails"))[this.num-1].length == 2) == false) {this.continue = confirm("Invalid number.");return;}
    else {
        alert("Successfully deleted this quick link:\n\n" + this.num + ": " + JSON.parse(localStorage.getItem("quickLinkDetails"))[this.num-1][1] + " - " + JSON.parse(localStorage.getItem("quickLinkDetails"))[this.num-1][0]);
        this.newLinks = JSON.parse(localStorage.getItem("quickLinkDetails"));
        this.newLinks.splice(this.num-1,1);
        localStorage.setItem("quickLinkDetails", JSON.stringify(this.newLinks));
    }

    updateLinks();
}

openBlank.onclick = function() {
    var tab = window.open('about:blank', '_blank');
    if (!tab) {
        alert("Pop-up blocked. Allow pop-ups for this site in your browser settings, then try again.");
        return;
    }
    tab.document.documentElement.innerHTML = '<!DOCTYPE html><html><head><title>' + /*(localStorage.getItem("tabCloakTitle") ? localStorage.getItem("tabCloakTitle") : ".dot")*/'.dot' + '</title><link rel="icon" type="image/png" href="' + /*(localStorage.getItem("tabCloakIcon") ? localStorage.getItem("tabCloakIcon") : window.location.origin + "/favicon.ico")*/window.location.origin + "/favicon.ico" + '"><style>body {margin:0;overflow:hidden}</style></head><body><iframe width="100%" height="100%" src="' + window.location.href + '" frameborder="0"></iframe></body></html>';
    tab.document.close();

    window.top.location.replace("https://www.google.com");
}

cancelBtn.onclick = function() {
    parent.document.title = ".dot";
    localStorage.removeItem("tabCloakTitle");
    document.getElementById("cloakTitle").innerText = "none";

    parent.document.querySelector("link[rel~='icon']").href = "favicon.ico";
    localStorage.removeItem("tabCloakIcon");
    document.getElementById("cloakIcon").innerText = "none";

    cancelBtn.style.display = "none";
}

for(var i=0;i<allSettings.length;i++){
    allSettings[i].checked = (localStorage.getItem(allSettings[i].id) != null ? localStorage.getItem(allSettings[i].id) == "true" : allSettings[i].checked);

    if(allSettings[i].checked == true){
        localStorage.setItem(allSettings[i].id, true);
    } else {
        localStorage.setItem(allSettings[i].id, false);
    }

    allSettings[i].onclick = function() {
        localStorage.setItem(this.id, this.checked);
        if (window.applyDotPreferences) window.applyDotPreferences();

        document.querySelector("#" + this.id + " + label + p").classList.remove("appear");
        void document.querySelector("#" + this.id + " + label + p").offsetWidth;
        document.querySelector("#" + this.id + " + label + p").classList.add("appear");

        if(this.id == "ab_cloak"){
            if(localStorage.getItem(this.id) == "true" && window.top.location.href != "about:blank"){
                openBlank.style.display = "block";
            } else {
                openBlank.style.display = "none";
            }
        }

        if(this.id == "auto_cloak"){
            if(localStorage.getItem(this.id) == "true" && window.top.location.href != "about:blank"){
                var tab = window.open('about:blank', '_blank');
                if (!tab) {
                    this.checked = false;
                    localStorage.setItem(this.id, false);
                    alert("Pop-up blocked. Allow pop-ups for this site in your browser settings, then try again.");
                    return;
                }
                tab.document.documentElement.innerHTML = '<!DOCTYPE html><html><head><title>' + /*(localStorage.getItem("tabCloakTitle") ? localStorage.getItem("tabCloakTitle") : ".dot")*/'.dot' + '</title><link rel="icon" type="image/png" href="' + /*(localStorage.getItem("tabCloakIcon") ? localStorage.getItem("tabCloakIcon") : window.location.origin + "/favicon.ico")*/window.location.origin + "/favicon.ico" + '"><style>body {margin:0;overflow:hidden}</style></head><body><iframe width="100%" height="100%" src="' + window.location.href + '" frameborder="0"></iframe></body></html>';
                tab.document.close();

                window.top.location.replace("https://www.google.com");
            }
        }

        if(this.id == "quick_links"){
            if(localStorage.getItem(this.id) == "true"){
                openLinks.style.display = "block";
                updateLinks();
            } else {
                openLinks.style.display = "none";
                if (dropdownLinks) dropdownLinks.innerHTML = "";
            }
        }
    }
}

function saveTabCloak(title, icon) {
    if(title){
        //parent.document.title = title;
        localStorage.setItem("tabCloakTitle", title);
        document.getElementById("cloakTitle").innerText = title;
    }
    
    if(icon){
        //parent.document.querySelector("link[rel~='icon']").href = icon;
        localStorage.setItem("tabCloakIcon", icon);
        var image = document.createElement("img");
        image.src = icon;
        image.width = 15;
        image.alt = "";
        document.getElementById("cloakIcon").replaceChildren(image);
    }
}

for(var i=0;i<tabPresets.length;i++) {
    tabPresets[i].onclick = function() {
        if(this.id == "Classes") {
            saveTabCloak(this.id.replace(/_/g, " "), window.location.origin + "/main/img/classroom16.png");
        } else if(this.id == "Home_|_Schoology") {
            saveTabCloak(this.id.replace(/_/g, " "), window.location.origin + "/main/img/schoology16.png");
        } else {
            saveTabCloak(this.id.replace(/_/g, " "), this.src);
        }
        cancelBtn.style.display = "inline";
    }
}

customTab.onclick = function() {
    this.tabTitle = prompt("Enter the title you want:");
    this.tabIcon = prompt("Enter the URL for the icon you want. If you don't know how to get the icon of a website, try adding '/favicon.ico' at the end of the domain name (ex. example.com/favicon.ico):", "example.com/favicon.ico");

    if (!(this.tabIcon.startsWith('https://') || this.tabIcon.startsWith('http://'))) this.tabIcon = 'http://' + this.tabIcon;
    saveTabCloak(this.tabTitle, this.tabIcon);
    cancelBtn.style.display = "inline";
}

if (window.applyDotPreferences) window.applyDotPreferences();

var backupKeys = [
    "ab_cloak",
    "anti_close",
    "auto_cloak",
    "compact_layout",
    "dot-accent",
    "dot-background",
    "dot-custom-accent",
    "dot-custom-background",
    "dot-overlay",
    "dot-ui-scale",
    "dot-glass-blur",
    "dot.browserEngine",
    "dot.searchEngine",
    "large_icons",
    "quickLinkDetails",
    "quick_links",
    "reduce_motion",
    "tabCloakIcon",
    "tabCloakTitle"
];
var backupBooleanKeys = [
    "ab_cloak",
    "anti_close",
    "auto_cloak",
    "compact_layout",
    "large_icons",
    "quick_links",
    "reduce_motion"
];
var exportButton = document.getElementById("exportSettings");
var importInput = document.getElementById("importSettingsFile");
var dataStatus = document.getElementById("settingsDataStatus");

function setDataStatus(message) {
    if (dataStatus) dataStatus.textContent = message;
}

function validateSettingsBackup(backup) {
    if (!backup || backup.format !== ".dot-settings" || backup.version !== 1 ||
        !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) {
        throw new Error("This file is not a supported .dot settings backup.");
    }

    var data = {};
    Object.keys(backup.data).forEach(function (key) {
        if (!backupKeys.includes(key) || typeof backup.data[key] !== "string") {
            throw new Error("The backup contains an unsupported setting.");
        }
        data[key] = backup.data[key];
    });

    backupBooleanKeys.forEach(function (key) {
        if (Object.prototype.hasOwnProperty.call(data, key) && data[key] !== "true" && data[key] !== "false") {
            throw new Error("The backup contains an invalid value for " + key + ".");
        }
    });

    if (data.quickLinkDetails !== undefined) {
        var links = JSON.parse(data.quickLinkDetails);
        if (!Array.isArray(links) || links.some(function (item) {
            return !Array.isArray(item) || item.length !== 2 ||
                typeof item[0] !== "string" || typeof item[1] !== "string";
        })) {
            throw new Error("The backup contains invalid Quick Links.");
        }
        links.forEach(function (item) {
            var linkUrl;
            try {
                linkUrl = new URL(item[0]);
            } catch (error) {
                throw new Error("The backup contains an invalid Quick Link URL.");
            }
            if (linkUrl.protocol !== "http:" && linkUrl.protocol !== "https:") {
                throw new Error("The backup contains an invalid Quick Link URL.");
            }
        });
    }
    if (data["dot-background"] !== undefined &&
        !["/main/img/bkg1.png", "/main/img/bkg2.png", "/main/img/bkg3.png",
            "/main/img/bkg4.png", "/main/img/bkg5.png", "/main/img/bkg6.png",
            "/main/img/bkg7.png", "/main/img/bkg8.png", "/main/img/background.png",
            "/main/img/backgroudn2.png", "/main/img/background3.png", "/main/img/background4.png",
            "/main/img/background5.png", "/main/img/background6.png", "/main/img/background7.png",
            "/main/img/background8.png", "custom-upload"].includes(data["dot-background"])) {
        throw new Error("The backup contains an unsupported background.");
    }
    if (data["dot-accent"] !== undefined &&
        !["teal", "purple", "pink", "blue", "green", "orange", "red", "yellow", "cyan", "lavender"].includes(data["dot-accent"])) {
        throw new Error("The backup contains an unsupported accent color.");
    }
    if (data["dot-custom-accent"] !== undefined && !/^#[0-9a-f]{6}$/i.test(data["dot-custom-accent"])) {
        throw new Error("The backup contains an invalid custom accent color.");
    }
    if (data["dot-overlay"] !== undefined &&
        (!Number.isFinite(Number(data["dot-overlay"])) || Number(data["dot-overlay"]) < 0 || Number(data["dot-overlay"]) > 80)) {
        throw new Error("The backup contains an invalid background dimming value.");
    }
    if (data["dot-ui-scale"] !== undefined &&
        (!Number.isFinite(Number(data["dot-ui-scale"])) || Number(data["dot-ui-scale"]) < 0.85 || Number(data["dot-ui-scale"]) > 1.2)) {
        throw new Error("The backup contains an invalid interface size.");
    }
    if (data["dot-glass-blur"] !== undefined &&
        (!Number.isFinite(Number(data["dot-glass-blur"])) || Number(data["dot-glass-blur"]) < 0 || Number(data["dot-glass-blur"]) > 16)) {
        throw new Error("The backup contains an invalid glass effect value.");
    }
    if (data["dot.browserEngine"] !== undefined && !["scramjet", "uv"].includes(data["dot.browserEngine"])) {
        throw new Error("The backup contains an unsupported browser engine.");
    }
    if (data["dot.searchEngine"] !== undefined && !["google", "duckduckgo", "bing"].includes(data["dot.searchEngine"])) {
        throw new Error("The backup contains an unsupported search engine.");
    }
    if (data["dot-custom-background"] !== undefined &&
        !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(data["dot-custom-background"])) {
        throw new Error("The backup contains an invalid uploaded background.");
    }
    if (data.tabCloakTitle !== undefined && data.tabCloakTitle.length > 200) {
        throw new Error("The backup contains an invalid tab title.");
    }
    if (data.tabCloakIcon !== undefined) {
        var iconUrl;
        try {
            iconUrl = new URL(data.tabCloakIcon);
        } catch (error) {
            throw new Error("The backup contains an invalid tab icon URL.");
        }
        if (iconUrl.protocol !== "http:" && iconUrl.protocol !== "https:") {
            throw new Error("The backup contains an invalid tab icon URL.");
        }
    }
    return data;
}

if (exportButton) {
    exportButton.addEventListener("click", function () {
        var data = {};
        backupKeys.forEach(function (key) {
            var value = localStorage.getItem(key);
            if (value !== null) data[key] = value;
        });

        var backup = {
            format: ".dot-settings",
            version: 1,
            exportedAt: new Date().toISOString(),
            data: data
        };
        var file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
        var downloadUrl = URL.createObjectURL(file);
        var download = document.createElement("a");
        download.href = downloadUrl;
        download.download = "dot-settings.json";
        download.click();
        window.setTimeout(function () {
            URL.revokeObjectURL(downloadUrl);
        }, 1000);
        setDataStatus("Settings backup downloaded.");
    });
}

if (importInput) {
    importInput.addEventListener("change", function () {
        var file = this.files && this.files[0];
        if (!file) return;
        this.value = "";
        if (file.size > 3145728) {
            setDataStatus("Choose a settings backup smaller than 3 MB.");
            return;
        }

        file.text().then(function (text) {
            var data;
            try {
                data = validateSettingsBackup(JSON.parse(text));
            } catch (error) {
                console.error("Could not validate settings backup.", error);
                setDataStatus(error.message);
                return;
            }
            if (!window.confirm("Import these settings and replace the saved .dot preferences on this device?")) return;

            var previous = {};
            backupKeys.forEach(function (key) {
                previous[key] = localStorage.getItem(key);
            });
            try {
                backupKeys.forEach(function (key) {
                    if (Object.prototype.hasOwnProperty.call(data, key)) {
                        localStorage.setItem(key, data[key]);
                    } else {
                        localStorage.removeItem(key);
                    }
                });
            } catch (error) {
                backupKeys.forEach(function (key) {
                    try {
                        if (previous[key] === null) localStorage.removeItem(key);
                        else localStorage.setItem(key, previous[key]);
                    } catch (restoreError) {
                        console.error("Could not restore a setting after the import failed.", restoreError);
                    }
                });
                console.error("Could not import settings backup.", error);
                setDataStatus("Settings could not be imported. Check available browser storage and try again.");
                return;
            }

            allSettings.forEach(function (setting) {
                var storedValue = localStorage.getItem(setting.id);
                if (storedValue === null) {
                    storedValue = String(setting.defaultChecked);
                    localStorage.setItem(setting.id, storedValue);
                }
                setting.checked = storedValue === "true";
            });
            saveTabCloak(localStorage.getItem("tabCloakTitle"), localStorage.getItem("tabCloakIcon"));
            if (!localStorage.getItem("tabCloakTitle")) document.getElementById("cloakTitle").innerText = "none";
            if (!localStorage.getItem("tabCloakIcon")) document.getElementById("cloakIcon").innerText = "none";
            cancelBtn.style.display = localStorage.getItem("tabCloakTitle") || localStorage.getItem("tabCloakIcon") ? "inline" : "none";
            openBlank.style.display = localStorage.getItem("ab_cloak") === "true" ? "block" : "none";
            openLinks.style.display = localStorage.getItem("quick_links") === "true" ? "block" : "none";
            if (window.applyDotPreferences) window.applyDotPreferences();
            setDataStatus("Settings imported. Reload the page to apply tab behavior changes.");
        }).catch(function (error) {
            console.error("Could not read settings backup.", error);
            setDataStatus("The selected backup could not be read.");
        });
    });
}
