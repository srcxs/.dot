const form = document.getElementById("aiForm");
const promptInput = document.getElementById("aiPrompt");
const sendButton = document.getElementById("aiSend");
const messageList = document.getElementById("aiMessages");
const status = document.getElementById("aiStatus");
const modelSelect = document.getElementById("aiModel");
const modelStorageKey = "dot.ai.model";
const chatsStorageKey = "dot.ai.chats";
const activeChatStorageKey = "dot.ai.activeChat";
const workspace = document.getElementById("aiWorkspace");
const welcome = document.getElementById("aiWelcome");
const historyList = document.getElementById("chatHistory");
const commandPopup = document.getElementById("aiCommands");
const commands = [
  { name: "new", description: "Start a new chat" },
  { name: "clear", description: "Clear this conversation" },
  { name: "help", description: "Show available commands" },
  { name: "model", description: "Choose an AI model" },
  { name: "settings", description: "Open Feather settings" },
];
let chats = loadChats();
let activeChatId = localStorage.getItem(activeChatStorageKey);
let sending = false;

function loadChats() {
  try {
    const stored = JSON.parse(localStorage.getItem(chatsStorageKey) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(chat =>
      chat && typeof chat.id === "string" && typeof chat.title === "string" &&
      Array.isArray(chat.messages) &&
      chat.messages.every(message =>
        message && ["user", "assistant"].includes(message.role) && typeof message.content === "string"));
  } catch (error) {
    console.error("Could not load Feather chat history.", error);
    return [];
  }
}

function persistChats() {
  try {
    localStorage.setItem(chatsStorageKey, JSON.stringify(chats));
  } catch (error) {
    console.error("Could not save Feather chat history.", error);
    status.textContent = "Chat history could not be saved in this browser.";
  }
}

function getActiveChat() {
  return chats.find(chat => chat.id === activeChatId);
}

function setActiveChat(chat) {
  activeChatId = chat?.id || null;
  if (activeChatId) localStorage.setItem(activeChatStorageKey, activeChatId);
  else localStorage.removeItem(activeChatStorageKey);
  renderWorkspace();
}

function createChat() {
  const chat = {
    id: crypto.randomUUID(),
    title: "New chat",
    messages: [],
    model: modelSelect.value || "",
    updatedAt: Date.now(),
  };
  chats.unshift(chat);
  persistChats();
  setActiveChat(chat);
  return chat;
}

function addMessage(role, content) {
  const item = document.createElement("li");
  item.className = `ai-message ${role}`;
  item.textContent = content;
  messageList.append(item);
  messageList.scrollTop = messageList.scrollHeight;
}

function renderWorkspace() {
  const chat = getActiveChat();
  if (activeChatId && !chat) activeChatId = null;
  historyList.replaceChildren();

  for (const previousChat of [...chats].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const item = document.createElement("div");
    item.className = "ai-history-item";
    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "ai-history-open";
    openButton.textContent = previousChat.title;
    openButton.title = previousChat.title;
    openButton.setAttribute("aria-current", previousChat.id === activeChatId ? "page" : "false");
    openButton.addEventListener("click", () => setActiveChat(previousChat));
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "ai-history-delete";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${previousChat.title}`);
    deleteButton.addEventListener("click", () => {
      chats = chats.filter(savedChat => savedChat.id !== previousChat.id);
      persistChats();
      if (activeChatId === previousChat.id) setActiveChat(null);
      else renderWorkspace();
    });
    item.append(openButton, deleteButton);
    historyList.append(item);
  }

  const currentChat = getActiveChat();
  const hasMessages = Boolean(currentChat?.messages.length);
  welcome.hidden = hasMessages;
  messageList.hidden = !hasMessages;
  messageList.replaceChildren();
  if (hasMessages) {
    for (const message of currentChat.messages) addMessage(message.role, message.content);
    if (currentChat.model) modelSelect.value = currentChat.model;
  }
  updateCommandPopup();
}

function startNewChat(starterText = "") {
  promptInput.value = "";
  const chat = createChat();
  if (starterText) {
    promptInput.value = starterText;
    promptInput.focus();
  }
  return chat;
}

function getUnavailableBackendMessage() {
  if (location.hostname === "github.io" || location.hostname.endsWith(".github.io")) {
    return "Feather AI needs a server API, which GitHub Pages cannot run. Deploy the app on a Node host to use AI.";
  }
  return "Feather's AI server is unavailable. This site needs its Node API server to use AI.";
}

async function readApiResponse(response) {
  if (response.status === 404) throw new Error(getUnavailableBackendMessage());

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(getUnavailableBackendMessage());
  }
  if (!response.ok) throw new Error(result.error || "The AI request failed.");
  return result;
}

function updateCommandPopup() {
  const value = promptInput.value.trimStart();
  if (!value.startsWith("/") || value.includes(" ")) {
    commandPopup.hidden = true;
    commandPopup.replaceChildren();
    return;
  }

  const query = value.slice(1).toLowerCase();
  const matches = commands.filter(command => command.name.startsWith(query));
  commandPopup.replaceChildren();
  for (const command of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "option");
    const name = document.createElement("strong");
    name.textContent = `/${command.name}`;
    const description = document.createElement("span");
    description.textContent = command.description;
    button.append(name, description);
    button.addEventListener("click", () => runCommand(command.name));
    commandPopup.append(button);
  }
  commandPopup.hidden = matches.length === 0;
}

function runCommand(name) {
  commandPopup.hidden = true;
  switch (name) {
    case "new":
      startNewChat();
      break;
    case "clear": {
      const chat = getActiveChat();
      if (chat) {
        chat.messages = [];
        chat.updatedAt = Date.now();
        persistChats();
        renderWorkspace();
      }
      break;
    }
    case "help":
      status.textContent = "Commands: /new, /clear, /help, /model, /settings";
      break;
    case "model":
      modelSelect.focus();
      break;
    case "settings":
      window.location.assign("/ai-settings.html");
      break;
    default:
      break;
  }
  promptInput.value = "";
}

async function loadModels() {
  try {
    const response = await fetch("/api/ai/models", { cache: "no-store" });
    const result = await readApiResponse(response);
    if (!Array.isArray(result.models)) throw new Error("Could not load AI models.");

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
    const activeChatModel = getActiveChat()?.model;
    const activeChatModelIsAvailable = result.models.some(model =>
      model.chat && model.available && model.id === activeChatModel);
    modelSelect.value = activeChatModelIsAvailable
      ? activeChatModel
      : savedModelIsAvailable ? savedModel : result.defaultModel;
    if (!modelSelect.value) throw new Error("No supported text chat models are available.");
    modelSelect.disabled = false;
    modelSelect.addEventListener("change", () => {
      localStorage.setItem(modelStorageKey, modelSelect.value);
      const chat = getActiveChat();
      if (chat) {
        chat.model = modelSelect.value;
        persistChats();
      }
    });
  } catch (error) {
    console.error("Could not load AI models.", error);
    modelSelect.replaceChildren(new Option("Models unavailable", ""));
    status.textContent = error instanceof Error ? error.message : "Could not load AI models.";
  }
}

async function sendMessage(text) {
  if (sending || !text.trim()) return;
  if (!modelSelect.value || modelSelect.disabled) {
    status.textContent = "Choose an available text chat model first.";
    return;
  }

  let chat = getActiveChat();
  const isNewChat = !chat;
  const previousTitle = chat?.title;
  if (!chat) chat = createChat();
  chat.title = chat.messages.length ? chat.title : text.trim().slice(0, 60);
  chat.messages.push({ role: "user", content: text });
  chat.model = modelSelect.value;
  chat.updatedAt = Date.now();
  persistChats();
  promptInput.value = "";
  status.textContent = "Feather is thinking…";
  sending = true;
  sendButton.disabled = true;
  renderWorkspace();

  try {
    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: chat.messages.slice(-12),
        model: modelSelect.value,
        customInstructions: localStorage.getItem("dot.ai.customInstructions") || "",
      }),
    });
    const result = await readApiResponse(response);
    if (typeof result.reply !== "string" || !result.reply.trim()) {
      throw new Error("The AI service returned an empty response.");
    }

    chat.messages.push({ role: "assistant", content: result.reply });
    chat.updatedAt = Date.now();
    persistChats();
    status.textContent = "";
  } catch (error) {
    chat.messages.pop();
    promptInput.value = text;
    if (isNewChat) {
      chats = chats.filter(savedChat => savedChat.id !== chat.id);
      setActiveChat(null);
    } else {
      chat.title = previousTitle;
    }
    persistChats();
    console.error("Feather chat request failed.", error);
    status.textContent = error instanceof Error ? error.message : "The AI request failed.";
  } finally {
    sending = false;
    sendButton.disabled = false;
    renderWorkspace();
    promptInput.focus();
  }
}

loadModels();
if (!chats.some(chat => chat.id === activeChatId)) activeChatId = null;
const savedTheme = localStorage.getItem("dot.ai.theme") || "midnight";
workspace.dataset.theme = ["midnight", "rose", "ocean", "forest"].includes(savedTheme) ? savedTheme : "midnight";
workspace.dataset.textSize = localStorage.getItem("dot.ai.textSize") === "large" ? "large" : "normal";
renderWorkspace();

document.getElementById("newChat").addEventListener("click", () => startNewChat());
document.getElementById("sidebarToggle").addEventListener("click", event => {
  const collapsed = workspace.classList.toggle("ai-sidebar-collapsed");
  event.currentTarget.setAttribute("aria-expanded", String(!collapsed));
  event.currentTarget.setAttribute("aria-label", collapsed ? "Open chat history" : "Close chat history");
  event.currentTarget.title = collapsed ? "Open chat history" : "Close chat history";
});
document.querySelectorAll("[data-starter]").forEach(button => {
  button.addEventListener("click", () => {
    const starterText = button.dataset.starter || "";
    promptInput.value = starterText;
    sendMessage(starterText);
  });
});

promptInput.addEventListener("input", updateCommandPopup);
promptInput.addEventListener("keydown", event => {
  if (event.key === "Escape" && !commandPopup.hidden) {
    commandPopup.hidden = true;
    return;
  }
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    if (!commandPopup.hidden) {
      commandPopup.querySelector("button")?.click();
      return;
    }
    form.requestSubmit();
  }
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const content = promptInput.value.trim();
  if (!content) return;
  if (content.startsWith("/")) {
    const commandName = content.slice(1).trim().split(/\s+/)[0];
    if (commands.some(command => command.name === commandName)) runCommand(commandName);
    else status.textContent = "Unknown command. Type / to see available commands.";
    return;
  }
  sendMessage(content);
});
