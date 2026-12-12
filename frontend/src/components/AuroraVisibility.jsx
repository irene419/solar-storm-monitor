import { useEffect, useMemo, useState } from "react";
import { glass } from "./ui";
import AuroraOvalMap from "./AuroraOvalMap";
import { getOvation, useNoaa } from "../lib/noaa";

const PLACES = [
  { name: "Tromsø, Norway", lat: 69.65, lon: 18.96 },
  { name: "Abisko, Sweden", lat: 68.35, lon: 18.83 },
  { name: "Reykjavík, Iceland", lat: 64.15, lon: -21.94 },
  { name: "Fairbanks, Alaska", lat: 64.84, lon: -147.72 },
  { name: "Yellowknife, Canada", lat: 62.45, lon: -114.37 },
  { name: "Hobart, Tasmania", lat: -42.88, lon: 147.33 },
  { name: "Queenstown, New Zealand", lat: -45.03, lon: 168.66 },
  { name: "Ushuaia, Argentina", lat: -54.8, lon: -68.3 },
];

function verdict(p) {
  if (p == null) return { text: "Unavailable", cls: "text-slate-400" };
  if (p >= 50) return { text: "Good chance", cls: "text-green-400" };
  if (p >= 20) return { text: "Possible", cls: "text-green-400" };
  if (p >= 5) return { text: "Unlikely", cls: "text-amber-400" };
  return { text: "Not expected", cls: "text-slate-400" };
}
const pct = (p) => (p == null ? "n/a" : `${Math.round(p)}%`);
const hhmm = (s) => (s ? s.slice(11, 16) : "n/a");
const input = "bg-white/10 border border-white/20 rounded-md px-3 py-2 text-sm text-white placeholder:text-slate-400";

