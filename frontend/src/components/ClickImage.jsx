import { useEffect, useState } from "react";

// Click-to-enlarge image. Hides itself if the file is missing.
export default function ClickImage({ src, alt, credit, href, height = "h-44", className = "" }) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (broken) return null;

  const creditLine = credit && (
    <>
      {credit}
      {href && (
        <>
          {" · "}
          <a href={href} target="_blank" rel="noreferrer" className="underline hover:text-white">Source</a>
        </>
      )}
    </>
  );

  return (
    <>
      <figure className={className}>
        <button
          onClick={() => setOpen(true)}
          className={`block w-full cursor-zoom-in overflow-hidden rounded-lg ${height}`}
          aria-label={`Enlarge image: ${alt}`}
        >
          <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover transition hover:scale-105" />
        </button>
        {creditLine && <figcaption className="mt-1 text-[11px] text-slate-400">{creditLine}</figcaption>}
      </figure>

      {open && (
        <div role="dialog" aria-modal="true" onClick={() => setOpen(false)} className="fixed inset-0 z-[60] grid place-items-center bg-black/85 p-4">
          <figure className="max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={src} alt={alt} className="max-h-[80vh] w-auto rounded-lg object-contain" />
            <figcaption className="mt-2 flex items-center justify-between gap-4 text-xs text-slate-300">
              <span>{alt}{creditLine && <> · {creditLine}</>}</span>
              <button onClick={() => setOpen(false)} className="rounded-md border border-white/30 px-3 py-1 text-white hover:bg-white/10">Close</button>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}