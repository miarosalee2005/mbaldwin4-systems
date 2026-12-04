import { afterEach, describe, expect, it, vi } from "vitest";
import { parseNwsWeatherPayload } from "./weather";
import { GET } from "@/app/api/weather/route";

describe("NWS weather parser", () => {
  it("extracts only needed daily high/low/label fields from valid NWS response", () => {
    const days = parseNwsWeatherPayload({
      properties: {
        periods: [
          {
            startTime: "2026-12-03T15:00:00-08:00",
            isDaytime: true,
            temperature: 39,
            shortForecast: "Rain And Snow",
          },
          {
            startTime: "2026-12-03T18:00:00-08:00",
            isDaytime: false,
            temperature: 34,
            shortForecast: "Rain And Snow",
          },
          {
            startTime: "2026-12-04T06:00:00-08:00",
            isDaytime: true,
            temperature: 38,
            shortForecast: "Mostly Cloudy",
          },
        ],
      },
    });
    expect(days).toEqual([
      { date: "2026-12-03", maxTempF: 39, minTempF: 34, label: "Snow" },
      { date: "2026-12-04", maxTempF: 38, minTempF: 38, label: "Cloudy" },
    ]);
  });

  it("throws on unexpected payload shape", () => {
    expect(() => parseNwsWeatherPayload({ wrong: true })).toThrow();
    expect(() =>
      parseNwsWeatherPayload({ properties: { periods: [] } })
    ).toThrow();
  });
});

describe("GET /api/weather failure handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("handles upstream API down (502)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Service Down", { status: 503 }))
    );
    const res = await GET();
    expect(res.status).toBe(502);
    const body = (await res.json()) as { error: string };
    expect(body.error).toContain("unavailable");
  });

  it("handles timeout after 5 seconds (504)", async () => {
    const timeoutErr = new Error("The operation timed out");
    timeoutErr.name = "TimeoutError";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(timeoutErr));
    const res = await GET();
    expect(res.status).toBe(504);
    const body = (await res.json()) as { error: string };
    expect(body.error).toContain("timed out after 5 seconds");
  });

  it("handles unexpected JSON shape (502)", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ unexpected: "shape" }), { status: 200 })
        )
    );
    const res = await GET();
    expect(res.status).toBe(502);
    const body = (await res.json()) as { error: string };
    expect(body.error).toContain("unexpected");
  });
});
