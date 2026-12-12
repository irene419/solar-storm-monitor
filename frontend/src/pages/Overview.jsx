import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";

const VIDEO = {
  id: "3yd_qfTsm9I",
  eyebrow: "Featured Video",
};

const IMAGES = {
  overview: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQK4qEEdddhgd89jpi5XfEYVwDyUBKfITPh7D_AGHUU3Q&s=10", alt: "The Sun and Earth", blend: true },
  grid: { src: "https://inteng-storage.s3.amazonaws.com/2022/10/01/image/jpeg/5KSkVysJdzqHlVErUOlvnqaPcEIfp4lTPC12mY2U.jpg", alt: "Electrical power grid", blend: false },
  gps: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8ecCKF4EENuFZ6dlz89gGSMgOQdDYEerygQDnO5KF2A&s=10", alt: "Navigation satellite", blend: true },
  aurora: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_Ua1tkzfHjuMIYBk7Pnm5bnEAjuIn2OWNyvzsYh9usg&s=10", alt: "Aurora in the night sky", blend: true },
  history: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3iFGo9nl6EWNB4tJgmGcrzcp4MdkEeTJzFioREQocZA&s=10", alt: "Historic solar storm", blend: false },
  learn: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGv5dqF3Yzg5MPI0HyfIYBM3DvVyHuIoMgIhgegdBY-O5yCpX6qSBfxMlk&s=10", alt: "The Sun", blend: true },
};

// Order: grid, gps, aurora, history, learn. Images alternate left/right automatically.
const SECTIONS = [
  {
    eyebrow: "Electric Grid Watch", title: "Protecting Our Power Supply",
    body: "Electricity powers almost everything around us, but powerful geomagnetic storms can interfere with the systems that deliver it. When solar activity disturbs Earth’s magnetic field, it can generate unwanted electrical currents in power networks, potentially overheating transformers and disrupting electricity supply. The 1989 Quebec blackout showed just how serious these events can be. This section helps monitor geomagnetic conditions and potential risks to electrical infrastructure, giving grid professionals information they can use to prepare and take precautionary measures.",
    to: "/electric-grid-watch", cta: "Open Electric Grid Watch", img: IMAGES.grid,
  },
  {
    eyebrow: "GPS & Navigation", title: "When Signals Become Unreliable",
    body: "We depend on GPS and radio communications to navigate, guide aircraft and ships, and keep transport systems running. However, solar activity can disturb Earth’s ionosphere, interfering with satellite navigation signals and reducing positioning accuracy. It can also disrupt high-frequency radio communications used by aircraft and maritime operators. This section monitors space-weather conditions that could affect navigation and communication, helping users understand when these systems may be at risk.",
    to: "/gps-navigation", cta: "Open GPS & Navigation", img: IMAGES.gps,
  },
  {
    eyebrow: "Aurora Guide", title: "The Beautiful Side of Solar Storms",
    body: "Not everything about solar storms is destructive. When energetic particles interact with gases in Earth’s upper atmosphere, they create one of nature’s most beautiful displays: the Northern and Southern Lights, known as auroras. They are usually visible near the polar regions, but stronger geomagnetic storms can make them visible much farther away. This section helps aurora enthusiasts, explorers and photographers follow geomagnetic activity and identify conditions that could make aurora sightings possible.",
    to: "/aurora-guide", cta: "Open Aurora Guide", img: IMAGES.aurora,
  },
  {
    eyebrow: "History", title: "Lessons From Past Solar Storms",
    body: "Solar storms are not just a future possibility; history shows us what they can do. In 1859, the Carrington Event disrupted telegraph systems across the world. In 1989, a geomagnetic storm caused a major blackout in Quebec, leaving millions without electricity for several hours. These events happened when our dependence on technology was much smaller than it is today. This section explores major solar storms throughout history, their effects and what they can teach us about preparing for future events.",
    to: "/storm-history", cta: "Open Storm History", img: IMAGES.history,
  },
  {
    eyebrow: "Learn", title: "Understanding the Science",
    body: "What exactly is a solar flare? What causes a coronal mass ejection? And how can something happening millions of kilometres away affect technology on Earth? This section explores the science behind space weather, explaining the Sun’s activity, solar cycles, solar wind, Earth’s magnetic field and the effects of solar storms. Whether you’re new to space science or simply curious about the Sun, this is where you can understand how it all works.",
    to: "/learn", cta: "Open Learn", img: IMAGES.learn,
  },
];

