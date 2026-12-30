import { useEffect, useState, type FormEvent } from "react";
import { Droplets, Loader2, MapPin, RefreshCw, Search, Thermometer, Wind } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, DemoError, DemoFrame, fieldClass, ghostButtonClass } from "./DemoFrame";

type City = { name: string; region: string; lat: number; lon: number };

const CITIES: City[] = [
  { name: "Kathmandu", region: "Nepal", lat: 27.7172, lon: 85.324 },
  { name: "Pokhara", region: "Nepal", lat: 28.2096, lon: 83.9856 },
  { name: "Lalitpur", region: "Nepal", lat: 27.6588, lon: 85.3247 },
  { name: "Biratnagar", region: "Nepal", lat: 26.4525, lon: 87.2718 },
  { name: "Birgunj", region: "Nepal", lat: 27.0104, lon: 84.877 },
  { name: "Butwal", region: "Nepal", lat: 27.7006, lon: 83.453 },
  { name: "Dharan", region: "Nepal", lat: 26.8129, lon: 87.2836 },
  { name: "Nepalgunj", region: "Nepal", lat: 28.05, lon: 81.6167 },
  { name: "Delhi", region: "India", lat: 28.6139, lon: 77.209 },
  { name: "Dubai", region: "UAE", lat: 25.2048, lon: 55.2708 },
  { name: "London", region: "United Kingdom", lat: 51.5074, lon: -0.1278 },
  { name: "New York", region: "United States", lat: 40.7128, lon: -74.006 },
  { name: "Tokyo", region: "Japan", lat: 35.6762, lon: 139.6503 },
  { name: "Sydney", region: "Australia", lat: -33.8688, lon: 151.2093 },
];

type Day = { date: string; max: number; min: number; avg: number; rain: number; code: number };
type Forecast = {
  current: { temp: number; feels: number; humidity: number; wind: number; code: number };
  daily: Day[];
};

function weatherLabel(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Cloudy";
}

function formatDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
    new Date(`${iso}T12:00:00Z`),
  );
}

const shortDay = (iso: string) => formatDate(iso, { weekday: "short", day: "numeric" });
const longDay = (iso: string) =>
  formatDate(iso, { weekday: "short", day: "numeric", month: "short" });

