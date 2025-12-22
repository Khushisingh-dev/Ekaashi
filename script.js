if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js");
}

const messagesDiv = document.getElementById("messages");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");
const inputArea = document.querySelector(".input-area");

// scroll anchor
const scrollAnchor = document.createElement("div");
scrollAnchor.id = "scroll-anchor";
messagesDiv.appendChild(scrollAnchor);

let chatHistory = JSON.parse(localStorage.getItem("ekaashiChat")) || [];

// Date + time (12 hour)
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

// chat ko input ki REAL height pata hoti hai
function adjustChatPadding() {
  const height = inputArea.offsetHeight;
  messagesDiv.style.paddingBottom = height + "px";
}

// Scroll to bottom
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

    // right click delete
    div.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (confirm("Delete this message?")) {
        chatHistory.splice(index, 1);
        saveHistory();
        renderMessages();
      }
    });

    // long press delete
    let pressTimer;
    div.addEventListener("touchstart", () => {
      pressTimer = setTimeout(() => {
        if (confirm("Delete this message?")) {
          chatHistory.splice(index, 1);
          saveHistory();
          renderMessages();
        }
      }, 600);
    });
    div.addEventListener("touchend", () => clearTimeout(pressTimer));

    messagesDiv.appendChild(div);
  });

  messagesDiv.appendChild(scrollAnchor);

  adjustChatPadding();   // ⭐ FIX
  scrollToBottom();      // ⭐ FIX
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
    chatHistory.pop(); // remove typing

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

// Events
sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

// Initial + resize fixes
window.addEventListener("load", () => {
  adjustChatPadding();
  scrollToBottom();
});

window.addEventListener("resize", adjustChatPadding);

// initial render
renderMessages();
