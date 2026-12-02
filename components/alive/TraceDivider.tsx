/**
 * A circuit-trace divider between sections: a hairline with a 45° step and
 * two pads, with a pulse of current running along it.
 */
export function TraceDivider({ flip = false }: { flip?: boolean }) {
  const d = flip ? "M0 8H760L792 40H1440" : "M0 40H648L680 8H1440";
  return (
    <div aria-hidden className="shell">
      <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="circuit block h-12 w-full">
        <path className="c-line" d={d} />
        <circle className="c-node" cx={flip ? 760 : 648} cy={flip ? 8 : 40} r={4} />
        <circle className="c-node" cx={flip ? 792 : 680} cy={flip ? 40 : 8} r={4} />
        <path className="c-pulse" d={d} pathLength={1} style={{ ["--d" as string]: "9s" }} />
      </svg>
    </div>
  );
}
