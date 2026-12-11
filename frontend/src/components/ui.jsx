import { useState } from "react";

export const glass = "bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-lg";

export const TONES = {
  green: "text-green-400 border-green-400/40",
  amber: "text-amber-400 border-amber-400/40",
  red: "text-red-400 border-red-400/40",
  slate: "text-slate-300 border-white/20",
};

export function InfoTip({ what, concerning, everyday }) {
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

export function StatusCard({ label, value, tone = "slate", note, info }) {
  return (
    <div className={`${glass} p-4 border-l-4 ${TONES[tone]}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-slate-200">{label}</p>
        {info && <InfoTip {...info} />}
      </div>
      <p className={`text-2xl font-bold mt-1 ${TONES[tone].split(" ")[0]}`}>{value}</p>
      <p className="text-xs text-slate-300 mt-1">{note}</p>
    </div>
  );
}
// Color for a Kp reading
export function kpTone(kp) {
  if (kp == null) return "slate";
  if (kp < 4) return "green";
  if (kp < 6) return "amber";
  return "red";
}