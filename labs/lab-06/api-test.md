# Lab 6 Part E: External API Failure Testing (`/api/weather` -> National Weather Service)

## 1. Test Cases & Status Codes
*(Observed via browser request to `/api/weather` and unit tests on `app/src/app/api/weather/route.ts`.)*

| Failure Case | How Tested | Status Code (`/api/weather`) | Message Shown to User |
|---|---|---|---|
| **Normal (working)** | Live NWS forecast URL (`api.weather.gov`) | `200` | Daily high/low forecast (e.g., `39°/34° Snow`) displayed on calendar days |
| **API is down** | Wrong NWS endpoint URL (`api.weather.gov/wrong-endpoint-to-test-down`) | `502` | `"Weather service is currently unavailable (upstream error). Your planner still works normally."` |
| **API is slow (> 5s timeout)** | Live timeout against Open-Meteo on campus network + 5s `AbortSignal.timeout(5000)` | `504` | `"Weather service took too long to respond (timed out after 5 seconds). Please try again."` |
| **Unexpected response** | Pointed route to non-weather JSON (`date.nager.at`) + unexpected-payload test | `502` | `"Weather service returned an unexpected data format. Forecast is temporarily unavailable."` |

## 2. Why does the browser never call the external API directly?
I think it would be too complicated for people to see an external api directly than just seeing a bar that says its down for the moment.

*(Technical note: calling from the Next.js server route also keeps any API keys off the browser, avoids CORS errors, lets the server enforce a 5-second timeout, and trims the response down to only the fields the app needs.)*
