export interface DailyForecast {
  date: string; // YYYY-MM-DD
  maxTempF: number;
  minTempF: number;
  label: string;
}

export interface WeatherResponse {
  location: string;
  days: DailyForecast[];
}

function summarizeForecastLabel(shortForecast: string): string {
  const lower = shortForecast.toLowerCase();
  if (lower.includes("snow")) return "Snow";
  if (lower.includes("thunder") || lower.includes("storm")) return "Storm";
  if (lower.includes("rain") || lower.includes("shower")) return "Rain";
  if (lower.includes("fog")) return "Fog";
  if (lower.includes("cloud")) return "Cloudy";
  if (lower.includes("sunny") || lower.includes("clear")) return "Clear";
  return shortForecast.split(" ").slice(0, 2).join(" ");
}

/**
 * Validate and extract only the daily high/low/label fields needed from
 * the National Weather Service (api.weather.gov) forecast JSON.
 */
export function parseNwsWeatherPayload(raw: unknown): DailyForecast[] {
  if (!raw || typeof raw !== "object") {
    throw new Error("Unexpected weather payload: expected an object.");
  }

  const properties = (raw as { properties?: unknown }).properties;
  if (!properties || typeof properties !== "object") {
    throw new Error("Unexpected weather payload: missing properties.");
  }

  const periods = (properties as { periods?: unknown }).periods;
  if (!Array.isArray(periods) || periods.length === 0) {
    throw new Error("Unexpected weather payload: missing forecast periods.");
  }

  const byDate = new Map<
    string,
    { temps: number[]; dayLabel?: string; fallbackLabel?: string }
  >();

  for (const period of periods) {
    if (!period || typeof period !== "object") {
      throw new Error("Unexpected weather payload: invalid period entry.");
    }
    const { startTime, temperature, shortForecast, isDaytime } = period as {
      startTime?: unknown;
      temperature?: unknown;
      shortForecast?: unknown;
      isDaytime?: unknown;
    };

    if (
      typeof startTime !== "string" ||
      startTime.length < 10 ||
      typeof temperature !== "number" ||
      typeof shortForecast !== "string"
    ) {
      throw new Error("Unexpected weather payload: invalid period fields.");
    }

    const date = startTime.slice(0, 10);
    const existing = byDate.get(date) ?? { temps: [] };
    existing.temps.push(temperature);
    if (isDaytime === true && !existing.dayLabel) {
      existing.dayLabel = summarizeForecastLabel(shortForecast);
    }
    if (!existing.fallbackLabel) {
      existing.fallbackLabel = summarizeForecastLabel(shortForecast);
    }
    byDate.set(date, existing);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 7)
    .map(([date, info]) => ({
      date,
      maxTempF: Math.round(Math.max(...info.temps)),
      minTempF: Math.round(Math.min(...info.temps)),
      label: info.dayLabel ?? info.fallbackLabel ?? "Mixed",
    }));
}
