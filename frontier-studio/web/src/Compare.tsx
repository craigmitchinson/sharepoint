import { useCallback, useEffect, useState } from "react";
import { hours, num, pairKey, plural, problemName, record } from "./lib";
import { Print } from "./parts";
import { useStudio } from "./studio";
import type { Idea, Studio } from "./types";

function deal(s: Studio): [Idea, Idea] | null {
  const pool = s.ideas.filter((i) => i.stage === "new" || i.stage === "exploring"), all: [Idea, Idea][] = [];
  pool.forEach((a, k) => pool.slice(k + 1).forEach((b) => { if (!s.picks[pairKey(a.id, b.id)]) all.push(Math.random() < 0.5 ? [a, b] : [b, a]); }));
  return all.length ? all[Math.floor(Math.random() * all.length)] : null;
}
export function Compare() {
  const { studio, act, show, open } = useStudio(), [pair, setPair] = useState(() => deal(studio)), [won, setWon] = useState("");
  const made = Object.keys(studio.picks).length;
  const next = useCallback((s = studio) => { setPair(deal(s)); setWon(""); }, [studio]);
  const choose = useCallback((id: string) => { if (!pair || won) return; if (id !== "tie") setWon(id); void act((b) => b.pick(pair[0].id, pair[1].id, id)).then((s) => { if (!s) setWon(""); else if (id === "tie") next(s); }); }, [pair, won, act, next]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (open || !pair || (e.target as Element).closest("input,textarea,select,dialog")) return; const k = e.key.toLowerCase(); if (!won && (k === "a" || k === "arrowleft")) choose(pair[0].id); else if (!won && (k === "b" || k === "arrowright")) choose(pair[1].id); else if (won && (k === "arrowright" || k === " ")) { e.preventDefault(); next(); } };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, [pair, won, choose, next, open]);
  if (!pair) return <section className="compare empty"><h1>You have compared every pair</h1><p>Come back when new ideas arrive.</p></section>;
  return (
    <section className="compare">
      <header><h1>Which would you test first?</h1><p>Quick choices show the panel what people prefer. They are separate from your votes.{made > 0 && ` ${plural(made, "choice")} so far.`}</p></header>
      <div className="monitors">{pair.map((p, k) => { const i = studio.ideas.find((x) => x.id === p.id) ?? p, [w, n] = record(i, studio), h = hours(i); return (
        <article key={i.id} className={won ? (won === i.id ? "won" : "lost") : ""}>
          <button className="screen" onClick={() => choose(i.id)} disabled={!!won} aria-label={`Choose ${i.name}`}><span className="key">{k ? "B" : "A"}</span><Print idea={i} /></button>
          <div className="about"><p className="tags">{problemName(i.cat)}{h > 0 && ` · ${num(h)} hours a year`}</p><p>{i.problem}</p>
            {won ? <p className="score"><b>{n ? Math.round((100 * w) / n) : 0}%</b><span>{n <= 1 ? "first time anyone has compared it" : `chosen in ${num(w)} of ${num(n)} comparisons`}</span></p> : <button className="textlink" onClick={() => show(i.id)}>Read more</button>}</div>
        </article>); })}</div>
      <footer>{won ? <button className="btn" autoFocus onClick={() => next()}>Next pair</button> : <button className="tool" onClick={() => choose("tie")}>Too close to call</button>}<span className="small">Keys: A and B to choose, right arrow for the next pair</span></footer>
    </section>
  );
}
