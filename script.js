if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js");
}

const messagesDiv = document.getElementById("messages");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");

// 🔹 scroll anchor (JS se inject)
const scrollAnchor = document.createElement("div");
scrollAnchor.id = "scroll-anchor";
messagesDiv.appendChild(scrollAnchor);

let chatHistory = JSON.parse(localStorage.getItem("ekaashiChat")) || [];

// Date + 12-hour time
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

// 🔹 Auto scroll (GUARANTEED)
function scrollToBottom() {
    requestAnimationFrame(() => {
        scrollAnchor.scrollIntoView({
            behavior: "smooth",
            block: "end"
        });
    });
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

        // Laptop: right click delete
        div.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm("Delete this message?")) {
                chatHistory.splice(index, 1);
                saveHistory();
                renderMessages();
            }
        });

        // Phone: long press delete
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

        div.addEventListener("touchend", () => {
            clearTimeout(pressTimer);
        });

        messagesDiv.appendChild(div);
    });

    messagesDiv.appendChild(scrollAnchor);
    scrollToBottom();
}

// Send message
function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    chatHistory.push({
        sender: "user",
        text: text,
        time: getDateTime12Hour()
    });

    saveHistory();
    renderMessages();
    input.value = "";

    // typing indicator
    const typingMsg = {
        sender: "bot",
        text: "typing...",
        time: ""
    };

    chatHistory.push(typingMsg);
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
    }, 800);
}

// Events
sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});

// Initial load
renderMessages();

// 🔹 Mobile keyboard fix
input.addEventListener("focus", () => {
    setTimeout(scrollToBottom, 300);
});

if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
        setTimeout(scrollToBottom, 300);
    });
}
