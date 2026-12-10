# AI Smart Quick-Add — Eval Results

Each run evaluates `specs/ai-eval.csv` using the same prompt (`app/prompts/smart-quick-add.txt`) and model as `/api/ai/quick-add`.

## 2026-12-10 — Run 1: Baseline (v1 prompt)

- **Score:** 8/10 (80%)
- **Model:** `gemini-3.5-flash-lite`
- **Prompt file:** `app/prompts/smart-quick-add.txt` (commit `ec15cbf`)
- **Token usage (avg per call):** 532 input + 92 output = 624 total (6242 total across 10 cases)

| ID | Result | Expected | Actual | Input | Notes / AI Reason |
|---|---|---|---|---|---|
| 1 | PASS | `event\|home` | `event\|home` | Dentist appointment Tuesday at 3pm | This is a scheduled medical appointment occurring on a specific date and time, categorized under home/health. |
| 2 | PASS | `todo\|work` | `todo\|work` | Finish Q4 budget slides for my manager by Friday | This is a work-related task that needs to be completed by a specific deadline. |
| 3 | FAIL | `reminder\|home` | `reminder\|work` | Remind me to leave work at 5:20 PM for the weekly group meeting | This is an explicit alert prompt for a specific time regarding a work-related task, so it is classified as a work reminder. |
| 4 | PASS | `note\|home` | `note\|home` | Wifi password for the cabin is PineTree44 and lockbox code is 8192 | This is reference information to keep for a trip without a concrete action or scheduled slot. |
| 5 | PASS | `todo\|home` | `todo\|home` | groceries | Groceries is a standard household task classified as a home todo item. |
| 6 | PASS | `event\|home` | `event\|home` | dntist apointment thursdy 230pm | This is a scheduled health appointment occurring on a specific date and time. |
| 7 | FAIL | `event\|home` | `event\|work` | Weekly group meeting Thursday evening at 6pm — I keep getting stuck finishing work late and missing it | This is a scheduled work meeting occurring at a specific date and time. |
| 8 | PASS | `todo\|work` | `todo\|work` | Before tomorrow afternoon I really need to email the client the revised invoice, double check the spreadsheet totals, and update the slide deck before our 4pm call | The input lists multiple action items and tasks related to work that need to be completed by a specific time. |
| 9 | PASS | `todo\|work` | `todo\|work` | Systems Analysis lab due Thursday before class | This is a coursework assignment with a specific deadline, falling under the work category as it relates to academic studies. |
| 10 | PASS | `reminder\|home` | `reminder\|home` | Don't forget to pack lunches tonight at 8pm | The text explicitly asks to be reminded to do a household task at a specific time. |
