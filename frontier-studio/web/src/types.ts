export type Stage = "new" | "exploring" | "testing" | "deciding" | "delivered" | "stopped";
export type Problem = "slow" | "rework" | "find" | "wait" | "risk" | "blind";
export type Kind = "agent" | "automation" | "app" | "data" | "way" | "";
export type Size = "XS" | "S" | "M" | "L" | "XL" | "";
/** date, stage, reason */
export type Move = [string, Stage, string];
/** name, date, text */
export type Note = [string, string, string];

export interface Idea {
  id: string; name: string; line: string; problem: string; what: string;
  cat: Problem; kind: Kind; tech: string; area: string; by: string; on: string;
  stage: Stage; lab: string; team: string; delivered: string[];
  size: Size; shape: string; volume: number; mins: number; measured?: number; live?: string;
  /** everyone else's votes; the viewer's own are added on top */
  votes: number; won?: number; seen?: number;
  need: string[]; trail: Move[]; notes: Note[]; mine?: boolean;
}
export interface NewIdea { name: string; line: string; problem: string; what: string; cat: Problem; area: string; volume: number; mins: number }
export interface Decision { stage: Stage; lab: string; team: string; size: Size; kind: Kind; delivered: string[]; measured?: number; why: string }
export interface Studio {
  ideas: Idea[];
  votes: Record<string, number>;
  /** "a|b" to the id chosen, or "tie" */
  picks: Record<string, string>;
  helping: Record<string, number[]>;
  me: { name: string; panel: boolean };
  shared: boolean;
}
export interface Vocabulary {
  today: string; rate: number; fteHours: number; votesEach: number; maxPerIdea: number; replyDays: number;
  stages: [Stage, string, string][]; problems: [Problem, string, string][]; kinds: [Kind, string][];
  sizes: Size[]; areas: string[]; labs: Record<string, string[]>; ideas: Idea[];
}
export type View = "wall" | "bench" | "compare" | "mix" | "reel";
