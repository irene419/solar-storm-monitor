import { useEffect, useState } from "react";
import { glass } from "./ui";

const API_KEY = import.meta.env.VITE_NASA_API_KEY || "DEMO_KEY";

const day = (d) => d.toISOString().slice(0, 10);

function speedLabel(v) {
  if (v == null) return "Speed unknown";
  if (v >= 1000) return `${Math.round(v)} km/s (fast)`;
  if (v >= 500) return `${Math.round(v)} km/s (moderate)`;
  return `${Math.round(v)} km/s (slow)`;
}

export default function RecentCmes({ days = 7, limit = 5 }) {
  const [cmes, setCmes] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    const end = new Date();
    const start = new Date(Date.now() - days * 86400000);
    const url = `https://api.nasa.gov/DONKI/CME?startDate=${day(start)}&endDate=${day(end)}&api_key=${API_KEY}`;

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then((data) => {
        if (cancelled) return;
        const list = (Array.isArray(data) ? data : [])
          .sort((a, b) => (a.startTime < b.startTime ? 1 : -1))
          .slice(0, limit)
          .map((c) => {
            const a = c.cmeAnalyses?.find((x) => x.isMostAccurate) || c.cmeAnalyses?.[0];
            return {
              id: c.activityID,
              time: c.startTime,
              speed: a?.speed ?? null,
              source: c.sourceLocation || "Unknown source",
              earthDirected: !!a?.enlilList?.some((e) => e.isEarthGB),
            };
          });
        setCmes(list);
        setStatus("success");
      })
      .catch(() => !cancelled && setStatus("error"));

    return () => { cancelled = true; };
  }, [days, limit]);

  return (
    <div className={`${glass} p-5`}>
      <h2 className="text-lg font-semibold text-white mb-1">Recent CMEs</h2>
      <p className="text-xs text-slate-400 mb-3">Last {days} days. Source: NASA DONKI.</p>

      {status === "loading" && <p className="text-sm text-slate-300">Loading…</p>}
      {status === "error" && <p className="text-sm text-slate-300">CME data currently unavailable.</p>}
      {status === "success" && cmes.length === 0 && (
        <p className="text-sm text-slate-300">No CMEs recorded in this period.</p>
      )}
      {status === "success" && (
        <ul className="space-y-3">
          {cmes.map((c) => (
            <li key={c.id} className="text-sm border-b border-white/10 pb-2 last:border-0">
              <div className="flex justify-between gap-2">
                <span className="text-slate-100">{c.time.replace("T", " ").replace("Z", " UTC")}</span>
                <span className={c.earthDirected ? "text-amber-400" : "text-slate-400"}>
                  {c.earthDirected ? "May reach Earth" : "No Earth impact modeled"}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {speedLabel(c.speed)} · Source: {c.source}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}