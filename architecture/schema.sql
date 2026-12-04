-- LifeSync Planner database schema for Supabase Postgres
-- Matches architecture/erd.md

CREATE TABLE IF NOT EXISTS public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  event_date date NOT NULL,
  start_time time,
  end_time time,
  category text NOT NULL CHECK (category IN ('work', 'home')),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('work', 'home')),
  due_date date,
  due_time time,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  event_id uuid REFERENCES public.calendar_events(id) ON DELETE SET NULL,
  message text NOT NULL,
  remind_at timestamptz NOT NULL,
  category text NOT NULL CHECK (category IN ('work', 'home')),
  dismissed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL DEFAULT 'Untitled Note',
  body text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('work', 'home')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_calendar_events_user_date
  ON public.calendar_events (user_id, event_date);

CREATE INDEX IF NOT EXISTS idx_todos_user_due
  ON public.todos (user_id, due_date);

CREATE INDEX IF NOT EXISTS idx_reminders_user_time
  ON public.reminders (user_id, remind_at);

CREATE INDEX IF NOT EXISTS idx_notes_user_updated
  ON public.notes (user_id, updated_at DESC);
