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
*(To be completed in Part E using real token counts from `npm run eval`.)*