async function fetchForecast(city: City, signal: AbortSignal): Promise<Forecast> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code",
    timezone: "auto",
    forecast_days: "7",
  }).toString();
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Weather service returned ${res.status}`);
  const json = (await res.json()) as {
    current?: {
      temperature_2m?: number;
      apparent_temperature?: number;
      relative_humidity_2m?: number;
      wind_speed_10m?: number;
      weather_code?: number;
    };
    daily?: {
      time?: string[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      precipitation_sum?: number[];
      weather_code?: number[];
    };
  };
  const current = json.current;
  const daily = json.daily;
  if (
    !current ||
    !daily?.time ||
    !daily.temperature_2m_max ||
    !daily.temperature_2m_min ||
    typeof current.temperature_2m !== "number"
  ) {
    throw new Error("Incomplete weather data");
  }
  const days: Day[] = daily.time.map((date, i) => {
    const max = daily.temperature_2m_max?.[i];
    const min = daily.temperature_2m_min?.[i];
    if (typeof max !== "number" || typeof min !== "number") {
      throw new Error("Incomplete weather data");
    }
    return {
      date,
      max,
      min,
      avg: (max + min) / 2,
      rain: daily.precipitation_sum?.[i] ?? 0,
      code: daily.weather_code?.[i] ?? 0,
    };
  });
  if (days.length === 0) throw new Error("No daily weather data");
  return {
    current: {
      temp: current.temperature_2m,
      feels: current.apparent_temperature ?? current.temperature_2m,
      humidity: current.relative_humidity_2m ?? 0,
      wind: current.wind_speed_10m ?? 0,
      code: current.weather_code ?? 0,
    },
    daily: days,
  };
}

export function WeatherDemo() {
  const [city, setCity] = useState<City>(CITIES[0]!);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const cityKey = `${city.lat},${city.lon}`;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setForecast(null);
    fetchForecast(city, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setForecast(data);
        setLoading(false);
      },
      () => {
        if (controller.signal.aborted) return;
        setLoading(false);
        setError(
          `Could not load the forecast for ${city.name}. Check your connection and try again.`,
        );
      },
    );
    return () => controller.abort();
  }, [city, reloadKey]);

  async function searchCity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = query.trim();
    if (!name || searching) return;
    setSearching(true);
    setError(null);
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Search failed");
      const json = (await res.json()) as {
        results?: {
          name?: string;
          country?: string;
          admin1?: string;
          latitude?: number;
          longitude?: number;
        }[];
      };
      const hit = json.results?.[0];
      if (!hit?.name || typeof hit.latitude !== "number" || typeof hit.longitude !== "number") {
        setError(`No place found for "${name}". Try another city name.`);
        return;
      }
      setCity({
        name: hit.name,
        region: [hit.admin1, hit.country].filter(Boolean).join(", "),
        lat: hit.latitude,
        lon: hit.longitude,
      });
      setQuery("");
    } catch {
      setError("Could not search for that place. Check your connection and try again.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <DemoFrame
      title="Try the weather dashboard"
      intro={
        <>
          Choose a city from the list or search for any place. The demo fetches a 7-day forecast
          from the free Open-Meteo API and draws the highest, lowest and average temperature for
          each day, plus current conditions. It runs live in your browser and needs no API key.
        </>
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <label className="text-sm sm:w-72">
          <span className="mb-1.5 block font-medium">Choose a location</span>
          <select
            value={cityKey}
            onChange={(e) => {
              const next = CITIES.find((c) => `${c.lat},${c.lon}` === e.target.value);
              if (next) setCity(next);
            }}
            className={fieldClass}
            disabled={loading || searching}
          >
            {CITIES.map((c) => (
              <option key={c.name} value={`${c.lat},${c.lon}`}>
                {c.name}, {c.region}
              </option>
            ))}
            {!CITIES.some((c) => `${c.lat},${c.lon}` === cityKey) ? (
              <option value={cityKey}>
                {city.name}
                {city.region ? `, ${city.region}` : ""}
              </option>
            ) : null}
          </select>
        </label>

        <form onSubmit={(e) => void searchCity(e)} className="flex items-end gap-2">
          <label className="min-w-0 flex-1 text-sm">
            <span className="mb-1.5 block font-medium">Or search any city</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Paris, Mumbai, Bangkok"
              className={cn(fieldClass, "sm:w-56")}
              maxLength={80}
            />
          </label>
          <button type="submit" disabled={searching || !query.trim()} className={ghostButtonClass}>
            {searching ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Search className="size-4" aria-hidden />
            )}
            Search
          </button>
        </form>
      </div>

      <DemoError message={error} />
      {error && !loading ? (
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className={`${buttonClass} mt-4`}
        >
          <RefreshCw className="size-4" aria-hidden />
          Try again
        </button>
      ) : null}

      {loading ? (
        <div className="mt-6 flex items-center gap-3 rounded-sm border border-border bg-background px-4 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Loading the 7-day forecast for {city.name}...
        </div>
      ) : forecast ? (
        <div className="mt-6 rounded-sm border border-border bg-background p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="eyebrow flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="size-3.5 text-brand" aria-hidden />
                Current weather
              </p>
              <p className="mt-2 text-4xl font-semibold tracking-tight">
                {Math.round(forecast.current.temp)}°C
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {city.name}
                {city.region ? `, ${city.region}` : ""} · {weatherLabel(forecast.current.code)}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div>
                <dt className="eyebrow flex items-center gap-1 text-muted-foreground">
                  <Thermometer className="size-3.5" aria-hidden />
                  Feels like
                </dt>
                <dd className="mt-1 font-mono">{Math.round(forecast.current.feels)}°C</dd>
              </div>
              <div>
                <dt className="eyebrow flex items-center gap-1 text-muted-foreground">
                  <Droplets className="size-3.5" aria-hidden />
                  Humidity
                </dt>
                <dd className="mt-1 font-mono">{Math.round(forecast.current.humidity)}%</dd>
              </div>
              <div>
                <dt className="eyebrow flex items-center gap-1 text-muted-foreground">
                  <Wind className="size-3.5" aria-hidden />
                  Wind
                </dt>
                <dd className="mt-1 font-mono">{forecast.current.wind.toFixed(1)} km/h</dd>
              </div>
              <div>
                <dt className="eyebrow text-muted-foreground">Days</dt>
                <dd className="mt-1 font-mono">{forecast.daily.length}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow text-muted-foreground">7-day temperature chart</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-brand" aria-hidden />
                  Max
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-muted-foreground" aria-hidden />
                  Min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 border-t border-dashed border-chart-2" aria-hidden />
                  Avg
                </span>
              </div>
            </div>

            <WeatherChart daily={forecast.daily} />

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {forecast.daily.map((d) => (
                <div key={d.date} className="rounded-sm border border-border p-2.5">
                  <p className="font-mono text-xs text-muted-foreground">{shortDay(d.date)}</p>
                  <p className="mt-1 text-xs">{weatherLabel(d.code)}</p>
                  <p className="mt-2 font-mono text-sm">
                    <span className="text-brand">{Math.round(d.max)}°</span>
                    <span className="text-muted-foreground"> / {Math.round(d.min)}°</span>
                  </p>
                  {d.rain > 0.05 ? (
                    <p className="mt-1 text-[0.68rem] text-muted-foreground">
                      {d.rain.toFixed(1)} mm rain
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </DemoFrame>
  );
}

function WeatherChart({ daily }: { daily: Day[] }) {
  const W = 720;
  const H = 260;
  const left = 42;
  const right = 14;
  const top = 16;
  const bottom = 38;
  const values = daily.flatMap((d) => [d.max, d.min]);
  const lo = Math.floor(Math.min(...values) - 2);
  const hi = Math.ceil(Math.max(...values) + 2);
  const range = Math.max(hi - lo, 1);
  const y = (v: number) => top + ((hi - v) / range) * (H - top - bottom);
  const step = daily.length > 1 ? (W - left - right) / (daily.length - 1) : 0;
  const x = (i: number) => left + i * step;
  const line = (key: "max" | "min" | "avg") =>
    daily
      .map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`)
      .join(" ");
  const band = `${daily
    .map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.max).toFixed(1)}`)
    .join(" ")} ${daily
    .map((d, i) => `L${x(daily.length - 1 - i).toFixed(1)},${y(d.min).toFixed(1)}`)
    .join(" ")} Z`;
  const ticks = [0, 1, 2, 3];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Seven day chart of maximum, minimum and average temperature"
      className="mt-3 h-auto w-full"
    >
      {ticks.map((t) => {
        const value = lo + (range * t) / 3;
        const yy = y(value);
        return (
          <g key={t}>
            <line
              x1={left}
              x2={W - right}
              y1={yy}
              y2={yy}
              stroke="var(--color-border)"
              strokeWidth="1"
            />
            <text
              x={left - 8}
              y={yy + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--color-muted-foreground)"
            >
              {Math.round(value)}°
            </text>
          </g>
        );
      })}
      <path d={band} fill="var(--color-accent)" opacity="0.75" />
      <path
        d={line("max")}
        fill="none"
        stroke="var(--color-brand)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={line("min")}
        fill="none"
        stroke="var(--color-muted-foreground)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={line("avg")}
        fill="none"
        stroke="var(--color-chart-2)"
        strokeWidth="2"
        strokeDasharray="5 4"
        strokeLinejoin="round"
      />
      {daily.map((d, i) => (
        <g key={d.date}>
          <circle cx={x(i)} cy={y(d.max)} r="4" fill="var(--color-brand)">
            <title>{`${longDay(d.date)}: max ${d.max.toFixed(1)}°C, min ${d.min.toFixed(1)}°C, average ${d.avg.toFixed(1)}°C`}</title>
          </circle>
          <circle cx={x(i)} cy={y(d.min)} r="3.5" fill="var(--color-muted-foreground)" />
          <text
            x={x(i)}
            y={H - 12}
            textAnchor={i === 0 ? "start" : i === daily.length - 1 ? "end" : "middle"}
            fontSize="11"
            fill="var(--color-muted-foreground)"
          >
            {shortDay(d.date)}
          </text>
        </g>
      ))}
    </svg>
  );
}
