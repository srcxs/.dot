(function () {
  var status = document.getElementById("chatStatus");
  var messageList = document.getElementById("chatMessages");
  var form = document.getElementById("chatForm");
  var nameInput = document.getElementById("chatName");
  var messageInput = document.getElementById("chatMessage");
  var currentName = document.getElementById("chatCurrentName");
  var sendButton = document.getElementById("sendChat");
  var refreshButton = document.getElementById("refreshChat");
  var config = window.DOT_FIREBASE_CONFIG;
  var requiredConfig = ["apiKey", "authDomain", "projectId", "appId"];

  if (!window.firebase) {
    status.textContent = "The Firebase SDK did not load. Check the network connection and reload.";
    return;
  }

  if (!config || requiredConfig.some(function (key) {
    return typeof config[key] !== "string" || !config[key].trim();
  })) {
    status.textContent = "Chat needs a Firebase web app configuration. Add its values to /js/firebase-config.js.";
    return;
  }

  var app;
  try {
    app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
  } catch (error) {
    console.error("Firebase chat could not initialize.", error);
    status.textContent = "Firebase could not initialize. Check the web app configuration.";
    return;
  }

  var auth = app.auth();
  var database = app.firestore();
  var messages = database.collection("messages");
  var recentMessages = messages.orderBy("createdAt", "asc").limitToLast(100);
  var user;
  var unsubscribe;

  nameInput.value = localStorage.getItem("dot-chat-name") || "";

  function showError(error) {
    console.error("Firebase chat request failed.", error);
    if (error && (error.code === "permission-denied" || error.code === "firestore/permission-denied")) {
      status.textContent = "Firebase denied chat access. Check anonymous sign-in and the Firestore rules in README.";
    } else if (error && error.code === "auth/operation-not-allowed") {
      status.textContent = "Enable anonymous sign-in in Firebase Authentication.";
    } else if (error && error.code === "auth/unauthorized-domain") {
      status.textContent = "Add this site's host to Firebase Authentication's authorized domains.";
    } else {
      status.textContent = error && error.message
        ? "Firebase chat error: " + error.message
        : "Chat could not connect. Check the Firebase project and try again.";
    }
  }

  function formatTime(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") return null;
    return timestamp.toDate();
  }

  function renderMessages(snapshot) {
    var wasNearBottom = messageList.scrollHeight - messageList.scrollTop - messageList.clientHeight < 80;
    messageList.replaceChildren();

    snapshot.forEach(function (documentSnapshot) {
      var row = documentSnapshot.data();
      var item = document.createElement("li");
      item.className = "chat-message";

      var avatar = document.createElement("span");
      avatar.className = "chat-message-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = (row.displayName || "G").trim().charAt(0).toUpperCase() || "G";

      var content = document.createElement("div");
      content.className = "chat-message-content";

      var heading = document.createElement("div");
      heading.className = "chat-message-heading";
      heading.textContent = row.displayName || "Guest";

      var text = document.createElement("p");
      text.textContent = row.message || "";
      content.append(heading, text);

      var date = formatTime(row.createdAt);
      if (date) {
        var time = document.createElement("time");
        time.dateTime = date.toISOString();
        time.textContent = new Intl.DateTimeFormat(undefined, {
          hour: "numeric",
          minute: "2-digit"
        }).format(date);
        heading.appendChild(time);
      }

      item.append(avatar, content);
      messageList.appendChild(item);
    });

    if (wasNearBottom) messageList.scrollTop = messageList.scrollHeight;
  }

  nameInput.addEventListener("input", function () {
    currentName.textContent = nameInput.value.trim() || "Guest";
  });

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
    currentName.textContent = displayName;

    try {
      await messages.add({
        displayName: displayName,
        message: message,
        uid: user.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      messageInput.value = "";
      status.textContent = "Connected to #general. Messages are public.";
    } catch (error) {
      showError(error);
    } finally {
      sendButton.disabled = false;
    }
  });

  refreshButton.addEventListener("click", async function () {
    refreshButton.disabled = true;
    try {
      renderMessages(await recentMessages.get());
      status.textContent = "Connected to #general. Messages are public.";
    } catch (error) {
      showError(error);
    } finally {
      refreshButton.disabled = false;
    }
  });

  (async function connect() {
    try {
      status.textContent = "Connecting to Firebase...";
      var credential = await auth.signInAnonymously();
      user = credential.user;
      if (!nameInput.value.trim()) nameInput.value = "Guest";
      currentName.textContent = nameInput.value.trim();
      sendButton.disabled = false;
      unsubscribe = recentMessages.onSnapshot(function (snapshot) {
        renderMessages(snapshot);
        status.textContent = "Connected to #general. Messages are public.";
      }, showError);
    } catch (error) {
      showError(error);
    }
  })();

  window.addEventListener("pagehide", function () {
    if (unsubscribe) unsubscribe();
  }, { once: true });
})();
