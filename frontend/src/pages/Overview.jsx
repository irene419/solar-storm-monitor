import KpChart from "../components/KpChart";
import KpReferenceChart from "../components/KpReferenceChart";
import RecentCmes from "../components/RecentCmes";
import { StatusCard, kpTone } from "../components/ui";
import { useKpIndex } from "../hooks/useKpIndex";
import { getKpLevel } from "../utils/kpLevels";

export default function Overview() {
  const { data: kpData, status: kpStatus } = useKpIndex();

  const latestKp = kpData && kpData.length > 0 ? kpData[kpData.length - 1].Kp : null;
  const kpLevel = kpStatus === "success" ? getKpLevel(latestKp) : null;
  const tone = kpStatus === "success" ? kpTone(Number(latestKp)) : "slate";

  const show = (v) => (kpStatus === "loading" ? "…" : kpStatus === "error" ? "N/A" : v);

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Space Weather Overview</h1>
      <p className="text-slate-300 mt-2">Current conditions and recent activity.</p>
      <p className="text-slate-200 mt-3 max-w-3xl leading-relaxed">
        The Kp index (Planetary K-index) is a 0–9 scale that tells us how disturbed Earth's magnetic
        field is by space weather. Lower values indicate calm conditions, while higher values indicate
        stronger geomagnetic activity.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatusCard
          label="Current Kp Index"
          value={show(latestKp)}
          tone={tone}
          note="Geomagnetic activity level (0–9)"
          info={{
            what: "A 0–9 scale of how disturbed Earth's magnetic field is.",
            concerning: "5 or higher is a geomagnetic storm.",
            everyday: "Higher Kp means more aurora, and a higher chance of GPS, radio and grid issues.",
          }}
        />
        <StatusCard
          label="Activity Level"
          value={show(kpLevel?.label)}
          tone={tone}
          note={kpStatus === "error" ? "Data currently unavailable" : "Plain-language summary of Kp"}
        />
        <StatusCard
          label="Storm Scale"
          value={show(kpLevel?.gScale || "None")}
          tone={tone}
          note="NOAA G-scale (G1 minor to G5 extreme)"
          info={{
            what: "NOAA's 1–5 rating for geomagnetic storms, based on Kp.",
            concerning: "G3 and above can affect power grids and satellites.",
            everyday: "Most people won't notice G1 or G2.",
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-1">
          <KpReferenceChart currentKp={kpStatus === "success" ? latestKp : null} />
        </div>
        <div className="lg:col-span-2">{kpStatus === "success" && <KpChart data={kpData} />}</div>
      </div>

      <RecentCmes />
    </>
  );
}