const VIDEO_ID = "OT6XUHVyuHw";

const topics = [
  {
    title: "The Sun Can Erupt",
    body: "The Sun isn't a quiet ball of fire. Its constantly shifting magnetic fields can suddenly release enormous amounts of energy, producing eruptions such as solar flares and coronal mass ejections (CMEs). A solar flare is a powerful burst of radiation, while a CME is a massive cloud of charged plasma and magnetic fields launched into space. They can happen together, but one does not necessarily mean the other occurred.",
  },
  {
    title: "But Does Every Eruption Threaten Earth?",
    body: "No. Direction matters. An eruption can blast material into space without coming anywhere near Earth. A CME becomes a concern for us when it is directed toward Earth and its magnetic field interacts strongly with Earth's magnetic field. Even then, the severity depends on factors such as the CME's speed, magnetic-field orientation, and the resulting geomagnetic disturbance.",
  },
  {
    title: "What Would We Detect First?",
    wide: true,
    body: "If a powerful Earth-directed eruption happened today, one of the first things we'd detect would be the solar flare's electromagnetic radiation. X-rays travel at the speed of light and reach Earth in about 8 minutes. They can disturb the ionosphere and cause radio communication disruptions, particularly on the sunlit side of Earth.\n\nAfter that, extremely energetic particles can arrive in tens of minutes, creating a radiation storm that can be dangerous for astronauts and can damage or disrupt spacecraft electronics.\n\nThe CME itself arrives much later. Depending on its speed, it can take roughly 15 hours to several days, with many CMEs reaching Earth in around 1–3 days. When it arrives, it can compress and disturb Earth's magnetosphere, potentially producing a geomagnetic storm.",
  },
  {
    title: "Effects",
    wide: true,
    body: "A strong geomagnetic storm can produce spectacular auroras, but it can also interfere with satellites, GPS, radio communications, and electrical power systems. Rapid changes in Earth's magnetic field can induce currents in long conductors, including power-transmission networks, potentially placing stress on transformers and contributing to grid instability or outages.",
  },
  {
    title: "The Solar Cycle",
    body: "The Sun's activity rises and falls in a cycle of roughly 11 years. Near solar minimum, flares and CMEs are rare. Near solar maximum, sunspots multiply and eruptions become far more frequent. Big storms can still happen at any point in the cycle, but they are more likely around the peak. Solar Cycle 25 reached its peak activity period around 2024–2025.",
  },
  {
    title: "How Storms Are Measured",
    body: "Flares are ranked by their X-ray brightness in classes A, B, C, M, and X, and each class is ten times stronger than the one before it. Geomagnetic storms are rated by NOAA on a scale from G1 (minor) to G5 (extreme). Radiation storms (S1–S5) and radio blackouts (R1–R5) have their own scales too.",
  },
  
  {
    title: "Why Do Auroras Happen?",
    body: "During a geomagnetic storm, charged particles are funneled along Earth's magnetic field lines toward the polar regions. There they collide with atoms and molecules in the upper atmosphere and make them glow. Oxygen produces green and red light, while nitrogen produces blue and purple. Stronger storms push the auroral oval farther from the poles, so more people can see it.",
  },
  {
    title: "How We Monitor and Prepare",
    body: "Spacecraft such as SOHO and the Solar Dynamics Observatory watch the Sun continuously, while satellites positioned between the Sun and Earth measure incoming solar wind and can give roughly 15–60 minutes of warning before a CME arrives. Agencies like NOAA's Space Weather Prediction Center issue alerts, so satellite operators can put spacecraft in safe mode, power grid operators can adjust their systems, and airlines can reroute flights near the poles.",
  },
];

export default function LearnPage() {
  return (
    <>
      <h1 className="text-3xl font-bold text-white">Learn</h1>
      <p className="text-slate-300 mt-2">
        Understand the Sun, its storms, and how they affect Earth.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      {/* Topic cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {topics.map((topic) => (
          <div
            key={topic.title}
            className={`bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-5 shadow-lg hover:bg-white/15 transition-colors ${
              topic.wide ? "md:col-span-2" : ""
            }`}
          >
            <h2 className="text-lg font-semibold text-white mb-2">{topic.title}</h2>
            {topic.body.split("\n\n").map((para, i) => (
              <p key={i} className="text-sm text-slate-200 leading-relaxed mb-2 last:mb-0">
                {para}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* Recommended video (at the end) */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-5 shadow-lg mt-4">
        <h2 className="text-lg font-semibold text-white mb-1">Recommended Watch</h2>
        <p className="text-sm text-slate-300 mb-4">
          A documentary on solar storms that's worth your time if you want to see these ideas explained visually.
        </p>

        <div className="aspect-video w-full overflow-hidden rounded-lg">
          <iframe
            className="w-full h-full"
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
          className="inline-block mt-3 text-sm text-sky-300 hover:text-sky-200 underline"
        >
          Watch on YouTube
        </a>
      </div>
    </>
  );
}