import { V, isOpen, spent, today } from "./lib";
import type { Decision, Idea, NewIdea, Studio } from "./types";

/** Everything the studio can do to its data. Each call returns the whole studio as it now stands. */
export interface Backend {
  load(): Promise<Studio>;
  rename(name: string): Promise<Studio>;
  suggest(idea: NewIdea): Promise<Studio>;
  withdraw(id: string): Promise<Studio>;
  vote(id: string, count: number): Promise<Studio>;
  pick(a: string, b: string, winner: string): Promise<Studio>;
  help(id: string, index: number, on: boolean): Promise<Studio>;
  note(id: string, text: string): Promise<Studio>;
  decide(id: string, d: Decision): Promise<Studio>;
}

/** The Python API: ideas and votes are shared by everyone who opens it. */
function server(): Backend {
  let me = localStorage.getItem("studio-name") ?? "";
  const call = async (method: string, path: string, body?: unknown): Promise<Studio> => {
    const r = await fetch(`/api${path}`, { method, headers: { "Content-Type": "application/json", "X-Studio-Person": encodeURIComponent(me) }, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!r.ok) { const e = await r.json().catch(() => null); throw new Error(typeof e?.detail === "string" ? e.detail : "That did not save. Try again."); }
    return r.json();
  };
  const at = (id: string) => `/ideas/${encodeURIComponent(id)}`;
  return {
    load: () => call("GET", "/studio"),
    rename: (name) => { me = name; localStorage.setItem("studio-name", name); return call("GET", "/studio"); },
    suggest: (i) => call("POST", "/ideas", i),
    withdraw: (id) => call("DELETE", at(id)),
    vote: (id, count) => call("PUT", `${at(id)}/votes`, { count }),
    pick: (a, b, winner) => call("POST", "/picks", { a, b, winner }),
    help: (id, index, on) => call("PUT", `${at(id)}/help`, { index, on }),
    note: (id, text) => call("POST", `${at(id)}/notes`, { text }),
    decide: (id, d) => call("POST", `${at(id)}/decision`, d),
  };
}

/** No server: the same rules, kept in this browser only. Used when the built file is opened on its own. */
function browser(): Backend {
  const KEY = "frontier-studio-2";
  const fresh = (): Studio => ({ ideas: structuredClone(V.ideas), votes: {}, picks: {}, helping: {}, me: { name: "", panel: true }, shared: false });
  let s = fresh();
  try { const t = localStorage.getItem(KEY); if (t) s = { ...fresh(), ...JSON.parse(t) }; } catch { /* private window: start fresh */ }
  const done = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* not kept after closing */ } return Promise.resolve(structuredClone(s)); };
  const get = (id: string): Idea => { const i = s.ideas.find((x) => x.id === id); if (!i) throw new Error("That idea is no longer here."); return i; };
  const act = (f: () => void) => { try { f(); return done(); } catch (e) { return Promise.reject(e); } };
  return {
    load: done,
    rename: (name) => act(() => { s.me.name = name; }),
    suggest: (i) => act(() => { s.ideas.push({ ...i, id: "i" + Date.now().toString(36), kind: "", tech: "", by: s.me.name || "You", on: today(), stage: "new", lab: "", team: "", delivered: [], size: "", shape: "", votes: 0, need: [], trail: [[today(), "new", "Suggested"]], notes: [], mine: true }); }),
    withdraw: (id) => act(() => { const i = get(id); if (!i.mine || i.stage !== "new") throw new Error("Only a new idea of your own can be withdrawn."); s.ideas = s.ideas.filter((x) => x !== i); delete s.votes[id]; }),
    vote: (id, count) => act(() => {
      const i = get(id), was = s.votes[id] ?? 0;
      if (!isOpen(i)) throw new Error("Voting has closed on this idea.");
      if (count < 0 || count > V.maxPerIdea) throw new Error(`At most ${V.maxPerIdea} votes on one idea.`);
      if (spent(s) - was + count > V.votesEach) throw new Error(`You have given all ${V.votesEach} votes. Take one back to move it.`);
      if (count) s.votes[id] = count; else delete s.votes[id];
    }),
    pick: (a, b, winner) => act(() => { s.picks[[a, b].sort().join("|")] = winner; }),
    help: (id, index, on) => act(() => { const h = new Set(s.helping[id] ?? []); if (on) h.add(index); else h.delete(index); s.helping[id] = [...h]; }),
    note: (id, text) => act(() => { get(id).notes.push([s.me.name || "You", today(), text]); }),
    decide: (id, d) => act(() => {
      const i = get(id);
      if (!d.why.trim()) throw new Error("Say why. The person who suggested it reads this first.");
      if (d.stage === "delivered" && !(d.lab && d.team)) throw new Error("A delivered idea needs an owning Lab and team.");
      if (d.stage === "delivered" && !d.measured) throw new Error("Add the measured minutes, so the return is real and not an estimate.");
      const { why, ...rest } = d; Object.assign(i, rest); if (!d.measured) delete i.measured;
      if (d.stage === "delivered") i.live = today(); i.trail.push([today(), d.stage, why.trim()]);
    }),
  };
}

export async function connect(): Promise<Backend> {
  if (location.protocol.startsWith("http")) {
    try { const r = await fetch("/api/health", { signal: AbortSignal.timeout(2500) }); if (r.ok && (await r.json()).studio) return server(); } catch { /* no server */ }
  }
  return browser();
}
export function clearBrowser() { try { localStorage.removeItem("frontier-studio-2"); } catch { /* nothing kept */ } }
