(function () {
  var status = document.getElementById("chatStatus");
  var messageList = document.getElementById("chatMessages");
  var form = document.getElementById("chatForm");
  var nameInput = document.getElementById("chatName");
  var messageInput = document.getElementById("chatMessage");
  var sendButton = document.getElementById("sendChat");
  var refreshButton = document.getElementById("refreshChat");
  var config = window.DOT_APPWRITE_CONFIG;

  if (!config || !window.Appwrite) {
    status.textContent = "Chat could not load its Appwrite configuration or SDK.";
    return;
  }

  var client = new Appwrite.Client()
    .setEndpoint(config.endpoint)
    .setProject(config.projectId);
  var account = new Appwrite.Account(client);
  var tables = new Appwrite.TablesDB(client);
  var user;
  var subscription;

  nameInput.value = localStorage.getItem("dot-chat-name") || "";

  function showError(error) {
    console.error("Appwrite chat request failed.", error);
    if (error && error.code === 401) {
      status.textContent = "Appwrite anonymous sessions are unavailable. Enable anonymous authentication in the Appwrite project.";
    } else if (error && error.code === 404) {
      status.textContent = "Chat database or table not found. Check the IDs in appwrite-config.js and the setup steps in README.";
    } else if (error && error.code === 403) {
      status.textContent = "Appwrite denied chat access. Check the table permissions in the setup steps in README.";
    } else {
      status.textContent = error && error.message
        ? "Chat error: " + error.message
        : "Chat could not connect. Check the Appwrite project and try again.";
    }
  }

  async function ensureGuestSession() {
    try {
      return await account.get();
    } catch (error) {
      if (error && error.code === 401) {
        return account.createAnonymousSession();
      }
      throw error;
    }
  }

  async function loadMessages() {
    status.textContent = "Loading messages...";
    var result = await tables.listRows(config.databaseId, config.tableId, [
      Appwrite.Query.orderDesc("$createdAt"),
      Appwrite.Query.limit(100)
    ]);

    messageList.replaceChildren();
    result.rows.slice().reverse().forEach(function (row) {
      var item = document.createElement("li");
      item.className = "chat-message";

      var heading = document.createElement("div");
      heading.className = "chat-message-heading";
      heading.textContent = row.displayName;

      var time = document.createElement("time");
      time.dateTime = row.$createdAt;
      time.textContent = new Date(row.$createdAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit"
      });

      var text = document.createElement("p");
      text.textContent = row.message;
      item.append(heading, time, text);
      messageList.appendChild(item);
    });

    status.textContent = "Connected. Messages are public.";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var displayName = nameInput.value.trim();
    var message = messageInput.value.trim();
    if (!displayName || !message) {
      status.textContent = "Enter a display name and a message.";
      return;
    }
    if (displayName.length > 32 || message.length > 500) {
      status.textContent = "Display names are limited to 32 characters and messages to 500.";
      return;
    }
    if (!user) return;

    sendButton.disabled = true;
    status.textContent = "Sending...";
    localStorage.setItem("dot-chat-name", displayName);

    try {
      await tables.createRow(
        config.databaseId,
        config.tableId,
        Appwrite.ID.unique(),
        { displayName: displayName, message: message },
        [Appwrite.Permission.read(Appwrite.Role.users())]
      );
      messageInput.value = "";
      await loadMessages();
    } catch (error) {
      showError(error);
    } finally {
      sendButton.disabled = false;
    }
  });

  refreshButton.addEventListener("click", function () {
    loadMessages().catch(showError);
  });

  (async function connect() {
    try {
      user = await ensureGuestSession();
      sendButton.disabled = false;
      await loadMessages();
      subscription = await client.subscribe(
        "databases." + config.databaseId + ".tables." + config.tableId + ".rows",
        function () {
          loadMessages().catch(showError);
        }
      );
    } catch (error) {
      showError(error);
    }
  })();

  window.addEventListener("pagehide", function () {
    if (subscription) subscription();
  }, { once: true });
})();
