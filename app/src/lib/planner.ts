import {
  CalendarEvent,
  Category,
  CategoryFilter,
  NoteItem,
  PlannerData,
  ReminderItem,
  TodoItem,
} from "@/types/planner";

export const STORAGE_KEY = "lifesync_planner_v1";

export const EMPTY_PLANNER_DATA: PlannerData = {
  todos: [],
  events: [],
  reminders: [],
  notes: [],
};

/** Format a local Date object as YYYY-MM-DD without UTC timezone drift. */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Parse YYYY-MM-DD into a local Date at midnight. */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Return the 7 Date objects (Sunday-Saturday or Monday-Sunday) for the week containing anchorDate. */
export function getWeekDays(anchorDate: Date): Date[] {
  const start = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate()
  );
  // Start week on Sunday (0)
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export function validateTodoInput(title: string): string | null {
  if (!title.trim()) {
    return "Enter a task title before adding.";
  }
  return null;
}

export function validateEventInput(
  title: string,
  eventDate: string
): string | null {
  if (!title.trim() || !eventDate.trim()) {
    return "Please enter both an event title and a date.";
  }
  return null;
}

export function validateReminderInput(
  message: string,
  remindAt: string
): string | null {
  if (!message.trim() || !remindAt.trim()) {
    return "Add both a reminder message and a date/time.";
  }
  return null;
}

export function validateNoteInput(title: string, body: string): string | null {
  if (!title.trim() && !body.trim()) {
    return "Write something in your note before saving.";
  }
  return null;
}

export function filterByCategory<T extends { category: Category }>(
  items: T[],
  filter: CategoryFilter
): T[] {
  if (filter === "all") return items;
  return items.filter((item) => item.category === filter);
}

export function sortEventsChronologically(
  events: CalendarEvent[]
): CalendarEvent[] {
  return [...events].sort((a, b) => {
    const dateCompare = a.eventDate.localeCompare(b.eventDate);
    if (dateCompare !== 0) return dateCompare;
    return (a.startTime || "99:99").localeCompare(b.startTime || "99:99");
  });
}

export function sortRemindersSoonestFirst(
  reminders: ReminderItem[]
): ReminderItem[] {
  return [...reminders].sort((a, b) => a.remindAt.localeCompare(b.remindAt));
}

/** Extract YYYY-MM-DD from an ISO-local datetime string (YYYY-MM-DDTHH:MM). */
export function getReminderDateKey(remindAt: string): string {
  return remindAt.slice(0, 10);
}

/** Extract HH:MM from an ISO-local datetime string (YYYY-MM-DDTHH:MM). */
export function getReminderTime24(remindAt: string): string {
  const parts = remindAt.split("T");
  return parts[1]?.slice(0, 5) ?? "";
}

/** Return active reminders due within the next 24 hours (including slightly overdue today). */
export function getComingUpSoonReminders(
  reminders: ReminderItem[],
  now: Date = new Date()
): ReminderItem[] {
  const cutoffMs = now.getTime() + 24 * 60 * 60 * 1000;
  const earliestMs = now.getTime() - 12 * 60 * 60 * 1000;
  return sortRemindersSoonestFirst(
    reminders.filter((r) => {
      if (r.dismissed) return false;
      const ms = new Date(r.remindAt).getTime();
      if (Number.isNaN(ms)) return false;
      return ms >= earliestMs && ms <= cutoffMs;
    })
  );
}

export function formatTime12h(time24: string): string {
  if (!time24) return "All day";
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export interface TimeOption {
  value: string;
  label: string;
}

/** Generate 5-minute increment time options (00:00 through 23:55) for To-Dos and Reminders. */
export function getFiveMinuteTimeOptions(): TimeOption[] {
  const options: TimeOption[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 5) {
      const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      options.push({ value, label: formatTime12h(value) });
    }
  }
  return options;
}

