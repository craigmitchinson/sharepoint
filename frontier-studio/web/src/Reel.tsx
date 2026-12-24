import { useCallback, useEffect, useMemo, useState } from "react";
import { V, fmt, hours, money, num, toDay, worth } from "./lib";
import { I, Icon, Print } from "./parts";
import { useStudio } from "./studio";
import type { Idea } from "./types";

const HOLD = 9000, calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function Count({ to }: { to: number }) {
  const [n, set] = useState(calm() ? to : 0);
  useEffect(() => { if (calm()) { set(to); return; } let f = 0; const a = performance.now(), go = (t: number) => { const p = Math.min(1, (t - a) / 1500); set(to * (1 - (1 - p) ** 3)); if (p < 1) f = requestAnimationFrame(go); }; f = requestAnimationFrame(go); return () => cancelAnimationFrame(f); }, [to]);
  return <>{num(n)}</>;
}
export function Reel() {
  const { studio, go, show, open } = useStudio();
  const done = useMemo(() => studio.ideas.filter((i) => i.stage === "delivered").sort((a, b) => (a.live! < b.live! ? -1 : 1)), [studio.ideas]), stopped = useMemo(() => studio.ideas.filter((i) => i.stage === "stopped"), [studio.ideas]);
  const cards = useMemo<(Idea | "sum")[]>(() => ["sum", ...done, ...stopped], [done, stopped]), [at, setAt] = useState(0), [run, setRun] = useState(!calm());
  const step = useCallback((d: number) => setAt((n) => (n + d + cards.length) % cards.length), [cards.length]);
  useEffect(() => { if (!run || open) return; const t = setTimeout(() => step(1), HOLD); return () => clearTimeout(t); }, [at, run, step, open]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if (open || (e.target as Element).closest("dialog,input")) return; if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); else if (e.key === " ") { e.preventDefault(); setRun((r) => !r); } else if (e.key === "Escape") go("wall"); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [step, go, open]);
  const c = cards[Math.min(at, cards.length - 1)], total = done.reduce((n, i) => n + worth(i), 0), wks = done.map((i) => Math.round((toDay(i.live!) - toDay(i.on)) / 7)).sort((a, b) => a - b);
  return (
    <section className={`reel ${run ? "run" : ""}`}>
      <div className="ticks">{cards.map((x, k) => <button key={k} className={k < at ? "past" : k === at ? "now" : ""} onClick={() => setAt(k)} aria-label={x === "sum" ? "Opening" : x.name}><i key={at + String(run)} style={{ animationDuration: HOLD + "ms" }} /></button>)}</div>
      {c === "sum" ? <div className="frame sum" key="sum"><div className="strip" aria-hidden="true">{done.map((i) => <Print key={i.id} idea={i} />)}</div><div className="words"><h1>Someone said it.<br />Now it runs.</h1><dl><div><dd><Count to={total} /></dd><dt>hours returned a year, measured</dt></div><div><dd>{money(total)}</dd><dt>a year at £{V.rate.toFixed(2)} an hour</dt></div><div><dd>{wks[Math.floor(wks.length / 2)] ?? 0} weeks</dd><dt>from suggestion to live, typically</dt></div></dl></div></div>
        : <div className={`frame ${c.stage}`} key={c.id}><Print idea={c} /><div className="words"><p className="tags">{c.stage === "stopped" ? "Stopped, and what we learned" : `Live since ${fmt(c.live!)}`}</p><h1>{c.name}</h1><p className="line">{c.stage === "stopped" ? c.trail[c.trail.length - 1][2] : c.line}</p>
          <dl className="roll"><div><dt>Suggested by</dt><dd>{c.by}<small>{fmt(c.on)}</small></dd></div><div><dt>{c.stage === "stopped" ? "Tested by" : "Delivered by"}</dt><dd>{c.delivered.join(", ")}</dd></div>{c.team && <div><dt>Lives with</dt><dd>{c.team}<small>{c.lab}</small></dd></div>}</dl>
          {c.stage === "delivered" && <p className="figure"><Count to={worth(c)} /> hours a year <span>{worth(c) >= hours(c) ? `${num(worth(c) - hours(c))} more` : `${num(hours(c) - worth(c))} fewer`} than expected</span></p>}
          <button className="textlink" onClick={() => show(c.id)}>See the whole story</button></div></div>}
      <div className="controls"><button className="round" onClick={() => step(-1)} aria-label="Previous"><Icon d={I.prev} size={20} /></button><button className="round" onClick={() => setRun(!run)} aria-label={run ? "Pause" : "Play"}><Icon d={run ? I.pause : I.play} size={20} /></button><button className="round" onClick={() => step(1)} aria-label="Next"><Icon d={I.next} size={20} /></button><button className="tool" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => undefined); }}><Icon d={I.fit} size={18} /> Full screen</button></div>
    </section>
  );
}
