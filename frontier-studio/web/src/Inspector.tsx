import { useEffect, useRef, useState } from "react";
import { V, alikeTo, fmt, hours, isOpen, kindName, money, num, plural, problemName, stageIx, stageName, tally, worth } from "./lib";
import { I, Icon, People, Print, Votes } from "./parts";
import { useStudio } from "./studio";
import type { Decision, Idea, Kind, Size, Stage } from "./types";

export function Inspector({ idea: i }: { idea: Idea }) {
  const { studio, close, show, act, view } = useStudio(), panel = useRef<HTMLElement>(null), [note, setNote] = useState("");
  useEffect(() => { panel.current?.scrollTo(0, 0); panel.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }); setNote(""); }, [i.id]);
  const dates = Object.fromEntries(i.trail.map((t) => [t[1], t[0]])), at = stageIx(i.stage), exp = hours(i), got = i.measured ? worth(i) : 0, top = Math.max(exp, got, 1), kin = alikeTo(i, studio.ideas), helping = studio.helping[i.id] ?? [];
  const last = i.trail[i.trail.length - 1];
  return (
    <aside className="inspector" ref={panel} aria-label={i.name}>
      <button className="round shut" onClick={close} aria-label="Close"><Icon d={I.close} size={18} /></button>
      <header><Print idea={i} className="cover" /><div><p className="tags">{problemName(i.cat)}{i.kind && ` · ${kindName(i.kind)}`}</p><h2 tabIndex={-1}>{i.name}</h2><p className="line">{i.line}</p></div></header>
      <Votes idea={i} />
      {i.stage === "stopped" ? <p className="stopped"><b>Stopped {fmt(last[0])}.</b> {last[2]}</p> :
        <ol className="proofs" aria-label="How it has developed">{V.stages.map(([s, t], k) => <li key={s} className={k === at ? "now" : k > at ? "todo" : ""} aria-current={k === at ? "step" : undefined}><Print idea={i} stage={s} /><b>{t}</b><span>{dates[s] ? fmt(dates[s]) : ""}</span></li>)}</ol>}
      {view === "mix" && studio.me.panel && <Decide idea={i} key={i.id + i.trail.length} />}
      <section><h3>The problem</h3><p>{i.problem}</p><h3>What it is</h3><p>{i.what}</p></section>
      <section className="credits"><h3>Credits</h3><dl>
        <div><dt>Suggested by</dt><dd><People names={[i.by]} /><small>{i.area}, {fmt(i.on)}</small></dd></div>
        <div><dt>{i.stage === "delivered" ? "Delivered by" : i.stage === "stopped" ? "Tested by" : "Working on it"}</dt><dd>{i.delivered.length ? <People names={i.delivered} /> : <em>Nobody yet</em>}</dd></div>
        <div><dt>Owned by</dt><dd>{i.lab ? <>{i.team}<small>{i.lab} Lab</small></> : <em>Looking for a Lab</em>}</dd></div></dl></section>
      <section><h3>{i.stage === "delivered" ? "What it returned" : "What it should return"}</h3>
        {exp ? <><p className="figure">{num(got || exp)} hours a year <span>{money(got || exp)}</span></p>
          {got > 0 && <div className="meters"><p><span>Expected</span><i style={{ width: `${(exp / top) * 58}%` }} />{num(exp)}</p><p className="got"><span>{i.stage === "delivered" ? "Measured" : "In the test"}</span><i style={{ width: `${(got / top) * 58}%` }} />{num(got)}</p></div>}
          <p className="small">{num(i.volume)} times a month, {i.mins < 1 ? plural(i.mins * 60, "second") : plural(i.mins, "minute")} saved each time, at £{V.rate.toFixed(2)} an hour.{!got && " An estimate until it is measured."}</p></> : <p>Not sized yet. That is fine for a new idea.</p>}
        <p className="small">Effort: {i.size || "not sized"}{i.shape && `, ${i.shape}`}{i.tech && `. Uses: ${i.tech}`}</p></section>
      {isOpen(i) && i.need.length > 0 && <section><h3>Help wanted</h3><ul className="need">{i.need.map((n, k) => { const on = helping.includes(k); return <li key={n}><span>{n}</span><button className="tool" aria-pressed={on} onClick={() => act((b) => b.help(i.id, k, !on))}>{on ? "You offered" : "I can help"}</button></li>; })}</ul></section>}
      <section><h3>Studio log</h3><ol className="log">{[...i.trail].reverse().map((t, k) => <li key={k}><b>{stageName(t[1])}</b><time>{fmt(t[0])}</time><p>{t[2]}</p></li>)}</ol></section>
      <section><h3>Build on it</h3>{i.notes.length > 0 && <ol className="log">{i.notes.map((n, k) => <li key={k}><b>{n[0]}</b><time>{fmt(n[1])}</time><p>{n[2]}</p></li>)}</ol>}
        <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) act((b) => b.note(i.id, note.trim()), `Added. ${i.by} will see it.`).then((s) => s && setNote("")); }}><label htmlFor="note" className="small">Add a thought, a snag or a better way</label><textarea id="note" rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /><button className="tool">Add it</button></form></section>
      {kin.length > 0 && <section><h3>Close to this</h3><div className="kinrow">{kin.map((k) => <button key={k.id} onClick={() => show(k.id)}><Print idea={k} /><small>{stageName(k.stage)}, {plural(tally(k, studio), "vote")}</small></button>)}</div></section>}
      {i.mine && i.stage === "new" && <button className="textlink" onClick={() => { close(); void act((b) => b.withdraw(i.id), `${i.name} is withdrawn.`); }}>Withdraw my idea</button>}
    </aside>
  );
}

