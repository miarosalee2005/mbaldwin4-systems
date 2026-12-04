-- Realistic seed data for LifeSync Planner (5 rows per table)
-- Uses two placeholder owner UUIDs (User A and User B) for pre-auth SQL practice.

INSERT INTO public.calendar_events (id, user_id, title, event_date, start_time, end_time, category, notes)
VALUES
  ('a1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Team Weekly Standup', '2026-12-01', '09:00', '09:30', 'work', 'Review weekly sprint goals'),
  ('a1000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Q4 Budget Review Call', '2026-12-03', '14:00', '15:00', 'work', 'Have expense spreadsheet open'),
  ('a1000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Weekly Community Group Meeting', '2026-12-03', '18:00', '19:30', 'home', 'Leave work by 5:20 PM so you arrive on time'),
  ('a1000000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Kids Soccer Practice', '2026-12-04', '16:30', '17:45', 'home', 'Bring extra water bottles'),
  ('a1000000-0000-0000-0000-000000000005', '22222222-2222-2222-2222-222222222222', 'Dentist Appointment', '2026-12-05', '10:30', '11:30', 'home', 'Downtown dental clinic');

INSERT INTO public.todos (user_id, title, category, due_date, due_time, completed)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Finish slides for Q4 budget review', 'work', '2026-12-03', '13:30', false),
  ('11111111-1111-1111-1111-111111111111', 'Pick up groceries for Thursday dinner', 'home', '2026-12-03', '17:00', false),
  ('11111111-1111-1111-1111-111111111111', 'Weekly kitchen and bathroom chore reset', 'home', '2026-12-04', '18:30', false),
  ('11111111-1111-1111-1111-111111111111', 'Send weekly status email to manager', 'work', '2026-12-02', '16:00', true),
  ('22222222-2222-2222-2222-222222222222', 'Drop off library books before closing', 'home', '2026-12-05', '15:00', false);

INSERT INTO public.reminders (user_id, event_id, message, remind_at, category, dismissed)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'a1000000-0000-0000-0000-000000000003', 'Wrap up work and leave for Weekly Group Meeting', '2026-12-03 17:20:00-08', 'home', false),
  ('11111111-1111-1111-1111-111111111111', 'a1000000-0000-0000-0000-000000000002', 'Join Q4 Budget Review Call in 15 minutes', '2026-12-03 13:45:00-08', 'work', false),
  ('11111111-1111-1111-1111-111111111111', 'a1000000-0000-0000-0000-000000000004', 'Pack soccer gear and snacks before pickup', '2026-12-04 15:45:00-08', 'home', false),
  ('11111111-1111-1111-1111-111111111111', NULL, 'Take out recycling bins tonight', '2026-12-03 20:00:00-08', 'home', false),
  ('22222222-2222-2222-2222-222222222222', 'a1000000-0000-0000-0000-000000000005', 'Bring insurance card to dentist appointment', '2026-12-05 09:30:00-08', 'home', false);

INSERT INTO public.notes (user_id, title, body, category)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Work-to-Home Cutoff Rule', 'Stop starting new work tasks after 5:00 PM on Thursdays so weekly group meetings do not get missed.', 'home'),
  ('11111111-1111-1111-1111-111111111111', 'Group Meeting Snacks', 'Bring sparkling water and paper plates. Confirm carpool for next Thursday.', 'home'),
  ('11111111-1111-1111-1111-111111111111', 'Budget Call Talking Points', 'Highlight Q4 software savings and ask about Q1 contractor timeline.', 'work'),
  ('11111111-1111-1111-1111-111111111111', 'Weekend Household Chores', 'Laundry, vacuum living room, restock pantry snacks for next week.', 'home'),
  ('22222222-2222-2222-2222-222222222222', 'Dentist Follow-up', 'Ask about scheduling next 6-month cleaning for June.', 'home');