export function formatDateTimeLabel(isoLocal: string): string {
  const d = new Date(isoLocal);
  if (Number.isNaN(d.getTime())) return isoLocal;
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function loadPlannerData(): PlannerData {
  if (typeof window === "undefined") return EMPTY_PLANNER_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PLANNER_DATA;
    const parsed = JSON.parse(raw) as Partial<PlannerData>;
    return {
      todos: Array.isArray(parsed.todos) ? parsed.todos : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    };
  } catch {
    return EMPTY_PLANNER_DATA;
  }
}

export function savePlannerData(data: PlannerData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function createSamplePlannerData(anchor: Date = new Date()): PlannerData {
  const days = getWeekDays(anchor);
  const todayKey = toDateKey(anchor);
  const thuKey = toDateKey(days[4] ?? anchor);
  const friKey = toDateKey(days[5] ?? anchor);
  const monKey = toDateKey(days[1] ?? anchor);
  const nowIso = anchor.toISOString();

  const soonDate = new Date(anchor.getTime() + 2 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const soonLocal = `${soonDate.getFullYear()}-${pad(soonDate.getMonth() + 1)}-${pad(soonDate.getDate())}T${pad(soonDate.getHours())}:${pad(soonDate.getMinutes())}`;

  const events: CalendarEvent[] = [
    {
      id: "sample-ev-1",
      title: "Team Check-In",
      eventDate: monKey,
      startTime: "09:00",
      endTime: "09:30",
      category: "work",
      notes: "Weekly priorities sync",
      createdAt: nowIso,
    },
    {
      id: "sample-ev-2",
      title: "Budget Review Call",
      eventDate: todayKey,
      startTime: "14:00",
      endTime: "15:00",
      category: "work",
      notes: "Wrap up slides beforehand",
      createdAt: nowIso,
    },
    {
      id: "sample-ev-3",
      title: "Weekly Group Meeting",
      eventDate: thuKey,
      startTime: "18:00",
      endTime: "19:30",
      category: "home",
      notes: "Leave work by 5:20 PM so you aren't late",
      createdAt: nowIso,
    },
    {
      id: "sample-ev-4",
      title: "Family Soccer Practice",
      eventDate: friKey,
      startTime: "16:30",
      endTime: "17:45",
      category: "home",
      notes: "Bring water bottles",
      createdAt: nowIso,
    },
  ];

  const todos: TodoItem[] = [
    {
      id: "sample-todo-1",
      title: "Finish slides for budget review",
      category: "work",
      dueDate: todayKey,
      completed: false,
      createdAt: nowIso,
    },
    {
      id: "sample-todo-2",
      title: "Pick up groceries for dinner",
      category: "home",
      dueDate: todayKey,
      completed: false,
      createdAt: nowIso,
    },
    {
      id: "sample-todo-3",
      title: "Weekly kitchen & bathroom reset",
      category: "home",
      dueDate: thuKey,
      completed: false,
      createdAt: nowIso,
    },
  ];

  const reminders: ReminderItem[] = [
    {
      id: "sample-rem-1",
      message: "Wrap up work early so you make the Weekly Group Meeting",
      remindAt: soonLocal,
      category: "home",
      dismissed: false,
      createdAt: nowIso,
    },
    {
      id: "sample-rem-2",
      message: "Submit weekly expense report",
      remindAt: `${friKey}T09:30`,
      category: "work",
      dismissed: false,
      createdAt: nowIso,
    },
  ];

  const notes: NoteItem[] = [
    {
      id: "sample-note-1",
      title: "Work-to-Home Cutoff",
      body: "Stop taking on new work tasks after 5:00 PM on Thursdays so personal plans don't get pushed back.",
      category: "home",
      updatedAt: nowIso,
      createdAt: nowIso,
    },
    {
      id: "sample-note-2",
      title: "Group Meeting Items",
      body: "Bring sparkling water and confirm next week's carpool schedule.",
      category: "home",
      updatedAt: nowIso,
      createdAt: nowIso,
    },
  ];

  return { todos, events, reminders, notes };
}
