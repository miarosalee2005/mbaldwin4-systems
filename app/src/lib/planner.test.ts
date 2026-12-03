import { describe, expect, it } from "vitest";
import {
  filterByCategory,
  getComingUpSoonReminders,
  getFiveMinuteTimeOptions,
  getReminderDateKey,
  getReminderTime24,
  getWeekDays,
  sortEventsChronologically,
  toDateKey,
  validateEventInput,
  validateNoteInput,
  validateReminderInput,
  validateTodoInput,
} from "./planner";
import { CalendarEvent, ReminderItem, TodoItem } from "@/types/planner";

describe("Acceptance criteria validation rules (S1-S4)", () => {
  it("S1: rejects blank todo titles with exact error message", () => {
    expect(validateTodoInput("")).toBe("Enter a task title before adding.");
    expect(validateTodoInput("   ")).toBe("Enter a task title before adding.");
    expect(validateTodoInput("Buy groceries")).toBeNull();
  });

  it("S2: rejects events missing title or date", () => {
    expect(validateEventInput("", "2026-12-03")).toBe(
      "Please enter both an event title and a date."
    );
    expect(validateEventInput("Group Meeting", "")).toBe(
      "Please enter both an event title and a date."
    );
    expect(validateEventInput("Group Meeting", "2026-12-03")).toBeNull();
  });

  it("S3: rejects reminders missing message or date/time", () => {
    expect(validateReminderInput("", "2026-12-03T17:20")).toBe(
      "Add both a reminder message and a date/time."
    );
    expect(validateReminderInput("Leave work early", "")).toBe(
      "Add both a reminder message and a date/time."
    );
    expect(validateReminderInput("Leave work early", "2026-12-03T17:20")).toBeNull();
  });

  it("S4: rejects completely empty notes", () => {
    expect(validateNoteInput("", "   ")).toBe(
      "Write something in your note before saving."
    );
    expect(validateNoteInput("Snacks", "")).toBeNull();
    expect(validateNoteInput("", "Bring sparkling water")).toBeNull();
  });
});

describe("Filtering, sorting, and calendar helpers", () => {
  it("filters items by work vs home category", () => {
    const todos: TodoItem[] = [
      {
        id: "1",
        title: "Budget slides",
        category: "work",
        dueDate: "",
        completed: false,
        createdAt: "2026-12-03T10:00:00Z",
      },
      {
        id: "2",
        title: "Trash night",
        category: "home",
        dueDate: "",
        completed: false,
        createdAt: "2026-12-03T10:00:00Z",
      },
    ];
    expect(filterByCategory(todos, "all")).toHaveLength(2);
    expect(filterByCategory(todos, "work").map((t) => t.id)).toEqual(["1"]);
    expect(filterByCategory(todos, "home").map((t) => t.id)).toEqual(["2"]);
  });

  it("sorts calendar events chronologically by date then startTime", () => {
    const events: CalendarEvent[] = [
      {
        id: "late",
        title: "Group Meeting",
        eventDate: "2026-12-03",
        startTime: "18:00",
        endTime: "",
        category: "home",
        notes: "",
        createdAt: "",
      },
      {
        id: "early",
        title: "Standup",
        eventDate: "2026-12-03",
        startTime: "09:00",
        endTime: "",
        category: "work",
        notes: "",
        createdAt: "",
      },
    ];
    expect(sortEventsChronologically(events).map((e) => e.id)).toEqual([
      "early",
      "late",
    ]);
  });

  it("surfaces active reminders due within 24 hours and hides dismissed ones", () => {
    const now = new Date("2026-12-03T14:00:00");
    const reminders: ReminderItem[] = [
      {
        id: "soon",
        message: "Leave for group meeting",
        remindAt: "2026-12-03T17:20",
        category: "home",
        dismissed: false,
        createdAt: "",
      },
      {
        id: "dismissed",
        message: "Already handled",
        remindAt: "2026-12-03T15:00",
        category: "work",
        dismissed: true,
        createdAt: "",
      },
      {
        id: "nextWeek",
        message: "Dentist",
        remindAt: "2026-12-10T09:00",
        category: "home",
        dismissed: false,
        createdAt: "",
      },
    ];
    expect(getComingUpSoonReminders(reminders, now).map((r) => r.id)).toEqual([
      "soon",
    ]);
  });

  it("extracts date key and time from reminder datetime for calendar display", () => {
    expect(getReminderDateKey("2026-12-03T17:20")).toBe("2026-12-03");
    expect(getReminderTime24("2026-12-03T17:20")).toBe("17:20");
  });

  it("returns 7 consecutive days starting on Sunday", () => {
    const days = getWeekDays(new Date("2026-12-03T12:00:00"));
    expect(days).toHaveLength(7);
    expect(toDateKey(days[0])).toBe("2026-11-29");
    expect(toDateKey(days[6])).toBe("2026-12-05");
  });

  it("generates 5-minute increment time options (e.g. 3:15 PM, 3:20 PM)", () => {
    const options = getFiveMinuteTimeOptions();
    expect(options).toHaveLength(288);
    expect(options[0]).toEqual({ value: "00:00", label: "12:00 AM" });
    expect(options).toContainEqual({ value: "15:15", label: "3:15 PM" });
    expect(options).toContainEqual({ value: "15:20", label: "3:20 PM" });
    expect(options[options.length - 1]).toEqual({
      value: "23:55",
      label: "11:55 PM",
    });
  });
});
