if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js");
}

const messagesDiv = document.getElementById("messages");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");
const clearBtn = document.getElementById("clear");
const inputArea = document.querySelector(".input-area");

  //  CUSTOM CONFIRM MODAL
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

  //  CHAT LOGIC
let chatHistory = JSON.parse(localStorage.getItem("ekaashiChat")) || [];

// Date + time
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

// Save history
function saveHistory() {
  localStorage.setItem("ekaashiChat", JSON.stringify(chatHistory));
}

// adjust padding so input never hides messages
function adjustChatPadding() {
  messagesDiv.style.paddingBottom = inputArea.offsetHeight + "px";
}

// scroll bottom
function scrollToBottom() {
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Render messages
function renderMessages() {
  messagesDiv.innerHTML = "";

  chatHistory.forEach((msg, index) => {
    const div = document.createElement("div");
    div.className = `message ${msg.sender}`;
    div.innerHTML = `
      ${msg.text}
      <div class="time">${msg.time}</div>
    `;

    // right click / long press → custom popup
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

// Send message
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

    chatHistory.push({
      sender: "bot",
      text: "Okie 🌷",
      time: getDateTime12Hour()
    });

    saveHistory();
    renderMessages();
    input.focus();
  }, 800);
}

  //  EVENTS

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

// load & resize
window.addEventListener("load", () => {
  adjustChatPadding();
  renderMessages();
});

window.addEventListener("resize", adjustChatPadding);
