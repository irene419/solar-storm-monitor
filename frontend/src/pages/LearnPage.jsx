import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const VIDEO_ID = "OT6XUHVyuHw";

// Same images as your Overview page
const IMAGES = {
  sun: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQK4qEEdddhgd89jpi5XfEYVwDyUBKfITPh7D_AGHUU3Q&s=10", alt: "The Sun and Earth", blend: true },
  star: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGv5dqF3Yzg5MPI0HyfIYBM3DvVyHuIoMgIhgegdBY-O5yCpX6qSBfxMlk&s=10", alt: "The Sun", blend: true },
  grid: { src: "https://inteng-storage.s3.amazonaws.com/2022/10/01/image/jpeg/5KSkVysJdzqHlVErUOlvnqaPcEIfp4lTPC12mY2U.jpg", alt: "Electrical power grid", blend: false },
  gps: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8ecCKF4EENuFZ6dlz89gGSMgOQdDYEerygQDnO5KF2A&s=10", alt: "Navigation satellite", blend: true },
  aurora: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_Ua1tkzfHjuMIYBk7Pnm5bnEAjuIn2OWNyvzsYh9usg&s=10", alt: "Aurora in the night sky", blend: true },
  history: { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3iFGo9nl6EWNB4tJgmGcrzcp4MdkEeTJzFioREQocZA&s=10", alt: "Historic solar storm", blend: false },
};

/* ---------- small building blocks ---------- */

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.1 });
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

// Wide banner image. Dark-background pictures are blended into the page; photos get rounded corners.
function Banner({ img, tall = false }) {
  const mask = "radial-gradient(ellipse at center, #000 62%, transparent 100%)";
  const height = tall ? "h-64 md:h-[26rem]" : "h-52 md:h-80";
  return img.blend ? (
    <img
      src={img.src}
      alt={img.alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`w-full object-cover ${height}`}
      style={{ WebkitMaskImage: mask, maskImage: mask, mixBlendMode: "screen" }}
    />
  ) : (
    <img
      src={img.src}
      alt={img.alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`w-full rounded-2xl border border-white/15 object-cover shadow-2xl shadow-black/40 ${height}`}
    />
  );
}

// One beat of the story, sitting on the thread that runs down the page.
function Beat({ eyebrow, title, children }) {
  return (
    <Reveal className="relative pb-16 pl-7 md:pb-24 md:pl-12">
      <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent/20" aria-hidden="true" />
      <p className="font-display text-base font-medium text-accent md:text-lg">{eyebrow}</p>
      <h2 className="mt-2 max-w-3xl font-display text-2xl font-semibold tracking-tight text-white md:text-4xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </Reveal>
  );
}

const P = ({ children }) => <p className="max-w-2xl leading-relaxed text-slate-400">{children}</p>;

const Pull = ({ children }) => (
  <blockquote className="my-8 max-w-2xl border-l-2 border-accent pl-5 font-display text-xl italic leading-snug text-white md:text-2xl">
    {children}
  </blockquote>
);

const More = ({ to, children }) => (
  <Link to={to} className="mt-6 inline-flex items-center gap-2 text-sm text-accent transition-colors hover:text-white">
    {children} <ArrowRight size={14} />
  </Link>
);

/* ---------- the page ---------- */

