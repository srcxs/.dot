function inFrame () {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

function usingFirefox(){
  return navigator.userAgent.indexOf("Firefox") != -1;
}

var redirectSite = "https://www.google.com";

if(inFrame() != true && usingFirefox() != true && localStorage.getItem("auto_cloak") == "true" && window.location.pathname != "/") {
  var appLocation = new URL(window.location.origin + "/");
  appLocation.searchParams.set("url", window.location.pathname + window.location.search);
  window.top.location.replace(appLocation.href);
}

if(localStorage.getItem("anti_close") == "true"){
  if(inFrame() != false){
    window.top.addEventListener('beforeunload', function (e) {
      e.preventDefault();
      e.returnValue = 'Are you sure you want to leave?';
    });
  } else {
    window.addEventListener('beforeunload', function (e) {
      e.preventDefault();
      e.returnValue = 'Are you sure you want to leave?';
    });
  }
}

var originalTitle = parent.document.title;

document.addEventListener('visibilitychange', function (event) {
  if (parent.document.hidden) {
    if(localStorage.getItem("tabCloakTitle")){
      parent.document.title = localStorage.getItem("tabCloakTitle");
    }
    
    if(localStorage.getItem("tabCloakIcon")){
      this.icon = parent.document.querySelector("link[rel~='icon']");
      if (!this.icon) {
        this.icon = parent.document.createElement("link");
        this.icon.rel = "icon";
        parent.document.getElementsByTagName("head")[0].appendChild(this.icon);
      }
      this.icon.href = localStorage.getItem("tabCloakIcon");
    }
  } else {
    parent.document.title = originalTitle;
    parent.document.querySelector("link[rel~='icon']").href = window.location.origin + "/favicon.ico";
  }

});
