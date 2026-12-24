import { useMemo, useState } from "react";
import { V, hours, isOpen, num, plural, record, stageName, tally, today, toDay, workdays } from "./lib";
import { Print } from "./parts";
import { useStudio } from "./studio";
import type { Idea, Studio } from "./types";

type Ch = "votes" | "worth" | "ease" | "pick" | "wait";
const CH: [Ch, string, string][] = [["votes", "Votes", "What colleagues back"], ["worth", "Return", "Hours a year"], ["ease", "Ease", "Smaller is higher"], ["pick", "Preferred", "Head to head wins"], ["wait", "Waiting", "Time since we moved it"]];
const EASE: Record<string, number> = { XS: 1, S: 0.8, M: 0.55, L: 0.3, XL: 0.1, "": 0.4 };
type Levels = Record<Ch, number>;
const MIXES: [string, Levels][] = [["Balanced", { votes: 60, worth: 60, ease: 60, pick: 40, wait: 20 }], ["Quick wins", { votes: 20, worth: 55, ease: 100, pick: 10, wait: 0 }], ["Biggest return", { votes: 10, worth: 100, ease: 15, pick: 0, wait: 0 }], ["What people want", { votes: 100, worth: 0, ease: 0, pick: 80, wait: 0 }], ["Waiting longest", { votes: 0, worth: 0, ease: 0, pick: 0, wait: 100 }]];
function signals(ideas: Idea[], s: Studio): Map<string, Levels> {
  const idle = (i: Idea) => toDay(today()) - toDay(i.trail[i.trail.length - 1][0]), mv = Math.max(1, ...ideas.map((i) => tally(i, s))), mh = Math.max(1, ...ideas.map((i) => hours(i))), mw = Math.max(1, ...ideas.map(idle));
  return new Map(ideas.map((i) => { const [w, n] = record(i, s); return [i.id, { votes: tally(i, s) / mv, worth: Math.sqrt(hours(i) / mh), ease: EASE[i.size], pick: n ? w / n : 0, wait: idle(i) / mw }]; }));
}
const ROW = 78;
export function Mix() {
  const { studio, show, open } = useStudio(), [lv, setLv] = useState<Levels>(MIXES[0][1]), [all, setAll] = useState(false);
  const ideas = useMemo(() => studio.ideas.filter((i) => isOpen(i) && (all || i.stage !== "testing")), [studio.ideas, all]), sig = useMemo(() => signals(ideas, studio), [ideas, studio]);
  const sum = CH.reduce((n, [k]) => n + lv[k], 0) || 1, score = (i: Idea) => CH.reduce((n, [k]) => n + (lv[k] / sum) * sig.get(i.id)![k], 0);
  const order = [...ideas].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name)), rank = new Map(order.map((i, k) => [i.id, k]));
  const wait = studio.ideas.filter((i) => i.stage === "new").map((i) => ({ i, left: V.replyDays - workdays(i.on, today()) })), late = wait.filter((w) => w.left < 0).length;
  const now = MIXES.find(([, m]) => CH.every(([k]) => m[k] === lv[k]))?.[0];
  return (
    <section className="mix">
      <div className="board">
        <h1>Mix the priorities</h1><p>Push up what matters this fortnight. The running order changes as you move a fader.</p>
        <div className="presets" role="group" aria-label="Saved mixes">{MIXES.map(([n, m]) => <button key={n} className="tool" aria-pressed={now === n} onClick={() => setLv(m)}>{n}</button>)}</div>
        <div className="faders">{CH.map(([k, t, note]) => <label key={k} className={"f-" + k}><span className="slot" style={{ "--v": lv[k] / 100 } as React.CSSProperties}><span className="leds" aria-hidden="true">{Array.from({ length: 12 }, (_, n) => <i key={n} className={(11 - n) / 11 <= lv[k] / 100 && lv[k] > 0 ? "on" : ""} />)}</span><input type="range" min="0" max="100" value={lv[k]} onChange={(e) => setLv({ ...lv, [k]: +e.target.value })} aria-label={`${t}: ${note}`} /></span><b>{t}</b><small>{note}</small></label>)}</div>
        <div className="replies"><p><b>{plural(wait.length, "idea")}</b> waiting for a first reply{late > 0 && <>, <em>{late} late</em></>}</p><ul>{[...wait].sort((a, b) => a.left - b.left).slice(0, 4).map(({ i, left }) => <li key={i.id}><button onClick={() => show(i.id)}>{i.name}</button><span className={left < 0 ? "late" : ""}>{left < 0 ? `${plural(-left, "working day")} late` : left === 0 ? "due today" : `${plural(left, "working day")} left`}</span></li>)}</ul></div>
      </div>
      <div className="order">
        <header><h2>Running order</h2><label className="check"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Include ideas in test</label></header>
        <ol style={{ height: order.length * ROW }}>{ideas.map((i) => { const r = rank.get(i.id)!, s = sig.get(i.id)!, sc = score(i); return (
          <li key={i.id} style={{ transform: `translateY(${r * ROW}px)` }} aria-posinset={r + 1} aria-setsize={order.length}><button className={open?.id === i.id ? "here" : ""} onClick={() => show(i.id)}><span className="n">{r + 1}</span><Print idea={i} /><span className="t"><b>{i.name}</b><small>{stageName(i.stage)}, {i.size || "not sized"}, {hours(i) ? `${num(hours(i))} hours a year` : "no estimate yet"}</small></span>
            <span className="stack" title={CH.map(([k, t]) => `${t} ${Math.round((lv[k] / sum) * s[k] * 100)}`).join(", ")}>{CH.map(([k]) => <i key={k} className={"f-" + k} style={{ width: `${(lv[k] / sum) * s[k] * 100}%` }} />)}</span><span className="sc">{Math.round(sc * 100)}</span></button></li>); })}</ol>
        {!studio.me.panel && <p className="small">Only the Frontier panel can decide. Anyone can try a mix.</p>}
      </div>
    </section>
  );
}
