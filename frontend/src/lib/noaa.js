import { useCallback, useEffect, useState } from "react";

const BASE = "https://services.swpc.noaa.gov";

async function getJson(path) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`NOAA returned ${res.status}`);
  return res.json();
}

// Planetary Kp, 3-hourly. Accepts both NOAA layouts (objects, or header row + rows).
export async function getKpHistory() {
  const raw = await getJson("/products/noaa-planetary-k-index.json");
  const rows = Array.isArray(raw[0])
    ? raw.slice(1).map((r) => Object.fromEntries(raw[0].map((k, i) => [k, r[i]])))
    : raw;
  const out = rows
    .map((r) => ({
      time: new Date(`${String(r.time_tag).replace(" ", "T").replace(/Z$/, "")}Z`),
      kp: Number(r.Kp ?? r.kp ?? r.kp_index),
    }))
    .filter((r) => !Number.isNaN(r.time.getTime()) && Number.isFinite(r.kp));
  if (!out.length) throw new Error("No Kp readings in NOAA response");
  return out;
}

// OVATION aurora model grid: [longitude 0..359, latitude -90..90, value]
export async function getOvation() {
  const raw = await getJson("/json/ovation_aurora_latest.json");
  if (!Array.isArray(raw.coordinates)) throw new Error("Unexpected aurora data format");
  const grid = new Map();
  for (const [lon, lat, v] of raw.coordinates) grid.set(`${lon}|${lat}`, v);
  return {
    forecastTime: raw["Forecast Time"],
    coordinates: raw.coordinates,
    probabilityAt(lat, lon) {
      const x = ((Math.round(lon) % 360) + 360) % 360;
      const y = Math.max(-90, Math.min(90, Math.round(lat)));
      return grid.get(`${x}|${y}`) ?? null;
    },
  };
}

// Loads on mount, refreshes on a timer, and keeps the last good data if a refresh fails.
export function useNoaa(fetcher, refreshMs = 300000) {
  const [s, setS] = useState({ loading: true, data: null, error: null });
  const load = useCallback(() => {
    fetcher()
      .then((data) => setS({ loading: false, data, error: null }))
      .catch((e) => setS((p) => ({ ...p, loading: false, error: e.message })));
  }, [fetcher]);
  useEffect(() => {
    load();
    const id = setInterval(load, refreshMs);
    return () => clearInterval(id);
  }, [load, refreshMs]);
  return { ...s, reload: load };
}