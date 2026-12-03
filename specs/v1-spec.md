# LifeSync Planner v1, spec

## Intent
LifeSync Planner is a free, unified personal and family planning web app for working parents and busy students who currently split their schedule across Outlook Calendar, rare phone reminders, paper family calendars, and physical notebooks ([discovery/requirements.md](../discovery/requirements.md)). Its job in v1 is to put an easy-to-read weekly calendar, work/home to-do list, upcoming reminders, and quick notes into one calm interface so users stop missing personal commitments and wasting time switching tools.

## Stories and acceptance criteria
See [specs/user-stories.md](./user-stories.md) for full EARS acceptance criteria:
- **S1 (FR-1):** Manage Work and Home to-dos (add, filter, check off, blank-title validation)
- **S2 (FR-2):** View and edit an uncluttered calendar (chronological weekly view, add/edit events, empty state & missing title/date validation)
- **S3 (FR-3):** Set and surface upcoming reminders (due-soon highlight banner, dismiss/complete, missing message/time validation)
- **S4 (FR-4):** Capture and organize quick notes (create, edit, delete with confirmation, empty-note validation)

## Screens and flow
- Process flow with empty and error paths: [design/flow.md](../design/flow.md)
- Chosen layout mockup: [design/mockups/option-2.html](../design/mockups/option-2.html)
- Design rationale and heuristic check: [design/decision.md](../design/decision.md)

## Data
For v1, data is stored locally in browser `localStorage` under a dedicated app key (real Postgres tables, authentication, and row level security in Supabase come in Lab 6):
- **Task (`todos`):** `id`, `title`, `category` (`"work" | "home"`), `dueDate` (optional `YYYY-MM-DD`), `completed` (`boolean`), `createdAt`
- **Calendar Event (`events`):** `id`, `title`, `eventDate` (`YYYY-MM-DD`), `startTime` (`HH:MM`), `endTime` (optional `HH:MM`), `category` (`"work" | "home"`), `notes` (optional), `createdAt`
- **Reminder (`reminders`):** `id`, `message`, `remindAt` (ISO datetime), `category` (`"work" | "home"`), `dismissed` (`boolean`), `createdAt`
- **Note (`notes`):** `id`, `title`, `body`, `category` (`"work" | "home"`), `updatedAt`, `createdAt`

## Decisions already made
- **Stack:** Next.js (App Router, TypeScript) with Tailwind CSS and Vitest for tests, deployed to Vercel (Root Directory: `app`).
- **Layout:** Calendar-First Weekly Planner (Option 2) with a 7-day / weekly calendar grid on the left, Work/Home filter pills at the top, and a tabbed right-side drawer for To-Dos, Reminders, and Notes.
- **Categories:** Every item uses a simple `Work` vs. `Home & Family` tag so users can separate focus without needing two separate apps.

## Considered and rejected
- **3-column equal dashboard (Option 1):** Rejected because shrinking the calendar to one-third width makes multi-event days harder to scan.
- **Single-column feed only (Option 3):** Rejected because hiding the week grid makes it harder to spot others' plans across the week.
- **Paid multi-user sync / Outlook OAuth in v1:** Rejected for v1 because Interview 1 showed cost blocks adoption and OAuth sync adds unnecessary complexity before validating the core workflow.

## Out of scope for v1
- User accounts and cloud database sync (planned for Lab 6 with Supabase)
- External weather/holiday API integration (planned for Lab 6 Part E)
- AI prioritization assistant ("What should I do first?") (planned for Lab 8)
- Multi-user real-time calendar sharing permissions

## Open questions
- Will users want a 5-day weekday view by default or a full 7-day (Sun–Sat / Mon–Sun) week grid on laptop screens? (We will provide a full 7-day responsive week grid in v1 and test it in the 5-minute usability test.)
- How early before an event should "Coming Up Soon" reminders appear at the top of the drawer? (Defaulting to reminders due within the next 24 hours in v1.)
