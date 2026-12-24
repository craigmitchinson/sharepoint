import { memo } from "react";
import { inks, pencil } from "./tokens";
import type { Kind, Problem, Stage } from "./types";

/* Every idea has its own print. The drawing comes from its id, the shapes from its type of innovation, the inks from the problem it solves.
   It develops as the idea does: pencil outline, first wash, halftone proof, full colour, finished print. */
const seeded = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
type Cut = (x: number, y: number, s: number, o: number) => string;
const quarter: Cut = (x, y, s, o) => [`M${x} ${y}h${s}a${s} ${s} 0 0 1 ${-s} ${s}z`, `M${x + s} ${y}v${s}a${s} ${s} 0 0 1 ${-s} ${-s}z`, `M${x + s} ${y + s}h${-s}a${s} ${s} 0 0 1 ${s} ${-s}z`, `M${x} ${y + s}v${-s}a${s} ${s} 0 0 1 ${s} ${s}z`][o];
const disc: Cut = (x, y, s) => { const r = s / 2; return `M${x} ${y + r}a${r} ${r} 0 1 0 ${s} 0a${r} ${r} 0 1 0 ${-s} 0z`; };
const ring: Cut = (x, y, s, o) => { const q = s / 4; return disc(x, y, s, o) + `M${x + q} ${y + s / 2}a${q} ${q} 0 1 1 ${2 * q} 0a${q} ${q} 0 1 1 ${-2 * q} 0z`; };
const half: Cut = (x, y, s, o) => { const r = s / 2; return o % 2 ? `M${x} ${y}h${s}a${r} ${r} 0 0 1 ${-s} 0z` : `M${x} ${y + s}h${s}a${r} ${r} 0 0 0 ${-s} 0z`; };
const wedge: Cut = (x, y, s, o) => [`M${x} ${y}h${s}l${-s} ${s}z`, `M${x} ${y}h${s}v${s}z`, `M${x + s} ${y}v${s}h${-s}z`, `M${x} ${y}v${s}h${s}z`][o];
const stairs: Cut = (x, y, s, o) => { const q = s / 4; return o % 2 ? `M${x} ${y + s}v${-q}h${q}v${-q}h${q}v${-q}h${q}v${-q}h${q}v${s}z` : `M${x} ${y}h${s}v${q}h${-q}v${q}h${-q}v${q}h${-q}v${q}h${-q}z`; };
const block: Cut = (x, y, s) => `M${x} ${y}h${s}v${s}h${-s}z`;
const pane: Cut = (x, y, s, o) => { const g = s * 0.12; return o % 2 ? `M${x} ${y}h${s}v${g * 2}h${-s}zM${x} ${y + g * 3}h${s}v${s - g * 3}h${-s}z` : `M${x} ${y}h${s / 2 - g / 2}v${s}h${-(s / 2 - g / 2)}zM${x + s / 2 + g / 2} ${y}h${s / 2 - g / 2}v${s / 2 - g / 2}h${-(s / 2 - g / 2)}zM${x + s / 2 + g / 2} ${y + s / 2 + g / 2}h${s / 2 - g / 2}v${s / 2 - g / 2}h${-(s / 2 - g / 2)}z`; };
const bars: Cut = (x, y, s, o) => [0.35, 0.8, 0.55, 1].map((_, k, a) => { const h = s * a[(k + o) % 4], w = s / 4; return `M${x + k * w} ${y + s}v${-h}h${w * 0.78}v${h}z`; }).join("");
const wave: Cut = (x, y, s, o) => { const h = s / 2; return o % 2 ? `M${x} ${y + h}q${s / 4} ${-h} ${h} 0t${h} 0v${h}h${-s}z` : `M${x} ${y + s}V${y + h}L${x + s * 0.3} ${y + s * 0.15}L${x + s * 0.6} ${y + s * 0.55}L${x + s} ${y}V${y + s}z`; };
const arch: Cut = (x, y, s, o) => { const r = s / 2, q = s / 4; const up = `M${x} ${y + s}v${-r}a${r} ${r} 0 0 1 ${s} 0v${r}h${-q}v${-r}a${q} ${q} 0 0 0 ${-2 * q} 0v${r}z`; const dn = `M${x} ${y}v${r}a${r} ${r} 0 0 0 ${s} 0v${-r}h${-q}v${r}a${q} ${q} 0 0 1 ${-2 * q} 0v${-r}z`; return o % 2 ? dn : up; };
const leaf: Cut = (x, y, s, o) => (o % 2 ? `M${x} ${y}a${s} ${s} 0 0 1 ${s} ${s}a${s} ${s} 0 0 1 ${-s} ${-s}z` : `M${x + s} ${y}a${s} ${s} 0 0 1 ${-s} ${s}a${s} ${s} 0 0 1 ${s} ${-s}z`);
const CUTS: Record<string, Cut[]> = { agent: [ring, disc, quarter, leaf], automation: [stairs, wedge, block, wedge], app: [pane, block, quarter, pane], data: [bars, wave, half, bars], way: [arch, leaf, arch, half], "": [quarter, half, wedge, leaf] };

