import { useEffect, useRef, useState } from "react";
import { Bench } from "./Bench";
import { Compare } from "./Compare";
import { Inspector } from "./Inspector";
import { Mix } from "./Mix";
import { Reel } from "./Reel";
import { Wall } from "./Wall";
import { mark } from "./mark";
import { V, problemName, spent, stageName } from "./lib";
import { I, Icon, Lamps, Print } from "./parts";
import { useStudio } from "./studio";
import { lightsDown, lightsUp } from "./tokens";
import type { View } from "./types";

const RAIL: [View, string][] = [["wall", "Wall"], ["bench", "Suggest"], ["compare", "Compare"], ["mix", "Mix"], ["reel", "Showreel"]];
export function App() {
  const { studio, view, go, open, close, said, say } = useStudio(), [dark, setDark] = useState(() => { try { return localStorage.getItem("studio-lights") !== "up"; } catch { return true; } }), [finding, setFinding] = useState(false);
  useEffect(() => { const t = dark ? lightsDown : lightsUp; for (const [k, v] of Object.entries(t)) document.documentElement.style.setProperty(k, v); try { localStorage.setItem("studio-lights", dark ? "down" : "up"); } catch { /* not kept */ } }, [dark]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setFinding(true); } else if (e.key === "Escape" && open && !finding) { const id = open.id; close(); setTimeout(() => document.getElementById("print-" + id)?.focus({ preventScroll: true }), 30); } }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [open, close, finding]);
  const left = V.votesEach - spent(studio);
  return (
    <div className={`app v-${view} ${open ? "has-open" : ""}`}>
      <header className="top"><a href="#wall" className="brand"><img src={mark} alt="" width="22" height="35" /><b>Frontier Studio</b></a><span className="left"><Lamps on={left} of={V.votesEach} />{left ? `${left} ${left === 1 ? "vote" : "votes"} to give` : "All votes given"}</span></header>
      <nav className="rail" aria-label="Studio">{RAIL.map(([v, t]) => <button key={v} aria-current={view === v ? "page" : undefined} onClick={() => go(v)}><Icon d={I[v]} /><span>{t}</span></button>)}<button className="lights" aria-pressed={!dark} onClick={() => setDark(!dark)}><Icon d={I.lamp} /><span>Lights</span></button></nav>
      <main>{view === "wall" ? <Wall find={() => setFinding(true)} /> : view === "bench" ? <Bench /> : view === "compare" ? <Compare /> : view === "mix" ? <Mix /> : <Reel />}</main>
      {open && <Inspector idea={open} />}
      {finding && <Find close={() => setFinding(false)} />}
      <div className={`said ${said ? "up" : ""} ${said?.bad ? "bad" : ""}`} role="status">{said && <>{said.text}{said.undo && <button onClick={said.undo}>Undo</button>}<button onClick={() => say(null)} aria-label="Dismiss"><Icon d={I.close} size={16} /></button></>}</div>
    </div>
  );
}
function Find({ close }: { close: () => void }) {
  const { studio, show, follow, go } = useStudio(), box = useRef<HTMLDialogElement>(null), [q, setQ] = useState(""), [at, setAt] = useState(0);
  useEffect(() => { box.current?.showModal(); }, []);
  const hit = (t: string) => q.toLowerCase().split(/\s+/).every((w) => t.toLowerCase().includes(w)), names = [...new Set(studio.ideas.flatMap((i) => [i.by, ...i.delivered]))].sort();
  const all: { key: string; el: React.ReactNode; run: () => void }[] = [
    ...studio.ideas.filter((i) => hit([i.name, i.line, i.problem, i.what, i.tech, i.lab, i.team, i.area, problemName(i.cat), stageName(i.stage)].join(" "))).slice(0, q ? 7 : 4).map((i) => ({ key: i.id, el: <><Print idea={i} /><span><b>{i.name}</b><small>{stageName(i.stage)}. {i.line}</small></span></>, run: () => show(i.id) })),
    ...(q ? names.filter(hit).slice(0, 4).map((n) => ({ key: "p" + n, el: <span><b>{n}</b><small>Show everything they suggested or worked on</small></span>, run: () => follow(n) })) : []),
    ...RAIL.filter(([, t]) => hit("Go to " + t)).map(([v, t]) => ({ key: "v" + v, el: <span><b>Go to {t}</b></span>, run: () => go(v) }))];
  const pick = (k: number) => { const c = all[k]; if (c) { close(); c.run(); } };
  return (
    <dialog ref={box} className="find" onClose={close} onClick={(e) => { if (e.target === box.current) close(); }} aria-label="Find">
      <input autoFocus role="combobox" aria-expanded="true" aria-controls="found" aria-activedescendant={all[at] ? "f-" + at : undefined} placeholder="Find an idea, a person or a room" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setAt((at + (e.key === "ArrowDown" ? 1 : -1) + all.length) % Math.max(1, all.length)); } else if (e.key === "Enter") pick(at); }} />
      <ul id="found" role="listbox">{all.map((c, k) => <li key={c.key} id={"f-" + k} role="option" aria-selected={k === at} onPointerMove={() => setAt(k)} onClick={() => pick(k)}>{c.el}</li>)}{!all.length && <li className="none">Nothing found. <button className="textlink" onClick={() => { close(); go("bench"); }}>Suggest it</button></li>}</ul>
    </dialog>
  );
}
