# weather-tomorrow-widget

Zero-dependency MIT toolkit and embeddable Web Component (`<weather-tomorrow-card>`) built for **[Weather Tomorrow](https://weathertomorrow.me/)**.

* Resolve **tomorrow's exact calendar date** (`00:00–23:59`) in any destination's official IANA timezone (avoiding UTC off-by-one bugs).
* Compute local **sunrise, sunset, and daylight duration** via pure NOAA solar equations.
* Compute **Magnus dew point**, **Wind Chill / Heat Index**, and practical dressing guidance.
* Embed a lightweight, ad-free tomorrow forecast card on blogs, travel guides, and documentation sites using commercial-safe **MET Norway Locationforecast 2.0 (CC BY 4.0)** data.

## Quick Links

* Live Tomorrow Weather Portal: https://weathertomorrow.me/
* Embeddable CDN Script (jsDelivr): `https://cdn.jsdelivr.net/gh/sunnyprence1-ux/weather-tomorrow-widget@main/dist/weather-tomorrow-card.js`
* Interactive Demo File in Repo: [`index.html`](./index.html)

## Quick HTML Embed (No Build Step)

Paste into any website or blog post:

```html
<weather-tomorrow-card
  city="delhi"
  country="india"
  name="Delhi"
  lat="28.6139"
  lon="77.209"
  timezone="Asia/Kolkata"
  theme="light"
  unit="metric">
</weather-tomorrow-card>
<script type="module" src="https://cdn.jsdelivr.net/gh/sunnyprence1-ux/weather-tomorrow-widget@main/dist/weather-tomorrow-card.js"></script>
```

Supports `theme="light"` or `theme="dark"`, `unit="metric"` (`°C`, `km/h`) or `unit="imperial"` (`°F`, `mph`), and any city coordinates + IANA timezone.

## Node / ES Module Usage

```js
import {
  getLocalTomorrowIso,
  computeLocalSunTimes,
  computeComfortMetrics,
  fetchMetNoTomorrow,
} from "weather-tomorrow-widget";

const tomorrow = getLocalTomorrowIso("Asia/Kolkata");
const sun = computeLocalSunTimes(tomorrow, 28.6139, 77.209, "Asia/Kolkata");
const comfort = computeComfortMetrics(19, 62, 11);

// Required by MET Norway Terms of Use for server requests: include site & contact in User-Agent
const forecast = await fetchMetNoTomorrow({
  lat: 28.6139,
  lon: 77.209,
  timezone: "Asia/Kolkata",
  userAgent: "YourApp/1.0 (+https://example.com; you@example.com)",
});
```

## Explore Full Weather Tomorrow Utilities

* **[World Weather Index (123 Cities / 48 Countries)](https://weathertomorrow.me/weather-tomorrow)**
* **[Daily Weather Briefing (Snow, Fog & Model Shifts)](https://weathertomorrow.me/daily-weather-update)**
* **[What to Wear Tomorrow Calculator](https://weathertomorrow.me/what-to-wear)**
* **[UV Index & Vitamin D Window Tracker](https://weathertomorrow.me/uv-index-tomorrow)**
* **[Side-by-Side City Travel Comparator](https://weathertomorrow.me/compare)**
* **[Dew Point & Feels-Like Calculator](https://weathertomorrow.me/dew-point-comfort-calculator)**
* **[About & Methodology](https://weathertomorrow.me/about)**

## License & Attribution

Code licensed under [MIT](./LICENSE). Live forecast data sourced from [MET Norway Locationforecast 2.0](https://api.met.no/) under **CC BY 4.0**.
