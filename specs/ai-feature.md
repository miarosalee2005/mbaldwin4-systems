# AI Feature Spec: Smart Quick-Add (Extract & Classify)

## Overview
**AI Smart Quick-Add** lets a busy working parent or student type or paste one messy sentence—like *"Dentist appointment Tuesday at 3pm"*, *"Finish Q4 slides before Friday"*, or *"Remind me to leave work at 5:20 PM for group meeting"*—into a single input bar at the top of LifeSync Planner. A server-side Next.js route sends that text (plus today's date for resolving words like "tomorrow" or "Tuesday") to Google Gemini (`gemini-3.5-flash-lite`) with a strict JSON schema. The model returns a fixed-shape structured object containing `itemType` (`todo` | `event` | `reminder` | `note` | `off_topic`), `category` (`work` | `home`), `title`, `date` (`YYYY-MM-DD` or `""`), `time` (`HH:MM` or `""`), `notes`, and a short `reason`, which the server validates with Zod before sending back to the browser. LifeSync Planner displays the result in an editable **Review & Edit** card so the user can verify or fix any field and click **Add to Planner** to save it to Supabase. If the model misclassifies an item, guesses the wrong date/category, or fails (missing key, network error, or invalid schema), the app never writes bad data automatically: the user can edit any field in the review card before saving, dismiss it, or use the manual To-Do, Calendar, Reminder, and Note forms right below, and off-topic requests are safely rejected with a clear message.

## Structured Output Schema
| Field | Type | Description |
|---|---|---|
| `itemType` | `"todo" \| "event" \| "reminder" \| "note" \| "off_topic"` | Which section of LifeSync Planner this belongs in, or `"off_topic"` if unrelated to personal/work planning |
| `category` | `"work" \| "home"` | Whether this is a Work or Home & Family item |
| `title` | `string` | Clean, concise title or reminder message (empty string if `off_topic`) |
| `date` | `string` | `YYYY-MM-DD` if a date is stated or implied (e.g., "tomorrow"), otherwise `""` |
| `time` | `string` | 24-hour `HH:MM` if a time is stated, otherwise `""` |
| `notes` | `string` | Extra context (for Note body or Event notes), otherwise `""` |
| `reason` | `string` | One short sentence explaining the classification (or why it was marked `off_topic`) |

## Error & Failure Handling
- **Missing API key:** Server returns HTTP `503` with a plain-language message explaining that AI Quick-Add is not configured on the server; the rest of the planner still works normally.
- **API request failure / timeout:** Server returns HTTP `502` or `504` with a clear retry message.
- **Invalid structured output (Zod validation fails):** Server returns HTTP `502` and does not send malformed data to the browser; user is told the AI returned an unexpected format and can try again or enter the item manually.
- **Off-topic input:** Model returns `itemType: "off_topic"`; the UI shows a helpful notice and does not offer to add it to the planner.
- **Model mistake (wrong type, category, or date):** User sees every extracted field in an editable preview card before saving and can fix any field in one click.

## Cost Estimate
Based on our real eval runs in [specs/ai-eval-results.md](./ai-eval-results.md) (Runs 2 and 3, v2 prompt) using **`gemini-3.5-flash-lite`**:

- **Observed average tokens per call:** ~**590 input tokens** + ~**90 output tokens** (~680 total tokens/call)
- **Published pricing for `gemini-3.5-flash-lite`** (from [Google Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)):
  - **Free Tier:** $0.00 (rate-limited; suitable for development and class demos, though Google may use Free Tier prompts to improve products)
  - **Paid Tier (Standard):** **$0.30 / 1M input tokens** and **$2.50 / 1M output tokens** (prompts are not used to improve Google products)

### Cost Breakdown (Paid Tier)
- **Input cost per call:** `590 / 1,000,000 × $0.30` = **$0.000177**
- **Output cost per call:** `90 / 1,000,000 × $2.50` = **$0.000225**
- **Estimated cost per call:** **$0.000402** (~0.04 cents per call, or ~4 cents per 100 calls)
- **Estimated cost per month (1 user running 20 calls/day = 600 calls/month):**
  - Input: `354,000 tokens × $0.30 / 1M` = $0.1062
  - Output: `54,000 tokens × $2.50 / 1M` = $0.1350
  - **Total per user per month:** **$0.24 / month** (or **$0.00 / month** on the Free Tier)
- **At 100 active users (20 calls/day each = 60,000 calls/month):** ~**$24.12 / month**

### Is it worth it for the user?
Yes. At roughly **$0.24 per month per heavy user** on the paid tier (and free during development), AI Smart Quick-Add delivers strong value for a busy working parent or student who hates switching between forms and tools—turning one quick sentence into a pre-filled calendar event, to-do, reminder, or note in a second. It keeps LifeSync Planner viable as a free app for users (NFR-1) while keeping server costs tiny and predictable, especially paired with a monthly budget/spend cap and a 600-character input limit in `/api/ai/quick-add`.