export default function LearnPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white">Learn</h1>
      <p className="mt-2 text-slate-300">The story of space weather, from the Sun to your screen.</p>
      <div className="my-6 border-b border-white/20"></div>

      {/* Opening */}
      <Reveal className="mx-auto max-w-4xl pb-14 pt-4 md:pb-20">
        <p className="font-display text-2xl font-medium leading-snug text-white md:text-4xl">
          Every day, the Sun sends us light and warmth. Now and then, it sends something else.
        </p>
        <p className="mt-6 max-w-2xl leading-relaxed text-slate-400">
          Just like the weather on Earth, space weather can be calm or extreme. This page tells the story in order: what the Sun does, how the energy travels, what it can break, what it can paint across the sky, and how we watch for it. You don't need to know anything about space to follow along.
        </p>
      </Reveal>

      {/* The thread */}
      <div className="relative ml-1 border-l border-white/15 md:ml-4">
        {/* 1 */}
        <Beat eyebrow="It starts at the Sun" title="A star that never sits still">
          <Banner img={IMAGES.sun} tall />
          <div className="mt-6 space-y-3">
            <P>
              The Sun looks steady from the ground, but it is a churning ball of hot, electrically charged gas, tangled up in magnetic fields. The Sun goes through an approximately 11-year cycle of activity. Near the quiet end of the cycle, the surface is calm. Near the peak, dark sunspots multiply and the Sun becomes restless.
            </P>
            <P>
              Solar Cycle 25 reached its peak period around 2024 to 2025. Big storms can strike at any point in the cycle, but they are more likely around the busy years.
            </P>
          </div>
        </Beat>

        {/* 2 */}
        <Beat eyebrow="When the magnetic field snaps" title="The Sun erupts">
          <Banner img={IMAGES.star} />
          <div className="mt-6 space-y-3">
            <P>
              Those magnetic fields can twist until they suddenly snap and release enormous energy. Two kinds of eruption matter most. A solar flare is a powerful burst of radiation, like a flash of lightning. A coronal mass ejection (CME) is a massive cloud of charged plasma and magnetic field launched into space, more like a cannonball.
            </P>
            <P>
              They can happen together, but one does not mean the other occurred. And most of the time, it doesn't matter to us at all, because space is big and the Sun fires in every direction.
            </P>
          </div>
          <Pull>Direction is everything. A storm only matters if it is aimed at Earth.</Pull>
        </Beat>

        {/* 3 */}
        <Beat eyebrow="The long way across space" title="How a storm reaches us">
          <P>
            Say a powerful eruption points straight at Earth. The story doesn't arrive all at once. It comes in three stages, and each one reaches us at a different time.
          </P>
          <div className="mt-8 max-w-3xl divide-y divide-white/10 border-y border-white/10">
            {[
              ["About 8 minutes", "The flash", "X-rays travel at the speed of light. They can disturb the ionosphere and cut radio communication on the sunlit side of Earth."],
              ["Tens of minutes", "The radiation", "Extremely energetic particles follow. They can be dangerous for astronauts and can damage spacecraft electronics."],
              ["1 to 3 days", "The cloud", "The CME arrives last, taking roughly 15 hours to several days. When it hits, it compresses and shakes Earth's magnetic field."],
            ].map(([when, what, text]) => (
              <div key={what} className="grid gap-2 py-5 md:grid-cols-[11rem_1fr] md:gap-8">
                <div>
                  <p className="font-display text-xl font-semibold text-white">{when}</p>
                  <p className="text-sm text-accent">{what}</p>
                </div>
                <p className="leading-relaxed text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </Beat>

        {/* 4 */}
        <Beat eyebrow="Earth fights back" title="An invisible shield">
          <div className="space-y-3">
            <P>
              Earth is wrapped in a magnetic field called the magnetosphere. It deflects most of the charged particles heading our way, which is why people on the ground are safe from space weather.
            </P>
            <P>
              The shield protects us, but not our technology in the same way. When a strong CME slams into it, the field is squeezed and shaken, and that shaking is called a geomagnetic storm. Power grids, GPS and satellite communications are what feel it.
            </P>
          </div>
        </Beat>

        {/* 5 */}
        <Beat eyebrow="What the storm touches" title="The lights stay on, until they don't">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <Banner img={IMAGES.grid} />
              <h3 className="mt-5 font-display text-lg font-semibold text-white">Power grids</h3>
              <p className="mt-2 leading-relaxed text-slate-400">
                Rapid changes in Earth's magnetic field push unwanted currents through long power lines. They can overheat transformers and destabilise a grid. In 1989 a storm caused a blackout in Quebec that left millions without electricity for hours.
              </p>
              <More to="/electric-grid-watch">Open Electric Grid Watch</More>
            </div>
            <div>
              <Banner img={IMAGES.gps} />
              <h3 className="mt-5 font-display text-lg font-semibold text-white">GPS and radio</h3>
              <p className="mt-2 leading-relaxed text-slate-400">
                Solar activity disturbs the ionosphere, which scrambles satellite signals and lowers positioning accuracy. It can also cut the high-frequency radio used by aircraft and ships.
              </p>
              <More to="/gps-navigation">Open GPS &amp; Navigation</More>
            </div>
          </div>
        </Beat>

        {/* 6 */}
        <Beat eyebrow="The beautiful side" title="Why the sky glows">
          <Banner img={IMAGES.aurora} tall />
          <div className="mt-6 space-y-3">
            <P>
              During a geomagnetic storm, charged particles are funneled along Earth's magnetic field lines toward the poles. There they collide with atoms in the upper atmosphere and make them glow. Oxygen produces green and red light, and nitrogen produces blue and purple.
            </P>
            <P>
              The stronger the storm, the farther the auroral oval stretches from the poles, so more people get to see it.
            </P>
          </div>
          <More to="/aurora-guide">Open Aurora Guide</More>
        </Beat>

        {/* 7 */}
        <Beat eyebrow="It has happened before" title="Lessons from past storms">
          <Banner img={IMAGES.history} />
          <div className="mt-6 space-y-3">
            <P>
              In 1859, the Carrington Event disrupted telegraph systems across the world. Our dependence on technology was far smaller then than it is today, which is exactly why scientists take the next big storm seriously.
            </P>
          </div>
          <More to="/storm-history">Open Storm History</More>
        </Beat>

        {/* 8 */}
        <Beat eyebrow="Making sense of the numbers" title="How storms are measured">
          <div className="space-y-3">
            <P>
              The number you'll see most on this site is the <strong className="font-semibold text-slate-200">Kp index</strong>. It measures disturbance in Earth's magnetic field on a scale of 0 to 9. The higher the Kp value, the stronger the geomagnetic disturbance.
            </P>
            <P>
              NOAA also rates geomagnetic storms from G1 (minor) to G5 (extreme). Flares are ranked in classes A, B, C, M and X, and each class is ten times stronger than the one before it. Radiation storms (S1 to S5) and radio blackouts (R1 to R5) have their own scales too.
            </P>
          </div>
        </Beat>

        {/* 9 */}
        <Beat eyebrow="And now" title="Someone is always watching">
          <div className="space-y-3">
            <P>
              Spacecraft such as SOHO and the Solar Dynamics Observatory watch the Sun continuously. Satellites positioned between the Sun and Earth measure the incoming solar wind and can give roughly 15 to 60 minutes of warning before a CME arrives.
            </P>
            <P>
              Agencies like NOAA's Space Weather Prediction Center turn that data into alerts. With a warning, satellite operators can put spacecraft in safe mode, grid operators can adjust their systems, and airlines can reroute flights near the poles. Solar Storm Monitor brings the same measurements together so you can follow along.
            </P>
          </div>
          <Pull>The Sun will keep erupting. The difference is that now, we can see it coming.</Pull>

          {/* Video */}
          <div className="mt-2 max-w-3xl">
            <p className="font-display text-base font-medium text-accent md:text-lg">Recommended watch</p>
            <div className="mt-3 aspect-video w-full overflow-hidden rounded-2xl border border-white/20 shadow-2xl shadow-black/40">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${VIDEO_ID}`}
                title="Solar storms documentary"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <a
              href={`https://www.youtube.com/watch?v=${VIDEO_ID}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm text-slate-400 transition-colors hover:text-slate-200"
            >
              Watch on YouTube <ArrowRight size={14} className="inline" />
            </a>
          </div>
        </Beat>
      </div>
    </div>
  );
}