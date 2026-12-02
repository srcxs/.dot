const form = document.getElementById("aiSettingsForm");
const instructions = document.getElementById("aiCustomInstructions");
const theme = document.getElementById("aiTheme");
const textSize = document.getElementById("aiTextSize");
const status = document.getElementById("aiSettingsStatus");

instructions.value = localStorage.getItem("dot.ai.customInstructions") || "";
theme.value = localStorage.getItem("dot.ai.theme") || "midnight";
textSize.value = localStorage.getItem("dot.ai.textSize") || "normal";

form.addEventListener("submit", event => {
  event.preventDefault();
  localStorage.setItem("dot.ai.customInstructions", instructions.value.trim());
  localStorage.setItem("dot.ai.theme", theme.value);
  localStorage.setItem("dot.ai.textSize", textSize.value);
  status.textContent = "Settings saved.";
});
