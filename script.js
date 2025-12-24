// /* service worker */
// if ("serviceWorker" in navigator) {
//   navigator.serviceWorker.register("/service-worker.js");
// }

// /* elements */
// const messagesDiv = document.getElementById("messages");
// const input = document.getElementById("input");
// const sendBtn = document.getElementById("send");
// const clearBtn = document.getElementById("clear");
// const inputArea = document.querySelector(".input-area");
// const welcomeScreen = document.getElementById("welcomeScreen");

// /* modal */
// const modal = document.getElementById("confirmModal");
// const modalText = document.getElementById("modalText");
// const modalCancel = document.getElementById("modalCancel");
// const modalConfirm = document.getElementById("modalConfirm");

// let confirmAction = null;

// /* chat data */
// let chatHistory = JSON.parse(localStorage.getItem("ekaashiChat")) || [];

// /* modal helpers */
// function openConfirm(text, action) {
//   modalText.textContent = text;
//   confirmAction = action;
//   modal.classList.remove("hidden");
// }

// function closeConfirm() {
//   modal.classList.add("hidden");
//   confirmAction = null;
// }

// modalCancel.onclick = closeConfirm;
// modalConfirm.onclick = () => {
//   confirmAction && confirmAction();
//   closeConfirm();
// };

// /* time */
// function getDateTime12Hour() {
//   const d = new Date();
//   const date = d.toLocaleDateString("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric"
//   });
//   let h = d.getHours();
//   const m = d.getMinutes().toString().padStart(2, "0");
//   const ap = h >= 12 ? "PM" : "AM";
//   h = h % 12 || 12;
//   return `${date} • ${h}:${m} ${ap}`;
// }

// /* save */
// function saveHistory() {
//   localStorage.setItem("ekaashiChat", JSON.stringify(chatHistory));
// }

// /* welcome screen (ONLY STATE BASED) */
// function updateWelcomeScreen() {
//   const hasRealMsg = chatHistory.some(m => m.text !== "typing...");
//   welcomeScreen.style.display = hasRealMsg ? "none" : "flex";
// }

// /* layout */
// function adjustChatPadding() {
//   messagesDiv.style.paddingBottom = inputArea.offsetHeight + "px";
// }

// function scrollToBottom() {
//   requestAnimationFrame(() => {
//     messagesDiv.scrollTop = messagesDiv.scrollHeight;
//   });
// }

// /* render */
// function renderMessages() {
//   messagesDiv.innerHTML = "";

//   chatHistory.forEach((msg, index) => {
//     const div = document.createElement("div");
//     div.className = `message ${msg.sender}`;
//     div.innerHTML = `${msg.text}<div class="time">${msg.time}</div>`;

//     const del = () =>
//       openConfirm("Delete this message?", () => {
//         chatHistory.splice(index, 1);
//         saveHistory();
//         renderMessages();
//       });

//     div.oncontextmenu = e => (e.preventDefault(), del());

//     let t;
//     div.ontouchstart = () => (t = setTimeout(del, 600));
//     div.ontouchend = () => clearTimeout(t);

//     messagesDiv.appendChild(div);
//   });

//   updateWelcomeScreen();
//   adjustChatPadding();
//   scrollToBottom();
// }

// /* bot reply */
// function getBotReply(text) {
//   text = text.toLowerCase().trim();
//   if (["hi", "hello", "hey"].includes(text)) return "Hello 😀";
//   if (["thank you", "thanks", "thanku"].includes(text)) return "You're welcome 😊";
//   if (["bye", "goodbye"].includes(text)) return "Take care ❤️";
//   return "Okie 🌷";
// }

// /* send */
// function sendMessage() {
//   const text = input.value.trim();
//   if (!text) return;

//   chatHistory.push({ sender: "user", text, time: getDateTime12Hour() });
//   saveHistory();
//   renderMessages();

//   input.value = "";

//   chatHistory.push({ sender: "bot", text: "typing...", time: "" });
//   renderMessages();

//   setTimeout(() => {
//     chatHistory.pop();
//     chatHistory.push({
//       sender: "bot",
//       text: getBotReply(text),
//       time: getDateTime12Hour()
//     });
//     saveHistory();
//     renderMessages();
//     input.focus();
//   }, 700);
// }

