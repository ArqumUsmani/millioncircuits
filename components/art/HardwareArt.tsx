import type { CategoryId } from "@/data/categories";

/** The kinds of hardware the drawings cover. */
export type ProductType =
  | "switch"
  | "router"
  | "firewall"
  | "wireless"
  | "server"
  | "storage"
  | "cpu"
  | "memory"
  | "drive"
  | "psu"
  | "transceiver"
  | "dac"
  | "fiber";

// Schematic hardware drawings for the category frames: line art on the
// frame's dot grid, in the logo's imagery colours (--art-*). No photos, no
// vendor marks. viewBox 320 × 220 matches the 16:11 frame.

const navy = "var(--art-navy)";
const blue = "var(--art-circuit)";
const glow = "var(--art-glow)";

const stroke = { fill: "none", stroke: navy, strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thin = { ...stroke, strokeWidth: 1 };

/** A trace entering the drawing from the frame edge, ending on a pad. */
function Lead({ d, x, y }: { d: string; x: number; y: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke={blue} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x} cy={y} r={3} fill="var(--fog)" stroke={blue} strokeWidth={1.25} />
    </g>
  );
}

function Ports({ x, y, n, w = 11, h = 8, gap = 4 }: { x: number; y: number; n: number; w?: number; h?: number; gap?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + i * (w + gap)} y={y} width={w} height={h} rx={1} {...thin} />
      ))}
    </g>
  );
}

function Switch() {
  return (
    <>
      <Lead d="M0 150H24L36 138" x={36} y={138} />
      <rect x={28} y={84} width={264} height={56} rx={4} {...stroke} fill="var(--fog)" />
      <rect x={20} y={88} width={8} height={48} rx={2} {...thin} />
      <rect x={292} y={88} width={8} height={48} rx={2} {...thin} />
      <Ports x={48} y={96} n={12} />
      <Ports x={48} y={116} n={12} />
      <Ports x={238} y={98} n={2} w={16} h={11} gap={6} />
      <Ports x={238} y={115} n={2} w={16} h={11} gap={6} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={40} cy={98 + i * 10} r={2} fill={i === 0 ? glow : blue} />
      ))}
    </>
  );
}

function Firewall() {
  return (
    <>
      <Lead d="M320 70H300L288 82" x={288} y={82} />
      {[64, 124].map((y, k) => (
        <g key={y}>
          <rect x={56} y={y} width={208} height={40} rx={4} {...stroke} fill="var(--fog)" />
          <Ports x={128} y={y + 16} n={8} w={10} h={8} gap={5} />
          <rect x={72} y={y + 14} width={36} height={12} rx={2} {...thin} />
          <circle cx={244} cy={y + 20} r={2.5} fill={k === 0 ? glow : blue} />
        </g>
      ))}
    </>
  );
}

function Wireless() {
  return (
    <>
      <Lead d="M0 190H120L136 174" x={136} y={174} />
      {[64, 84, 104].map((r, i) => (
        <path key={r} d={`M${160 - r * 0.77} ${128 - r * 0.64}A${r} ${r} 0 0 1 ${160 + r * 0.77} ${128 - r * 0.64}`} {...stroke} stroke={i === 0 ? blue : navy} opacity={1 - i * 0.25} />
      ))}
      <ellipse cx={160} cy={140} rx={48} ry={20} {...stroke} fill="var(--fog)" />
      <ellipse cx={160} cy={136} rx={48} ry={20} {...stroke} fill="var(--fog)" />
      <circle cx={160} cy={136} r={3} fill={glow} stroke={blue} />
    </>
  );
}

function Server() {
  return (
    <>
      <Lead d="M320 186H292L276 170" x={276} y={170} />
      <rect x={36} y={60} width={248} height={100} rx={5} {...stroke} fill="var(--fog)" />
      {Array.from({ length: 12 }, (_, i) => {
        const x = 52 + (i % 4) * 52;
        const y = 72 + Math.floor(i / 4) * 26;
        return (
          <g key={i}>
            <rect x={x} y={y} width={44} height={20} rx={2} {...thin} />
            <path d={`M${x + 6} ${y + 10}H${x + 30}`} {...thin} />
            <circle cx={x + 37} cy={y + 10} r={1.75} fill={i % 5 === 0 ? glow : blue} />
          </g>
        );
      })}
      <path d="M268 72V148" {...thin} />
    </>
  );
}

