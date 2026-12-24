import type { ReactNode } from "react";
import { Art, LEVEL } from "./art";
import { V, isOpen, num, spent, tally } from "./lib";
import { useStudio } from "./studio";
import type { Idea, Stage } from "./types";

export const Icon = ({ d, size = 22 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const I = {
  wall: "M3 5h7v9H3zM14 5h7v5h-7zM14 14h7v5h-7zM3 18h7", bench: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3", compare: "M3 5h8v14H3zM13 5h8v14h-8z", mix: "M6 4v5M6 13v7M12 4v9M12 17v3M18 4v3M18 11v9M4 11h4M10 15h4M16 9h4", reel: "M4 5h16v14H4zM10 9l5 3-5 3z",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4", lamp: "M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.500 1 1.200 1 2V17h5v-1.100c0-.8.4-1.500 1-2A6 6 0 0012 3z", close: "M6 6l12 12M18 6L6 18", play: "M8 5l11 7-11 7z", pause: "M8 5v14M16 5v14", plus: "M12 5v14M5 12h14", minus: "M5 12h14", fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", list: "M4 6h16M4 12h16M4 18h16", next: "M9 5l7 7-7 7", prev: "M15 5l-7 7 7 7",
};
export function Print({ idea, stage = idea.stage, children, className = "" }: { idea: Pick<Idea, "id" | "kind" | "cat" | "name" | "stage">; stage?: Stage; children?: ReactNode; className?: string }) {
  return (
    <span className={`print lv${LEVEL[stage]} ${stage === "stopped" ? "is-stopped" : ""} ${className}`}>
      <Art id={idea.id} kind={idea.kind} cat={idea.cat} level={LEVEL[stage]} grey={stage === "stopped"} />
      <span className="cap"><b>{idea.name}</b>{children}</span>
    </span>
  );
}
export const People = ({ names }: { names: string[] }) => { const { follow } = useStudio(); return <>{names.map((n, k) => <span key={n}>{k > 0 && ", "}<button className="who" onClick={() => follow(n)}>{n}</button></span>)}</>; };
export const Lamps = ({ on, of }: { on: number; of: number }) => <span className="lamps" aria-hidden="true">{Array.from({ length: of }, (_, k) => <i key={k} className={k < on ? "on" : ""} />)}</span>;

export function Votes({ idea }: { idea: Idea }) {
  const { studio, act } = useStudio(), mine = studio.votes[idea.id] ?? 0, left = V.votesEach - spent(studio), n = tally(idea, studio);
  if (!isOpen(idea)) return <p className="votes shut"><b>{num(n)}</b> votes when voting closed</p>;
  const set = (to: number) => act((b) => b.vote(idea.id, to), to > mine ? `Vote given to ${idea.name}.` : `Vote taken back from ${idea.name}.`, (b) => b.vote(idea.id, mine));
  return (
    <div className="votes">
      <button className="round" disabled={!mine} onClick={() => set(mine - 1)} aria-label={`Take back a vote from ${idea.name}`}><Icon d={I.minus} size={18} /></button>
      <Lamps on={mine} of={V.maxPerIdea} />
      <button className="round" disabled={mine >= V.maxPerIdea || left < 1} onClick={() => set(mine + 1)} aria-label={`Give a vote to ${idea.name}`}><Icon d={I.plus} size={18} /></button>
      <span><b>{num(n)}</b> {n === 1 ? "vote" : "votes"}{mine > 0 && `, ${mine} from you`}</span>
    </div>
  );
}
