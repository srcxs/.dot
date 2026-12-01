document.querySelectorAll("[data-service]").forEach(function (button) {
  button.addEventListener("click", function () {
    alert(this.dataset.service + " is not configured yet. Add its service endpoint and server-side credentials to enable it.");
  });
});
