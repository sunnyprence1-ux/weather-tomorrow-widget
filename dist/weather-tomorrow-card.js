/**
 * Standalone embeddable <weather-tomorrow-card> Web Component (MIT License).
 * Data source: MET Norway Locationforecast 2.0 (CC BY 4.0)
 * Full hourly forecast & travel guides: https://weathertomorrow.me
 */

const PRESETS = {
  delhi: { name: "Delhi", country: "india", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata", unit: "metric" },
  mumbai: { name: "Mumbai", country: "india", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata", unit: "metric" },
  bengaluru: { name: "Bengaluru", country: "india", lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata", unit: "metric" },
  manali: { name: "Manali", country: "india", lat: 32.2432, lon: 77.1892, tz: "Asia/Kolkata", unit: "metric" },
  goa: { name: "Goa", country: "india", lat: 15.2993, lon: 74.124, tz: "Asia/Kolkata", unit: "metric" },
  singapore: { name: "Singapore", country: "singapore", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore", unit: "metric" },
  london: { name: "London", country: "united-kingdom", lat: 51.5072, lon: -0.1276, tz: "Europe/London", unit: "metric" },
  paris: { name: "Paris", country: "france", lat: 48.8566, lon: 2.3522, tz: "Europe/Paris", unit: "metric" },
  "new-york": { name: "New York", country: "united-states", lat: 40.7128, lon: -74.006, tz: "America/New_York", unit: "imperial" },
  "los-angeles": { name: "Los Angeles", country: "united-states", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles", unit: "imperial" },
  tokyo: { name: "Tokyo", country: "japan", lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo", unit: "metric" },
  dubai: { name: "Dubai", country: "united-arab-emirates", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai", unit: "metric" },
  sydney: { name: "Sydney", country: "australia", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney", unit: "metric" },
  toronto: { name: "Toronto", country: "canada", lat: 43.6532, lon: -79.3832, tz: "America/Toronto", unit: "metric" },
  bangkok: { name: "Bangkok", country: "thailand", lat: 13.7563, lon: 100.5018, tz: "Asia/Bangkok", unit: "metric" }
};

function fmtTemp(c, unit) {
  return unit === "imperial" ? `${Math.round((c * 9) / 5 + 32)}°F` : `${Math.round(c)}°C`;
}

function fmtWind(kmh, unit) {
  return unit === "imperial" ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;
}

function localTomorrowIso(tz) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const m = new Map(parts.map((p) => [p.type, p.value]));
  const dt = new Date(Date.UTC(Number(m.get("year")), Number(m.get("month")) - 1, Number(m.get("day")) + 1));
  return dt.toISOString().slice(0, 10);
}

function localDateOf(utcIso, tz) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date(utcIso));
}

function labelFromSymbol(sym) {
  if (!sym) return "Variable Clouds";
  const s = sym.toLowerCase().replace(/_(day|night|polartwilight)$/, "");
  if (s.includes("thunder")) return "Thunderstorms";
  if (s.includes("snow")) return "Snowfall";
  if (s.includes("sleet")) return "Sleet";
  if (s.includes("rain")) return "Rain Showers";
  if (s === "fog") return "Fog / Mist";
  if (s === "cloudy") return "Overcast";
  if (s === "partlycloudy") return "Partly Cloudy";
  if (s === "fair") return "Mostly Sunny";
  if (s === "clearsky") return "Sunny & Clear";
  return "Variable Conditions";
}

function esc(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

export class WeatherTomorrowCard extends HTMLElement {
  static get observedAttributes() {
    return ["city", "country", "name", "lat", "lon", "timezone", "theme", "unit"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  async render() {
    const cityKey = (this.getAttribute("city") || "delhi").toLowerCase();
    const preset = PRESETS[cityKey] || PRESETS.delhi;
    const country = this.getAttribute("country") || preset.country;
    const name = this.getAttribute("name") || preset.name;
    const lat = Number(this.getAttribute("lat") || preset.lat);
    const lon = Number(this.getAttribute("lon") || preset.lon);
    const tz = this.getAttribute("timezone") || preset.tz;
    const theme = this.getAttribute("theme") === "dark" ? "dark" : "light";
    const unit = this.getAttribute("unit") || preset.unit || "metric";
    const href = `https://weathertomorrow.me/weather-tomorrow/${encodeURIComponent(country)}/${encodeURIComponent(cityKey)}`;

    const bg = theme === "dark" ? "#0e1726" : "#ffffff";
    const fg = theme === "dark" ? "#f1f5f9" : "#0f172a";
    const muted = theme === "dark" ? "#94a3b8" : "#475569";
    const border = theme === "dark" ? "#1e293b" : "#e2e8f0";
    const accent = theme === "dark" ? "#38bdf8" : "#0369a1";

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; max-width: 360px; }
        .wt-card { background: ${bg}; color: ${fg}; border: 1px solid ${border}; border-radius: 14px; padding: 14px 16px; box-shadow: 0 2px 10px rgba(15,23,42,0.06); }
        .wt-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
        .wt-title { font-size: 15px; font-weight: 700; margin: 0; }
        .wt-date { font-size: 12px; color: ${muted}; }
        .wt-main { display: flex; align-items: baseline; gap: 10px; margin: 10px 0 6px; }
        .wt-temp { font-size: 26px; font-weight: 800; letter-spacing: -0.02em; }
        .wt-cond { font-size: 14px; font-weight: 600; color: ${accent}; }
        .wt-stats { display: flex; flex-wrap: wrap; gap: 12px; font-size: 12.5px; color: ${muted}; margin-bottom: 10px; }
        .wt-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid ${border}; font-size: 11.5px; color: ${muted}; }
        a { color: ${accent}; text-decoration: none; font-weight: 600; }
        a:hover { text-decoration: underline; }
      </style>
      <div class="wt-card">
        <div class="wt-top">
          <p class="wt-title">${esc(name)} Tomorrow</p>
          <span class="wt-date">Loading local forecast…</span>
        </div>
        <div class="wt-main"><span class="wt-temp">—</span></div>
        <div class="wt-foot">
          <a href="${href}" target="_blank" rel="noopener">Weather Tomorrow →</a>
          <span>MET Norway (CC BY 4.0)</span>
        </div>
      </div>
    `;

    try {
      const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather fetch failed");
      const data = await res.json();
      const targetIso = localTomorrowIso(tz);
      const pts = (data?.properties?.timeseries || []).filter((e) => localDateOf(e.time, tz) === targetIso);
      if (!pts.length) throw new Error("No tomorrow window");

      const temps = pts.map((p) => p.data.instant.details.air_temperature);
      const winds = pts.map((p) => (p.data.instant.details.wind_speed || 0) * 3.6);
      const hums = pts.map((p) => p.data.instant.details.relative_humidity || 60);
      const rainMm = pts.reduce((s, p) => s + (p.data.next_1_hours?.details?.precipitation_amount ?? (p.data.next_6_hours?.details?.precipitation_amount ?? 0) / 6), 0);
      const wet = pts.find((p) => (p.data.next_1_hours?.details?.precipitation_amount || 0) > 0);
      const mid = pts[Math.floor(pts.length / 2)];
      const sym = (wet || mid)?.data?.next_1_hours?.summary?.symbol_code || (wet || mid)?.data?.next_6_hours?.summary?.symbol_code;

      const high = Math.max(...temps);
      const low = Math.min(...temps);
      const maxWind = Math.max(...winds);
      const avgHum = Math.round(hums.reduce((a, b) => a + b, 0) / hums.length);

      const dateEl = this.shadowRoot.querySelector(".wt-date");
      const mainEl = this.shadowRoot.querySelector(".wt-main");
      if (dateEl) dateEl.textContent = targetIso;
      if (mainEl) {
        mainEl.outerHTML = `
          <div class="wt-main">
            <span class="wt-temp">${esc(fmtTemp(high, unit))}</span>
            <span class="wt-date">Low ${esc(fmtTemp(low, unit))}</span>
            <span class="wt-cond">${esc(labelFromSymbol(sym))}</span>
          </div>
          <div class="wt-stats">
            <span>Rain ${rainMm.toFixed(1)} mm</span>
            <span>Wind ${esc(fmtWind(maxWind, unit))}</span>
            <span>Humidity ${avgHum}%</span>
          </div>
        `;
      }
    } catch {
      const dateEl = this.shadowRoot.querySelector(".wt-date");
      if (dateEl) dateEl.textContent = "Live telemetry link";
    }
  }
}

if (typeof customElements !== "undefined" && !customElements.get("weather-tomorrow-card")) {
  customElements.define("weather-tomorrow-card", WeatherTomorrowCard);
}
