"use client";

import React, { useState } from "react";
import {
  CalendarEvent,
  Category,
  ReminderItem,
  TodoItem,
} from "@/types/planner";
import {
  toDateKey,
  validateEventInput,
  validateNoteInput,
  validateReminderInput,
  validateTodoInput,
} from "@/lib/planner";
import { Check, Loader2, Sparkles, X } from "lucide-react";

type EditableItemType = "todo" | "event" | "reminder" | "note";

interface AiDraft {
  itemType: EditableItemType;
  category: Category;
  title: string;
  date: string;
  time: string;
  notes: string;
  reason: string;
}

interface AiApiResponse {
  result?: {
    itemType: EditableItemType | "off_topic";
    category: Category;
    title: string;
    date: string;
    time: string;
    notes: string;
    reason: string;
  };
  model?: string;
  error?: string;
}

interface AiQuickAddCardProps {
  onAddTodo: (
    todo: Omit<TodoItem, "id" | "createdAt" | "completed">
  ) => Promise<void> | void;
  onAddEvent: (
    event: Omit<CalendarEvent, "id" | "createdAt">
  ) => Promise<void> | void;
  onAddReminder: (
    reminder: Omit<ReminderItem, "id" | "createdAt" | "dismissed">
  ) => Promise<void> | void;
  onSaveNote: (note: {
    id?: string;
    title: string;
    body: string;
    category: Category;
  }) => Promise<void> | void;
}

const EXAMPLE_INPUTS = [
  "Dentist appointment Thursday at 3pm",
  "Finish Q4 budget slides before Friday",
  "Remind me to leave work at 5:20 PM for group meeting",
];

const ITEM_TYPE_LABELS: Record<EditableItemType, string> = {
  todo: "To-Do",
  event: "Calendar Event",
  reminder: "Reminder",
  note: "Note",
};

