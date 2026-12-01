function openUV(url){
  if (!("serviceWorker" in navigator)) {
    return Promise.reject(new Error("This browser does not support service workers."));
  }
  return window.navigator.serviceWorker.register('/sw.js', {
    scope: __uv$config.prefix
  }).then(() => {
    window.location.href = __uv$config.prefix + __uv$config.encodeUrl(url);
  });
}
