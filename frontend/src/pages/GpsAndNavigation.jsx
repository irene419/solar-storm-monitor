import { useEffect, useState } from "react";
import { useKpIndex } from "../hooks/useKpIndex";
import { getOvation, useNoaa } from "../lib/noaa";
import AuroraOvalMap from "../components/AuroraOvalMap";

const ALERTS_URL = "https://services.swpc.noaa.gov/products/alerts.json";

/* ---------- helpers ---------- */

const TONES = {
  green: "text-green-400 border-green-400/40",
  amber: "text-amber-400 border-amber-400/40",
  red: "text-red-400 border-red-400/40",
  slate: "text-slate-300 border-white/20",
};

// Evidence-light proxy: based on Kp only. Replace with real GPS measurements when available.
function gpsLevel(kp) {
  if (kp == null) return { label: "N/A", tone: "slate", note: "No data available" };
  if (kp < 5) return { label: "Good", tone: "green", note: "No storm-level geomagnetic activity" };
  if (kp < 7) return { label: "Degraded", tone: "amber", note: "Minor to moderate storm possible" };
  return { label: "Poor", tone: "red", note: "Strong storm, disruption more likely" };
}

function ionoLevel(kp) {
  if (kp == null) return { label: "N/A", tone: "slate", note: "No data available" };
  if (kp < 4) return { label: "Quiet", tone: "green", note: "Low geomagnetic disturbance" };
  if (kp < 6) return { label: "Moderate", tone: "amber", note: "Some disturbance possible" };
  return { label: "High", tone: "red", note: "Significant disturbance likely" };
}

// Estimated from Kp only. This is not a measured S4 reading.
function signalLevel(kp) {
  if (kp == null) return { label: "N/A", tone: "slate", note: "No data available" };
  if (kp < 5) return { label: "Low", tone: "green", note: "Estimated from Kp, not measured" };
  if (kp < 7) return { label: "Elevated", tone: "amber", note: "Estimated from Kp, mainly high latitudes" };
  return { label: "High", tone: "red", note: "Estimated from Kp, wider areas affected" };
}

function parseAlert(a) {
  const lines = (a.message || "").split(/\r?\n/);
  const headline =
    lines.find((l) => /^(ALERT|WARNING|WATCH|SUMMARY|CONTINUED ALERT|EXTENDED WARNING|CANCEL)/.test(l)) ||
    a.product_id;
  return { id: a.product_id + a.issue_datetime, headline, time: a.issue_datetime };
}

function useSwpcAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    fetch(ALERTS_URL)
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then((data) => {
        if (cancelled) return;
        const sorted = [...data].sort((x, y) => (x.issue_datetime < y.issue_datetime ? 1 : -1));
        setAlerts(sorted.slice(0, 5).map(parseAlert));
        setStatus("success");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, []);

  return { alerts, status };
}

/* ---------- small components ---------- */

const glass = "bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-lg";

function InfoTip({ what, concerning, everyday }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label="More information"
        className="w-5 h-5 rounded-full border border-white/40 text-xs text-slate-200 hover:bg-white/20"
      >
        i
      </button>
      {open && (
        <div className="absolute z-20 right-0 mt-2 w-64 p-3 rounded-lg bg-slate-900/95 border border-white/20 text-xs text-slate-200 space-y-2 text-left">
          <p><span className="font-semibold text-white">What it is: </span>{what}</p>
          <p><span className="font-semibold text-white">Concerning when: </span>{concerning}</p>
          <p><span className="font-semibold text-white">In everyday life: </span>{everyday}</p>
        </div>
      )}
    </span>
  );
}