function Components() {
  const pins = [];
  for (let i = 0; i < 7; i++) {
    pins.push(<path key={`t${i}`} d={`M${66 + i * 10} 60V52`} {...thin} />);
    pins.push(<path key={`b${i}`} d={`M${66 + i * 10} 140V148`} {...thin} />);
    pins.push(<path key={`l${i}`} d={`M58 ${70 + i * 10}H50`} {...thin} />);
    pins.push(<path key={`r${i}`} d={`M138 ${70 + i * 10}H146`} {...thin} />);
  }
  return (
    <>
      <Lead d="M0 40H40L50 50" x={50} y={50} />
      <rect x={58} y={60} width={80} height={80} rx={6} {...stroke} fill="var(--fog)" />
      <rect x={76} y={78} width={44} height={44} rx={3} {...stroke} stroke={blue} />
      {pins}
      <path d="M168 120H296V150H236V146H228V150H168Z" {...stroke} fill="var(--fog)" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={176 + i * 15} y={126} width={11} height={14} rx={1} {...thin} />
      ))}
      <path d="M176 150V156M188 150V156M200 150V156M212 150V156M248 150V156M260 150V156M272 150V156M284 150V156" {...thin} />
    </>
  );
}

function Optics() {
  return (
    <>
      <rect x={40} y={92} width={136} height={36} rx={4} {...stroke} fill="var(--fog)" />
      <path d="M40 104H24V116H40" {...stroke} />
      <path d="M60 128V136H96V128" {...thin} />
      <rect x={176} y={98} width={24} height={24} rx={3} {...stroke} />
      <circle cx={184} cy={110} r={2.5} fill={glow} stroke={blue} />
      <circle cx={194} cy={110} r={2.5} fill={blue} />
      <path d="M200 106C236 106 244 64 296 64H320" fill="none" stroke={blue} strokeWidth={1.5} strokeLinecap="round" />
      <path d="M200 114C244 114 252 76 300 76H320" {...stroke} />
      <path d="M60 104H120M60 116H104" {...thin} />
    </>
  );
}

function Router() {
  return (
    <>
      <Lead d="M0 160H32L44 148" x={44} y={148} />
      <rect x={52} y={88} width={216} height={48} rx={4} {...stroke} fill="var(--fog)" />
      <rect x={68} y={100} width={56} height={24} rx={2} {...thin} />
      <rect x={132} y={100} width={56} height={24} rx={2} {...thin} />
      <Ports x={200} y={108} n={3} w={12} h={9} gap={4} />
      <circle cx={252} cy={100} r={2.5} fill={glow} stroke={blue} />
    </>
  );
}

function Storage() {
  return (
    <>
      <Lead d="M0 180H40L52 168" x={52} y={168} />
      <rect x={44} y={64} width={232} height={92} rx={5} {...stroke} fill="var(--fog)" />
      {Array.from({ length: 8 }, (_, i) => {
        const x = 60 + (i % 4) * 50;
        const y = 76 + Math.floor(i / 4) * 36;
        return (
          <g key={i}>
            <rect x={x} y={y} width={42} height={28} rx={2} {...thin} />
            <circle cx={x + 34} cy={y + 8} r={1.75} fill={i % 3 === 0 ? glow : blue} />
          </g>
        );
      })}
      <path d="M262 76V144" {...thin} />
    </>
  );
}

function Cpu() {
  const pins = [];
  for (let i = 0; i < 9; i++) {
    pins.push(<path key={`t${i}`} d={`M${120 + i * 10} 60V50`} {...thin} />);
    pins.push(<path key={`b${i}`} d={`M${120 + i * 10} 160V170`} {...thin} />);
    pins.push(<path key={`l${i}`} d={`M110 ${70 + i * 10}H100`} {...thin} />);
    pins.push(<path key={`r${i}`} d={`M210 ${70 + i * 10}H220`} {...thin} />);
  }
  return (
    <>
      <Lead d="M320 40H260L248 52" x={248} y={52} />
      <rect x={110} y={60} width={100} height={100} rx={8} {...stroke} fill="var(--fog)" />
      <rect x={132} y={82} width={56} height={56} rx={4} {...stroke} stroke={blue} />
      {pins}
    </>
  );
}

function Memory() {
  return (
    <>
      <Lead d="M0 60H48L60 72" x={60} y={72} />
      <path d="M40 92H280V136H176V130H164V136H40Z" {...stroke} fill="var(--fog)" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={50 + i * 25} y={100} width={18} height={22} rx={1} {...thin} />
      ))}
      <path d={Array.from({ length: 20 }, (_, i) => `M${48 + i * 12} 136V144`).join("")} {...thin} />
    </>
  );
}

