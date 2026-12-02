# System Architecture Diagrams

> **Note on `app/`:** Your root `app/` directory currently contains only `.gitkeep` (no Next.js app is deployed to Vercel yet). Diagram 1 shows the working architecture of `labs/lab-05/message-wall/` today, and Diagram 2 shows how your course project (`app/`) will look once deployed on Vercel and connected to Supabase in Lab 6 (per `CLAUDE.md` and Lab 5 Part D).

## 1. Current Architecture (`labs/lab-05/message-wall/`)

```mermaid
flowchart LR
    subgraph Browser["User Browser (Client)"]
        UI["index.html + style.css<br/>(#message-form, #message-list)"]
        JS["app.js<br/>(loadMessages, submit handler, displayMessages)"]
    end

    subgraph Server["Local Node.js Server (localhost:3000)"]
        EXP["server.js (Express)<br/>Static files + GET /messages + POST /messages"]
        DBJS["db.js (node:sqlite)<br/>initDb, getAllMessages, createMessage"]
    end

    subgraph Storage["Disk Storage"]
        SQLITE[("messages.db (SQLite)<br/>Table: messages (id, content, created_at)")]
    end

    UI <-->|"DOM events & updates"| JS
    JS -->|"HTTP GET / (static files)"| EXP
    EXP -->|"200 HTML / CSS / JS"| JS
    JS -->|"HTTP GET /messages"| EXP
    EXP -->|"200 JSON message array"| JS
    JS -->|"HTTP POST /messages { content }"| EXP
    EXP -->|"201 JSON saved row / 400 error"| JS
    EXP <-->|"JS function calls"| DBJS
    DBJS <-->|"SQL SELECT / INSERT"| SQLITE
```

## 2. Planned Architecture After Adding Supabase in Lab 6 (`app/`)

```mermaid
flowchart LR
    subgraph Browser["User Browser (Client)"]
        NEXTUI["Next.js Pages & Client Components<br/>(TypeScript + Tailwind CSS)"]
    end

    subgraph Vercel["Vercel Hosting (Server-Side)"]
        NEXTSRV["Next.js Server<br/>(Server Components & API / Route Handlers)"]
    end

    subgraph Supabase["Supabase Cloud (External Service)"]
        AUTH["Supabase Auth<br/>(Sign-in / Sessions)"]
        PG[("Supabase PostgreSQL Database<br/>+ Row-Level Security Policies")]
    end

    NEXTUI -->|"HTTPS Page & API Requests"| NEXTSRV
    NEXTSRV -->|"HTML / RSC / JSON Responses"| NEXTUI
    NEXTUI <-->|"HTTPS Auth Requests / Tokens"| AUTH
    NEXTSRV <-->|"Authenticated Queries (SQL / REST)"| PG
    NEXTSRV <-->|"Session Verification"| AUTH
```
