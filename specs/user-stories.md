# User Stories and Acceptance Criteria

Derived from the `Must` functional requirements in [discovery/requirements.md](../discovery/requirements.md).

---

### S1 (FR-1): Manage work and home to-dos
As a **working parent or busy student**, I want **to add, tag (Work or Home/Personal), filter, and complete to-do items with due dates** so that **I do not lose tasks across notebooks and paper chore lists**.

Acceptance criteria:
- WHEN the user enters a task title, picks a category (`Work` or `Home`), optionally picks a due date, and clicks **Add Task**, THE SYSTEM SHALL save the task and display it in the to-do list immediately.
- WHEN the user clicks a task's checkbox, THE SYSTEM SHALL mark the task as completed with visual feedback and persist that status.
- WHEN the user clicks **Work** or **Home** filter tabs, THE SYSTEM SHALL show only tasks matching that category (or all tasks when **All** is selected).
- WHEN the user tries to submit a blank task title (empty or whitespace only), THE SYSTEM SHALL NOT create a task and SHALL show the message `"Enter a task title before adding."`.

---

### S2 (FR-2): View and edit an uncluttered calendar
As a **user who finds Outlook hard to read**, I want **an easy-to-read calendar where I can add, edit, and view Work and Home/Family events** so that **I can see my own schedule and household plans in one place**.

Acceptance criteria:
- WHEN the user opens the app, THE SYSTEM SHALL display upcoming calendar events ordered chronologically with clear color/badge labels for `Work` vs. `Home/Family`.
- WHEN the user fills out an event title, date, start time, and category and clicks **Save Event**, THE SYSTEM SHALL add the event to the calendar view and persist it.
- WHEN the user edits an existing event's title, date, or time and saves, THE SYSTEM SHALL update the event in the calendar view immediately.
- WHEN the user tries to save an event without a title or without a date, THE SYSTEM SHALL keep the form open and show `"Please enter both an event title and a date."`.
- IF no events are scheduled for the selected day or week, THE SYSTEM SHALL show an empty state message: `"No events scheduled yet. Add an event to stay ahead of your week."`.

---

### S3 (FR-3): Set and surface upcoming reminders
As a **working parent who gets caught up finishing work**, I want **clear reminders for upcoming events and important deadlines** so that **I notice personal or group commitments before it is too late to leave**.

Acceptance criteria:
- WHEN the user creates a reminder with a message and reminder date/time (or links it to a task/event), THE SYSTEM SHALL display it in the **Upcoming Reminders** section sorted by soonest first.
- WHEN a reminder is due today or within the next 24 hours, THE SYSTEM SHALL highlight it in the **Coming Up Soon** banner at the top of the screen.
- WHEN the user clicks **Dismiss** or **Done** on a reminder, THE SYSTEM SHALL mark it acknowledged and remove it from active alerts.
- WHEN the user tries to save a reminder without a message or date/time, THE SYSTEM SHALL NOT save it and SHALL show `"Add both a reminder message and a date/time."`.

---

### S4 (FR-4): Capture and organize quick notes
As a **person who normally writes everything in a physical notebook**, I want **a built-in notes section right next to my tasks and calendar** so that **I can jot down details and find them later without switching apps**.

Acceptance criteria:
- WHEN the user enters a note title/body and clicks **Save Note**, THE SYSTEM SHALL save the note with a timestamp and display it in the notes list.
- WHEN the user selects an existing note, edits its text, and saves, THE SYSTEM SHALL update the note content and timestamp.
- WHEN the user clicks **Delete** on a note and confirms, THE SYSTEM SHALL remove the note from the list.
- WHEN the user tries to save a completely empty note, THE SYSTEM SHALL NOT create a blank card and SHALL show `"Write something in your note before saving."`.