function Drive() {
  return (
    <>
      <Lead d="M320 180H280L268 168" x={268} y={168} />
      <rect x={80} y={40} width={160} height={140} rx={8} {...stroke} fill="var(--fog)" />
      <circle cx={160} cy={100} r={40} {...thin} />
      <circle cx={160} cy={100} r={6} {...stroke} stroke={blue} />
      <path d="M216 60L176 104" {...stroke} />
      <circle cx={216} cy={60} r={4} {...thin} />
      <rect x={96} y={156} width={128} height={12} rx={2} {...thin} />
    </>
  );
}

function Psu() {
  return (
    <>
      <Lead d="M0 170H44L56 158" x={56} y={158} />
      <rect x={56} y={76} width={208} height={72} rx={5} {...stroke} fill="var(--fog)" />
      <circle cx={104} cy={112} r={24} {...thin} />
      <path d="M104 88V136M80 112H128M87 95L121 129M121 95L87 129" {...thin} />
      <rect x={152} y={100} width={64} height={24} rx={3} {...thin} />
      <path d="M232 92V132" {...stroke} />
      <circle cx={248} cy={96} r={2.5} fill={glow} stroke={blue} />
    </>
  );
}

function Transceiver() {
  return (
    <>
      <Lead d="M320 160H284L272 148" x={272} y={148} />
      <rect x={64} y={92} width={160} height={36} rx={4} {...stroke} fill="var(--fog)" />
      <path d="M64 104H48V116H64" {...stroke} />
      <path d="M84 128V136H120V128" {...thin} />
      <rect x={224} y={98} width={28} height={24} rx={3} {...stroke} />
      <circle cx={233} cy={110} r={2.5} fill={glow} stroke={blue} />
      <circle cx={243} cy={110} r={2.5} fill={blue} />
      <path d="M84 104H152M84 116H136" {...thin} />
    </>
  );
}

function Fiber() {
  return (
    <>
      <path d="M48 140C48 80 160 60 192 100C224 140 272 128 272 88" fill="none" stroke={blue} strokeWidth={1.5} strokeLinecap="round" />
      <path d="M56 140C56 88 160 72 186 106C218 148 280 136 280 88" {...stroke} />
      <rect x={40} y={140} width={24} height={28} rx={3} {...stroke} fill="var(--fog)" />
      <rect x={264} y={60} width={24} height={28} rx={3} {...stroke} fill="var(--fog)" />
      <circle cx={52} cy={168} r={2.5} fill={glow} stroke={blue} />
      <circle cx={276} cy={60} r={2.5} fill={glow} stroke={blue} />
    </>
  );
}

function Dac() {
  return (
    <>
      <rect x={32} y={92} width={72} height={30} rx={4} {...stroke} fill="var(--fog)" />
      <rect x={216} y={92} width={72} height={30} rx={4} {...stroke} fill="var(--fog)" />
      <path d="M104 107C144 107 144 160 160 160C176 160 176 107 216 107" fill="none" stroke={blue} strokeWidth={2} strokeLinecap="round" />
      <path d="M44 100H84M228 100H268" {...thin} />
      <circle cx={92} cy={114} r={2.5} fill={glow} stroke={blue} />
    </>
  );
}

export type ArtKind = ProductType | "components" | "optics";

const ART: Record<ArtKind, () => React.JSX.Element> = {
  switch: Switch,
  router: Router,
  firewall: Firewall,
  wireless: Wireless,
  server: Server,
  storage: Storage,
  cpu: Cpu,
  memory: Memory,
  drive: Drive,
  psu: Psu,
  transceiver: Transceiver,
  fiber: Fiber,
  dac: Dac,
  components: Components,
  optics: Optics,
};

const CATEGORY_ART: Record<CategoryId, ArtKind> = {
  networking: "switch",
  security: "firewall",
  wireless: "wireless",
  servers: "server",
  components: "components",
  optics: "optics",
};

export function HardwareArt({ kind }: { kind: ArtKind }) {
  const Art = ART[kind];
  return (
    <svg viewBox="0 0 320 220" className="block size-full" aria-hidden focusable={false}>
      <Art />
    </svg>
  );
}

export function CategoryArt({ id }: { id: CategoryId }) {
  return <HardwareArt kind={CATEGORY_ART[id]} />;
}
