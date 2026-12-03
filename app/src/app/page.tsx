"use client";

import React, { useEffect, useState } from "react";
import WeeklyCalendar from "@/components/WeeklyCalendar";
import PlannerSections from "@/components/PlannerSections";
import {
  CalendarEvent,
  Category,
  CategoryFilter,
  PlannerData,
  ReminderItem,
  TodoItem,
} from "@/types/planner";
import {
  createSamplePlannerData,
  EMPTY_PLANNER_DATA,
  filterByCategory,
  formatDateTimeLabel,
  getComingUpSoonReminders,
  loadPlannerData,
  savePlannerData,
} from "@/lib/planner";
import { BellRing, Check, Sparkles, Trash2 } from "lucide-react";

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function HomePage() {
  const [data, setData] = useState<PlannerData>(EMPTY_PLANNER_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<CategoryFilter>("all");

  useEffect(() => {
    setData(loadPlannerData());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      savePlannerData(data);
    }
  }, [data, hydrated]);

  const comingUpSoon = getComingUpSoonReminders(data.reminders);

  const filteredEvents = filterByCategory(data.events, filter);
  const filteredTodos = filterByCategory(data.todos, filter);
  const filteredReminders = filterByCategory(data.reminders, filter);
  const filteredNotes = filterByCategory(data.notes, filter);

  function ensureVisibleCategory(category: Category) {
    if (filter !== "all" && filter !== category) {
      setFilter("all");
    }
  }

  function handleAddEvent(event: Omit<CalendarEvent, "id" | "createdAt">) {
    const newEvent: CalendarEvent = {
      ...event,
      id: makeId(),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, events: [...prev.events, newEvent] }));
    ensureVisibleCategory(event.category);
  }

  function handleUpdateEvent(updated: CalendarEvent) {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === updated.id ? updated : ev)),
    }));
  }

  function handleDeleteEvent(id: string) {
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id),
    }));
  }

  function handleAddTodo(
    todo: Omit<TodoItem, "id" | "createdAt" | "completed">
  ) {
    const newTodo: TodoItem = {
      ...todo,
      id: makeId(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, todos: [newTodo, ...prev.todos] }));
    ensureVisibleCategory(todo.category);
  }

  function handleToggleTodo(id: string) {
    setData((prev) => ({
      ...prev,
      todos: prev.todos.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }

  function handleDeleteTodo(id: string) {
    setData((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== id),
    }));
  }

  function handleAddReminder(
    reminder: Omit<ReminderItem, "id" | "createdAt" | "dismissed">
  ) {
    const newReminder: ReminderItem = {
      ...reminder,
      id: makeId(),
      dismissed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      reminders: [...prev.reminders, newReminder],
    }));
    ensureVisibleCategory(reminder.category);
  }

  function handleDismissReminder(id: string) {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, dismissed: true } : r
      ),
    }));
  }

  function handleDeleteReminder(id: string) {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  }

  function handleSaveNote(note: {
    id?: string;
    title: string;
    body: string;
    category: Category;
  }) {
    const now = new Date().toISOString();
    if (note.id) {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === note.id
            ? {
                ...n,
                title: note.title,
                body: note.body,
                category: note.category,
                updatedAt: now,
              }
            : n
        ),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        notes: [
          {
            id: makeId(),
            title: note.title,
            body: note.body,
            category: note.category,
            createdAt: now,
            updatedAt: now,
          },
          ...prev.notes,
        ],
      }));
    }
    ensureVisibleCategory(note.category);
  }

  function handleDeleteNote(id: string) {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }

  const hasAnyData =
    data.events.length > 0 ||
    data.todos.length > 0 ||
    data.reminders.length > 0 ||
    data.notes.length > 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            LifeSync Planner
          </h1>
          <p className="text-sm text-slate-600">
            One simple space for your Work &amp; Home calendar, to-dos, reminders, and notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
            role="group"
            aria-label="Filter by Work or Home"
          >
            {(
              [
                ["all", "All"],
                ["work", "Work"],
                ["home", "Home & Family"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === value
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {!hasAnyData ? (
            <button
              type="button"
              onClick={() => setData(createSamplePlannerData())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load Sample Week
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setData(EMPTY_PLANNER_DATA)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Demo Data
            </button>
          )}
        </div>
      </header>

      {comingUpSoon.length > 0 && (
        <section
          aria-label="Coming Up Soon reminders"
          className="mb-5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3"
        >
          <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-900">
            <BellRing className="h-4 w-4 text-emerald-700" />
            Coming Up Soon (Next 24 Hours)
          </div>
          <div className="space-y-2">
            {comingUpSoon.map((rem) => (
              <div
                key={rem.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 px-3 py-2 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {rem.message}
                  </span>{" "}
                  <span className="text-xs text-emerald-900">
                    ({formatDateTimeLabel(rem.remindAt)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDismissReminder(rem.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  <Check className="h-3.5 w-3.5" />
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="space-y-5">
        <WeeklyCalendar
          events={filteredEvents}
          todos={filteredTodos}
          reminders={filteredReminders}
          filter={filter}
          onAddEvent={handleAddEvent}
          onUpdateEvent={handleUpdateEvent}
          onDeleteEvent={handleDeleteEvent}
          onToggleTodo={handleToggleTodo}
          onDismissReminder={handleDismissReminder}
        />

        <PlannerSections
          filter={filter}
          todos={filteredTodos}
          reminders={filteredReminders}
          notes={filteredNotes}
          onAddTodo={handleAddTodo}
          onToggleTodo={handleToggleTodo}
          onDeleteTodo={handleDeleteTodo}
          onAddReminder={handleAddReminder}
          onDismissReminder={handleDismissReminder}
          onDeleteReminder={handleDeleteReminder}
          onSaveNote={handleSaveNote}
          onDeleteNote={handleDeleteNote}
        />
      </div>
    </main>
  );
}
