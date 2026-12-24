import raw from "../../shared/seed.json";
import type { Idea, Problem, Stage, Studio, Vocabulary } from "./types";

export const V = raw as unknown as Vocabulary;
export const OPEN: Stage[] = ["new", "exploring", "testing", "deciding"];
export const isOpen = (i: Idea) => OPEN.includes(i.stage);
export const stageIx = (s: Stage) => V.stages.findIndex((x) => x[0] === s);
export const stageName = (s: Stage) => (s === "stopped" ? "Stopped" : V.stages[stageIx(s)][1]);
export const problemName = (c: Problem) => V.problems.find((p) => p[0] === c)?.[1] ?? "";
export const kindName = (k: string) => V.kinds.find((x) => x[0] === k)?.[1] ?? "";

export const num = (n: number) => Math.round(n).toLocaleString("en-GB");
export const plural = (n: number, w: string) => `${num(n)} ${w}${Math.round(n) === 1 ? "" : "s"}`;
export const hours = (i: Pick<Idea, "volume" | "mins">, mins = i.mins) => ((i.volume || 0) * (mins || 0) * 12) / 60;
export const worth = (i: Idea) => hours(i, i.measured ?? i.mins);
export const money = (h: number) => { const v = h * V.rate; return v >= 1e6 ? `£${(v / 1e6).toFixed(1)}m` : `£${num(v / 1000)}k`; };

const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => { const t = iso(new Date()); return t > V.today ? t : V.today; };
export const toDay = (s: string) => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
export const fromDay = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
export const fmt = (s: string, year = false) => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: year ? "numeric" : undefined });
export function workdays(a: string, b: string) { let n = 0; for (let d = toDay(a) + 1; d <= toDay(b); d++) { const w = (d + 4) % 7; if (w !== 0 && w !== 6) n++; } return n; }

export const tally = (i: Idea, s: Studio) => i.votes + (s.votes[i.id] ?? 0);
export const spent = (s: Studio) => s.ideas.reduce((n, i) => n + (isOpen(i) ? s.votes[i.id] ?? 0 : 0), 0);
export const pairKey = (a: string, b: string) => [a, b].sort().join("|");
export function record(i: Idea, s: Studio): [number, number] {
  let won = i.won ?? 0, seen = i.seen ?? 0;
  for (const [k, w] of Object.entries(s.picks)) if (w !== "tie" && k.split("|").includes(i.id)) { seen++; if (w === i.id) won++; }
  return [won, seen];
}
/** where an idea had got to on a given day, for the timeline */
export function stageOn(i: Idea, day: number): Stage | null {
  let s: Stage | null = null;
  for (const [d, st] of i.trail) if (toDay(d) <= day) s = st;
  return s;
}
export function votesOn(i: Idea, s: Studio, day: number, end: number) {
  const a = toDay(i.on), closed = i.trail.find((t) => t[1] === "delivered" || t[1] === "stopped"), b = closed ? toDay(closed[0]) : end;
  return tally(i, s) * Math.max(0, Math.min(1, (day - a) / Math.max(1, b - a))) ** 0.7;
}

/* likeness: words two ideas share, rare words counting for more */
const STOP = new Set("a an and are as at be but by for from has have is it its of on or so that the their them then they this to was were when which who will with without we our you your not no do does one every each into than more what how can only after before about any would could should too very just get got there here my me if while where up out all us he she his her i in".split(" "));
export const words = (t: string) => (t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.replace(/(ing|ers|ed|es|s)$/, ""));
const textOf = (i: Idea) => [i.name, i.name, i.line, i.problem, i.what, i.tech].join(" ");
export function alike(text: string, ideas: Idea[], skip = ""): Idea[] {
  const bags = ideas.map((i) => ({ i, w: words(textOf(i)) })), df = new Map<string, number>();
  for (const b of bags) for (const w of new Set(b.w)) df.set(w, (df.get(w) ?? 0) + 1);
  const mine = [...new Set(words(text))];
  return bags.filter((b) => b.i.id !== skip).map((b) => {
    const hit = mine.filter((w) => b.w.includes(w));
    return { i: b.i, n: hit.length, s: hit.reduce((n, w) => n + Math.log(1 + ideas.length / (df.get(w) ?? 1)), 0) / Math.sqrt(b.w.length || 1) };
  }).filter((r) => r.n > 1 && r.s > 0.55).sort((a, b) => b.s - a.s).slice(0, 3).map((r) => r.i);
}
export const alikeTo = (i: Idea, ideas: Idea[]) => alike(textOf(i), ideas, i.id);

const HINT: Record<Problem, string> = {
  slow: "slow long time takes hour minutes type typing manual", rework: "error wrong mistake twice again redo correct duplicate same rekey",
  find: "find search look where answer document know ask", wait: "customer wait waiting call family letter reply",
  risk: "risk control audit breach miss missed fail fraud check", blind: "guess decide decision report number data measure forecast",
};
export function guessProblem(t: string): Problem | "" {
  const w = words(t); let best: Problem | "" = "", n = 0;
  for (const k of Object.keys(HINT) as Problem[]) { const h = words(HINT[k]), s = w.filter((x) => h.includes(x)).length; if (s > n) { n = s; best = k; } }
  return best;
}
