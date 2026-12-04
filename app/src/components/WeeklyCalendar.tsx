"use client";

import React, { useState } from "react";
import {
  CalendarEvent,
  Category,
  CategoryFilter,
  ReminderItem,
  TodoItem,
} from "@/types/planner";
import { DailyForecast } from "@/lib/weather";
import {
  formatTime12h,
  getReminderDateKey,
  getReminderTime24,
  getWeekDays,
  sortEventsChronologically,
  sortRemindersSoonestFirst,
  toDateKey,
  validateEventInput,
} from "@/lib/planner";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";

interface WeeklyCalendarProps {
  events: CalendarEvent[];
  todos: TodoItem[];
  reminders: ReminderItem[];
  filter: CategoryFilter;
  weatherByDate: Record<string, DailyForecast>;
  weatherError: string | null;
  weatherLoading: boolean;
  onRetryWeather: () => void;
  onAddEvent: (event: Omit<CalendarEvent, "id" | "createdAt">) => void;
  onUpdateEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
  onToggleTodo: (id: string) => void;
  onDismissReminder: (id: string) => void;
}

export default function WeeklyCalendar({
  events,
  todos,
  reminders,
  filter,
  weatherByDate,
  weatherError,
  weatherLoading,
  onRetryWeather,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onToggleTodo,
  onDismissReminder,
}: WeeklyCalendarProps) {
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(() => toDateKey(new Date()));
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("");
  const [category, setCategory] = useState<Category>("work");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const weekDays = getWeekDays(anchorDate);
  const weekKeys = new Set(weekDays.map(toDateKey));
  const todayKey = toDateKey(new Date());

  const sortedEvents = sortEventsChronologically(events);
  const weekEvents = sortedEvents.filter((ev) => weekKeys.has(ev.eventDate));
  const activeReminders = sortRemindersSoonestFirst(
    reminders.filter((r) => !r.dismissed)
  );

  const weekStartLabel = weekDays[0].toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const weekEndLabel = weekDays[6].toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  function shiftWeek(deltaDays: number) {
    setAnchorDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + deltaDays);
      return next;
    });
  }

  function openNewModal(defaultDateKey?: string) {
    setEditingId(null);
    setTitle("");
    setEventDate(defaultDateKey ?? todayKey);
    setStartTime("09:00");
    setEndTime("");
    setCategory(filter === "home" ? "home" : "work");
    setNotes("");
    setError(null);
    setModalOpen(true);
  }

  function openEditModal(ev: CalendarEvent) {
    setEditingId(ev.id);
    setTitle(ev.title);
    setEventDate(ev.eventDate);
    setStartTime(ev.startTime);
    setEndTime(ev.endTime);
    setCategory(ev.category);
    setNotes(ev.notes);
    setError(null);
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validateEventInput(title, eventDate);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (editingId) {
      const existing = events.find((ev) => ev.id === editingId);
      onUpdateEvent({
        id: editingId,
        title: title.trim(),
        eventDate,
        startTime,
        endTime,
        category,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      });
    } else {
      onAddEvent({
        title: title.trim(),
        eventDate,
        startTime,
        endTime,
        category,
        notes: notes.trim(),
      });
    }
    setModalOpen(false);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Weekly Calendar ({weekStartLabel} – {weekEndLabel})
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              Work Event
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
              Home Event
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
              <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
              To-Do
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Reminder
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => shiftWeek(-7)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(new Date())}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shiftWeek(7)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            aria-label="Next week"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openNewModal()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      {weatherError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
        >
          <span>{weatherError}</span>
          <button
            type="button"
            onClick={onRetryWeather}
            disabled={weatherLoading}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
          >
            <RefreshCw className="h-3 w-3" />
            Retry Weather
          </button>
        </div>
      )}

      {weekEvents.length === 0 && (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-center text-sm text-slate-600">
          No events scheduled yet. Add an event to stay ahead of your week.
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
        {weekDays.map((day) => {
          const dayKey = toDateKey(day);
          const isToday = dayKey === todayKey;
          const forecast = weatherByDate[dayKey];
          const dayEvents = weekEvents.filter((ev) => ev.eventDate === dayKey);
          const dayTodos = todos.filter((t) => t.dueDate === dayKey);
          const dayReminders = activeReminders.filter(
            (r) => getReminderDateKey(r.remindAt) === dayKey
          );
          const hasAnyDayItems =
            dayEvents.length > 0 ||
            dayTodos.length > 0 ||
            dayReminders.length > 0;

          const weekdayLabel = day.toLocaleDateString("en-US", {
            weekday: "short",
          });
          const dayNum = day.getDate();

          return (
            <div
              key={dayKey}
              className={`flex min-h-[230px] flex-col rounded-xl border p-2.5 ${
                isToday
                  ? "border-teal-500 bg-teal-50/40"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-bold uppercase tracking-wide ${
                      isToday ? "text-teal-800" : "text-slate-600"
                    }`}
                  >
                    {weekdayLabel} {dayNum}
                  </span>
                  {isToday && (
                    <span className="rounded-full bg-teal-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      Today
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openNewModal(dayKey)}
                  className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                  title={`Add event on ${dayKey}`}
                  aria-label={`Add event on ${weekdayLabel} ${dayNum}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {forecast && (
                <div className="mb-2 inline-flex items-center gap-1 text-[11px] font-medium text-sky-800">
                  <CloudSun className="h-3 w-3 shrink-0 text-sky-600" />
                  <span>
                    {forecast.maxTempF}°/{forecast.minTempF}° {forecast.label}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col gap-2">
                {!hasAnyDayItems ? (
                  <p className="text-[11px] text-slate-400">Open</p>
                ) : (
                  <>
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => openEditModal(ev)}
                        className={`group w-full rounded-lg border-l-4 p-2 text-left text-xs shadow-xs transition hover:brightness-95 ${
                          ev.category === "work"
                            ? "border-blue-600 bg-blue-50 text-blue-950"
                            : "border-orange-500 bg-orange-50 text-orange-950"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-slate-600">
                            {formatTime12h(ev.startTime)}
                            {ev.endTime ? ` – ${formatTime12h(ev.endTime)}` : ""}
                          </span>
                          <Pencil className="h-3 w-3 opacity-0 transition group-hover:opacity-70" />
                        </div>
                        <div className="mt-0.5 font-semibold leading-snug">
                          {ev.title}
                        </div>
                        {ev.notes && (
                          <div className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                            {ev.notes}
                          </div>
                        )}
                      </button>
                    ))}

                    {dayReminders.map((rem) => (
                      <div
                        key={rem.id}
                        className="rounded-lg border-l-4 border-emerald-600 bg-emerald-50 p-2 text-xs text-emerald-950 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                            Reminder ·{" "}
                            {formatTime12h(getReminderTime24(rem.remindAt))}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDismissReminder(rem.id)}
                            title="Dismiss reminder"
                            aria-label={`Dismiss reminder ${rem.message}`}
                            className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="mt-0.5 font-semibold leading-snug">
                          {rem.message}
                        </div>
                      </div>
                    ))}

                    {dayTodos.map((todo) => (
                      <label
                        key={todo.id}
                        className="flex cursor-pointer items-start gap-2 rounded-lg border-l-4 border-red-600 bg-red-50 p-2 text-xs text-red-950 shadow-xs"
                      >
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => onToggleTodo(todo.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-red-300 accent-red-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold uppercase tracking-wide text-red-700">
                            To-Do · {todo.category === "work" ? "Work" : "Home"}
                            {todo.dueTime ? ` · ${formatTime12h(todo.dueTime)}` : ""}
                          </div>
                          <div
                            className={`mt-0.5 font-semibold leading-snug ${
                              todo.completed
                                ? "text-red-400 line-through"
                                : "text-red-950"
                            }`}
                          >
                            {todo.title}
                          </div>
                        </div>
                      </label>
                    ))}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? "Edit Event" : "New Event"}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? "Edit Calendar Event" : "Add Calendar Event"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Event title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Weekly Group Meeting"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  >
                    <option value="work">Work</option>
                    <option value="home">Home &amp; Family</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Start time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    End time (optional)
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any helpful context (e.g., Leave work by 5:20 PM)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {editingId ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteEvent(editingId);
                      setModalOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    Save Event
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
