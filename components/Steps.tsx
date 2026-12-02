import { Reveal } from "./Reveal";

export type Step = { label: string; title: string; body: string };

/**
 * A process, left to right: numbered cards on fog. Two columns on tablets,
 * one row from desktop (up to five steps).
 */
export function Steps({ steps }: { steps: Step[] }) {
  const cols = steps.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4";
  return (
    <ol className={`grid gap-4 md:grid-cols-2 ${cols}`}>
      {steps.map((s, i) => (
        <Reveal as="li" key={s.title} index={i} className="card-hairline flex flex-col p-6 md:p-8">
          <div className="flex items-center gap-4">
            <span className="grid size-10 flex-none place-items-center rounded-full border border-mist bg-paper font-mono text-mono-label text-signal">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="font-mono text-mono-label uppercase text-ash">{s.label}</span>
          </div>
          <h3 className="mt-8 font-display text-title">{s.title}</h3>
          <p className="mt-4 text-body-s text-graphite">{s.body}</p>
        </Reveal>
      ))}
    </ol>
  );
}
