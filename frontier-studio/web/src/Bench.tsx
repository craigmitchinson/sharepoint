import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { V, alike, guessProblem, hours, isOpen, money, num, problemName, stageName, words } from "./lib";
import { Print } from "./parts";
import { useStudio } from "./studio";
import type { Problem, Stage } from "./types";

const EMPTY = { who: "", doing: "", wrong: "", better: "", vol: "", min: "", name: "", by: "", area: V.areas[0], cat: "" as Problem | "" };
type Draft = typeof EMPTY;
const KEY = "studio-draft";
const kept = (): Draft => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return EMPTY; } };
const say = (t: string) => { const s = t.trim().replace(/[.\s]+$/, ""); return s.charAt(0).toUpperCase() + s.slice(1) + "."; };

/** A gap in the sentence that grows with what is typed. */
function Gap({ id, label, hint, value, set }: { id: string; label: string; hint: string; value: string; set: (v: string) => void }) {
  const t = useRef<HTMLTextAreaElement>(null), ruler = useRef<HTMLSpanElement>(null);
  const size = () => { const a = t.current, m = ruler.current; if (!a || !m) return; a.style.width = Math.min((a.closest(".sentence")?.clientWidth ?? 600) - 30, m.offsetWidth + 24) + "px"; a.style.height = "auto"; a.style.height = a.scrollHeight + "px"; };
  useLayoutEffect(size, [value]);
  useEffect(() => { addEventListener("resize", size); return () => removeEventListener("resize", size); }, []);
  return <label className="gap"><span className="vh">{label}</span><span ref={ruler} className="ruler" aria-hidden="true">{value || hint}</span><textarea ref={t} id={id} rows={1} maxLength={240} placeholder={hint} value={value} onChange={(e) => set(e.target.value.replace(/\n/g, " "))} /></label>;
}

export function Bench() {
  const { studio, act, show } = useStudio(), [d, setD] = useState<Draft>(() => ({ ...kept(), by: kept().by || (studio.me.name === "You" ? "" : studio.me.name) })), [err, setErr] = useState("");
  const put = (p: Partial<Draft>) => { const n = { ...d, ...p }; setD(n); setErr(""); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* not kept */ } };
  const heard = guessProblem(d.wrong + " " + d.doing), cat = d.cat || heard || "slow";
  const filled = [d.who || d.doing, d.wrong, d.better, d.vol && d.min, d.name].filter(Boolean).length, stage: Stage = (["new", "new", "exploring", "testing", "deciding", "delivered"] as Stage[])[filled];
  const h = hours({ volume: +d.vol || 0, mins: +d.min || 0 }), text = [d.who, d.doing, d.wrong, d.better, d.name].join(" ");
  const near = useMemo(() => (words(text).length > 3 ? alike(text, studio.ideas) : []), [text, studio.ideas]);
  const send = async () => {
    const miss = ([["wrong", "what goes wrong", d.wrong], ["better", "what would be better", d.better], ["name", "a short name", d.name], ["by", "your name", d.by]] as const).filter((m) => !m[2].trim());
    if (miss.length) { setErr(`Still to add: ${miss.map((m) => m[1]).join(", ")}.`); document.getElementById("b-" + miss[0][0])?.focus(); return; }
    const before = new Set(studio.ideas.map((i) => i.id)), subject = [d.who || "we", d.doing].filter(Boolean).join(" ");
    if (d.by.trim() !== studio.me.name && !(await act((b) => b.rename(d.by.trim())))) return;
    const s = await act((b) => b.suggest({ name: d.name.trim(), line: say(d.better), problem: say((d.who || d.doing ? `When ${subject}, ` : "") + d.wrong), what: say("It would be better if " + d.better), cat, area: d.area, volume: +d.vol || 0, mins: +d.min || 0 }), `${d.name.trim()} is on the wall. The panel replies within ${V.replyDays} working days.`);
    if (!s) return; try { localStorage.removeItem(KEY); } catch { /* nothing kept */ }
    const made = s.ideas.find((i) => !before.has(i.id)); location.hash = "wall"; if (made) setTimeout(() => show(made.id), 60);
  };
  return (
    <section className="bench">
      <form onSubmit={(e) => { e.preventDefault(); void send(); }} noValidate>
        <h1>Finish the sentence</h1>
        <p className="sentence">When <Gap id="b-who" label="Who does the work" hint="claims handlers" value={d.who} set={(who) => put({ who })} /> <Gap id="b-doing" label="What they are doing" hint="write up a call" value={d.doing} set={(doing) => put({ doing })} />, <Gap id="b-wrong" label="What goes wrong" hint="it takes too long and the next customer waits" value={d.wrong} set={(wrong) => put({ wrong })} />. It would be better if <Gap id="b-better" label="Your idea" hint="they could say it and check a summary" value={d.better} set={(better) => put({ better })} />.</p>
        <p className="sentence sub">It happens about <label><span className="vh">Times a month</span><input type="number" min="0" inputMode="numeric" placeholder="500" value={d.vol} onChange={(e) => put({ vol: e.target.value })} /></label> times a month and could save <label><span className="vh">Minutes each time</span><input type="number" min="0" step="any" inputMode="decimal" placeholder="10" value={d.min} onChange={(e) => put({ min: e.target.value })} /></label> minutes each time. <small>A guess is fine, or leave it blank.</small></p>
        <fieldset><legend>What kind of problem is it?</legend><div className="chips">{V.problems.map(([k, t]) => <label key={k} className={`chip c-${k}`}><input type="radio" name="cat" checked={d.cat === k} onChange={() => put({ cat: k })} /><span>{t}</span></label>)}</div>{!d.cat && heard && <p className="small">Sounds like “{problemName(heard)}”. Choose another if that is wrong.</p>}</fieldset>
        <div className="three"><label>Give it a short name<input id="b-name" maxLength={40} value={d.name} onChange={(e) => put({ name: e.target.value })} /></label><label>Your name<input id="b-by" maxLength={60} autoComplete="name" value={d.by} onChange={(e) => put({ by: e.target.value })} /></label><label>Your area<select value={d.area} onChange={(e) => put({ area: e.target.value })}>{V.areas.map((a) => <option key={a}>{a}</option>)}</select></label></div>
        {err && <p className="bad" role="alert">{err}</p>}
        <button className="btn">Hang it on the wall</button><p className="small">The Frontier panel replies within {V.replyDays} working days, whatever the answer. Please leave out customer details.</p>
      </form>
      <div className="easel">
        <Print idea={{ id: "draft-" + cat, kind: "", cat, name: d.name || "Your idea", stage }} />
        {h > 0 ? <p className="figure">{num(h)} hours a year <span>{money(h)}</span></p> : <p className="small">It develops as you write.</p>}
        {near.length > 0 && <div className="near"><h2>Is it one of these?</h2><ul>{near.map((i) => <li key={i.id}><button onClick={() => show(i.id)}><Print idea={i} /><span><b>{i.name}</b><small>{stageName(i.stage)}. {i.line}</small></span></button>{isOpen(i) && <button className="tool" onClick={() => act((b) => b.vote(i.id, (studio.votes[i.id] ?? 0) + 1), `Vote given to ${i.name}.`, (b) => b.vote(i.id, studio.votes[i.id] ?? 0))}>Vote for it</button>}</li>)}</ul></div>}
      </div>
    </section>
  );
}
