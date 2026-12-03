export type Category = "work" | "home";

export type CategoryFilter = "all" | Category;

export type DrawerTab = "todos" | "reminders" | "notes";

export interface TodoItem {
  id: string;
  title: string;
  category: Category;
  dueDate: string; // YYYY-MM-DD or ""
  dueTime?: string; // HH:MM (5-minute increments) or ""
  completed: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  eventDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM or ""
  endTime: string; // HH:MM or ""
  category: Category;
  notes: string;
  createdAt: string;
}

export interface ReminderItem {
  id: string;
  message: string;
  remindAt: string; // YYYY-MM-DDTHH:MM
  category: Category;
  dismissed: boolean;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  category: Category;
  updatedAt: string;
  createdAt: string;
}

export interface PlannerData {
  todos: TodoItem[];
  events: CalendarEvent[];
  reminders: ReminderItem[];
  notes: NoteItem[];
}
