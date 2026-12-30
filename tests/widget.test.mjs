import assert from "node:assert/strict";
import test from "node:test";
import {
  buildWeatherTomorrowUrl,
  computeComfortMetrics,
  computeLocalSunTimes,
  getLocalTomorrowIso,
  parseMetNoTomorrow,
  renderEmbedSnippet,
} from "../src/index.mjs";

test("getLocalTomorrowIso respects destination IANA timezone boundary", () => {
  // 2026-12-30T20:00:00Z is already Dec 31 in Asia/Tokyo (+9) -> tomorrow is 2027-01-01
  const utc = new Date("2026-12-30T20:00:00Z");
  assert.equal(getLocalTomorrowIso("Asia/Tokyo", utc), "2027-01-01");
  // Same instant in America/New_York (-5) is 15:00 Dec 30 -> tomorrow is 2026-12-31
  assert.equal(getLocalTomorrowIso("America/New_York", utc), "2026-12-31");
});

test("computeLocalSunTimes computes realistic Delhi winter sunrise/sunset", () => {
  const sun = computeLocalSunTimes("2026-12-30", 28.6139, 77.209, "Asia/Kolkata");
  assert.match(sun.sunriseClock, /^07:\d{2}$/);
  assert.match(sun.sunsetClock, /^17:\d{2}$/);
  assert.match(sun.daylightLabel, /^10h \d{2}m$/);
});

test("computeComfortMetrics calculates Magnus dew point, Wind Chill, and Heat Index", () => {
  const cold = computeComfortMetrics(4, 70, 20);
  assert.equal(cold.feelsMode, "Wind Chill");
  assert.ok(cold.feelsLikeC < 4);

  const hot = computeComfortMetrics(33, 65, 8);
  assert.equal(hot.feelsMode, "Heat Index");
  assert.ok(hot.feelsLikeC > 33);
  assert.equal(hot.comfortLabel, "Oppressive / Tropical");
});

test("parseMetNoTomorrow extracts tomorrow highs, lows, rain total, and sun windows", () => {
  const sample = {
    properties: {
      meta: { updated_at: "2026-12-30T08:00:00Z" },
      timeseries: [
        {
          time: "2026-12-30T18:00:00Z", // 23:30 IST (today)
          data: { instant: { details: { air_temperature: 14, relative_humidity: 70, wind_speed: 2 } } }
        },
        {
          time: "2026-12-31T03:00:00Z", // 08:30 IST (tomorrow)
          data: {
            instant: { details: { air_temperature: 12.5, relative_humidity: 75, wind_speed: 2.5 } },
            next_1_hours: { summary: { symbol_code: "fair_day" }, details: { precipitation_amount: 0 } }
          }
        },
        {
          time: "2026-12-31T09:00:00Z", // 14:30 IST (tomorrow)
          data: {
            instant: { details: { air_temperature: 22.0, relative_humidity: 45, wind_speed: 4.0 } },
            next_1_hours: { summary: { symbol_code: "lightrain_day" }, details: { precipitation_amount: 1.4 } }
          }
        }
      ]
    }
  };

  const out = parseMetNoTomorrow(sample, {
    timezone: "Asia/Kolkata",
    lat: 28.6139,
    lon: 77.209,
    nowDate: new Date("2026-12-30T10:00:00Z"),
  });

  assert.equal(out.tomorrowDateIso, "2026-12-31");
  assert.equal(out.highC, 22.0);
  assert.equal(out.lowC, 12.5);
  assert.equal(out.precipSumMm, 1.4);
  assert.equal(out.conditionLabel, "Light Rain");
});

test("URL builder and snippet output target weathertomorrow.me cleanly", () => {
  assert.equal(
    buildWeatherTomorrowUrl("india", "manali"),
    "https://weathertomorrow.me/weather-tomorrow/india/manali"
  );
  const html = renderEmbedSnippet({ city: "manali", country: "india", name: "Manali" });
  assert.ok(html.includes("<weather-tomorrow-card"));
  assert.ok(html.includes("weather-tomorrow-card.js"));
});
