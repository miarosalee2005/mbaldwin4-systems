# Entity-Relationship Diagram (ERD) — LifeSync Planner

## Mermaid ERD

Every application table includes `user_id` (`uuid`) linking each row to the signed-in Supabase user (`auth.users.id`) who owns it.

```mermaid
erDiagram
  AUTH_USER ||--o{ CALENDAR_EVENT : owns
  AUTH_USER ||--o{ TODO : owns
  AUTH_USER ||--o{ REMINDER : owns
  AUTH_USER ||--o{ NOTE : owns
  CALENDAR_EVENT ||--o{ REMINDER : "triggers (optional)"

  AUTH_USER {
    uuid id PK
    text email
  }

  CALENDAR_EVENT {
    uuid id PK
    uuid user_id FK
    text title
    date event_date
    time start_time
    time end_time
    text category
    text notes
    timestamptz created_at
  }

  TODO {
    uuid id PK
    uuid user_id FK
    text title
    text category
    date due_date
    time due_time
    boolean completed
    timestamptz created_at
  }

  REMINDER {
    uuid id PK
    uuid user_id FK
    uuid event_id FK
    text message
    timestamptz remind_at
    text category
    boolean dismissed
    timestamptz created_at
  }

  NOTE {
    uuid id PK
    uuid user_id FK
    text title
    text body
    text category
    timestamptz updated_at
    timestamptz created_at
  }
```

---

## Normalization Check (1NF, 2NF, 3NF)

1. **First Normal Form (1NF) — Atomic values and unique rows:**
   - **Check:** Every column stores a single atomic value (no comma-separated lists like multiple tasks or multiple reminder times packed into one cell), and every table has a unique `uuid id` primary key.
   - **Result:** Passes 1NF.

2. **Second Normal Form (2NF) — No partial dependencies on a composite key:**
   - **Check:** Every table uses a single-column surrogate primary key (`uuid id`), rather than a multi-column composite key, so no non-key column can depend on only part of a primary key.
   - **Result:** Passes 2NF.

3. **Third Normal Form (3NF) — No transitive dependencies (non-key columns depend only on the PK):**
   - **Problem 1 found:** In an early draft, storing the owner's email or display name directly on `CALENDAR_EVENT`, `TODO`, `REMINDER`, or `NOTE` rows would depend on `user_id`, not on the row's `id`.
   - **Fix 1:** Removed user profile fields from all four planner tables and kept only `user_id` as a foreign-key reference to `AUTH_USER`.
   - **Problem 2 found:** Storing an event's `title` or `event_date` again inside `REMINDER` rows would duplicate `CALENDAR_EVENT` data and cause stale values if an event is rescheduled.
   - **Fix 2:** Replaced duplicated event fields on `REMINDER` with a nullable `event_id` foreign key pointing to `CALENDAR_EVENT`, while keeping `category` constrained to `'work'` or `'home'` for standalone reminders.
