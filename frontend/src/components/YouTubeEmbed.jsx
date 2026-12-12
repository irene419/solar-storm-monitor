import { useState } from "react";
import { Play } from "lucide-react";
import { glass } from "./ui";

export default function YouTubeEmbed({ id, title, description, credit }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className={`${glass} overflow-hidden`}>
      <div className="relative aspect-video bg-black">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlaying(true)} className="group absolute inset-0 w-full" aria-label={`Play video: ${title}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-black/60 ring-1 ring-white/40 group-hover:bg-black/80">
                <Play size={28} className="ml-1 text-white" fill="white" />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="p-4">
        <p className="font-semibold text-white">{title}</p>
        {description && <p className="mt-1 text-sm text-slate-300">{description}</p>}
        {credit && <p className="mt-1 text-xs text-slate-400">{credit}</p>}
      </figcaption>
    </figure>
  );
}