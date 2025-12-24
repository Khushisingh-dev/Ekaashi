/* ==========================
   SERVICE WORKER
========================== */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js");
}

/* ==========================
   ELEMENTS
========================== */
const messagesDiv = document.getElementById("messages");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");
const clearBtn = document.getElementById("clear");
const inputArea = document.querySelector(".input-area");

/* ==========================
   CUSTOM CONFIRM MODAL
========================== */
const modal = document.getElementById("confirmModal");
const modalText = document.getElementById("modalText");
const modalCancel = document.getElementById("modalCancel");
const modalConfirm = document.getElementById("modalConfirm");

let confirmAction = null;

function openConfirm(text, action) {
  modalText.textContent = text;
  confirmAction = action;
  modal.classList.remove("hidden");
}

function closeConfirm() {
  modal.classList.add("hidden");
  confirmAction = null;
}

modalCancel.addEventListener("click", closeConfirm);

modalConfirm.addEventListener("click", () => {
  if (confirmAction) confirmAction();
  closeConfirm();
});

/* ==========================
   CHAT DATA
========================== */
let chatHistory = JSON.parse(localStorage.getItem("ekaashiChat")) || [];

/* ==========================
   DATE + TIME
========================== */
function getDateTime12Hour() {
  const now = new Date();
  const date = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;

  return `${date} • ${hours}:${minutes} ${ampm}`;
}

/* ==========================
   SAVE
========================== */
function saveHistory() {
  localStorage.setItem("ekaashiChat", JSON.stringify(chatHistory));
}

/* ==========================
   PADDING + SCROLL FIX
========================== */
function adjustChatPadding() {
  messagesDiv.style.paddingBottom = inputArea.offsetHeight + "px";
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  });
}

/* ==========================
   RENDER MESSAGES
========================== */
function renderMessages() {
  messagesDiv.innerHTML = "";

  chatHistory.forEach((msg, index) => {
    const div = document.createElement("div");
    div.className = `message ${msg.sender}`;
    div.innerHTML = `
      ${msg.text}
      <div class="time">${msg.time}</div>
    `;

    // delete (right click / long press)
    const deleteHandler = () => {
      openConfirm("Delete this message?", () => {
        chatHistory.splice(index, 1);
        saveHistory();
        renderMessages();
      });
    };

    div.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      deleteHandler();
    });

    let pressTimer;
    div.addEventListener("touchstart", () => {
      pressTimer = setTimeout(deleteHandler, 600);
    });
    div.addEventListener("touchend", () => clearTimeout(pressTimer));

    messagesDiv.appendChild(div);
  });

  adjustChatPadding();
  scrollToBottom();
}

// Add specific replies
function getBotReply(userText) {
  const text = userText.toLowerCase().trim();

  if (text === "hi" || text === "hello" || text === "hey") {
    return "Hello 😀";
  }

  if (text === "thank you" || text === "thanks" || text === "thanku") {
    return "You're welcome 😊";
  }

  if (text === "bye" || text === "goodbye") {
    return "Take care ❤️";
  }

  return "Okie 🌷";
}

/* ==========================
   SEND MESSAGE
========================== */
function sendMessage() {
  const text = input.value.trim();
  if (!text) return;

  chatHistory.push({
    sender: "user",
    text,
    time: getDateTime12Hour()
  });

  saveHistory();
  renderMessages();

  input.value = "";
  input.focus();

  // typing indicator
  chatHistory.push({
    sender: "bot",
    text: "typing...",
    time: ""
  });

  renderMessages();

  setTimeout(() => {
    chatHistory.pop();

    const reply = getBotReply(text);

    chatHistory.push({
      sender: "bot",
      text: reply,
      time: getDateTime12Hour()
    });


    saveHistory();
    renderMessages();

    setTimeout(scrollToBottom, 50);
    input.focus();
  }, 800);
}

/* ==========================
   EVENTS
========================== */
sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

// clear entire chat
clearBtn.addEventListener("click", () => {
  if (!chatHistory.length) return;

  openConfirm("Clear entire chat?", () => {
    chatHistory = [];
    localStorage.removeItem("ekaashiChat");
    renderMessages();
    input.focus();
  });
});

/* ==========================
   LOAD + RESIZE + KEYBOARD FIX
========================== */
window.addEventListener("load", () => {
  renderMessages();
  adjustChatPadding();
  scrollToBottom();
});

window.addEventListener("resize", () => {
  adjustChatPadding();
  scrollToBottom();
});

// 🔥 MOBILE KEYBOARD FIX
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    adjustChatPadding();
    scrollToBottom();
  });
}