export default function AiQuickAddCard({
  onAddTodo,
  onAddEvent,
  onAddReminder,
  onSaveNote,
}: AiQuickAddCardProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offTopicReason, setOffTopicReason] = useState<string | null>(null);
  const [draft, setDraft] = useState<AiDraft | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) {
      setError("Type a task, event, reminder, or note first.");
      return;
    }

    setLoading(true);
    setError(null);
    setOffTopicReason(null);
    setDraft(null);
    setDraftError(null);
    setSavedNotice(null);

    try {
      const res = await fetch("/api/ai/quick-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          todayDate: toDateKey(new Date()),
        }),
      });

      const json = (await res.json()) as AiApiResponse;

      if (!res.ok || !json.result) {
        setError(
          json.error ??
            "Could not sort your input with AI right now. You can still add items manually below."
        );
        return;
      }

      if (json.result.itemType === "off_topic") {
        setOffTopicReason(
          json.result.reason ||
            "That doesn't look like a task, event, reminder, or note for your planner."
        );
        return;
      }

      const today = toDateKey(new Date());
      setDraft({
        itemType: json.result.itemType,
        category: json.result.category,
        title: json.result.title,
        date:
          json.result.date ||
          (json.result.itemType === "event" ||
          json.result.itemType === "reminder"
            ? today
            : ""),
        time:
          json.result.time ||
          (json.result.itemType === "reminder" ? "09:00" : ""),
        notes: json.result.notes,
        reason: json.result.reason,
      });
    } catch {
      setError(
        "Could not reach the AI Quick-Add server route. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setDraftError(null);

    if (draft.itemType === "todo") {
      const err = validateTodoInput(draft.title);
      if (err) {
        setDraftError(err);
        return;
      }
      setSaving(true);
      try {
        await onAddTodo({
          title: draft.title.trim(),
          category: draft.category,
          dueDate: draft.date,
          dueTime: draft.time,
        });
      } finally {
        setSaving(false);
      }
    } else if (draft.itemType === "event") {
      const err = validateEventInput(draft.title, draft.date);
      if (err) {
        setDraftError(err);
        return;
      }
      setSaving(true);
      try {
        await onAddEvent({
          title: draft.title.trim(),
          eventDate: draft.date,
          startTime: draft.time,
          endTime: "",
          category: draft.category,
          notes: draft.notes.trim(),
        });
      } finally {
        setSaving(false);
      }
    } else if (draft.itemType === "reminder") {
      const combined =
        draft.date && draft.time ? `${draft.date}T${draft.time}` : "";
      const err = validateReminderInput(draft.title, combined);
      if (err) {
        setDraftError(err);
        return;
      }
      setSaving(true);
      try {
        await onAddReminder({
          message: draft.title.trim(),
          remindAt: combined,
          category: draft.category,
        });
      } finally {
        setSaving(false);
      }
    } else {
      const err = validateNoteInput(draft.title, draft.notes);
      if (err) {
        setDraftError(err);
        return;
      }
      setSaving(true);
      try {
        await onSaveNote({
          title: draft.title.trim() || "Untitled Note",
          body: draft.notes.trim(),
          category: draft.category,
        });
      } finally {
        setSaving(false);
      }
    }

    const label = ITEM_TYPE_LABELS[draft.itemType];
    setDraft(null);
    setInputText("");
    setSavedNotice(`Added to ${label}s!`);
    setTimeout(() => setSavedNotice(null), 3000);
  }

  return (
    <section
      aria-label="AI Smart Quick-Add"
      className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/60 p-4 shadow-sm sm:p-5"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              AI Smart Quick-Add
            </h2>
            <p className="text-xs text-slate-600">
              Type one messy thought—AI sorts it into a To-Do, Calendar Event,
              Reminder, or Note for you to review before saving.
            </p>
          </div>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            {savedNotice}
          </span>
        )}
      </div>

      <form
        onSubmit={handleAnalyze}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={loading}
          placeholder="e.g., Soccer practice Thursday 5:30pm, or Send Q4 report to boss by Friday..."
          aria-label="Smart Quick-Add input"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sorting with AI...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Sort with AI
            </>
          )}
        </button>
      </form>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-500">Try:</span>
        {EXAMPLE_INPUTS.map((example) => (
          <button
            key={example}
            type="button"
            disabled={loading}
            onClick={() => {
              setInputText(example);
              setError(null);
              setOffTopicReason(null);
            }}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {offTopicReason && (
        <div
          role="status"
          className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
        >
          <div>
            <span className="font-semibold">Not added to planner: </span>
            {offTopicReason} Smart Quick-Add only turns schedules, tasks,
            reminders, and notes into planner items.
          </div>
          <button
            type="button"
            onClick={() => setOffTopicReason(null)}
            className="rounded p-0.5 text-amber-700 hover:bg-amber-100"
            aria-label="Dismiss off-topic notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {draft && (
        <form
          onSubmit={handleSaveDraft}
          className="mt-3 space-y-3 rounded-xl border border-indigo-200 bg-white p-3.5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                Review AI Suggestion (Edit anything if needed)
              </span>
              <p className="text-xs text-slate-500">{draft.reason}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                setDraftError(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cancel AI suggestion"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {draftError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {draftError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                Planner Section
              </span>
              <select
                value={draft.itemType}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    itemType: e.target.value as EditableItemType,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="todo">To-Do</option>
                <option value="event">Calendar Event</option>
                <option value="reminder">Reminder</option>
                <option value="note">Note</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                Category
              </span>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target.value as Category,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="work">Work</option>
                <option value="home">Home &amp; Family</option>
              </select>
            </label>

            {draft.itemType !== "note" && (
              <>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Date
                  </span>
                  <input
                    type="date"
                    value={draft.date}
                    onChange={(e) =>
                      setDraft({ ...draft, date: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Time (optional)
                  </span>
                  <input
                    type="time"
                    value={draft.time}
                    onChange={(e) =>
                      setDraft({ ...draft, time: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </label>
              </>
            )}
          </div>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-600">
              {draft.itemType === "reminder" ? "Reminder Message" : "Title"}
            </span>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </label>

          {(draft.itemType === "event" || draft.itemType === "note") && (
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                {draft.itemType === "note" ? "Note Body" : "Notes (optional)"}
              </span>
              <textarea
                rows={2}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </label>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                setDraftError(null);
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {saving
                ? "Saving..."
                : `Add to ${ITEM_TYPE_LABELS[draft.itemType]}s`}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