/* ---------- presentation ---------- */
function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`transition duration-700 ease-out motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// Large image with only the outermost edge softened so it blends into the page.
function Art({ img }) {
  const mask = "radial-gradient(ellipse closest-side at center, #000 68%, transparent 100%)";
  return (
    <div className="relative w-full">
      <div className="absolute inset-6 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
      <img
        src={img.src}
        alt={img.alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="relative aspect-[4/3] w-full scale-105 object-cover"
        style={{ WebkitMaskImage: mask, maskImage: mask, mixBlendMode: img.blend ? "screen" : "normal" }}
      />
    </div>
  );
}

function Block({ eyebrow, title, children, to, cta, img, flip }) {
  return (
    <Reveal className={`mx-auto flex max-w-6xl flex-col items-center gap-8 md:gap-12 ${flip ? "md:flex-row-reverse" : "md:flex-row"}`}>
      <div className="w-full md:w-[44%]">
        <p className="font-display text-base font-medium text-accent md:text-lg">{eyebrow}</p>
        {title && (
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white md:text-4xl">{title}</h2>
        )}
        {children}
        {to && (
          <Link to={to} className="btn-primary mt-6 inline-flex items-center gap-2">
            {cta} <ArrowRight size={16} />
          </Link>
        )}
      </div>
      <div className="w-full md:w-[56%]"><Art img={img} /></div>
    </Reveal>
  );
}

// Clickable thumbnail that opens the video on YouTube in a new tab.
function VideoCard({ id, eyebrow }) {
  const [thumb, setThumb] = useState(`https://img.youtube.com/vi/${id}/maxresdefault.jpg`);

  // Fall back to the smaller thumbnail if the HD one doesn't exist.
  const fallback = () => setThumb(`https://img.youtube.com/vi/${id}/hqdefault.jpg`);

  return (
    <a
      href={`https://www.youtube.com/watch?v=${id}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Watch the featured video on YouTube"
      className="group mx-auto block max-w-4xl"
    >
      {eyebrow && <p className="font-display text-base font-medium text-accent md:text-lg">{eyebrow}</p>}

      <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-2xl border border-white/20 shadow-2xl shadow-black/40">
        <img
          src={thumb}
          alt="Featured video thumbnail"
          loading="lazy"
          onError={fallback}
          onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) fallback(); }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Soft dark overlay so the play button stands out */}
        <div className="absolute inset-0 bg-black/25 transition-colors duration-300 group-hover:bg-black/10" aria-hidden="true" />

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 shadow-lg ring-4 ring-white/30 transition duration-300 group-hover:scale-110 md:h-20 md:w-20">
            <Play className="ml-1 h-7 w-7 fill-white text-white md:h-9 md:w-9" />
          </span>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-400 transition-colors group-hover:text-slate-200">
        Watch on YouTube <ArrowRight size={14} className="inline" />
      </p>
    </a>
  );
}

export default function Overview() {
  return (
    <div>
      {/* Page header (same style as Learn) */}
      <h1 className="text-3xl font-bold text-white">Understanding Space Weather</h1>
      <p className="text-slate-300 mt-2">
        The Sun, its storms, and how they affect Earth.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      {/* Intro */}
      <section className="pb-12 pt-4 md:pb-16 md:pt-8">
        <Reveal className="mx-auto max-w-6xl">
          <div className="md:flow-root">
            {/* Image floats right; text wraps around and under it on desktop */}
            <div className="mb-6 w-full md:float-right md:mb-4 md:ml-10 md:w-[52%]">
              <Art img={IMAGES.overview} />
            </div>

            <p className="font-display text-base font-medium text-accent md:text-lg">Overview</p>

            <p className="mt-4 leading-relaxed text-slate-400">
              Just like the weather we experience on Earth, space weather can be calm or extreme. The Sun goes through an approximately 11-year cycle of activity, during which it releases solar flares and coronal mass ejections (CMEs) that send radiation and charged particles into space.
            </p>
            <p className="mt-3 leading-relaxed text-slate-400">
              When these eruptions are directed towards Earth, our planet’s magnetic field, known as the magnetosphere, acts as a protective shield, deflecting most charged particles and protecting us from their direct effects. However, this shield does not protect our technology in the same way. Solar activity can disturb Earth’s magnetic environment and affect the systems we depend on, including power grids, GPS and satellite communications.
            </p>
            <p className="mt-3 leading-relaxed text-slate-400">
              To understand what’s happening, we monitor solar wind speed, density and magnetic field conditions, alongside the <strong className="font-semibold text-slate-200">Kp index</strong>, which measures disturbances in Earth’s magnetic field on a scale of 0 to 9. The higher the Kp value, the stronger the geomagnetic disturbance. Solar Storm Monitor brings these measurements together to help people understand solar activity, identify potential threats and see how they could affect our planet.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Featured video */}
      <section className="pb-14 md:pb-20">
        <Reveal>
          <VideoCard {...VIDEO} />
        </Reveal>
      </section>

      {SECTIONS.map((s, i) => (
        <section key={s.to} className="border-t border-line py-14 md:py-20">
          <Block {...s} flip={i % 2 === 0}>
            <p className="mt-4 leading-relaxed text-slate-400">{s.body}</p>
          </Block>
        </section>
      ))}
    </div>
  );
}