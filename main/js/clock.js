(function () {
  var clock = document.getElementById("clockDisplay");
  var date = document.getElementById("clockDate");

  function updateClock() {
    var now = new Date();
    clock.textContent = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }).format(now);
    date.textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(now);
  }

  updateClock();
  window.setInterval(updateClock, 1000);
})();
