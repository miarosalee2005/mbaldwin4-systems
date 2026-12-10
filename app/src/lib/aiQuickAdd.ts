import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const ITEM_TYPES = [
  "todo",
  "event",
  "reminder",
  "note",
  "off_topic",
] as const;

export const CATEGORIES = ["work", "home"] as const;

export const SmartQuickAddSchema = z.object({
  itemType: z.enum(ITEM_TYPES),
  category: z.enum(CATEGORIES),
  title: z.string().max(160),
  date: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Date must be YYYY-MM-DD or empty"),
  time: z
    .string()
    .regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, "Time must be HH:MM (24h) or empty"),
  notes: z.string().max(1000),
  reason: z.string().min(1).max(300),
});

export type SmartQuickAddResult = z.infer<typeof SmartQuickAddSchema>;

export interface TokenUsage {
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface SmartQuickAddResponse {
  result: SmartQuickAddResult;
  model: string;
  usage: TokenUsage;
}

export class AiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiConfigError";
  }
}

export class AiUpstreamError extends Error {
  statusCode?: number;
  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "AiUpstreamError";
    this.statusCode = statusCode;
  }
}

export class AiTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiTimeoutError";
  }
}

export class AiSchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiSchemaError";
  }
}

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 15000;

export const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    itemType: {
      type: "STRING",
      enum: ["todo", "event", "reminder", "note", "off_topic"],
    },
    category: {
      type: "STRING",
      enum: ["work", "home"],
    },
    title: { type: "STRING" },
    date: { type: "STRING" },
    time: { type: "STRING" },
    notes: { type: "STRING" },
    reason: { type: "STRING" },
  },
  required: [
    "itemType",
    "category",
    "title",
    "date",
    "time",
    "notes",
    "reason",
  ],
};

export function getPromptFilePath(): string {
  const inAppDir = path.join(process.cwd(), "prompts", "smart-quick-add.txt");
  if (fs.existsSync(inAppDir)) {
    return inAppDir;
  }
  return path.join(process.cwd(), "app", "prompts", "smart-quick-add.txt");
}

export function loadQuickAddPrompt(todayDate: string): string {
  const promptPath = getPromptFilePath();
  const template = fs.readFileSync(promptPath, "utf8");
  return template.replaceAll("{{TODAY_DATE}}", todayDate);
}

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Parse and validate raw JSON string returned by the model using Zod. */
export function parseQuickAddOutput(rawText: string): SmartQuickAddResult {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new AiSchemaError(
      "The AI returned text that was not valid JSON. Please try again or enter the item manually."
    );
  }

  const validated = SmartQuickAddSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AiSchemaError(
      "The AI response did not match the expected planner format. Please try again or enter the item manually."
    );
  }

  return validated.data;
}

export async function runSmartQuickAdd(options: {
  text: string;
  todayDate?: string;
  apiKey?: string;
  model?: string;
}): Promise<SmartQuickAddResponse> {
  const apiKey = (options.apiKey ?? process.env.GEMINI_API_KEY ?? "").trim();
  const model = (
    options.model ??
    process.env.GEMINI_MODEL ??
    DEFAULT_GEMINI_MODEL
  ).trim();

  if (!apiKey) {
    throw new AiConfigError(
      "AI Smart Quick-Add is not configured on the server (missing GEMINI_API_KEY). You can still add items manually below."
    );
  }

  const todayDate = options.todayDate || getTodayDateString();
  const systemPrompt = loadQuickAddPrompt(todayDate);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: `<user_input>\n${options.text}\n</user_input>` }],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    if (isTimeout) {
      throw new AiTimeoutError(
        "The AI service took too long to respond. Please try again in a moment."
      );
    }
    throw new AiUpstreamError(
      "Could not reach the AI service right now. Please try again or add your item manually."
    );
  }

  if (!response.ok) {
    throw new AiUpstreamError(
      `The AI service returned an error (HTTP ${response.status}). Please try again in a moment or add your item manually.`,
      response.status
    );
  }

  let payload: {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
      totalTokenCount?: number;
    };
  };

  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    throw new AiSchemaError(
      "The AI service returned an unreadable response. Please try again."
    );
  }

  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw new AiSchemaError(
      "The AI returned an empty response. Please try rephrasing or enter the item manually."
    );
  }

  const result = parseQuickAddOutput(rawText);
  const usage: TokenUsage = {
    promptTokens: payload.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: payload.usageMetadata?.candidatesTokenCount ?? 0,
    totalTokens: payload.usageMetadata?.totalTokenCount ?? 0,
  };

  return { result, model, usage };
}
