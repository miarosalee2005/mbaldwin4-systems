import { SupabaseClient } from "@supabase/supabase-js";
import {
  CalendarEvent,
  Category,
  NoteItem,
  PlannerData,
  ReminderItem,
  TodoItem,
} from "@/types/planner";

interface DbEventRow {
  id: string;
  user_id: string;
  title: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  category: Category;
  notes: string;
  created_at: string;
}

interface DbTodoRow {
  id: string;
  user_id: string;
  title: string;
  category: Category;
  due_date: string | null;
  due_time: string | null;
  completed: boolean;
  created_at: string;
}

interface DbReminderRow {
  id: string;
  user_id: string;
  event_id: string | null;
  message: string;
  remind_at: string;
  category: Category;
  dismissed: boolean;
  created_at: string;
}

interface DbNoteRow {
  id: string;
  user_id: string;
  title: string;
  body: string;
  category: Category;
  updated_at: string;
  created_at: string;
}

function toHHMM(timeVal: string | null): string {
  return timeVal ? timeVal.slice(0, 5) : "";
}

function toLocalInputIso(isoTs: string): string {
  const d = new Date(isoTs);
  if (Number.isNaN(d.getTime())) return isoTs;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function mapEventRow(row: DbEventRow): CalendarEvent {
  return {
    id: row.id,
    title: row.title,
    eventDate: row.event_date,
    startTime: toHHMM(row.start_time),
    endTime: toHHMM(row.end_time),
    category: row.category,
    notes: row.notes ?? "",
    createdAt: row.created_at,
  };
}

export function mapTodoRow(row: DbTodoRow): TodoItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    dueDate: row.due_date ?? "",
    dueTime: toHHMM(row.due_time),
    completed: row.completed,
    createdAt: row.created_at,
  };
}

export function mapReminderRow(row: DbReminderRow): ReminderItem {
  return {
    id: row.id,
    message: row.message,
    remindAt: toLocalInputIso(row.remind_at),
    category: row.category,
    dismissed: row.dismissed,
    createdAt: row.created_at,
  };
}

export function mapNoteRow(row: DbNoteRow): NoteItem {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    category: row.category,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

export async function fetchAllPlannerData(
  supabase: SupabaseClient
): Promise<PlannerData> {
  const [eventsRes, todosRes, remindersRes, notesRes] = await Promise.all([
    supabase
      .from("calendar_events")
      .select("*")
      .order("event_date", { ascending: true }),
    supabase
      .from("todos")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("reminders")
      .select("*")
      .order("remind_at", { ascending: true }),
    supabase
      .from("notes")
      .select("*")
      .order("updated_at", { ascending: false }),
  ]);

  const firstError =
    eventsRes.error ?? todosRes.error ?? remindersRes.error ?? notesRes.error;
  if (firstError) {
    throw new Error(firstError.message);
  }

  return {
    events: ((eventsRes.data ?? []) as DbEventRow[]).map(mapEventRow),
    todos: ((todosRes.data ?? []) as DbTodoRow[]).map(mapTodoRow),
    reminders: ((remindersRes.data ?? []) as DbReminderRow[]).map(mapReminderRow),
    notes: ((notesRes.data ?? []) as DbNoteRow[]).map(mapNoteRow),
  };
}
