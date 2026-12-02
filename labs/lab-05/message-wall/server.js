const express = require("express");
const cors = require("cors");
const { initDb, getAllMessages, createMessage } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize the SQLite database and ensure the messages table exists
initDb();

// Allow cross-origin requests (helpful if index.html is opened directly)
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Log each incoming HTTP request to the server console
app.use(function logRequests(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Serve the static frontend files (index.html, style.css, app.js)
app.use(express.static(__dirname));

// GET /messages: return all stored messages from SQLite
app.get("/messages", function (req, res) {
  try {
    const messages = getAllMessages();
    res.status(200).json(messages);
  } catch (error) {
    console.error("Failed to fetch messages:", error);
    res.status(500).json({ error: "Failed to load messages from database." });
  }
});

// POST /messages: validate and save a new message into SQLite
app.post("/messages", function (req, res) {
  try {
    const rawContent = req.body && req.body.content;
    const content = typeof rawContent === "string" ? rawContent.trim() : "";

    if (content === "") {
      return res.status(400).json({ error: "Message content is required." });
    }

    const savedMessage = createMessage(content);
    res.status(201).json(savedMessage);
  } catch (error) {
    console.error("Failed to save message:", error);
    res.status(500).json({ error: "Failed to save message to database." });
  }
});

app.listen(PORT, function () {
  console.log(`Server running on http://localhost:${PORT}`);
});
