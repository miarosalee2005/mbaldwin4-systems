# LifeSync Planner v1 — Build Tasks

Build plan for [app/](../app) following [specs/v1-spec.md](./v1-spec.md) and [specs/user-stories.md](./user-stories.md).

- [x] **Task 1: Scaffold Next.js + TypeScript + Tailwind + Vitest in `app/`**
  - Set up the Next.js App Router project in `app/`, configure Tailwind CSS, add Vitest for unit/component tests (`npm test`), and define shared TypeScript types and `localStorage` helpers.
  - *Satisfies:* Project setup in `CLAUDE.md` and `v1-spec.md` Data layer.

- [x] **Task 2: Build the Weekly Calendar Grid + Event Add/Edit + Work/Home Filter (S2)**
  - Implement the main Option 2 left-side Weekly Calendar view (7-day grid with Today highlighted, prev/next week navigation, Work vs. Home filter, empty state, and Add/Edit/Delete Event modal/form with validation).
  - *Satisfies:* **S2 (FR-2)** — chronological events, color-coded Work vs. Home badges, edit event, empty state, and `"Please enter both an event title and a date."` validation.

- [x] **Task 3: Build the Right-Side Drawer — To-Dos, Reminders, and Notes Tabs (S1, S3, S4)**
  - Implement the Option 2 right-side tabbed drawer:
    - **To-Dos tab (S1):** Add task with Work/Home tag + optional due date, toggle completion, filter, and blank-title validation (`"Enter a task title before adding."`).
    - **Reminders tab + Coming Up Soon alert (S3):** Create reminder with message + date/time, highlight reminders due within 24 hours at the top, dismiss/done, and validation (`"Add both a reminder message and a date/time."`).
    - **Notes tab (S4):** Create, edit, and delete notes with timestamps and empty-note validation (`"Write something in your note before saving."`).
  - *Satisfies:* **S1 (FR-1)**, **S3 (FR-3)**, **S4 (FR-4)**.

- [x] **Task 4: Write Vitest tests and verify in running app**
  - Add unit tests for validation rules, filtering, sorting, and state persistence, run `npm test` and `npm run build` in `app/`, and verify every acceptance criterion in the running app (`npm run dev`).
  - *Satisfies:* All acceptance criteria for S1–S4 and `CLAUDE.md` definition of done.
