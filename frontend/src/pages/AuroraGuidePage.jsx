import { useKpIndex } from "../hooks/useKpIndex";
import { getKpLevel } from "../utils/kpLevels";
import { auroraVisibility, getAuroraRangeIndex } from "../utils/auroraVisibility";
import { glass, StatusCard, kpTone } from "../components/ui";
import AuroraVisibility from "../components/AuroraVisibility";

// Download images into frontend/public/images/ and list them here.
// Any image that fails to load hides itself.
const GALLERY = [
  { src: "/images/aurora-1.jpg", caption: "Green aurora over a lake" },
  { src: "/images/aurora-2.jpg", caption: "Corona overhead on a strong night" },
  { src: "/images/aurora-3.jpg", caption: "Red and purple on a G4 storm" },
];

export default function AuroraGuidePage() {
  const { data: kpData, status: kpStatus } = useKpIndex();

  const latestKp = kpData && kpData.length > 0 ? kpData[kpData.length - 1].Kp : null;
  const kpLevel = kpStatus === "success" ? getKpLevel(latestKp) : null;
  const activeRangeIndex = kpStatus === "success" ? getAuroraRangeIndex(latestKp) : null;
  const activeRange = activeRangeIndex !== null ? auroraVisibility[activeRangeIndex] : null;
  const tone = kpStatus === "success" ? kpTone(Number(latestKp)) : "slate";

  const show = (v) => (kpStatus === "loading" ? "…" : kpStatus === "error" ? "N/A" : v);

  return (
    <>
      <h1 className="text-3xl font-bold text-white">Track the storm. Find the glow.</h1>
      <p className="text-slate-300 mt-2">
        For aurora chasers and photographers, know when conditions are right.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      {/* Can I see it tonight? */}
      <div className={`${glass} p-5 mb-6`}>
        <h2 className="text-lg font-semibold text-white mb-2">Aurora Chance Right Now</h2>
        <p className="text-sm text-slate-100">
          {kpStatus === "error"
            ? "Data currently unavailable"
            : activeRange
            ? activeRange.description
            : "Loading current conditions…"}
        </p>
        <p className="text-xs text-slate-400 mt-3">
          Based on the Kp index only. You also need darkness, clear skies, and a good view toward the pole.
        </p>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatusCard
          label="Current Kp"
          value={show(latestKp)}
          tone={tone}
          note="Geomagnetic activity (0–9)"
          info={{
            what: "How disturbed Earth's magnetic field is.",
            concerning: "Higher is better for aurora. 5 or higher is a storm.",
            everyday: "Each step up pushes the aurora further from the poles.",
          }}
        />
        <StatusCard
          label="Activity Level"
          value={show(kpLevel?.label)}
          tone={tone}
          note={kpLevel?.gScale ? `Storm scale: ${kpLevel.gScale}` : "No storm scale rating"}
        />
        <StatusCard
          label="Visibility Range"
          value={show(activeRange?.range)}
          tone={tone}
          note="Kp range for current conditions"
        />
      </div>

      {/* Where aurora is visible now */}
      <AuroraVisibility />

      {/* Gallery */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-3">What It Looks Like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {GALLERY.map((g) => (
            <figure key={g.src} className={`${glass} overflow-hidden`}>
              <img
                src={g.src}
                alt={g.caption}
                className="w-full h-44 object-cover"
                onError={(e) => (e.currentTarget.parentElement.style.display = "none")}
              />
              <figcaption className="text-xs text-slate-300 p-3">{g.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* What determines visibility */}
      <div className={`${glass} p-5 mb-6`}>
        <h2 className="text-lg font-semibold text-white mb-2">What Determines Visibility</h2>
        <ul className="text-sm text-slate-200 leading-relaxed space-y-1.5">
          <li>
            <span className="font-medium text-white">Kp Index.</span> The higher it is, the further
            from the poles the aurora becomes visible.
          </li>
          <li>
            <span className="font-medium text-white">Your latitude.</span> The further north (or
            south) you are, the lower the Kp needed to see aurora where you live.
          </li>
          <li>
            <span className="font-medium text-white">Darkness and clear skies.</span> You'll still
            need a dark, cloud-free night regardless of Kp.
          </li>
        </ul>
      </div>

      {/* Kp table */}
      <div className={`${glass} p-5`}>
        <h2 className="text-lg font-semibold text-white mb-1">Aurora Visibility by Kp Index</h2>
        <p className="text-xs text-slate-400 mb-4">Today's level is highlighted below</p>
        <div className="space-y-2">
          {auroraVisibility.map((row, index) => (
            <div
              key={row.range}
              className={`flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 p-3 rounded-md border ${
                index === activeRangeIndex
                  ? "bg-white/25 border-white/40 text-white"
                  : "bg-white/5 border-transparent text-slate-200"
              }`}
            >
              <span className="font-semibold text-sm sm:w-40 flex-shrink-0">{row.range}</span>
              <span className="text-sm">{row.description}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}