export default function AuroraVisibility() {
  const ov = useNoaa(getOvation);
  const [hemi, setHemi] = useState("north");
  const [place, setPlace] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [sky, setSky] = useState(null);

  const ranked = useMemo(
    () =>
      ov.data
        ? PLACES.map((f) => ({ ...f, p: ov.data.probabilityAt(f.lat, f.lon) })).sort((a, b) => (b.p ?? -1) - (a.p ?? -1))
        : [],
    [ov.data]
  );
  const p = place && ov.data ? ov.data.probabilityAt(place.lat, place.lon) : null;
  const v = verdict(p);
  const skyNow = sky && place && sky.for === place.name ? sky : null;

  function choose(next) {
    setPlace(next);
    setResults([]);
    setSearchError("");
    setHemi(next.lat < 0 ? "south" : "north");
  }

  async function runSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError("");
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5`);
      const j = await r.json();
      const list = (j.results ?? []).map((x) => ({
        name: [x.name, x.admin1, x.country].filter(Boolean).join(", "),
        lat: x.latitude,
        lon: x.longitude,
      }));
      setResults(list);
      if (!list.length) setSearchError("No places found.");
    } catch {
      setSearchError("Search is unavailable right now.");
    } finally {
      setSearching(false);
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return setSearchError("Location is not supported in this browser.");
    navigator.geolocation.getCurrentPosition(
      (pos) => choose({ name: "Your location", lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setSearchError("Location permission was denied.")
    );
  }

  useEffect(() => {
    if (!place) return;
    let alive = true;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&daily=sunrise,sunset&current=cloud_cover&timezone=auto&forecast_days=2`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad response"))))
      .then((j) => alive && setSky({ for: place.name, cloud: j.current?.cloud_cover, sunset: j.daily?.sunset?.[0], sunrise: j.daily?.sunrise?.[1] }))
      .catch(() => alive && setSky({ for: place.name, failed: true }));
    return () => { alive = false; };
  }, [place]);

  return (
    <div className={`${glass} p-5 mb-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Where Aurora Is Visible Now</h2>
          <p className="text-xs text-slate-400 mt-1">
            NOAA OVATION model, a 30 to 90 minute outlook
            {ov.data?.forecastTime && ` · forecast time ${ov.data.forecastTime.slice(11, 16)} UTC`}
          </p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Hemisphere">
          {["north", "south"].map((h) => (
            <button
              key={h}
              onClick={() => setHemi(h)}
              className={`px-3 py-1 rounded-md text-xs capitalize ${hemi === h ? "bg-white/25 text-white" : "text-slate-300 hover:bg-white/10"}`}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      {ov.error && <p className="text-xs text-amber-400 mb-3">{ov.data ? "Showing the last loaded forecast. " : ""}NOAA error: {ov.error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          {ov.loading ? (
            <p className="text-sm text-slate-300">Loading…</p>
          ) : !ov.data ? (
            <p className="text-sm text-slate-300">The aurora forecast is unavailable right now.</p>
          ) : (
            <AuroraOvalMap coordinates={ov.data.coordinates} hemisphere={hemi} marker={place} />
          )}
        </div>

        <div className="text-sm">
          <form onSubmit={runSearch} className="flex gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} className={`${input} flex-1 min-w-0`} placeholder="Search a city or town" aria-label="Search a place" />
            <button type="submit" disabled={searching} className="px-3 py-2 rounded-md bg-white/20 text-white text-sm hover:bg-white/30">Search</button>
            <button type="button" onClick={useMyLocation} className="px-3 py-2 rounded-md border border-white/20 text-slate-200 text-sm hover:bg-white/10">My location</button>
          </form>
          {searchError && <p className="text-xs text-red-400 mt-2">{searchError}</p>}
          {results.length > 0 && (
            <ul className="mt-2 rounded-md border border-white/20 divide-y divide-white/10">
              {results.map((r) => (
                <li key={`${r.lat},${r.lon}`}>
                  <button onClick={() => choose(r)} className="w-full text-left px-3 py-2 text-slate-200 hover:bg-white/10">{r.name}</button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4">
            {!place ? (
              <p className="text-slate-300">Search a place, use your location, or pick one from the list below.</p>
            ) : !ov.data ? (
              <p className="text-slate-300">Waiting for the forecast…</p>
            ) : (
              <div className="space-y-2">
                <p className="font-semibold text-white">{place.name}</p>
                <p>
                  <span className="text-3xl font-bold text-white">{pct(p)}</span>{" "}
                  <span className={`font-semibold ${v.cls}`}>{v.text}</span>
                  <span className="block text-xs text-slate-400">Model aurora probability at this spot</span>
                </p>
                {p != null && p < 5 && ranked[0] && (
                  <p className="text-slate-200">
                    Aurora is not expected here right now. The best-placed spot below is{" "}
                    <span className="font-semibold text-white">{ranked[0].name}</span> ({pct(ranked[0].p)}).
                  </p>
                )}
                {skyNow?.failed && <p className="text-xs text-slate-400">Cloud and daylight details are unavailable right now.</p>}
                {skyNow && !skyNow.failed && (
                  <p className="text-xs text-slate-300">
                    Cloud cover {skyNow.cloud != null ? `${skyNow.cloud}%` : "n/a"} · Sunset {hhmm(skyNow.sunset)} · Sunrise {hhmm(skyNow.sunrise)} (local time)
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  Aurora is only visible in darkness, and thick cloud can hide it. Bright aurora can sometimes be seen from about 1,000 km away.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {ranked.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-white mb-2">Best places to look right now</h3>
          <div className="space-y-2">
            {ranked.map((r) => (
              <button
                key={r.name}
                onClick={() => choose(r)}
                className="w-full flex items-center gap-4 p-3 rounded-md bg-white/5 hover:bg-white/10 text-left"
              >
                <span className="text-sm text-slate-100 w-40 sm:w-56 flex-shrink-0">{r.name}</span>
                <span className="flex-1 h-1.5 rounded-full bg-white/15">
                  <span className="block h-full rounded-full bg-green-400" style={{ width: `${Math.min(100, r.p ?? 0)}%` }} />
                </span>
                <span className="text-sm text-slate-200 w-12 text-right">{pct(r.p)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}