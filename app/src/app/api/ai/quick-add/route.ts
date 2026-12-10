import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AiConfigError,
  AiSchemaError,
  AiTimeoutError,
  AiUpstreamError,
  runSmartQuickAdd,
} from "@/lib/aiQuickAdd";

const RequestBodySchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Enter a sentence or thought to sort with AI.")
    .max(600, "Please keep your Smart Quick-Add input under 600 characters."),
  todayDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "todayDate must be YYYY-MM-DD")
    .optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body. Expected JSON." },
      { status: 400 }
    );
  }

  const parsed = RequestBodySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Please enter valid text to sort.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  try {
    const { result, model } = await runSmartQuickAdd({
      text: parsed.data.text,
      todayDate: parsed.data.todayDate,
    });
    return NextResponse.json({ result, model });
  } catch (err) {
    if (err instanceof AiConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof AiTimeoutError) {
      return NextResponse.json({ error: err.message }, { status: 504 });
    }
    if (err instanceof AiSchemaError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    if (err instanceof AiUpstreamError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    return NextResponse.json(
      {
        error:
          "Something went wrong while contacting the AI assistant. Your planner still works normally.",
      },
      { status: 500 }
    );
  }
}
