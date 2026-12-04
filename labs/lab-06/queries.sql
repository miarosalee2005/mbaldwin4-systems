-- Lab 6 Part C: Five SQL Queries for LifeSync Planner
-- Executed in Supabase SQL Editor with observed results recorded below each query.

-- ============================================================
-- 1. Every row in the main table (calendar_events), newest first
-- ============================================================
SELECT id, title, event_date, start_time, category
FROM public.calendar_events
ORDER BY event_date DESC, start_time DESC;

-- Observed Result (5 rows):
-- | id                                   | title                          | event_date | start_time | category |
-- | a1000000-0000-0000-0000-000000000005 | Dentist Appointment            | 2026-12-05 | 10:30:00   | home     |
-- | a1000000-0000-0000-0000-000000000004 | Kids Soccer Practice           | 2026-12-04 | 16:30:00   | home     |
-- | a1000000-0000-0000-0000-000000000003 | Weekly Community Group Meeting | 2026-12-03 | 18:00:00   | home     |
-- | a1000000-0000-0000-0000-000000000002 | Q4 Budget Review Call          | 2026-12-03 | 14:00:00   | work     |
-- | a1000000-0000-0000-0000-000000000001 | Team Weekly Standup            | 2026-12-01 | 09:00:00   | work     |


-- ============================================================
-- 2. Rows that match a filter (WHERE clause): uncompleted Home to-dos
-- ============================================================
SELECT title, due_date, due_time, completed
FROM public.todos
WHERE category = 'home' AND completed = false
ORDER BY due_date ASC;

-- Observed Result (3 rows):
-- | title                                    | due_date   | due_time | completed |
-- | Pick up groceries for Thursday dinner    | 2026-12-03 | 17:00:00 | false     |
-- | Weekly kitchen and bathroom chore reset  | 2026-12-04 | 18:30:00 | false     |
-- | Drop off library books before closing    | 2026-12-05 | 15:00:00 | false     |


-- ============================================================
-- 3. A join across two tables: reminders linked to their calendar event
-- ============================================================
SELECT
  r.message AS reminder_message,
  r.remind_at,
  e.title AS event_title,
  e.event_date,
  e.start_time
FROM public.reminders r
LEFT JOIN public.calendar_events e ON r.event_id = e.id
ORDER BY r.remind_at ASC;

-- Observed Result (5 rows):
-- | reminder_message                                  | remind_at              | event_title                    | event_date | start_time |
-- | Join Q4 Budget Review Call in 15 minutes          | 2026-12-03 21:45:00+00 | Q4 Budget Review Call          | 2026-12-03 | 14:00:00   |
-- | Wrap up work and leave for Weekly Group Meeting   | 2026-12-04 01:20:00+00 | Weekly Community Group Meeting | 2026-12-03 | 18:00:00   |
-- | Take out recycling bins tonight                   | 2026-12-04 04:00:00+00 | NULL                           | NULL       | NULL       |
-- | Pack soccer gear and snacks before pickup         | 2026-12-04 23:45:00+00 | Kids Soccer Practice           | 2026-12-04 | 16:30:00   |
-- | Bring insurance card to dentist appointment       | 2026-12-05 17:30:00+00 | Dentist Appointment            | 2026-12-05 | 10:30:00   |


-- ============================================================
-- 4. A count grouped by category (GROUP BY) across to-dos
-- ============================================================
SELECT
  category,
  COUNT(*) AS total_todos,
  COUNT(*) FILTER (WHERE completed = false) AS open_todos
FROM public.todos
GROUP BY category
ORDER BY category;

-- Observed Result (2 rows):
-- | category | total_todos | open_todos |
-- | home     | 3           | 3          |
-- | work     | 2           | 1          |


-- ============================================================
-- 5. Question from user interviews (Interview 1 & 2):
-- "What Home & Family events and reminders are coming up so work
--  does not make me miss them, and what should I focus on first?"
-- ============================================================
SELECT
  'Event' AS item_type,
  title AS item,
  event_date::text AS due_on,
  start_time::text AS at_time
FROM public.calendar_events
WHERE category = 'home' AND user_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT
  'Reminder' AS item_type,
  message AS item,
  to_char(remind_at AT TIME ZONE 'America/Los_Angeles', 'YYYY-MM-DD') AS due_on,
  to_char(remind_at AT TIME ZONE 'America/Los_Angeles', 'HH24:MI') AS at_time
FROM public.reminders
WHERE category = 'home' AND dismissed = false AND user_id = '11111111-1111-1111-1111-111111111111'
ORDER BY due_on ASC, at_time ASC;

-- Observed Result (5 rows):
-- | item_type | item                                            | due_on     | at_time  |
-- | Reminder  | Wrap up work and leave for Weekly Group Meeting | 2026-12-03 | 17:20    |
-- | Event     | Weekly Community Group Meeting                  | 2026-12-03 | 18:00:00 |
-- | Reminder  | Take out recycling bins tonight                 | 2026-12-03 | 20:00    |
-- | Reminder  | Pack soccer gear and snacks before pickup       | 2026-12-04 | 15:45    |
-- | Event     | Kids Soccer Practice                            | 2026-12-04 | 16:30:00 |
