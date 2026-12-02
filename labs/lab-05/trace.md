# Lab 5: Request Trace & Persistence Notes

## Persistence Test (Restart Comparison vs. Lab 2)

- **After restarting the server:** Messages posted to the Digital Message Wall remain visible after stopping `server.js` (`Ctrl + C`), running `npm start` again, and refreshing `http://localhost:3000`.
- **Why this is different from Lab 2 (`labs/lab-02/problem-tracker/index.html`):**
  - The Lab 2 Problem Tracker saves data inside the browser using `localStorage.getItem` / `localStorage.setItem` (`labs/lab-02/problem-tracker/index.html`, lines 981 and 989). If you open another browser, use incognito mode, or clear browser site data, those problems are gone.
  - The Lab 5 Digital Message Wall sends messages to a Node.js + Express backend (`server.js`), which writes them to a SQLite database file (`labs/lab-05/message-wall/messages.db`) on disk via `db.js`. Because the data lives in the database on the server rather than in browser memory or `localStorage`, it survives server restarts and appears in any browser window.

## Network Request Notes (DevTools -> Network Tab)

When posting a message through the form on `http://localhost:3000`, the browser sends a Fetch request to save the message, followed by a second Fetch request to reload the list:

1. **Save message request (`POST`)**
   - **Request Method:** `POST`
   - **Request URL:** `http://localhost:3000/messages`
   - **Status Code:** `201 Created`
   - **Request Body (sent by the browser):**
     ```json
     { "content": "Hello from test 1" }
     ```
   - **Response Body (returned by the server):**
     ```json
     {
       "id": 1,
       "content": "Hello from test 1",
       "created_at": "2026-12-02 08:56:22"
     }
     ```
   *(Note: replace the sample message text/timestamp above with the exact values from your own Chrome DevTools Network capture if your instructor asks for your specific test message.)*

2. **Refresh list request (`GET`)**
   - **Request Method:** `GET`
   - **Request URL:** `http://localhost:3000/messages`
   - **Status Code:** `200 OK`
   - **Response Body:** JSON array of all saved message rows ordered newest-first.

## Code Trace (Click to Database and Back)

1. **Frontend HTML (`labs/lab-05/message-wall/index.html`, lines 15–18)**
   - The user types into `<textarea id="message-input">` (line 16) inside `<form id="message-form">` (line 15) and clicks `<button type="submit">Post Message</button>` (line 17).

2. **Frontend Event Handler (`labs/lab-05/message-wall/app.js`, lines 84–100)**
   - The `submit` event listener on `messageForm` (line 84) calls `event.preventDefault()` (line 85) so the browser does not reload the page.
   - It trims `messageInput.value` (line 87) and returns early if empty (lines 89–91).
   - It sends the HTTP request with `fetch(\`${API_BASE}/messages\`, ...)` using `method: "POST"`, header `"Content-Type": "application/json"`, and `body: JSON.stringify({ content: messageText })` (lines 94–100).

3. **Backend Middleware & Route (`labs/lab-05/message-wall/server.js`, lines 15–53)**
   - `express.json()` (line 15) parses the JSON body into `req.body`.
   - `logRequests` (lines 18–21) logs the HTTP method and URL to the server terminal.
   - `app.post("/messages", ...)` (lines 38–53) reads and trims `req.body.content` (lines 40–41). If empty, it returns `400` JSON (lines 43–45); otherwise it calls `createMessage(content)` (line 47).

4. **Database Query (`labs/lab-05/message-wall/db.js`, lines 37–47)**
   - `createMessage(content)` prepares and runs `INSERT INTO messages (content) VALUES (?)` against `messages.db` (lines 38–41).
   - It then runs `SELECT id, content, created_at FROM messages WHERE id = ?` with `result.lastInsertRowid` (lines 43–46) and returns `{ id, content, created_at }`.

5. **Backend Response (`labs/lab-05/message-wall/server.js`, line 48)**
   - `res.status(201).json(savedMessage)` sends the saved row back to the browser as JSON with status `201`.

6. **Frontend Refresh & Render (`labs/lab-05/message-wall/app.js`, lines 109–110, 67–79, 27–50)**
   - Back in `app.js`, the `submit` handler clears `messageInput.value = ""` (line 109) and calls `await loadMessages()` (line 110).
   - `loadMessages()` (lines 67–79) sends `GET /messages`, which triggers `app.get("/messages", ...)` (`server.js` lines 27–35) and `getAllMessages()` (`db.js` lines 25–30, running `SELECT id, content, created_at FROM messages ORDER BY id DESC`).
   - `loadMessages()` passes the returned array to `displayMessages(messages)` (lines 27–50), which clears `#message-list` and builds a `.card` element containing the message text and `formatTimestamp(message.created_at)` (lines 14–21, 35–49).

## Agreement Check

The DevTools Network tab (`POST /messages` -> `201`, followed by `GET /messages` -> `200`) matches the code trace: the `submit` handler sends `POST /messages` with `{ "content": ... }`, Express validates and saves the row in SQLite via `db.js` (`201`), and `loadMessages()` immediately runs `GET /messages` (`200`) to re-render the updated list.
