"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import AuthCard from "@/components/AuthCard";
import AiQuickAddCard from "@/components/AiQuickAddCard";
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
  EMPTY_PLANNER_DATA,
  filterByCategory,
  formatDateTimeLabel,
  getComingUpSoonReminders,
} from "@/lib/planner";
import { getSupabaseClient } from "@/lib/supabase";
import {
  fetchAllPlannerData,
  mapEventRow,
  mapNoteRow,
  mapReminderRow,
  mapTodoRow,
} from "@/lib/plannerDb";
import { DailyForecast, WeatherResponse } from "@/lib/weather";
import { BellRing, Check, LogOut } from "lucide-react";

export default function HomePage() {
  const [supabase] = useState(() => getSupabaseClient());
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [data, setData] = useState<PlannerData>(EMPTY_PLANNER_DATA);
  const [loadingData, setLoadingData] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const [weatherByDate, setWeatherByDate] = useState<
    Record<string, DailyForecast>
  >({});
  const [weatherLocation, setWeatherLocation] = useState<string | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const loadWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch("/api/weather");
      const json = (await res.json()) as Partial<WeatherResponse> & {
        error?: string;
      };
      if (!res.ok || !Array.isArray(json.days)) {
        setWeatherError(
          json.error ??
            "Weather forecast could not be loaded right now. Your planner still works normally."
        );
        return;
      }
      const mapped: Record<string, DailyForecast> = {};
      for (const day of json.days) {
        mapped[day.date] = day;
      }
      setWeatherByDate(mapped);
      setWeatherLocation(json.location ?? null);
    } catch {
      setWeatherError(
        "Could not reach the weather route. Please check your connection and try again."
      );
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const loadUserPlanner = useCallback(async () => {
    if (!supabase) return;
    setLoadingData(true);
    setDbError(null);
    try {
      const loaded = await fetchAllPlannerData(supabase);
      setData(loaded);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : "Failed to load your planner data."
      );
    } finally {
      setLoadingData(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }

    supabase.auth.getSession().then(({ data: sessionData }) => {
      setSession(sessionData.session);
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setData(EMPTY_PLANNER_DATA);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (session) {
      loadUserPlanner();
      loadWeather();
    }
  }, [session, loadUserPlanner, loadWeather]);

  if (!authChecked) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center justify-center px-4">
        <p className="text-sm text-slate-600">Checking your session...</p>
      </main>
    );
  }

  if (!supabase || !session) {
    return <AuthCard supabase={supabase} onSignedIn={loadUserPlanner} />;
  }

  const userId = session.user.id;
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

  async function handleAddEvent(event: Omit<CalendarEvent, "id" | "createdAt">) {
    if (!supabase) return;
    setDbError(null);
    const { data: inserted, error } = await supabase
      .from("calendar_events")
      .insert({
        user_id: userId,
        title: event.title,
        event_date: event.eventDate,
        start_time: event.startTime || null,
        end_time: event.endTime || null,
        category: event.category,
        notes: event.notes,
      })
      .select()
      .single();

    if (error || !inserted) {
      setDbError(error?.message ?? "Could not save calendar event.");
      return;
    }

    setData((prev) => ({
      ...prev,
      events: [...prev.events, mapEventRow(inserted)],
    }));
    ensureVisibleCategory(event.category);
  }

  async function handleUpdateEvent(updated: CalendarEvent) {
    if (!supabase) return;
    setDbError(null);
    const { data: saved, error } = await supabase
      .from("calendar_events")
      .update({
        title: updated.title,
        event_date: updated.eventDate,
        start_time: updated.startTime || null,
        end_time: updated.endTime || null,
        category: updated.category,
        notes: updated.notes,
      })
      .eq("id", updated.id)
      .select()
      .single();

    if (error || !saved) {
      setDbError(error?.message ?? "Could not update calendar event.");
      return;
    }

    const mapped = mapEventRow(saved);
    setData((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === mapped.id ? mapped : ev)),
    }));
  }

  async function handleDeleteEvent(id: string) {
    if (!supabase) return;
    setDbError(null);
    const { error } = await supabase
      .from("calendar_events")
      .delete()
      .eq("id", id);

    if (error) {
      setDbError(error.message);
      return;
    }

    setData((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id),
    }));
  }

  async function handleAddTodo(
    todo: Omit<TodoItem, "id" | "createdAt" | "completed">
  ) {
    if (!supabase) return;
    setDbError(null);
    const { data: inserted, error } = await supabase
      .from("todos")
      .insert({
        user_id: userId,
        title: todo.title,
        category: todo.category,
        due_date: todo.dueDate || null,
        due_time: todo.dueTime || null,
        completed: false,
      })
      .select()
      .single();

    if (error || !inserted) {
      setDbError(error?.message ?? "Could not save task.");
      return;
    }

    setData((prev) => ({
      ...prev,
      todos: [mapTodoRow(inserted), ...prev.todos],
    }));
    ensureVisibleCategory(todo.category);
  }

  async function handleToggleTodo(id: string) {
    if (!supabase) return;
    const target = data.todos.find((t) => t.id === id);
    if (!target) return;
    setDbError(null);

    const { data: saved, error } = await supabase
      .from("todos")
      .update({ completed: !target.completed })
      .eq("id", id)
      .select()
      .single();

    if (error || !saved) {
      setDbError(error?.message ?? "Could not update task.");
      return;
    }

    const mapped = mapTodoRow(saved);
    setData((prev) => ({
      ...prev,
      todos: prev.todos.map((t) => (t.id === id ? mapped : t)),
    }));
  }

  async function handleDeleteTodo(id: string) {
    if (!supabase) return;
    setDbError(null);
    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) {
      setDbError(error.message);
      return;
    }
    setData((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== id),
    }));
  }

  async function handleAddReminder(
    reminder: Omit<ReminderItem, "id" | "createdAt" | "dismissed">
  ) {
    if (!supabase) return;
    setDbError(null);
    const isoTs = new Date(reminder.remindAt).toISOString();
    const { data: inserted, error } = await supabase
      .from("reminders")
      .insert({
        user_id: userId,
        message: reminder.message,
        remind_at: isoTs,
        category: reminder.category,
        dismissed: false,
      })
      .select()
      .single();

    if (error || !inserted) {
      setDbError(error?.message ?? "Could not save reminder.");
      return;
    }

    setData((prev) => ({
      ...prev,
      reminders: [...prev.reminders, mapReminderRow(inserted)],
    }));
    ensureVisibleCategory(reminder.category);
  }

  async function handleDismissReminder(id: string) {
    if (!supabase) return;
    setDbError(null);
    const { data: saved, error } = await supabase
      .from("reminders")
      .update({ dismissed: true })
      .eq("id", id)
      .select()
      .single();

    if (error || !saved) {
      setDbError(error?.message ?? "Could not dismiss reminder.");
      return;
    }

    const mapped = mapReminderRow(saved);
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? mapped : r)),
    }));
  }

  async function handleDeleteReminder(id: string) {
    if (!supabase) return;
    setDbError(null);
    const { error } = await supabase.from("reminders").delete().eq("id", id);
    if (error) {
      setDbError(error.message);
      return;
    }
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  }

  async function handleSaveNote(note: {
    id?: string;
    title: string;
    body: string;
    category: Category;
  }) {
    if (!supabase) return;
    setDbError(null);
    const now = new Date().toISOString();

    if (note.id) {
      const { data: saved, error } = await supabase
        .from("notes")
        .update({
          title: note.title,
          body: note.body,
          category: note.category,
          updated_at: now,
        })
        .eq("id", note.id)
        .select()
        .single();

      if (error || !saved) {
        setDbError(error?.message ?? "Could not update note.");
        return;
      }

      const mapped = mapNoteRow(saved);
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === mapped.id ? mapped : n)),
      }));
    } else {
      const { data: inserted, error } = await supabase
        .from("notes")
        .insert({
          user_id: userId,
          title: note.title,
          body: note.body,
          category: note.category,
          updated_at: now,
        })
        .select()
        .single();

      if (error || !inserted) {
        setDbError(error?.message ?? "Could not save note.");
        return;
      }

      setData((prev) => ({
        ...prev,
        notes: [mapNoteRow(inserted), ...prev.notes],
      }));
    }
    ensureVisibleCategory(note.category);
  }

  async function handleDeleteNote(id: string) {
    if (!supabase) return;
    setDbError(null);
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) {
      setDbError(error.message);
      return;
    }
    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }

  async function handleSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              LifeSync Planner
            </h1>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">
              Work &amp; Home in One Place
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Signed in as{" "}
            <span className="font-semibold text-slate-800">
              {session.user.email}
            </span>
            {weatherLocation ? ` · Weather: ${weatherLocation}` : ""}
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

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {dbError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          Database error: {dbError}
        </div>
      )}

      {loadingData && (
        <div className="mb-4 text-xs text-slate-500">
          Loading your planner from Supabase...
        </div>
      )}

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
        <AiQuickAddCard
          onAddTodo={handleAddTodo}
          onAddEvent={handleAddEvent}
          onAddReminder={handleAddReminder}
          onSaveNote={handleSaveNote}
        />

        <WeeklyCalendar
          events={filteredEvents}
          todos={filteredTodos}
          reminders={filteredReminders}
          filter={filter}
          weatherByDate={weatherByDate}
          weatherError={weatherError}
          weatherLoading={weatherLoading}
          onRetryWeather={loadWeather}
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
