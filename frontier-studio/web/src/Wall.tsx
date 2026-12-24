import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { V, alikeTo, fmt, fromDay, isOpen, kindName, num, plural, problemName, stageName, stageOn, tally, toDay, today, votesOn, worth } from "./lib";
import { I, Icon, Print } from "./parts";
import { useStudio } from "./studio";
import type { Idea, Stage } from "./types";

type Lens = "stage" | "problem" | "owner" | "worth";
const LENS: [Lens, string][] = [["stage", "Stage"], ["problem", "Problem"], ["owner", "Owner"], ["worth", "Worth"]];
interface Spot { x: number; y: number; w: number }
interface Bay { key: string; title: string; note: string; x: number; y: number; w: number; h: number }
const GAP = 26, HEAD = 92, CAP = 1.42;

interface Plan { rows: number; deep: number }
interface Set_ { key: string; title: string; note: string; of: Idea[] }
/** Hang the prints in bays. Tries one to three rows of bays and one to three prints deep, and keeps whichever fills the room best. */
function hang(sets: Set_[], size: (i: Idea) => number, room: { w: number; h: number }, phone: boolean, plan?: Plan) {
  const CW = 176, SP = 22;
  const lay = (rows: number, deep: number) => {
    const spots = new Map<string, Spot>(), bays: Bay[] = [], per = Math.ceil(sets.length / rows); let y = 0, W = 0;
    for (let r = 0; r < rows; r++) {
      let x = 0, H = 0; const line = sets.slice(r * per, (r + 1) * per), from = bays.length;
      for (const s of line) {
        const cols = phone ? 2 : Math.max(1, Math.ceil(s.of.length / deep)), w = phone ? 434 : Math.max(250, s.title.length * 15 + 60, s.note.length * 9.4 + 60, cols * CW + (cols - 1) * GAP + 56), ys = Array<number>(cols).fill(HEAD), left = x + (w - (cols * CW + (cols - 1) * GAP)) / 2;
        for (const i of s.of) { const c = ys.indexOf(Math.min(...ys)), pw = size(i); spots.set(i.id, { x: left + c * (CW + GAP) + (CW - pw) / 2, y: y + ys[c], w: pw }); ys[c] += pw * CAP + GAP; }
        bays.push({ ...s, x, y, w, h: Math.max(...ys) + 8 }); H = Math.max(H, ...ys); x += w + SP;
      }
      W = Math.max(W, x - SP); for (const b of bays.slice(from)) b.h = H + 8; y += H + 8 + SP;
    }
    // short rows open out to the full width
    for (let r = 0; r < rows; r++) { const line = bays.slice(r * per, (r + 1) * per); if (!line.length) continue; const last = line[line.length - 1], extra = (W - last.x - last.w) / line.length; line.forEach((b, k) => { for (const i of sets[r * per + k].of) spots.get(i.id)!.x += extra * k + extra / 2; b.x += extra * k; b.w += extra; }); }
    return { spots, bays, W, H: y - SP, plan: { rows, deep } };
  };
  if (phone) return lay(sets.length, 1);
  if (plan) return lay(plan.rows, plan.deep);
  let best = lay(1, 1), k = 0;
  for (const rows of [1, 2, 3]) for (const deep of [1, 2, 3]) { const t = lay(rows, deep), f = Math.min(room.w / t.W, room.h / t.H); if (f > k * 1.02) { best = t; k = f; } }
  return best;
}
function plot(ideas: Idea[], size: (i: Idea) => number) {
  const W = 1720, H = 1060, L = 90, B = 110, cols = [...V.sizes, ...(ideas.some((i) => !i.size) ? [""] : [])], cw = (W - L) / cols.length, lo = Math.log(800), hi = Math.log(34000);
  const yOf = (h: number) => 60 + (H - B - 190) * (1 - (Math.log(Math.max(800, h)) - lo) / (hi - lo));
  const n = ideas.map((i) => { const w = size(i) * 0.62, tx = L + cw * (cols.indexOf(i.size) + 0.5), ty = yOf(worth(i)) + 30; return { id: i.id, w, h: w * CAP, tx, ty, x: tx, y: ty }; });
  for (let t = 0; t < 260; t++) {
    for (const a of n) { a.x += (a.tx - a.x) * 0.05; a.y += (a.ty - a.y) * 0.1; a.x = Math.max(L + a.w / 2, Math.min(W - a.w / 2, a.x)); a.y = Math.max(a.h / 2, Math.min(H - B - a.h / 2, a.y)); }
    for (let p = 0; p < n.length; p++) for (let q = p + 1; q < n.length; q++) { const a = n[p], b = n[q], ox = (a.w + b.w) / 2 + 20 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 20 - Math.abs(a.y - b.y); if (ox > 0 && oy > 0) { if (ox < oy) { const s = (a.x < b.x ? 1 : -1) * ox / 2; a.x -= s; b.x += s; } else { const s = (a.y < b.y ? 1 : -1) * oy / 2; a.y -= s; b.y += s; } } }
  }
  return { spots: new Map(n.map((a) => [a.id, { x: a.x - a.w / 2, y: a.y - a.h / 2, w: a.w }])), W, H, L, B, cw, cols, yOf };
}