function StatusCard({ label, value, tone, note, info }) {
  return (
    <div className={`${glass} p-4 border-l-4 ${TONES[tone]}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-slate-200">{label}</p>
        <InfoTip {...info} />
      </div>
      <p className={`text-2xl font-bold mt-1 ${TONES[tone].split(" ")[0]}`}>{value}</p>
      <p className="text-xs text-slate-300 mt-1">{note}</p>
    </div>
  );
}

function KpTrend({ values }) {
  if (!values.length) return <p className="text-sm text-slate-300">No data available.</p>;
  const W = 300, H = 100;
  const pts = values
    .map((v, i) => {
      const x = values.length === 1 ? W / 2 : (i / (values.length - 1)) * W;
      const y = H - (Math.min(v, 9) / 9) * H;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-32" preserveAspectRatio="none">
      {[0, 3, 5, 7, 9].map((t) => (
        <line key={t} x1="0" x2={W} y1={H - (t / 9) * H} y2={H - (t / 9) * H} stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
      ))}
      <polyline points={pts} fill="none" stroke="#60a5fa" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const CONSTELLATIONS = [
  { name: "GPS", region: "USA" },
  { name: "Galileo", region: "EU" },
  { name: "GLONASS", region: "Russia" },
  { name: "BeiDou", region: "China" },
  { name: "NavIC", region: "India" },
  { name: "QZSS", region: "Japan" },
];

/* ---------- page ---------- */

export default function GpsNavigation() {
  const { data: kpData, status: kpStatus } = useKpIndex();
  const { alerts, status: alertStatus } = useSwpcAlerts();
  const ov = useNoaa(getOvation);
  const [hemi, setHemi] = useState("north");

  const kpOk = kpStatus === "success" && kpData && kpData.length > 0;
  const latestKp = kpOk ? kpData[kpData.length - 1].Kp : null;
  const kpSeries = kpOk ? kpData.slice(-24).map((d) => Number(d.Kp)) : [];

  const gps = gpsLevel(latestKp);
  const iono = ionoLevel(latestKp);
  const sig = signalLevel(latestKp);

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Navigation &amp; GPS Intelligence</h1>
      <p className="text-slate-300 mt-2">
        Understand how solar activity can affect GPS signals and satellite navigation.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      {/* Should I be concerned? */}
      <div className={`${glass} p-5 mb-6`}>
        <h2 className="text-lg font-semibold text-white mb-2">Should I be concerned?</h2>
        <p className="text-sm text-slate-200 leading-relaxed">
          {kpStatus === "loading" && "Checking current conditions…"}
          {kpStatus === "error" && "We couldn't load space weather data right now."}
          {kpOk &&
            (latestKp < 5
              ? "No. Geomagnetic activity is below storm level, so GPS should be working normally for most people."
              : latestKp < 7
              ? "Possibly a little. A geomagnetic storm is underway. Most people won't notice, but precision users (surveying, aviation, farming) may see reduced accuracy, especially near the poles."
              : "Yes, for precision users. A strong storm is underway and GPS errors or signal loss are more likely, especially in high-latitude regions.")}
        </p>
        <p className="text-xs text-slate-400 mt-3">
          Based on the Kp index and NOAA alerts only. It is not a measurement of actual GPS accuracy.
          A high Kp does not automatically mean GPS is failing.
        </p>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatusCard
          label="GPS Conditions"
          value={gps.label}
          tone={gps.tone}
          note={gps.note}
          info={{
            what: "An estimate of whether satellite navigation is likely to work normally, based on geomagnetic activity.",
            concerning: "Kp reaches 5 or higher (storm level).",
            everyday: "Phone maps and car navigation are usually fine. Precision work is affected first.",
          }}
        />
        <StatusCard
          label="Ionospheric Activity"
          value={iono.label}
          tone={iono.tone}
          note={iono.note}
          info={{
            what: "How disturbed Earth's upper atmosphere is. GPS signals pass through it, and disturbances can bend or delay them.",
            concerning: "Kp is 6 or higher, or TEC and S4 readings spike (not connected yet).",
            everyday: "Can cause small position errors, or in severe cases a lost signal.",
          }}
        />
        <StatusCard
          label="Signal Disturbance"
          value={sig.label}
          tone={sig.tone}
          note={sig.note}
          info={{
            what: "An estimate of GPS signal flicker (scintillation) risk, worked out from the Kp index. It is not a measured S4 reading.",
            concerning: "Kp reaches 5 or higher, especially at high latitudes.",
            everyday: "Strong flicker can make a receiver lose lock on satellites.",
          }}
        />
        <StatusCard
          label="NOAA Alerts"
          value={alertStatus === "success" ? `${alerts.length} recent` : alertStatus === "error" ? "N/A" : "…"}
          tone={alertStatus === "success" ? "green" : "slate"}
          note="Latest SWPC bulletins, see below"
          info={{
            what: "Official space weather alerts, warnings and watches from NOAA's Space Weather Prediction Center.",
            concerning: "A recent geomagnetic storm or radio blackout alert.",
            everyday: "These are the official signals to pay attention to, more than any single number.",
          }}
        />
      </div>

      {/* Map + explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className={`${glass} p-5 lg:col-span-2`}>
          <h2 className="text-lg font-semibold text-white mb-3">Global GPS Impact Map</h2>
          <div className="flex gap-1 mb-3" role="group" aria-label="Hemisphere">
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
          {ov.data ? (
            <div className="max-w-xs mx-auto">
              <AuroraOvalMap coordinates={ov.data.coordinates} hemisphere={hemi} />
            </div>
          ) : (
            <p className="text-sm text-slate-300">{ov.loading ? "Loading…" : `Map unavailable: ${ov.error}`}</p>
          )}
          <p className="text-xs text-slate-400 mt-3">
            Shows the auroral oval, where disturbance to GPS and HF radio tends to be strongest. It is not a measured
            TEC or scintillation map.
          </p>
        </div>

        <div className={`${glass} p-5`}>
          <h2 className="text-lg font-semibold text-white mb-3">What This Means</h2>
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-semibold text-green-400">Low risk</p>
              <p className="text-slate-200">GPS works normally. No major disruptions expected.</p>
            </div>
            <div>
              <p className="font-semibold text-amber-400">Elevated</p>
              <p className="text-slate-200">Minor accuracy loss possible, especially near the poles and equator.</p>
            </div>
            <div>
              <p className="font-semibold text-red-400">High risk</p>
              <p className="text-slate-200">Strong interference or official warnings. Disruption is more likely.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`${glass} p-5`}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-white">Kp Trend</h2>
            <InfoTip
              what="Kp measures geomagnetic activity from 0 (calm) to 9 (extreme storm)."
              concerning="5 or higher is a storm. 7 or higher is strong."
              everyday="Higher Kp means more aurora and a higher chance of GPS and radio problems."
            />
          </div>
          <KpTrend values={kpSeries} />
          <p className="text-xs text-slate-400 mt-2">
            Last 24 readings (3-hourly, about 3 days).
          </p>
        </div>

        <div className={`${glass} p-5`}>
          <h2 className="text-lg font-semibold text-white mb-3">GNSS Constellations</h2>
          <ul className="space-y-2 text-sm">
            {CONSTELLATIONS.map((c) => (
              <li key={c.name} className="flex justify-between text-slate-200">
                <span>{c.name} ({c.region})</span>
                <span className="text-slate-400">Not monitored yet</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-400 mt-3">Live satellite counts need receiver data.</p>
        </div>

        <div className={`${glass} p-5`}>
          <h2 className="text-lg font-semibold text-white mb-3">Recent Events &amp; Alerts</h2>
          {alertStatus === "loading" && <p className="text-sm text-slate-300">Loading…</p>}
          {alertStatus === "error" && <p className="text-sm text-slate-300">Alerts currently unavailable.</p>}
          {alertStatus === "success" && (
            <ul className="space-y-3">
              {alerts.map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="text-slate-100">{a.headline}</p>
                  <p className="text-xs text-slate-400">{a.time} UTC</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}