// /* events */
// sendBtn.onclick = sendMessage;
// input.onkeydown = e => e.key === "Enter" && sendMessage();

// clearBtn.onclick = () => {
//   if (!chatHistory.length) return;
//   openConfirm("Clear entire chat?", () => {
//     chatHistory = [];
//     localStorage.removeItem("ekaashiChat");
//     renderMessages();
//     input.focus();
//   });
// };

// /* init */
// window.onload = () => {
//   renderMessages();
// };

// window.onresize = () => {
//   adjustChatPadding();
//   scrollToBottom();
// };

// window.visualViewport?.addEventListener("resize", () => {
//   adjustChatPadding();
//   scrollToBottom();
// });

/* service worker */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js");
}

/* elements */
const messagesDiv = document.getElementById("messages");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");
const clearBtn = document.getElementById("clear");
const inputArea = document.querySelector(".input-area");
const welcomeScreen = document.getElementById("welcomeScreen");

/* modal */
const modal = document.getElementById("confirmModal");
const modalText = document.getElementById("modalText");
const modalCancel = document.getElementById("modalCancel");
const modalConfirm = document.getElementById("modalConfirm");

let confirmAction = null;

/* chat data */
let chatHistory = JSON.parse(localStorage.getItem("ekaashiChat")) || [];

/* modal helpers */
function openConfirm(text, action) {
  modalText.textContent = text;
  confirmAction = action;
  modal.classList.remove("hidden");
}

function closeConfirm() {
  modal.classList.add("hidden");
  confirmAction = null;
}

modalCancel.onclick = closeConfirm;
modalConfirm.onclick = () => {
  if (confirmAction) confirmAction();
  closeConfirm();
};

/* time */
function getDateTime12Hour() {
  const d = new Date();
  const date = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${date} • ${h}:${m} ${ap}`;
}

/* save */
function saveHistory() {
  localStorage.setItem("ekaashiChat", JSON.stringify(chatHistory));
}

/* welcome screen (ONLY state based) */
function updateWelcomeScreen() {
  const realMessages = chatHistory.filter(
    m => m.text !== "typing..."
  );
  welcomeScreen.style.display =
    realMessages.length === 0 ? "flex" : "none";
}

/* layout */
function adjustChatPadding() {
  messagesDiv.style.paddingBottom = inputArea.offsetHeight + "px";
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  });
}

/* render */
function renderMessages() {
  messagesDiv.innerHTML = "";

  chatHistory.forEach((msg, index) => {
    const div = document.createElement("div");
    div.className = `message ${msg.sender}`;
    div.innerHTML = `${msg.text}<div class="time">${msg.time}</div>`;

    const del = () =>
      openConfirm("Delete this message?", () => {
        chatHistory.splice(index, 1);
        saveHistory();
        renderMessages();
      });

    div.oncontextmenu = e => {
      e.preventDefault();
      del();
    };

    let t;
    div.ontouchstart = () => (t = setTimeout(del, 600));
    div.ontouchend = () => clearTimeout(t);

    messagesDiv.appendChild(div);
  });

  updateWelcomeScreen();
  adjustChatPadding();
  scrollToBottom();
}

/* bot reply */
function getBotReply(text) {
  text = text.toLowerCase().trim();
  if (["hi", "hello", "hey"].includes(text)) return "Hello 😀";
  if (["thank you", "thanks", "thanku"].includes(text)) return "You're welcome 😊";
  if (["bye", "goodbye"].includes(text)) return "Take care ❤️";
  return "Okie 🌷";
}

/* send */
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
      text: getBotReply(text),
      time: getDateTime12Hour()
    });

    saveHistory();
    renderMessages();
    input.focus();
  }, 700);
}

/* events */
sendBtn.onclick = sendMessage;
input.onkeydown = e => {
  if (e.key === "Enter") sendMessage();
};

clearBtn.onclick = () => {
  if (!chatHistory.length) return;
  openConfirm("Clear entire chat?", () => {
    chatHistory = [];
    localStorage.removeItem("ekaashiChat");
    renderMessages();
    input.focus();
  });
};

/* init */
window.onload = () => {
  renderMessages();
};

window.onresize = () => {
  adjustChatPadding();
  scrollToBottom();
};

window.visualViewport?.addEventListener("resize", () => {
  adjustChatPadding();
  scrollToBottom();
});
