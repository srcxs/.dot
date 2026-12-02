const form = document.getElementById("aiForm");
const promptInput = document.getElementById("aiPrompt");
const sendButton = document.getElementById("aiSend");
const messageList = document.getElementById("aiMessages");
const status = document.getElementById("aiStatus");
const modelSelect = document.getElementById("aiModel");
const modelStorageKey = "dot.ai.model";
const messages = [];

async function loadModels() {
  try {
    const response = await fetch("/api/ai/models");
    const result = await response.json();
    if (!response.ok || !Array.isArray(result.models)) {
      throw new Error(result.error || "Could not load AI models.");
    }

    modelSelect.replaceChildren();
    let activeGroup;
    for (const model of result.models) {
      const groupName = model.chat
        ? model.available ? "Available text chat models" : "Unavailable for this key"
        : model.group;
      if (groupName !== activeGroup) {
        activeGroup = groupName;
        const group = document.createElement("optgroup");
        group.label = groupName;
        modelSelect.append(group);
      }

      const option = document.createElement("option");
      option.value = model.id;
      option.textContent = model.chat && !model.available ? `${model.id} (unavailable)` : model.id;
      option.disabled = !model.chat || !model.available;
      modelSelect.lastElementChild.append(option);
    }

    const savedModel = localStorage.getItem(modelStorageKey);
    const savedModelIsAvailable = result.models.some(model =>
      model.chat && model.available && model.id === savedModel);
    modelSelect.value = savedModelIsAvailable ? savedModel : result.defaultModel;
    if (!modelSelect.value) throw new Error("No supported text chat models are available.");
    modelSelect.disabled = false;
    modelSelect.addEventListener("change", () => {
      localStorage.setItem(modelStorageKey, modelSelect.value);
    });
  } catch (error) {
    console.error("Could not load AI models.", error);
    modelSelect.replaceChildren(new Option("Models unavailable", ""));
    status.textContent = error instanceof Error ? error.message : "Could not load AI models.";
  }
}

function addMessage(role, content) {
  const item = document.createElement("li");
  item.className = `ai-message ${role}`;
  item.textContent = content;
  messageList.append(item);
  messageList.scrollTop = messageList.scrollHeight;
}

loadModels();

form.addEventListener("submit", async event => {
  event.preventDefault();
  const content = promptInput.value.trim();
  if (!content) return;
  if (!modelSelect.value || modelSelect.disabled) {
    status.textContent = "Choose an available text chat model first.";
    return;
  }

  if (messages.length >= 12) messages.splice(0, 2);
  messages.push({ role: "user", content });
  addMessage("user", content);
  promptInput.value = "";
  sendButton.disabled = true;
  status.textContent = "Thinking…";

  try {
    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, model: modelSelect.value }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The AI request failed.");
    if (typeof result.reply !== "string" || !result.reply.trim()) {
      throw new Error("The AI service returned an empty response.");
    }

    messages.push({ role: "assistant", content: result.reply });
    addMessage("assistant", result.reply);
    status.textContent = "";
  } catch (error) {
    messages.pop();
    console.error("AI chat request failed.", error);
    status.textContent = error instanceof Error ? error.message : "The AI request failed.";
  } finally {
    sendButton.disabled = false;
    promptInput.focus();
  }
});
