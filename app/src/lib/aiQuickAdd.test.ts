import { afterEach, describe, expect, it, vi } from "vitest";
import { AiSchemaError, parseQuickAddOutput } from "./aiQuickAdd";
import { POST } from "@/app/api/ai/quick-add/route";

function makeRequest(body: unknown) {
  return new Request("http://localhost:3000/api/ai/quick-add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Smart Quick-Add Zod validation", () => {
  it("accepts a valid structured planner item", () => {
    const raw = JSON.stringify({
      itemType: "event",
      category: "home",
      title: "Dentist appointment",
      date: "2026-12-15",
      time: "15:00",
      notes: "",
      reason: "Scheduled medical appointment at a specific date and time.",
    });
    const parsed = parseQuickAddOutput(raw);
    expect(parsed.itemType).toBe("event");
    expect(parsed.category).toBe("home");
    expect(parsed.date).toBe("2026-12-15");
    expect(parsed.time).toBe("15:00");
  });

  it("rejects non-JSON model output", () => {
    expect(() => parseQuickAddOutput("Sure! Here is your event.")).toThrow(
      AiSchemaError
    );
  });

  it("rejects output that violates the Zod schema", () => {
    const badType = JSON.stringify({
      itemType: "calendar_invite",
      category: "home",
      title: "Dentist",
      date: "2026-12-15",
      time: "15:00",
      notes: "",
      reason: "Test",
    });
    expect(() => parseQuickAddOutput(badType)).toThrow(AiSchemaError);

    const badDate = JSON.stringify({
      itemType: "todo",
      category: "work",
      title: "Finish slides",
      date: "next Friday",
      time: "",
      notes: "",
      reason: "Test",
    });
    expect(() => parseQuickAddOutput(badDate)).toThrow(AiSchemaError);
  });
});

describe("POST /api/ai/quick-add route", () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
    if (originalModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = originalModel;
    }
  });

  it("returns 400 on blank input", async () => {
    const res = await POST(makeRequest({ text: "   " }));
    expect(res.status).toBe(400);
    const json = (await res.json()) as { error: string };
    expect(json.error).toBeTruthy();
  });

  it("returns 503 when GEMINI_API_KEY is missing", async () => {
    process.env.GEMINI_API_KEY = "";
    const res = await POST(
      makeRequest({ text: "Pick up groceries", todayDate: "2026-12-10" })
    );
    expect(res.status).toBe(503);
    const json = (await res.json()) as { error: string };
    expect(json.error).toContain("GEMINI_API_KEY");
  });

  it("returns 502 when Gemini API fails", async () => {
    process.env.GEMINI_API_KEY = "test-key-not-real";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Upstream error", { status: 500 }))
    );
    const res = await POST(
      makeRequest({ text: "Finish slides", todayDate: "2026-12-10" })
    );
    expect(res.status).toBe(502);
    const json = (await res.json()) as { error: string };
    expect(json.error).toContain("error");
  });

  it("returns 502 when Gemini returns JSON that fails Zod validation", async () => {
    process.env.GEMINI_API_KEY = "test-key-not-real";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: JSON.stringify({ wrong: "fields" }) }],
                },
              },
            ],
          }),
          { status: 200 }
        )
      )
    );
    const res = await POST(
      makeRequest({ text: "Finish slides", todayDate: "2026-12-10" })
    );
    expect(res.status).toBe(502);
    const json = (await res.json()) as { error: string };
    expect(json.error).toContain("expected planner format");
  });

  it("returns 200 with validated structured output on success", async () => {
    process.env.GEMINI_API_KEY = "test-key-not-real";
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        itemType: "todo",
                        category: "work",
                        title: "Finish Q4 budget slides",
                        date: "2026-12-11",
                        time: "",
                        notes: "",
                        reason: "Work task with a deadline.",
                      }),
                    },
                  ],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 250,
              candidatesTokenCount: 45,
              totalTokenCount: 295,
            },
          }),
          { status: 200 }
        )
      )
    );

    const res = await POST(
      makeRequest({
        text: "Finish Q4 budget slides by Friday",
        todayDate: "2026-12-10",
      })
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      result: { itemType: string; category: string; title: string };
      model: string;
    };
    expect(json.model).toBe("gemini-3.5-flash-lite");
    expect(json.result.itemType).toBe("todo");
    expect(json.result.category).toBe("work");
    expect(json.result.title).toBe("Finish Q4 budget slides");
  });
});
