/**
 * weather-tomorrow-widget — MIT-licensed local-IANA-timezone tomorrow weather toolkit.
 * Official forecast portal: https://weathertomorrow.me
 */

export const DEFAULT_SITE_ORIGIN = "https://weathertomorrow.me";

export const PRESET_CITIES = [
  { name: "Delhi", slug: "delhi", country: "India", countrySlug: "india", lat: 28.6139, lon: 77.209, timezone: "Asia/Kolkata", unit: "metric" },
  { name: "Mumbai", slug: "mumbai", country: "India", countrySlug: "india", lat: 19.076, lon: 72.8777, timezone: "Asia/Kolkata", unit: "metric" },
  { name: "Bengaluru", slug: "bengaluru", country: "India", countrySlug: "india", lat: 12.9716, lon: 77.5946, timezone: "Asia/Kolkata", unit: "metric" },
  { name: "Manali", slug: "manali", country: "India", countrySlug: "india", lat: 32.2432, lon: 77.1892, timezone: "Asia/Kolkata", unit: "metric" },
  { name: "Goa", slug: "goa", country: "India", countrySlug: "india", lat: 15.2993, lon: 74.124, timezone: "Asia/Kolkata", unit: "metric" },
  { name: "Singapore", slug: "singapore", country: "Singapore", countrySlug: "singapore", lat: 1.3521, lon: 103.8198, timezone: "Asia/Singapore", unit: "metric" },
  { name: "London", slug: "london", country: "United Kingdom", countrySlug: "united-kingdom", lat: 51.5072, lon: -0.1276, timezone: "Europe/London", unit: "metric" },
  { name: "Paris", slug: "paris", country: "France", countrySlug: "france", lat: 48.8566, lon: 2.3522, timezone: "Europe/Paris", unit: "metric" },
  { name: "New York", slug: "new-york", country: "United States", countrySlug: "united-states", lat: 40.7128, lon: -74.006, timezone: "America/New_York", unit: "imperial" },
  { name: "Los Angeles", slug: "los-angeles", country: "United States", countrySlug: "united-states", lat: 34.0522, lon: -118.2437, timezone: "America/Los_Angeles", unit: "imperial" },
  { name: "Tokyo", slug: "tokyo", country: "Japan", countrySlug: "japan", lat: 35.6762, lon: 139.6503, timezone: "Asia/Tokyo", unit: "metric" },
  { name: "Dubai", slug: "dubai", country: "UAE", countrySlug: "united-arab-emirates", lat: 25.2048, lon: 55.2708, timezone: "Asia/Dubai", unit: "metric" },
  { name: "Sydney", slug: "sydney", country: "Australia", countrySlug: "australia", lat: -33.8688, lon: 151.2093, timezone: "Australia/Sydney", unit: "metric" },
  { name: "Toronto", slug: "toronto", country: "Canada", countrySlug: "canada", lat: 43.6532, lon: -79.3832, timezone: "America/Toronto", unit: "metric" },
  { name: "Bangkok", slug: "bangkok", country: "Thailand", countrySlug: "thailand", lat: 13.7563, lon: 100.5018, timezone: "Asia/Bangkok", unit: "metric" }
];

const SYMBOL_LABELS = {
  clearsky: "Sunny & Clear",
  fair: "Mostly Sunny",
  partlycloudy: "Partly Cloudy",
  cloudy: "Overcast",
  fog: "Foggy",
  lightrain: "Light Rain",
  rain: "Moderate Rain",
  heavyrain: "Heavy Rain",
  lightrainshowers: "Passing Showers",
  rainshowers: "Rain Showers",
  heavyrainshowers: "Heavy Showers",
  lightsnow: "Light Snow",
  snow: "Snowfall",
  heavysnow: "Heavy Snow",
  lightsnowshowers: "Snow Showers",
  snowshowers: "Snow Showers",
  heavysnowshowers: "Heavy Snow Showers",
  lightsleet: "Light Sleet",
  sleet: "Sleet",
  heavysleet: "Heavy Sleet"
};

export function describeSymbolCode(symbolCode) {
  if (!symbolCode) return "Variable Clouds";
  const base = String(symbolCode)
    .toLowerCase()
    .replace(/_(day|night|polartwilight)$/i, "");
  if (SYMBOL_LABELS[base]) return SYMBOL_LABELS[base];
  if (base.includes("thunder")) return "Thunderstorms";
  if (base.includes("snow")) return "Snowfall";
  if (base.includes("rain")) return "Rainy";
  return "Variable Clouds";
}

export function getLocalDateParts(utcMs, timezone = "UTC") {
  const safeTz = timezone && timezone !== "auto" ? timezone : "UTC";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(utcMs));
  const map = new Map(parts.map((p) => [p.type, p.value]));
  const y = map.get("year") || "2026";
  const m = map.get("month") || "01";
  const d = map.get("day") || "01";
  const rawHour = Number.parseInt(map.get("hour") || "0", 10);
  const hour24 = Number.isFinite(rawHour) ? rawHour % 24 : 0;
  const dateIso = `${y}-${m}-${d}`;
  return {
    dateIso,
    hour24,
    timeIso: `${dateIso}T${String(hour24).padStart(2, "0")}:00`
  };
}

