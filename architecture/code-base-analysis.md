# Codebase Analysis

> **Note on `app/`:** At this point in the repository, the root `app/` folder only contains `.gitkeep` (the Next.js course project has not been scaffolded into `app/` yet). This analysis covers the existing full-stack application in `labs/lab-05/message-wall/`, and also notes the planned `app/` layout defined in `CLAUDE.md`.

## 1. Directories and Purpose

| Path | Purpose |
|---|---|
| `labs/lab-05/message-wall/` | Complete full-stack Digital Message Wall app (HTML/CSS/JS frontend, Express server, SQLite database) |
| `labs/lab-05/message-wall/node_modules/` | Installed third-party npm packages (`express`, `cors`, and their dependencies); excluded from git and line counts |
| `app/` | Placeholder (`.gitkeep` only) for the course's main Next.js + Supabase system |
| `architecture/` | Architecture documentation (`code-base-analysis.md`, `data-flow.md`, `diagram.md`) |

## 2. Where Each File Runs (Browser vs. Server vs. Configuration)

### Runs in the Browser (Client-Side)
- `labs/lab-05/message-wall/index.html` (28 lines): Defines the page structure (`#message-form`, `#message-input`, submit button, and `#message-list`).
- `labs/lab-05/message-wall/style.css` (94 lines): Controls visual layout, colors, form spacing, and `.card` appearance in the browser.
- `labs/lab-05/message-wall/app.js` (118 lines): Runs in the user's browser; attaches the form submit handler, calls `fetch()` to talk to the backend API, formats timestamps, and updates the DOM (`#message-list`).

### Runs on the Server (Node.js + SQLite)
- `labs/lab-05/message-wall/server.js` (57 lines): Runs in Node.js; starts the Express HTTP server on port `3000`, serves the static frontend files, logs requests, validates input, and handles `GET /messages` and `POST /messages`.
- `labs/lab-05/message-wall/db.js` (54 lines): Runs in Node.js; connects to the SQLite database file (`messages.db`) using Node's built-in `node:sqlite`, creates the `messages` table if missing, and executes SQL queries.

### Configuration and Data Files
- `labs/lab-05/message-wall/package.json` (16 lines): Declares project metadata, `npm start` script, Node version requirement, and dependencies (`express`, `cors`).
- `labs/lab-05/message-wall/.gitignore` (5 lines): Keeps `node_modules/`, `*.db` SQLite files, `.env`, and `.DS_Store` out of git.
- `labs/lab-05/message-wall/package-lock.json`: Auto-generated npm dependency lockfile.
- `labs/lab-05/message-wall/messages.db` (created at runtime): Binary SQLite database file stored on disk where persisted messages live.

## 3. Lines of Code (Excluding `node_modules/`)

Measured directly across the source and config files in `labs/lab-05/message-wall/` (excluding `node_modules/` and auto-generated `package-lock.json`):

| File | Role | Lines |
|---|---|---:|
| `labs/lab-05/message-wall/index.html` | Browser (HTML) | 28 |
| `labs/lab-05/message-wall/style.css` | Browser (CSS) | 94 |
| `labs/lab-05/message-wall/app.js` | Browser (JS) | 118 |
| `labs/lab-05/message-wall/server.js` | Server (Express) | 57 |
| `labs/lab-05/message-wall/db.js` | Server (SQLite) | 54 |
| `labs/lab-05/message-wall/package.json` | Config | 16 |
| `labs/lab-05/message-wall/.gitignore` | Config | 5 |
| **Total** | | **372** |

## Simple Summary for Learning

A web app splits work into three places:
1. **The browser** (`index.html`, `style.css`, `app.js`) draws the screen and listens for clicks, but cannot safely talk directly to a server database file.
2. **The server** (`server.js`) stays running on a machine, receives HTTP requests (`GET /messages`, `POST /messages`), checks that incoming data is valid, and decides what to store or send back.
3. **The database** (`db.js` + `messages.db`) stores rows permanently on disk so data does not disappear when the page refreshes or the server restarts.