export function Wall({ find }: { find: () => void }) {
  const { studio, open, show, person, follow, reset } = useStudio();
  const [lens, setLens] = useState<Lens>("stage"), [list, setList] = useState(false), [hot, setHot] = useState("");
  const first = useMemo(() => Math.min(...studio.ideas.map((i) => toDay(i.on))) - 6, [studio.ideas]), end = toDay(today());
  const [day, setDay] = useState(end), [playing, setPlaying] = useState(false), live = day >= end;
  const box = useRef<HTMLDivElement>(null), [cam, setCam] = useState({ x: 0, y: 0, k: 0.6 }), [ease, setEase] = useState(false), [phone, setPhone] = useState(innerWidth < 720), [room, setRoom] = useState({ w: 1200, h: 640 });

  /* the wall as it was on that day */
  const then = useMemo(() => studio.ideas.flatMap((i) => { const s = live ? i.stage : stageOn(i, day); return s ? [{ ...i, stage: s, measured: live ? i.measured : undefined }] : []; }), [studio.ideas, live, day]);
  const top = Math.max(1, ...studio.ideas.map((i) => tally(i, studio)));
  const count = useCallback((i: Idea) => (live ? tally(i, studio) : votesOn(studio.ideas.find((x) => x.id === i.id)!, studio, day, end)), [live, studio, day, end]);
  const layoutKey = then.map((i) => i.id + i.stage + i.lab + i.size + (live ? tally(i, studio) : "")).join();
  const plan = useRef<Plan | undefined>(undefined);
  const map = useMemo(() => {
    const size = (i: Idea) => 112 + 64 * Math.sqrt(tally(studio.ideas.find((x) => x.id === i.id)!, studio) / top);
    if (lens === "worth") return { kind: "plot" as const, ...plot(then, size) };
    const by = [...then].sort((a, b) => (live ? tally(b, studio) - tally(a, studio) : a.on < b.on ? -1 : 1));
    const sets: Set_[] = lens === "stage" ? [...V.stages, ["stopped", "Stopped", "And what we learned"] as [Stage, string, string]].map(([key, title, note]) => ({ key, title, note, of: by.filter((i) => i.stage === key) }))
      : lens === "problem" ? V.problems.map(([key, title, note]) => ({ key, title, note, of: by.filter((i) => i.cat === key) }))
      : [...Object.keys(V.labs).map((l) => { const of = by.filter((i) => i.lab === l); return { key: l, title: l, note: of.length ? plural(of.length, "idea") : "Nothing yet", of }; }), { key: "", title: "Not owned yet", note: "Looking for a home", of: by.filter((i) => !i.lab) }];
    // in the past, keep the shape the wall has today so it does not rearrange as the year plays
    const h = hang(sets, size, room, phone, live ? undefined : plan.current); if (live) plan.current = h.plan;
    return { kind: "bays" as const, ...h };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey, lens, phone, live, top, room]);

  /* camera */
  const clamp = (k: number) => Math.max(0.22, Math.min(2.4, k));
  const fit = useCallback((soft = true) => {
    const b = box.current; if (!b) return; const w = b.clientWidth, h = b.clientHeight, pad = phone ? 14 : 26, bar = phone ? 14 : 78;
    const k = clamp(phone && map.kind === "bays" ? (w - pad * 2) / map.W : Math.min((w - pad * 2) / map.W, (h - pad - bar) / map.H, 1.15));
    setEase(soft); setCam({ k, x: (w - map.W * k) / 2, y: phone ? pad : bar + (h - bar - pad - map.H * k) / 2 });
  }, [map, phone]);
  const shape = `${lens}${phone}${list}${Math.round(map.W)}x${Math.round(map.H)}`;
  useLayoutEffect(() => { fit(!live); }, [shape]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const b = box.current; if (!b) return; const r = new ResizeObserver(() => { setPhone(innerWidth < 720); setRoom((r) => (Math.abs(r.w - b.clientWidth + 52) + Math.abs(r.h - b.clientHeight + 104) > 8 ? { w: b.clientWidth - 52, h: b.clientHeight - 104 } : r)); fit(false); }); r.observe(b); return () => r.disconnect(); }, [fit]);
  const zoom = useCallback((f: number, cx?: number, cy?: number) => setCam((c) => { const b = box.current!, px = cx ?? b.clientWidth / 2, py = cy ?? b.clientHeight / 2, k = clamp(c.k * f); return { k, x: px - ((px - c.x) * k) / c.k, y: py - ((py - c.y) * k) / c.k }; }), []);
  useEffect(() => {
    const b = box.current; if (!b || list) return;
    const w = (e: WheelEvent) => { e.preventDefault(); setEase(false); const r = b.getBoundingClientRect(); if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top); else setCam((c) => ({ ...c, x: c.x - (e.shiftKey ? e.deltaY : e.deltaX), y: c.y - (e.shiftKey ? 0 : e.deltaY) })); };
    b.addEventListener("wheel", w, { passive: false }); return () => b.removeEventListener("wheel", w);
  }, [zoom, list]);
  const pts = useRef(new Map<number, { x: number; y: number }>()), moved = useRef(0);
  const down = (e: PointerEvent) => { if ((e.target as Element).closest(".over")) return; if (!pts.current.size) moved.current = 0; pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); setEase(false); };
  const move = (e: PointerEvent) => {
    const was = pts.current.get(e.pointerId); if (!was) return; const now = { x: e.clientX, y: e.clientY };
    if (pts.current.size === 2) { const o = [...pts.current].find(([id]) => id !== e.pointerId)![1], r = box.current!.getBoundingClientRect(); zoom(Math.hypot(now.x - o.x, now.y - o.y) / Math.max(1, Math.hypot(was.x - o.x, was.y - o.y)), (now.x + o.x) / 2 - r.left, (now.y + o.y) / 2 - r.top); moved.current = 99; }
    else { moved.current += Math.abs(now.x - was.x) + Math.abs(now.y - was.y); if (moved.current > 5) { if (!box.current!.hasPointerCapture(e.pointerId)) box.current!.setPointerCapture(e.pointerId); setCam((c) => ({ ...c, x: c.x + now.x - was.x, y: c.y + now.y - was.y })); } }
    pts.current.set(e.pointerId, now);
  };
  const up = (e: PointerEvent) => { pts.current.delete(e.pointerId); };
  /* bring the open print into view beside its details */
  const reveal = useCallback((id: string) => { const s = map.spots.get(id), b = box.current; if (!s || !b || phone) return; const room = b.clientWidth - (open ? 460 : 0); setCam((c) => { const x = c.x + (s.x + s.w / 2) * c.k, y = c.y + (s.y + s.w * 0.6) * c.k; if (x > 60 && x < room - 60 && y > 80 && y < b.clientHeight - 60) return c; setEase(true); return { ...c, x: c.x + room / 2 - x, y: c.y + b.clientHeight / 2 - y }; }); }, [map, open, phone]);
  useEffect(() => { if (open) reveal(open.id); }, [open?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* playback: the year in about fifteen seconds */
  useEffect(() => { if (!playing) return; const t = setInterval(() => setDay((d) => { const n = d + 2; if (n >= end) { setPlaying(false); return end; } return n; }), Math.max(40, 30000 / Math.max(60, end - first))); return () => clearInterval(t); }, [playing, end, first]);
  const play = () => { if (playing) { setPlaying(false); return; } if (live) setDay(first); if (list) setList(false); setPlaying(true); };

  const near = useMemo(() => { const i = studio.ideas.find((x) => x.id === (hot || open?.id)); return i ? alikeTo(i, studio.ideas).map((x) => x.id) : []; }, [hot, open?.id, studio.ideas]);
  const from = map.spots.get(hot || open?.id || ""), mine = (i: Idea) => !person || i.by === person || i.delivered.includes(person);
  const marks = useMemo(() => studio.ideas.flatMap((i) => i.trail.map((t) => ({ d: toDay(t[0]), s: t[1], n: i.name }))), [studio.ideas]);
  const news = marks.filter((m) => m.d <= day && m.d > day - 9).sort((a, b) => b.d - a.d)[0];
  const arrows = (e: React.KeyboardEvent, id: string) => {
    const v = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key], a = map.spots.get(id); if (!v || !a) return; e.preventDefault();
    let best = "", bd = 1e9; for (const [k, s] of map.spots) { const dx = s.x + s.w / 2 - a.x - a.w / 2, dy = s.y - a.y, along = dx * v[0] + dy * v[1], off = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (k !== id && along > 8 && along + off * 2 < bd) { bd = along + off * 2; best = k; } }
    if (best) { document.getElementById("print-" + best)?.focus({ preventScroll: true }); reveal(best); }
  };

  return (
    <section className="wall">
      <div className="bar over">
        <h1 className="vh">The wall</h1>
        <div className="seg" role="group" aria-label="Hang the prints by">{LENS.map(([k, t]) => <button key={k} aria-pressed={lens === k && !list} onClick={() => { setLens(k); setList(false); }}>{t}</button>)}</div>
        <button className="tool" aria-pressed={list} onClick={() => { setList(!list); setPlaying(false); setDay(end); }}><Icon d={I.list} size={18} /> List</button>
        <button className="tool" onClick={find}><Icon d={I.search} size={18} /> Find <kbd>⌘K</kbd></button>
        {person && <button className="tool on" onClick={() => follow("")}>{person}'s work <Icon d={I.close} size={16} /><span className="vh">, show everything</span></button>}
      </div>
      {list ? <Rows ideas={studio.ideas.filter(mine)} /> : (
        <div className={`canvas ${cam.k < 0.5 ? "far" : cam.k > 1.05 ? "near" : ""}`} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={(e) => { if (moved.current > 5) { e.stopPropagation(); e.preventDefault(); moved.current = 0; } }}>
          <div className={`world ${ease ? "glide" : ""}`} style={{ width: map.W, height: map.H, transform: `translate(${cam.x}px,${cam.y}px) scale(${cam.k})` }}>
            {map.kind === "bays" ? map.bays.map((b) => <div key={b.key} className="bay" style={{ left: b.x, top: b.y, width: b.w, height: b.h }}><h2>{b.title}</h2><p>{b.note}</p></div>) : <Axes m={map} />}
            <svg className="strings" width={map.W} height={map.H} aria-hidden="true">{from && near.map((n) => { const t = map.spots.get(n); if (!t) return null; const ax = from.x + from.w / 2, bx = t.x + t.w / 2, sag = 40 + Math.abs(ax - bx) * 0.12; return <path key={n} d={`M${ax} ${from.y + 6}Q${(ax + bx) / 2} ${Math.max(from.y, t.y) + sag} ${bx} ${t.y + 6}`} />; })}</svg>
            {then.map((i) => { const s = map.spots.get(i.id)!; return (
              <button key={i.id} id={"print-" + i.id} className={`hung ${open?.id === i.id ? "here" : ""} ${mine(i) ? "" : "off"} ${near.includes(i.id) ? "kin" : ""}`} style={{ width: s.w, height: s.w * CAP, transform: `translate(${s.x}px,${s.y}px)` }} tabIndex={mine(i) ? 0 : -1}
                onClick={() => show(i.id)} onKeyDown={(e) => arrows(e, i.id)} onPointerEnter={() => setHot(i.id)} onPointerLeave={() => setHot("")} onFocus={() => setHot(i.id)} onBlur={() => setHot("")}
                aria-label={`${i.name}. ${stageName(i.stage)}. ${plural(count(i), "vote")}.`}>
                <i className="pin" /><Print idea={i}><span className="more">{i.line}</span><span className="foot"><span>{num(count(i))} {Math.round(count(i)) === 1 ? "vote" : "votes"}{live && studio.votes[i.id] ? <em> +you</em> : null}</span><span className="by">{i.by}</span></span></Print>
              </button>); })}
          </div>
          <div className="zoom over"><button onClick={() => { setEase(true); zoom(1.3); }} aria-label="Zoom in"><Icon d={I.plus} size={18} /></button><button onClick={() => { setEase(true); zoom(1 / 1.3); }} aria-label="Zoom out"><Icon d={I.minus} size={18} /></button><button onClick={() => fit()} aria-label="Fit the whole wall"><Icon d={I.fit} size={18} /></button></div>
        </div>)}
      <div className="deck">
        <button className="play" onClick={play} aria-label={playing ? "Pause" : "Play the year"}><Icon d={playing ? I.pause : I.play} size={20} /></button>
        <div className="when"><b>{live ? "Today" : fmt(fromDay(day), true)}</b><span>{live ? `${studio.ideas.filter(isOpen).length} ideas in progress` : news ? `${news.n}: ${news.s === "new" ? "suggested" : stageName(news.s).toLowerCase()}` : `${then.length} on the wall`}</span></div>
        <div className="track"><svg preserveAspectRatio="none" viewBox={`${first} 0 ${end - first} 20`} aria-hidden="true">{marks.map((m, k) => <line key={k} x1={m.d} x2={m.d} y1={m.s === "delivered" ? 0 : 8} y2="20" className={m.s === "delivered" ? "big" : ""} vectorEffect="non-scaling-stroke" />)}</svg>
          <input type="range" min={first} max={end} value={day} aria-label="Wind the wall back" aria-valuetext={live ? "Today" : fmt(fromDay(day), true)} onChange={(e) => { setPlaying(false); if (list) setList(false); setDay(+e.target.value); }} /></div>
        {!live && !playing ? <button className="tool" onClick={() => setDay(end)}>Back to today</button> : <span className="sample">{studio.shared ? "Shared studio. " : "Kept in this browser. "}Sample ideas and people.{!studio.shared && <button onClick={reset}>Clear my changes</button>}</span>}
      </div>
    </section>
  );
}
const Axes = ({ m }: { m: ReturnType<typeof plot> }) => <div className="axes">
  <b style={{ left: 0, top: 0 }}>Hours returned a year</b><b style={{ left: m.L, top: m.H - 26 }}>Effort to build, T-shirt size. Top left gives most for least.</b>
  {[1000, 3000, 10000, 30000].map((h) => <span key={h} className="rule" style={{ top: m.yOf(h) + 30, width: m.W }}><i>{h / 1000}k</i></span>)}
  {m.cols.map((s, k) => <span key={k} className="col" style={{ left: m.L + m.cw * k, top: m.H - m.B + 38, width: m.cw }}>{s || "Not sized"}</span>)}
</div>;
function Rows({ ideas }: { ideas: Idea[] }) {
  const { studio, show } = useStudio();
  return <div className="rows"><table><thead><tr><th>Idea</th><th>Stage</th><th>Problem</th><th>Type</th><th>Suggested by</th><th>Owner</th><th>Hours a year</th><th>Votes</th></tr></thead><tbody>
    {[...ideas].sort((a, b) => tally(b, studio) - tally(a, studio)).map((i) => <tr key={i.id}><td><button onClick={() => show(i.id)}>{i.name}</button></td><td>{stageName(i.stage)}</td><td>{problemName(i.cat)}</td><td>{kindName(i.kind) || "Not chosen"}</td><td>{i.by}</td><td>{i.team || "Not owned yet"}</td><td>{worth(i) ? num(worth(i)) : "Not sized"}</td><td>{num(tally(i, studio))}</td></tr>)}
  </tbody></table></div>;
}
