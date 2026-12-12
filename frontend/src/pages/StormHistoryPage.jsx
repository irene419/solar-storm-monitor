import ClickImage from "../components/ClickImage";
import { STORM_EVENTS } from "../data/stormEvents";

export default function StormHistoryPage() {
  return (
    <>
      <h1 className="text-3xl font-bold text-white">Storm History</h1>
      <p className="text-slate-300 mt-2">
        Solar storms have shaped history more than most people realize.
      </p>
      <p className="text-sm text-slate-300 mt-3 max-w-3xl leading-relaxed">
        These are some of the most significant solar and geomagnetic events recorded throughout history. They show how solar
        activity has affected communication systems, electricity networks, satellites and technology, and why monitoring space
        weather matters.
      </p>
      <div className="border-b border-white/20 my-6"></div>

      <div className="space-y-5">
        {STORM_EVENTS.map((event, i) => (
          <article
            key={event.title}
            className="bg-white/10 backdrop-blur-md border border-white/20 border-l-4 border-l-amber-400 rounded-xl p-5 shadow-lg hover:bg-white/15 transition-colors"
          >
            <div className={`flex flex-col gap-5 md:items-center ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
              <ClickImage
                src={event.image}
                alt={`${event.title}, ${event.date}`}
                credit={event.credit}
                href={event.href}
                height="h-52"
                className="w-full md:w-2/5 md:flex-shrink-0"
              />
              <div className="flex-1">
                <p className="text-xs font-medium text-amber-300 uppercase tracking-wide">{event.date}</p>
                <h2 className="text-lg font-semibold text-white mt-1">{event.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{event.level}</p>
                <p className="text-sm text-slate-200 leading-relaxed mt-3">{event.summary}</p>
                {event.detail && <p className="text-sm text-slate-200 leading-relaxed mt-2">{event.detail}</p>}
                <p className="text-sm text-slate-200 leading-relaxed mt-3">
                  <span className="font-semibold text-white">Why it matters: </span>
                  {event.why}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-5 shadow-lg mt-6">
        <h2 className="text-lg font-semibold text-white mb-2">A lesson from history</h2>
        <p className="text-sm text-slate-200 leading-relaxed">
          From telegraph disruptions in the nineteenth century to satellite losses in the twenty-first century, these events show
          that solar storms are not just astronomical phenomena. They can affect the technology and infrastructure people depend
          on every day.
        </p>
        <p className="text-sm text-slate-200 leading-relaxed mt-2">
          Monitoring solar activity and understanding its potential effects are important steps towards preparing for future
          space-weather events.
        </p>
      </div>
    </>
  );
}