/**
 * Resolve "tomorrow" (`YYYY-MM-DD`) in the destination city's official IANA timezone.
 */
export function getLocalTomorrowIso(timezone = "UTC", nowDate = new Date()) {
  const { dateIso } = getLocalDateParts(nowDate.getTime(), timezone);
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

export function getTimezoneOffsetHours(dateIso, timezone = "UTC") {
  const safeTz = timezone && timezone !== "auto" ? timezone : "UTC";
  const probe = new Date(`${dateIso}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(probe);
  const map = new Map(parts.map((p) => [p.type, p.value]));
  const localMs = Date.UTC(
    Number(map.get("year")),
    Number(map.get("month")) - 1,
    Number(map.get("day")),
    Number(map.get("hour")) % 24,
    Number(map.get("minute"))
  );
  return (localMs - probe.getTime()) / 3600000;
}

/**
 * Compute sunrise, sunset, and daylight length in local destination time using NOAA solar equations.
 */
export function computeLocalSunTimes(dateIso, lat, lon, timezone = "UTC") {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const startOfYear = new Date(Date.UTC(y, 0, 0));
  const dayOfYear = Math.round((dt.getTime() - startOfYear.getTime()) / 86400000);
  const tzOffset = getTimezoneOffsetHours(dateIso, timezone);

  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = Math.max(-89, Math.min(89, lat)) * deg2rad;
  const cosHa =
    Math.cos(90.833 * deg2rad) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);

  if (cosHa >= 1 || cosHa <= -1) {
    return { sunriseClock: "--:--", sunsetClock: "--:--", daylightLabel: "Polar Extreme" };
  }

  const haDeg = Math.acos(cosHa) * rad2deg;
  const formatClock = (utcMin) => {
    const localMin = ((utcMin + tzOffset * 60) % 1440 + 1440) % 1440;
    const hr = Math.floor(localMin / 60);
    const min = Math.floor(localMin % 60);
    return {
      clock: `${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")}`,
      localMin
    };
  };

  const sr = formatClock(720 - 4 * (lon + haDeg) - eqTime);
  const ss = formatClock(720 - 4 * (lon - haDeg) - eqTime);
  const diffMin = Math.max(0, Math.round(ss.localMin - sr.localMin));
  return {
    sunriseClock: sr.clock,
    sunsetClock: ss.clock,
    daylightLabel: `${Math.floor(diffMin / 60)}h ${String(diffMin % 60).padStart(2, "0")}m`
  };
}

/**
 * Magnus dew point, NOAA Wind Chill / Heat Index, and dressing hint.
 */
export function computeComfortMetrics(tempC, humidityPct, windKmh) {
  const rh = Math.max(1, Math.min(100, humidityPct));
  const a = 17.625;
  const b = 243.04;
  const gamma = Math.log(rh / 100) + (a * tempC) / (b + tempC);
  const dewPointC = Number(((b * gamma) / (a - gamma)).toFixed(1));

  let comfortLabel = "Comfortable";
  if (dewPointC < 10) comfortLabel = "Dry & Crisp";
  else if (dewPointC >= 21.5) comfortLabel = "Oppressive / Tropical";
  else if (dewPointC >= 18.5) comfortLabel = "Muggy & Humid";
  else if (dewPointC >= 15.5) comfortLabel = "Noticeably Sticky";

  const tempF = (tempC * 9) / 5 + 32;
  const windMph = windKmh * 0.621371;
  let feelsLikeC = Number(tempC.toFixed(1));
  let feelsMode = "Ambient";

  if (tempC <= 10 && windKmh >= 4.8) {
    const wcF =
      35.74 +
      0.6215 * tempF -
      35.75 * Math.pow(windMph, 0.16) +
      0.4275 * tempF * Math.pow(windMph, 0.16);
    feelsLikeC = Number((((wcF - 32) * 5) / 9).toFixed(1));
    feelsMode = "Wind Chill";
  } else if (tempF >= 80 && rh >= 40) {
    const hiF =
      -42.379 +
      2.04901523 * tempF +
      10.14333127 * rh -
      0.22475541 * tempF * rh -
      0.00683783 * tempF * tempF -
      0.05481717 * rh * rh +
      0.00122874 * tempF * tempF * rh +
      0.00085282 * tempF * rh * rh -
      0.00000199 * tempF * tempF * rh * rh;
    feelsLikeC = Number((((hiF - 32) * 5) / 9).toFixed(1));
    feelsMode = "Heat Index";
  }

  let outfitHint = "Light long-sleeve or t-shirt with an optional light layer.";
  if (tempC <= 5) outfitHint = "Insulated winter coat, warm base layer & gloves.";
  else if (tempC <= 12) outfitHint = "Medium jacket or wool sweater layered for chill.";
  else if (tempC <= 19) outfitHint = "Long sleeves paired with a light windbreaker.";
  else if (tempC >= 28) outfitHint = "Breathable cotton/linen wear, hat & hydration.";

  return { dewPointC, comfortLabel, feelsLikeC, feelsMode, outfitHint };
}

export function buildWeatherTomorrowUrl(
  countrySlug,
  citySlug,
  baseUrl = DEFAULT_SITE_ORIGIN
) {
  const cleanBase = String(baseUrl || DEFAULT_SITE_ORIGIN).replace(/\/+$/, "");
  if (!countrySlug || !citySlug) return cleanBase;
  const c = String(countrySlug).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const s = String(citySlug).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  return `${cleanBase}/weather-tomorrow/${c}/${s}`;
}

export function parseMetNoTomorrow(payload, options = {}) {
  const {
    timezone = "UTC",
    lat = 0,
    lon = 0,
    nowDate = new Date()
  } = options;

  const series = payload?.properties?.timeseries;
  if (!Array.isArray(series) || !series.length) {
    throw new Error("Invalid MET Norway Locationforecast payload");
  }

  const tomorrowIso = getLocalTomorrowIso(timezone, nowDate);
  const points = [];

  for (const item of series) {
    const utcMs = Date.parse(item.time);
    const det = item.data?.instant?.details;
    if (!Number.isFinite(utcMs) || !det) continue;
    const local = getLocalDateParts(utcMs, timezone);
    if (local.dateIso !== tomorrowIso) continue;

    const precipMm =
      item.data?.next_1_hours?.details?.precipitation_amount ??
      (item.data?.next_6_hours?.details?.precipitation_amount !== undefined
        ? Number((item.data.next_6_hours.details.precipitation_amount / 6).toFixed(2))
        : 0);

    const symbolCode =
      item.data?.next_1_hours?.summary?.symbol_code ||
      item.data?.next_6_hours?.summary?.symbol_code ||
      item.data?.next_12_hours?.summary?.symbol_code ||
      "partlycloudy";

    points.push({
      hour24: local.hour24,
      tempC: det.air_temperature ?? 15,
      humidityPct: det.relative_humidity ?? 60,
      windKmh: Number(((det.wind_speed ?? 2) * 3.6).toFixed(1)),
      pressureHpa: det.air_pressure_at_sea_level ?? 1013,
      cloudPct: det.cloud_area_fraction ?? 25,
      precipMm,
      symbolCode
    });
  }

  if (!points.length) {
    throw new Error(`No timeseries points matched tomorrow (${tomorrowIso}) in ${timezone}`);
  }

  const highC = Number(Math.max(...points.map((p) => p.tempC)).toFixed(1));
  const lowC = Number(Math.min(...points.map((p) => p.tempC)).toFixed(1));
  const precipSumMm = Number(
    points.reduce((sum, p) => sum + p.precipMm, 0).toFixed(1)
  );
  const windMaxKmh = Number(
    Math.max(...points.map((p) => p.windKmh)).toFixed(1)
  );
  const avgHumidityPct = Math.round(
    points.reduce((sum, p) => sum + p.humidityPct, 0) / points.length
  );

  const wetPt = points.find((p) => p.precipMm > 0 || /rain|snow|sleet|thunder/i.test(p.symbolCode));
  const middayPt = points[Math.floor(points.length / 2)];
  const repSymbol = wetPt ? wetPt.symbolCode : middayPt.symbolCode;

  const sun = computeLocalSunTimes(tomorrowIso, lat, lon, timezone);
  const comfort = computeComfortMetrics(highC, avgHumidityPct, windMaxKmh);

  return {
    tomorrowDateIso: tomorrowIso,
    timezone,
    highC,
    lowC,
    precipSumMm,
    windMaxKmh,
    avgHumidityPct,
    conditionLabel: describeSymbolCode(repSymbol),
    sun,
    comfort,
    updatedAtIso: payload.properties?.meta?.updated_at || new Date().toISOString()
  };
}

export async function fetchMetNoTomorrow({
  lat,
  lon,
  timezone = "UTC",
  userAgent
}) {
  const headers = { Accept: "application/json" };
  if (userAgent) headers["User-Agent"] = userAgent;

  const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${Number(lat).toFixed(4)}&lon=${Number(lon).toFixed(4)}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`MET Norway API returned HTTP ${res.status}`);
  }
  const json = await res.json();
  return parseMetNoTomorrow(json, { timezone, lat, lon });
}

export function renderEmbedSnippet({
  city = "delhi",
  country = "india",
  name = "Delhi",
  lat = 28.6139,
  lon = 77.209,
  timezone = "Asia/Kolkata",
  theme = "light",
  unit = "metric"
} = {}) {
  const scriptUrl =
    "https://cdn.jsdelivr.net/gh/sunnyprence1-ux/weather-tomorrow-widget@main/dist/weather-tomorrow-card.js";
  return `<weather-tomorrow-card
  city="${city}"
  country="${country}"
  name="${name}"
  lat="${lat}"
  lon="${lon}"
  timezone="${timezone}"
  theme="${theme}"
  unit="${unit}">
</weather-tomorrow-card>
<script type="module" src="${scriptUrl}"></script>`;
}
