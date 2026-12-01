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

function openBackup(){
  var tab = window.open('about:blank', '_blank');
  if (!tab) {
    document.querySelector(".warning").textContent = "Popup blocked. Allow pop-ups for this site in your browser settings, then click here to try again.";
    return;
  }
  tab.document.documentElement.innerHTML = '<!DOCTYPE html><html><head><title>' + /*(localStorage.getItem("tabCloakTitle") ? localStorage.getItem("tabCloakTitle") : ".dot")*/'.dot' + '</title><link rel="icon" type="image/png" href="' + /*(localStorage.getItem("tabCloakIcon") ? localStorage.getItem("tabCloakIcon") : window.location.origin + "/favicon.ico")*/window.location.origin + "/favicon.ico" + '"><style>body {margin:0;overflow:hidden}</style></head><body><iframe width="100%" height="100%" src="' + window.location.origin + frameUrl + '" frameborder="0"></iframe></body></html>';
  tab.document.close();
  
  window.location.replace(redirectSite);
}

if( window.location.pathname == "/"){
  const params = new Proxy(new URLSearchParams(window.location.search), {
    get: (searchParams, prop) => searchParams.get(prop),
  });
  if(params.url){
    var frameUrl = params.url;
  } else {
    var frameUrl = "/main.html";
  }
  document.querySelector(".frame").src = window.location.origin + frameUrl;

  if(inFrame() != true && usingFirefox() != true && localStorage.getItem("auto_cloak") == "true"){
    var openBlank = confirm("Automatic Hidden Mode opens .dot in an about:blank popup. Continue? If pop-ups are blocked, allow them for this site in your browser settings.");
    
    if(openBlank == true) {
      document.querySelector(".warning").style.display = "flex";
      document.querySelector(".warning").textContent = "Click or press any key to open the about:blank popup. If it is blocked, allow pop-ups for this site and try again.";
      document.onmousedown = () => {openBackup()};
      document.onkeydown = () => {openBackup()};
      /*document.onclick = () => {openBackup()};*/
    }
  }
}