function Decide({ idea: i }: { idea: Idea }) {
  const { act } = useStudio();
  const [d, set] = useState<Decision>({ stage: i.stage, lab: i.lab, team: i.team, size: i.size, kind: i.kind, delivered: i.delivered, measured: i.measured, why: "" }), [by, setBy] = useState(i.delivered.join(", "));
  const put = (p: Partial<Decision>) => set({ ...d, ...p });
  return (
    <form className="decide" onSubmit={(e) => { e.preventDefault(); void act((b) => b.decide(i.id, { ...d, delivered: by.split(",").map((s) => s.trim()).filter(Boolean) }), `${i.name} is now ${stageName(d.stage).toLowerCase()}. ${i.by} can see why.`); }}>
      <h3>Decide</h3>
      <label>Move to<select value={d.stage} onChange={(e) => put({ stage: e.target.value as Stage })}>{V.stages.map(([s, t]) => <option key={s} value={s}>{t}</option>)}<option value="stopped">Stopped</option></select></label>
      <label>Effort<select value={d.size} onChange={(e) => put({ size: e.target.value as Size })}><option value="">Not sized</option>{V.sizes.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>Owning Lab<select value={d.lab} onChange={(e) => put({ lab: e.target.value, team: "" })}><option value="">None yet</option>{Object.keys(V.labs).map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>Owning team<select value={d.team} onChange={(e) => put({ team: e.target.value })}><option value="">None yet</option>{(V.labs[d.lab] ?? []).map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>Type<select value={d.kind} onChange={(e) => put({ kind: e.target.value as Kind })}><option value="">Not chosen</option>{V.kinds.map(([s, t]) => <option key={s} value={s}>{t}</option>)}</select></label>
      <label>Minutes saved, measured<input type="number" min="0" step="any" value={d.measured ?? ""} onChange={(e) => put({ measured: e.target.value ? +e.target.value : undefined })} /></label>
      <label className="wide">Worked on by, separated by commas<input value={by} onChange={(e) => setBy(e.target.value)} /></label>
      <label className="wide">Tell {i.by} why. Everyone can read this.<textarea rows={2} maxLength={600} value={d.why} onChange={(e) => put({ why: e.target.value })} /></label>
      <button className="btn wide">Save and reply</button>
    </form>
  );
}
