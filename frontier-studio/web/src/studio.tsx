import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clearBrowser, connect, type Backend } from "./api";
import type { Idea, Studio, View } from "./types";

interface Said { text: string; undo?: () => void; bad?: boolean }
interface Room {
  studio: Studio; view: View; go: (v: View) => void;
  open: Idea | undefined; show: (id: string) => void; close: () => void;
  act: (f: (b: Backend) => Promise<Studio>, text?: string, undo?: (b: Backend) => Promise<Studio>) => Promise<Studio | null>;
  say: (s: Said | null) => void; said: Said | null;
  person: string; follow: (name: string) => void; reset: () => void;
}
const Ctx = createContext<Room | null>(null);
export const useStudio = () => useContext(Ctx)!;

const VIEWS: View[] = ["wall", "bench", "compare", "mix", "reel"];
const read = () => { const h = location.hash.slice(1); return h.startsWith("idea-") ? { id: h.slice(5) } : { view: VIEWS.includes(h as View) ? (h as View) : undefined }; };

export function StudioRoom({ children, waiting }: { children: ReactNode; waiting: ReactNode }) {
  const [studio, setStudio] = useState<Studio | null>(null), [fail, setFail] = useState("");
  const [view, setView] = useState<View>(read().view ?? "wall"), [id, setId] = useState(read().id ?? "");
  const [said, say] = useState<Said | null>(null), [person, setPerson] = useState("");
  const back = useRef<Backend | null>(null);
  const start = useCallback(() => { connect().then((b) => { back.current = b; return b.load(); }).then(setStudio).catch((e: Error) => setFail(e.message)); }, []);
  useEffect(start, [start]);
  useEffect(() => { const f = () => { const r = read(); if (r.id) setId(r.id); else { setId(""); if (r.view) setView(r.view); } }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { if (!said) return; const t = setTimeout(() => say(null), 7000); return () => clearTimeout(t); }, [said]);
  // when the studio is shared, pick up other people's votes and ideas
  useEffect(() => { if (!studio?.shared) return; const t = setInterval(() => { if (!document.hidden) back.current?.load().then(setStudio).catch(() => undefined); }, 15000); return () => clearInterval(t); }, [studio?.shared]);

  const act = useCallback<Room["act"]>(async (f, text, undo) => {
    if (!back.current) return null;
    try {
      const s = await f(back.current); setStudio(s);
      if (text) say({ text, undo: undo && (() => { undo(back.current!).then((x) => { setStudio(x); say(null); }).catch((e: Error) => say({ text: e.message, bad: true })); }) });
      return s;
    } catch (e) { say({ text: (e as Error).message, bad: true }); return null; }
  }, []);
  const room = useMemo<Room | null>(() => studio && ({
    studio, view, open: studio.ideas.find((i) => i.id === id), said, say, act, person,
    go: (v) => { location.hash = v; }, show: (x) => { location.hash = "idea-" + x; }, close: () => { location.hash = view; },
    follow: (n) => { setPerson(n); if (n) location.hash = "wall"; },
    reset: () => { clearBrowser(); start(); say({ text: "Your changes are cleared." }); },
  }), [studio, view, id, said, act, person, start]);
  if (fail) return <div className="waiting"><p>{fail}</p><button className="btn" onClick={() => { setFail(""); start(); }}>Try again</button></div>;
  return room ? <Ctx.Provider value={room}>{children}</Ctx.Provider> : <>{waiting}</>;
}