interface Piece { d: string; tone: 0 | 1 | 2 }
function compose(id: string, kind: Kind): Piece[] {
  const r = seeded(id + kind); for (let k = 0; k < 5; k++) r();
  const cuts = CUTS[kind], pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)], out: Piece[] = [], taken = new Set<string>();
  const hx = Math.floor(r() * 3), hy = Math.floor(r() * 3), spin = Math.floor(r() * 4);
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) taken.add(`${hx + a},${hy + b}`);
  out.push({ d: cuts[0](hx * 40, hy * 40, 80, spin), tone: 0 });
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    if (taken.has(`${x},${y}`) || r() < 0.16) continue;
    out.push({ d: pick(cuts)(x * 40, y * 40, 40, Math.floor(r() * 4)), tone: Math.floor(r() * 3) as 0 | 1 | 2 });
  }
  return out;
}
export const LEVEL: Record<Stage, number> = { new: 0, exploring: 1, testing: 2, deciding: 3, delivered: 4, stopped: 2 };

/** The print itself: 160 by 160 of drawing. level 0 to 4. */
export const Art = memo(function Art({ id, kind, cat, level, grey = false }: { id: string; kind: Kind; cat: Problem; level: number; grey?: boolean }) {
  const ink = grey ? { deep: "#6f6e72", mid: "#97969a", light: "#c3c2c5", paper: "#e4e3e2" } : inks[cat], parts = compose(id, kind);
  const uid = `${id}-${level}`, fills = level >= 4 ? [ink.mid, ink.light, ink.paper] : [ink.deep, ink.mid, ink.light];
  return (
    <svg viewBox="0 0 160 160" className="art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={`h-${uid}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.25" fill={ink.paper} /></pattern>
        <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#000" stopOpacity=".2" /></linearGradient>
      </defs>
      <rect width="160" height="160" fill={level >= 4 ? ink.deep : level === 0 ? "#fbfaf8" : ink.paper} />
      {level < 2 && <path d="M40 0v160M80 0v160M120 0v160M0 40h160M0 80h160M0 120h160" stroke={pencil} strokeOpacity=".2" strokeWidth=".6" />}
      {parts.map((p, k) => {
        const washed = level >= 2 || (level === 1 && p.tone === 2) || (level === 1 && k === 0);
        return <path key={k} d={p.d} fillRule="evenodd" fill={washed ? (level === 1 ? ink.light : fills[p.tone]) : "none"} stroke={level < 2 ? pencil : "none"} strokeWidth="1.3" strokeLinejoin="round" />;
      })}
      {level === 2 && parts.map((p, k) => p.tone !== 2 && <path key={`h${k}`} d={p.d} fillRule="evenodd" fill={`url(#h-${uid})`} opacity=".75" />)}
      {level >= 4 && <rect width="160" height="160" fill={`url(#g-${uid})`} />}
    </svg>
  );
});
