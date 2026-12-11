import { useState, useEffect } from "react";
import { useKpIndex } from "../hooks/useKpIndex";
import { useSolarWind } from "../hooks/useSolarWind";
import { useMagField } from "../hooks/useMagField";
import { getKpLevel } from "../utils/kpLevels";
import { getGridImpact } from "../utils/gridImpact";
import KpActivityChart from "../components/KpActivityChart";
import RecentCmes from "../components/RecentCmes";
import { glass, StatusCard, kpTone } from "../components/ui";
import { apiRequest } from "../api";

// Rough rules of thumb, not official thresholds
function windTone(v) {
  if (v == null) return "slate";
  return v < 450 ? "green" : v < 600 ? "amber" : "red";
}
function bzTone(v) {
  if (v == null) return "slate";
  return v > -5 ? "green" : v > -10 ? "amber" : "red";
}
function btTone(v) {
  if (v == null) return "slate";
  return v < 10 ? "green" : v < 20 ? "amber" : "red";
}

export default function ElectricGridWatchPage() {
  const { data: kpData, status: kpStatus } = useKpIndex();
  const { data: windData, status: windStatus } = useSolarWind();
  const { data: magData, status: magStatus } = useMagField();

  const [myAlerts, setMyAlerts] = useState([]);
  const [alertsLoaded, setAlertsLoaded] = useState(false);

  const latestKp = kpData && kpData.length > 0 ? kpData[kpData.length - 1].Kp : null;
  const kpLevel = kpStatus === "success" ? getKpLevel(latestKp) : null;
  const impact = getGridImpact(kpStatus === "success" ? latestKp : null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setAlertsLoaded(true);
      return;
    }
    apiRequest("/alert-rules")
      .then((data) => setMyAlerts(data.items))
      .catch(() => setMyAlerts([]))
      .finally(() => setAlertsLoaded(true));
  }, []);

  const triggeredAlerts =
    kpStatus === "success"
      ? myAlerts.filter((a) => a.metric === "Kp Index" && latestKp >= a.threshold_value)
      : [];

  const speed = windData?.speed ?? null;
  const bz = magData?.bz ?? null;
  const bt = magData?.bt ?? null;
  const val = (v, digits, status) =>
    status === "loading" ? "…" : status === "error" || v == null ? "N/A" : v.toFixed(digits);

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Electric Grid Watch</h1>
      <p className="text-slate-300 mt-2">
        For grid operators. Know if incoming solar activity could affect the power grid.
      </p>
      <p className="text-slate-200 mt-3 max-w-3xl leading-relaxed">
        Strong geomagnetic storms can induce unwanted electrical currents in long power lines and
        transformers, called geomagnetically induced currents (GICs). In severe cases this can damage
        equipment or cause voltage instability. Grid operators use Kp index data to anticipate these
        conditions and take precautionary measures.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      {/* Should I be concerned? */}
      <div className={`${glass} p-5 mb-6`}>
        <h2 className="text-lg font-semibold text-white mb-2">What This Means for the Grid</h2>
        <p className="text-sm text-slate-100 font-medium">
          {kpStatus === "loading" ? "Checking current conditions…" : kpStatus === "error" ? "Data currently unavailable" : impact.headline}
        </p>
        <p className="text-sm text-slate-300 leading-relaxed mt-2">{impact.detail}</p>
        <p className="text-xs text-slate-400 mt-3">
          Based on the Kp index and live solar wind readings. It is not a measurement of actual grid conditions.
        </p>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatusCard
          label="Current Grid Risk (Kp)"
          value={kpStatus === "loading" ? "…" : kpStatus === "error" ? "N/A" : `${latestKp}${kpLevel?.gScale ? ` · ${kpLevel.gScale}` : ""}`}
          tone={kpStatus === "success" ? kpTone(Number(latestKp)) : "slate"}
          note={kpLevel?.label || "Geomagnetic activity"}
          info={{
            what: "Kp measures how disturbed Earth's magnetic field is, from 0 to 9.",
            concerning: "5 or higher is a storm. 7 or higher can stress grids.",
            everyday: "A strong storm is the main trigger for grid precautions.",
          }}
        />
        <StatusCard
          label="Solar Wind Speed"
          value={val(speed, 0, windStatus)}
          tone={windTone(speed)}
          note="km/s. Typical is 300 to 450"
          info={{
            what: "How fast particles are streaming from the Sun past Earth.",
            concerning: "Sustained speeds above about 600 km/s.",
            everyday: "Faster wind hits Earth's magnetic field harder.",
          }}
        />
        <StatusCard
          label="Bz (IMF)"
          value={val(bz, 1, magStatus)}
          tone={bzTone(bz)}
          note="nT. Negative means southward"
          info={{
            what: "The north-south direction of the solar wind's magnetic field.",
            concerning: "Strongly negative (below about -10 nT) for a sustained time.",
            everyday: "When Bz points south, it connects with Earth's field and storms form more easily.",
          }}
        />
        <StatusCard
          label="Magnetic Field (Bt)"
          value={val(bt, 1, magStatus)}
          tone={btTone(bt)}
          note="nT. Total field strength"
          info={{
            what: "The total strength of the magnetic field carried by the solar wind.",
            concerning: "Above about 20 nT.",
            everyday: "A stronger field can drive stronger storms if Bz also points south.",
          }}
        />
      </div>

      {/* Chart */}
      {kpStatus === "success" && (
        <div className="mb-6">
          <KpActivityChart data={kpData} />
        </div>
      )}

      {/* CMEs + alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentCmes />

        <div className={`${glass} p-5`}>
          <h2 className="text-lg font-semibold text-white mb-2">Active Alerts</h2>
          {!localStorage.getItem("token") ? (
            <p className="text-sm text-slate-300">
              Log in to set a custom Kp threshold and see if it's been crossed.
            </p>
          ) : !alertsLoaded ? (
            <p className="text-sm text-slate-400">Checking your saved alerts…</p>
          ) : triggeredAlerts.length === 0 ? (
            <p className="text-sm text-slate-300">No active alerts right now.</p>
          ) : (
            <div className="space-y-2">
              {triggeredAlerts.map((a) => (
                <div key={a.id} className="text-sm bg-red-500/20 text-red-200 border border-red-400/40 rounded-md px-3 py-2">
                  Your alert for <strong>{a.metric} ≥ {a.threshold_value}</strong> has been triggered.
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}