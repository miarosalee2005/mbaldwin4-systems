"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Category,
  CategoryFilter,
  NoteItem,
  ReminderItem,
  TodoItem,
} from "@/types/planner";
import {
  formatDateTimeLabel,
  formatTime12h,
  getFiveMinuteTimeOptions,
  sortRemindersSoonestFirst,
  toDateKey,
  validateNoteInput,
  validateReminderInput,
  validateTodoInput,
} from "@/lib/planner";
import { Bell, Check, Pencil, Plus, Trash2 } from "lucide-react";

interface PlannerSectionsProps {
  filter: CategoryFilter;
  todos: TodoItem[];
  reminders: ReminderItem[];
  notes: NoteItem[];
  onAddTodo: (todo: Omit<TodoItem, "id" | "createdAt" | "completed">) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onAddReminder: (
    reminder: Omit<ReminderItem, "id" | "createdAt" | "dismissed">
  ) => void;
  onDismissReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onSaveNote: (
    note: { id?: string; title: string; body: string; category: Category }
  ) => void;
  onDeleteNote: (id: string) => void;
}

export default function PlannerSections({
  filter,
  todos,
  reminders,
  notes,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onAddReminder,
  onDismissReminder,
  onDeleteReminder,
  onSaveNote,
  onDeleteNote,
}: PlannerSectionsProps) {
  const defaultCategory: Category = filter === "home" ? "home" : "work";
  const timeOptions = useMemo(() => getFiveMinuteTimeOptions(), []);

  // S1: To-Do form state
  const [todoTitle, setTodoTitle] = useState("");
  const [todoCategory, setTodoCategory] = useState<Category>(defaultCategory);
  const [todoDueDate, setTodoDueDate] = useState(() => toDateKey(new Date()));
  const [todoDueTime, setTodoDueTime] = useState("");
  const [todoError, setTodoError] = useState<string | null>(null);
  const [todoSavedNotice, setTodoSavedNotice] = useState<string | null>(null);

  // S3: Reminder form state (date + 5-minute step time dropdown)
  const [remMessage, setRemMessage] = useState("");
  const [remDate, setRemDate] = useState(() => toDateKey(new Date()));
  const [remTime, setRemTime] = useState("17:00");
  const [remCategory, setRemCategory] = useState<Category>("home");
  const [remError, setRemError] = useState<string | null>(null);
  const [remSavedNotice, setRemSavedNotice] = useState<string | null>(null);

  // S4: Note form state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteCategory, setNoteCategory] = useState<Category>("home");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSavedNotice, setNoteSavedNotice] = useState<string | null>(null);
  const [confirmDeleteNoteId, setConfirmDeleteNoteId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (filter !== "all") {
      setTodoCategory(filter);
      setRemCategory(filter);
      setNoteCategory(filter);
    }
  }, [filter]);

  const openTodoCount = todos.filter((t) => !t.completed).length;
  const activeReminders = sortRemindersSoonestFirst(
    reminders.filter((r) => !r.dismissed)
  );

  function showNotice(
    setter: React.Dispatch<React.SetStateAction<string | null>>,
    msg: string
  ) {
    setter(msg);
    setTimeout(() => setter(null), 2500);
  }

  function handleTodoSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateTodoInput(todoTitle);
    if (err) {
      setTodoError(err);
      return;
    }
    setTodoError(null);
    onAddTodo({
      title: todoTitle.trim(),
      category: todoCategory,
      dueDate: todoDueDate,
      dueTime: todoDueTime,
    });
    setTodoTitle("");
    setTodoDueTime("");
    showNotice(setTodoSavedNotice, "To-do saved!");
  }

  function handleReminderSubmit(e: React.FormEvent) {
    e.preventDefault();
    const combinedRemindAt = remDate && remTime ? `${remDate}T${remTime}` : "";
    const err = validateReminderInput(remMessage, combinedRemindAt);
    if (err) {
      setRemError(err);
      return;
    }
    setRemError(null);
    onAddReminder({
      message: remMessage.trim(),
      remindAt: combinedRemindAt,
      category: remCategory,
    });
    setRemMessage("");
    showNotice(setRemSavedNotice, "Reminder saved!");
  }

  function handleNoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateNoteInput(noteTitle, noteBody);
    if (err) {
      setNoteError(err);
      return;
    }
    setNoteError(null);
    onSaveNote({
      id: editingNoteId ?? undefined,
      title: noteTitle.trim() || "Untitled Note",
      body: noteBody.trim(),
      category: noteCategory,
    });
    setEditingNoteId(null);
    setNoteTitle("");
    setNoteBody("");
    showNotice(setNoteSavedNotice, "Note saved!");
  }

  function startEditNote(note: NoteItem) {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteBody(note.body);
    setNoteCategory(note.category);
    setNoteError(null);
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {/* Separate Section 1: To-Dos (Red on Calendar) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-600" />
            <h2 className="text-base font-bold text-slate-900">
              To-Dos ({openTodoCount})
            </h2>
          </div>
          {todoSavedNotice && (
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
              {todoSavedNotice}
            </span>
          )}
        </div>

        <form onSubmit={handleTodoSubmit} className="mb-4 space-y-2">
          {todoError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {todoError}
            </div>
          )}
          <input
            type="text"
            value={todoTitle}
            onChange={(e) => setTodoTitle(e.target.value)}
            placeholder="Add a task (e.g., Pack lunches)..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={todoCategory}
              onChange={(e) => setTodoCategory(e.target.value as Category)}
              aria-label="Task category"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="work">Work</option>
              <option value="home">Home</option>
            </select>
            <input
              type="date"
              value={todoDueDate}
              onChange={(e) => setTodoDueDate(e.target.value)}
              aria-label="Task due date"
              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-700"
            />
            <select
              value={todoDueTime}
              onChange={(e) => setTodoDueTime(e.target.value)}
              aria-label="Task due time (5-minute intervals)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="">Any time</option>
              {timeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </button>
          </div>
        </form>

        {todos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            No to-dos yet. Add your first task above.
          </p>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-red-100 bg-red-50/40 p-2.5"
              >
                <label className="flex flex-1 cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => onToggleTodo(todo.id)}
                    className="mt-1 h-4 w-4 rounded border-red-300 accent-red-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium ${
                        todo.completed
                          ? "text-slate-400 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {todo.title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          todo.category === "work"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {todo.category === "work" ? "Work" : "Home"}
                      </span>
                      {todo.dueDate && (
                        <span>
                          Due {todo.dueDate}
                          {todo.dueTime ? ` · ${formatTime12h(todo.dueTime)}` : ""}
                        </span>
                      )}
                      {!todo.dueDate && todo.dueTime && (
                        <span>{formatTime12h(todo.dueTime)}</span>
                      )}
                    </div>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={() => onDeleteTodo(todo.id)}
                  className="rounded p-1 text-slate-400 hover:bg-white hover:text-red-600"
                  aria-label={`Delete task ${todo.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Separate Section 2: Reminders (Green on Calendar) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Reminders ({activeReminders.length})
            </h2>
          </div>
          {remSavedNotice && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              {remSavedNotice}
            </span>
          )}
        </div>

        <form onSubmit={handleReminderSubmit} className="mb-4 space-y-2">
          {remError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {remError}
            </div>
          )}
          <input
            type="text"
            value={remMessage}
            onChange={(e) => setRemMessage(e.target.value)}
            placeholder="Reminder (e.g., Leave work by 5:20 PM)..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={remCategory}
              onChange={(e) => setRemCategory(e.target.value as Category)}
              aria-label="Reminder category"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="home">Home</option>
              <option value="work">Work</option>
            </select>
            <input
              type="date"
              value={remDate}
              onChange={(e) => setRemDate(e.target.value)}
              aria-label="Reminder date"
              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-700"
            />
            <select
              value={remTime}
              onChange={(e) => setRemTime(e.target.value)}
              aria-label="Reminder time (5-minute intervals)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="">Select time</option>
              {timeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Bell className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </form>

        {activeReminders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            No active reminders. Set one above so nothing sneaks up on you.
          </p>
        ) : (
          <ul className="space-y-2">
            {activeReminders.map((rem) => (
              <li
                key={rem.id}
                className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {rem.message}
                    </div>
                    <div className="mt-1 text-xs text-emerald-900">
                      {formatDateTimeLabel(rem.remindAt)} ·{" "}
                      {rem.category === "work" ? "Work" : "Home"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDismissReminder(rem.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      <Check className="h-3 w-3" />
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rem.id)}
                      className="rounded p-1 text-slate-400 hover:text-red-600"
                      aria-label={`Delete reminder ${rem.message}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Separate Section 3: Notes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Notes ({notes.length})
          </h2>
          {noteSavedNotice && (
            <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
              {noteSavedNotice}
            </span>
          )}
        </div>

        <form onSubmit={handleNoteSubmit} className="mb-4 space-y-2">
          {noteError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {noteError}
            </div>
          )}
          <input
            type="text"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder="Note title (optional)..."
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
          />
          <textarea
            rows={3}
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Jot down notes from your notebook or week..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={noteCategory}
              onChange={(e) => setNoteCategory(e.target.value as Category)}
              aria-label="Note category"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="home">Home</option>
              <option value="work">Work</option>
            </select>
            <div className="flex gap-2">
              {editingNoteId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoteId(null);
                    setNoteTitle("");
                    setNoteBody("");
                    setNoteError(null);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                {editingNoteId ? "Update Note" : "Save Note"}
              </button>
            </div>
          </div>
        </form>

        {notes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            No notes yet. Capture a quick note above.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {notes.map((note) => (
              <li
                key={note.id}
                className="rounded-xl border border-slate-200 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {note.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {note.category === "work" ? "Work" : "Home"} · Updated{" "}
                      {new Date(note.updatedAt).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditNote(note)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      aria-label={`Edit note ${note.title}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {confirmDeleteNoteId === note.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteNote(note.id);
                            setConfirmDeleteNoteId(null);
                          }}
                          className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteNoteId(null)}
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteNoteId(note.id)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                        aria-label={`Delete note ${note.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {note.body && (
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                    {note.body}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
