import { NextResponse } from "next/server";
import { parseNwsWeatherPayload } from "@/lib/weather";

const DEFAULT_WEATHER_URL =
  "https://api.weather.gov/gridpoints/OTX/140,89/forecast";

const TIMEOUT_MS = 5000;

export async function GET() {
  const apiUrl = process.env.WEATHER_API_URL || DEFAULT_WEATHER_URL;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        "User-Agent": "LifeSyncPlanner/1.0 (gonzaga-student-project)",
        Accept: "application/geo+json, application/json",
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            "Weather service is currently unavailable (upstream error). Your planner still works normally.",
        },
        { status: 502 }
      );
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return NextResponse.json(
        {
          error:
            "Weather service returned an unexpected response (invalid JSON).",
        },
        { status: 502 }
      );
    }

    try {
      const days = parseNwsWeatherPayload(payload);
      return NextResponse.json({
        location: "Spokane, WA (NWS)",
        days,
      });
    } catch {
      return NextResponse.json(
        {
          error:
            "Weather service returned an unexpected data format. Forecast is temporarily unavailable.",
        },
        { status: 502 }
      );
    }
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");

    if (isTimeout) {
      return NextResponse.json(
        {
          error:
            "Weather service took too long to respond (timed out after 5 seconds). Please try again.",
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Weather service is unreachable right now. Please try again later.",
      },
      { status: 502 }
    );
  }
}
