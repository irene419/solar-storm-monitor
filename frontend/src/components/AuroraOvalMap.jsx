import { useMemo } from "react";

const C = 150, R = 130, SPAN = 50; // map runs from the pole (90°) down to 40°

function project(lat, lon, south) {
  const r = (((south ? 90 + lat : 90 - lat)) / SPAN) * R;
  const a = (lon * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
}

export default function AuroraOvalMap({ coordinates, hemisphere = "north", marker }) {
  const south = hemisphere === "south";
  const dots = useMemo(
    () =>
      (coordinates ?? [])
        .filter(([, lat, v]) => v >= 3 && (south ? lat <= -40 : lat >= 40))
        .map(([lon, lat, v]) => {
          const [x, y] = project(lat, lon, south);
          return { x, y, v };
        }),
    [coordinates, south]
  );
  const m = marker && (south ? marker.lat <= -40 : marker.lat >= 40) ? project(marker.lat, marker.lon, south) : null;

  return (
    <div>
      <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-md" role="img"
        aria-label={`Aurora oval, ${south ? "southern" : "northern"} hemisphere`}>
        <circle cx={C} cy={C} r={R} fill="#050a14" stroke="#1c2a44" />
        {[80, 70, 60, 50].map((l) => {
          const r = ((90 - l) / SPAN) * R;
          return (
            <g key={l}>
              <circle cx={C} cy={C} r={r} fill="none" stroke="#1c2a44" strokeDasharray="2 3" />
              <text x={C + 3} y={C - r - 2} fontSize="7" fill="#64748b">{l}°{south ? "S" : "N"}</text>
            </g>
          );
        })}
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r="1.7"
            fill={`hsl(${150 - Math.min(d.v, 100) * 1.2} 75% 55%)`}
            opacity={Math.min(0.95, 0.2 + d.v / 120)} />
        ))}
        <text x={C} y="9" fontSize="8" fill="#64748b" textAnchor="middle">0°</text>
        <text x="292" y={C + 3} fontSize="8" fill="#64748b" textAnchor="end">90°E</text>
        <text x={C} y="298" fontSize="8" fill="#64748b" textAnchor="middle">180°</text>
        <text x="8" y={C + 3} fontSize="8" fill="#64748b">90°W</text>
        {m && (
          <g>
            <circle cx={m[0]} cy={m[1]} r="6" fill="none" stroke="#fff" strokeWidth="1.5" />
            <circle cx={m[0]} cy={m[1]} r="2" fill="#fff" />
          </g>
        )}
      </svg>
      <div className="mx-auto mt-2 flex max-w-md items-center gap-2 text-[11px] text-slate-500">
        <span>Low</span>
        <span className="h-1.5 flex-1 rounded-full" style={{ background: "linear-gradient(90deg, hsl(150 75% 55% / .4), hsl(90 75% 55%), hsl(30 75% 55%))" }} />
        <span>High</span>
      </div>
      <p className="mx-auto mt-1 max-w-md text-[11px] text-slate-500">
        Grid view centred on the geographic pole, with no coastlines. Source: NOAA SWPC OVATION model.
      </p>
    </div>
  );
}