import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import {
  getTodayDateString,
  runSmartQuickAdd,
  SmartQuickAddResponse,
} from "../src/lib/aiQuickAdd";

interface EvalRow {
  id: string;
  input: string;
  expected: string;
  check: string;
}

interface EvalOutcome {
  row: EvalRow;
  actual: string;
  passed: boolean;
  title: string;
  reason: string;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  error?: string;
}

/** Simple RFC-4180 CSV parser supporting quoted fields and escaped quotes. */
function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function loadEvalRows(csvPath: string): EvalRow[] {
  const raw = fs.readFileSync(csvPath, "utf8");
  const table = parseCsv(raw);
  if (table.length < 2) {
    throw new Error(`Eval CSV at ${csvPath} has no data rows.`);
  }
  const headers = table[0].map((h) => h.trim().toLowerCase());
  const idIdx = headers.indexOf("id");
  const inputIdx = headers.indexOf("input");
  const expectedIdx = headers.indexOf("expected");
  const checkIdx = headers.indexOf("check");

  if (idIdx < 0 || inputIdx < 0 || expectedIdx < 0 || checkIdx < 0) {
    throw new Error(
      "Eval CSV must have headers: id,input,expected,check"
    );
  }

  return table.slice(1).map((cols) => ({
    id: (cols[idIdx] ?? "").trim(),
    input: (cols[inputIdx] ?? "").trim(),
    expected: (cols[expectedIdx] ?? "").trim(),
    check: (cols[checkIdx] ?? "").trim(),
  }));
}

function getPromptCommitHash(repoRoot: string): string {
  try {
    const hash = execSync(
      "git log -1 --format=%h -- app/prompts/smart-quick-add.txt",
      { cwd: repoRoot, encoding: "utf8" }
    ).trim();
    const dirty = execSync(
      "git status --porcelain -- app/prompts/smart-quick-add.txt",
      { cwd: repoRoot, encoding: "utf8" }
    ).trim();
    if (!hash) return "uncommitted";
    return dirty ? `${hash} (uncommitted edits)` : hash;
  } catch {
    return "unknown";
  }
}

function formatActual(resp: SmartQuickAddResponse): string {
  if (resp.result.itemType === "off_topic") {
    return "off_topic";
  }
  return `${resp.result.itemType}|${resp.result.category}`;
}

function checkPassed(actual: string, expected: string, check: string): boolean {
  const normActual = actual.trim().toLowerCase();
  const normExpected = expected.trim().toLowerCase();
  if (check.toLowerCase().includes("contains")) {
    return normActual.includes(normExpected);
  }
  return normActual === normExpected;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithRetry(
  text: string,
  todayDate: string
): Promise<SmartQuickAddResponse> {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await runSmartQuickAdd({ text, todayDate });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt < maxAttempts && (msg.includes("429") || msg.includes("503"))) {
        await sleep(2500 * attempt);
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unexpected retry exit");
}

function escapeMdCell(value: string): string {
  return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}

function getRunLabel(): string {
  const idx = process.argv.indexOf("--label");
  if (idx >= 0 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return "Eval Run";
}

async function main() {
  const repoRoot = path.resolve(process.cwd(), "..");
  const csvPath = path.join(repoRoot, "specs", "ai-eval.csv");
  const resultsPath = path.join(repoRoot, "specs", "ai-eval-results.md");

  const rows = loadEvalRows(csvPath);
  const todayDate = getTodayDateString();
  const promptHash = getPromptCommitHash(repoRoot);
  const label = getRunLabel();

  console.log(`\nRunning AI Smart Quick-Add Eval (${rows.length} cases)`);
  console.log(`Date: ${todayDate} | Prompt commit: ${promptHash} | Label: ${label}\n`);

  const outcomes: EvalOutcome[] = [];
  let modelUsed = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  for (const row of rows) {
    try {
      const resp = await runWithRetry(row.input, todayDate);
      modelUsed = resp.model;
      const actual = formatActual(resp);
      const passed = checkPassed(actual, row.expected, row.check);
      outcomes.push({
        row,
        actual,
        passed,
        title: resp.result.title,
        reason: resp.result.reason,
        promptTokens: resp.usage.promptTokens,
        outputTokens: resp.usage.outputTokens,
        totalTokens: resp.usage.totalTokens,
      });
      const badge = passed ? "PASS" : "FAIL";
      console.log(
        `[${badge}] #${row.id} | expected=${row.expected} | actual=${actual} | tokens=${resp.usage.promptTokens}+${resp.usage.outputTokens} | "${row.input.slice(0, 60)}"`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      outcomes.push({
        row,
        actual: "ERROR",
        passed: false,
        title: "",
        reason: "",
        promptTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        error: message,
      });
      console.log(`[FAIL] #${row.id} | ERROR: ${message}`);
    }
    await sleep(300);
  }

  const passedCount = outcomes.filter((o) => o.passed).length;
  const pct = Math.round((passedCount / outcomes.length) * 100);
  const totalPromptTokens = outcomes.reduce((s, o) => s + o.promptTokens, 0);
  const totalOutputTokens = outcomes.reduce((s, o) => s + o.outputTokens, 0);
  const totalTokens = outcomes.reduce((s, o) => s + o.totalTokens, 0);
  const avgPrompt = Math.round(totalPromptTokens / outcomes.length);
  const avgOutput = Math.round(totalOutputTokens / outcomes.length);
  const avgTotal = Math.round(totalTokens / outcomes.length);

  console.log(`\nScore: ${passedCount}/${outcomes.length} (${pct}%)`);
  console.log(
    `Tokens (avg per call): ${avgPrompt} input + ${avgOutput} output = ${avgTotal} total (run total: ${totalTokens})\n`
  );

  const headerIfNew = fs.existsSync(resultsPath)
    ? ""
    : "# AI Smart Quick-Add — Eval Results\n\nEach run evaluates `specs/ai-eval.csv` using the same prompt (`app/prompts/smart-quick-add.txt`) and model as `/api/ai/quick-add`.\n";

  const lines: string[] = [
    "",
    `## ${todayDate} — ${label}`,
    "",
    `- **Score:** ${passedCount}/${outcomes.length} (${pct}%)`,
    `- **Model:** \`${modelUsed}\``,
    `- **Prompt file:** \`app/prompts/smart-quick-add.txt\` (commit \`${promptHash}\`)`,
    `- **Token usage (avg per call):** ${avgPrompt} input + ${avgOutput} output = ${avgTotal} total (${totalTokens} total across ${outcomes.length} cases)`,
    "",
    "| ID | Result | Expected | Actual | Input | Notes / AI Reason |",
    "|---|---|---|---|---|---|",
  ];

  for (const o of outcomes) {
    const status = o.passed ? "PASS" : "FAIL";
    const note = o.error ? `Error: ${o.error}` : o.reason;
    lines.push(
      `| ${o.row.id} | ${status} | \`${escapeMdCell(o.row.expected)}\` | \`${escapeMdCell(o.actual)}\` | ${escapeMdCell(o.row.input)} | ${escapeMdCell(note)} |`
    );
  }
  lines.push("");

  fs.writeFileSync(
    resultsPath,
    (fs.existsSync(resultsPath)
      ? fs.readFileSync(resultsPath, "utf8").trimEnd() + "\n"
      : headerIfNew) + lines.join("\n"),
    "utf8"
  );

  console.log(`Appended results to ${resultsPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
