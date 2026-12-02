# Data Flow Analysis

> **Note on `app/`:** The root `app/` folder currently contains only `.gitkeep` (no Next.js application files exist yet). The step-by-step data flow below traces the working full-stack application in `labs/lab-05/message-wall/` using its exact file and function names.

## 1. What Happens When a User First Loads the App

1. The user opens `http://localhost:3000` in the browser, sending `GET /`.
2. In `labs/lab-05/message-wall/server.js`, the `logRequests` middleware logs the request and `express.static(__dirname)` serves `index.html`, `style.css`, and `app.js`.
3. When the browser loads `labs/lab-05/message-wall/app.js`, the final line calls `loadMessages()`.
4. `loadMessages()` sends `fetch("/messages")` (`GET /messages`).
5. In `server.js`, the `app.get("/messages", ...)` route handler calls `getAllMessages()` from `labs/lab-05/message-wall/db.js`.
6. `getAllMessages()` executes `SELECT id, content, created_at FROM messages ORDER BY id DESC` against `messages.db` and returns the array of rows.
7. `server.js` responds with HTTP `200` and the JSON array of messages.
8. `loadMessages()` parses `await response.json()` and calls `displayMessages(messages)` in `app.js`, which clears `#message-list` and either shows `"No messages yet. Be the first to post!"` or builds one `.card` element per message (formatting `created_at` with `formatTimestamp()`).

## 2. What Happens When a User Posts a Message (Main Action)

1. The user types text into `#message-input` (`labs/lab-05/message-wall/index.html`) and clicks **Post Message**.
2. In `app.js`, the `submit` listener on `messageForm` calls `event.preventDefault()`, trims `messageInput.value`, and ignores empty input.
3. `app.js` sends `fetch("/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: messageText }) })`.
4. In `server.js`, `express.json()` parses the JSON request body and passes control to `app.post("/messages", ...)`.
5. The route handler trims `req.body.content`. If it is empty, `server.js` returns HTTP `400` (`{ error: "Message content is required." }`). Otherwise it calls `createMessage(content)` in `db.js`.
6. `createMessage(content)` runs `INSERT INTO messages (content) VALUES (?)` on `messages.db`, then runs `SELECT id, content, created_at FROM messages WHERE id = ?` using `result.lastInsertRowid` and returns the saved row.
7. `server.js` sends HTTP `201` with the saved JSON object `{ id, content, created_at }`.
8. Back in `app.js`, the `submit` handler clears `messageInput.value = ""` and calls `await loadMessages()`, which fetches `GET /messages` and calls `displayMessages(messages)` so the newly saved message appears at the top of `#message-list`.

## 3. Where Data Is Stored Today and What Clearing the Browser Loses

- **Where data is stored today:** All posted messages are stored on the **server's hard drive** in the SQLite file `labs/lab-05/message-wall/messages.db` (table `messages` with columns `id`, `content`, and `created_at`).
- **What happens if the user clears their browser:**
  - **In this Message Wall app:** Posted messages are **not lost** if the user clears browser cookies, cache, or `localStorage`, because the data lives in `messages.db` on the server. Only any unsent text currently typed into the textarea (before clicking **Post Message**) would be lost on reload.
  - **Comparison with Lab 2 (`labs/lab-02/problem-tracker/index.html`):** The Lab 2 Problem Tracker stores data solely in browser `localStorage`, so clearing browser data permanently deletes all tracked problems.
  - **What would lose Message Wall data:** Deleting `labs/lab-05/message-wall/messages.db` on the server would erase all saved messages.
