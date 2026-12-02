
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const messageList = document.getElementById("message-list");

// Use the local Express server when opened via file://, or same-origin when served by Express
const API_BASE = window.location.protocol === "file:" ? "http://localhost:3000" : "";

/**
 * Format a SQLite UTC timestamp (YYYY-MM-DD HH:MM:SS) into local readable time.
 * @param {string} createdAt
 * @returns {string}
 */
function formatTimestamp(createdAt) {
    if (!createdAt) {
        return "";
    }
    const isoUtc = createdAt.includes("T") ? createdAt : `${createdAt.replace(" ", "T")}Z`;
    const parsed = new Date(isoUtc);
    return Number.isNaN(parsed.getTime()) ? createdAt : parsed.toLocaleString();
}

/**
 * Render the provided list of message objects inside #message-list.
 * @param {Array<{id: number, content: string, created_at: string}>} messages
 */
function displayMessages(messages) {
    messageList.innerHTML = "";

    if (messages.length === 0) {
        messageList.innerHTML = "<p>No messages yet. Be the first to post!</p>";
        return;
    }

    messages.forEach(function (message) {
        const card = document.createElement("div");
        card.className = "card";

        const text = document.createElement("p");
        text.textContent = message.content;

        const date = document.createElement("small");
        date.textContent = formatTimestamp(message.created_at);

        card.appendChild(text);
        card.appendChild(date);

        messageList.appendChild(card);
    });
}

/**
 * Display an error message in the message list area.
 * @param {string} text
 */
function showError(text) {
    messageList.innerHTML = "";
    const errorEl = document.createElement("p");
    errorEl.className = "error-message";
    errorEl.textContent = text;
    messageList.appendChild(errorEl);
}

/**
 * Fetch all messages from GET /messages and display them.
 */
async function loadMessages() {
    try {
        const response = await fetch(`${API_BASE}/messages`);
        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
        }
        const messages = await response.json();
        displayMessages(messages);
    } catch (error) {
        console.error("Failed to load messages:", error);
        showError("Unable to load messages. Make sure the backend server is running.");
    }
}

/**
 * Handle form submission by sending POST /messages and refreshing the list.
 */
messageForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const messageText = messageInput.value.trim();

    if (messageText === "") {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/messages`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ content: messageText })
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(function () {
                return {};
            });
            throw new Error(errorBody.error || `Server responded with ${response.status}`);
        }

        messageInput.value = "";
        await loadMessages();
    } catch (error) {
        console.error("Failed to post message:", error);
        showError(error.message || "Unable to post message.");
    }
});

// Load saved messages from the database when the page opens
loadMessages();
