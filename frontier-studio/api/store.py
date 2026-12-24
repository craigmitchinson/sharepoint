"""Where the studio keeps things: one SQLite file. Votes are one row per person per idea, so two people saving at once never lose one.
To move to PostgreSQL, replace this class. Nothing else touches the database."""
from __future__ import annotations

import json
import sqlite3
import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

import rules

TABLES = """
CREATE TABLE IF NOT EXISTS ideas (id TEXT PRIMARY KEY, body TEXT NOT NULL, owner TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS votes (idea TEXT NOT NULL REFERENCES ideas(id) ON DELETE CASCADE, person TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (idea, person));
CREATE TABLE IF NOT EXISTS picks (a TEXT NOT NULL, b TEXT NOT NULL, person TEXT NOT NULL, winner TEXT NOT NULL, PRIMARY KEY (a, b, person));
CREATE TABLE IF NOT EXISTS helping (idea TEXT NOT NULL REFERENCES ideas(id) ON DELETE CASCADE, person TEXT NOT NULL, need INTEGER NOT NULL, PRIMARY KEY (idea, person, need));
"""


class Store:
    def __init__(self, path: Path | str, samples: bool = True) -> None:
        self.path = str(path)
        with self._db() as db:
            db.executescript(TABLES)
            if samples and not db.execute("SELECT 1 FROM ideas LIMIT 1").fetchone():
                db.executemany("INSERT INTO ideas (id, body) VALUES (?, ?)", [(i["id"], json.dumps(i)) for i in rules.SEED["ideas"]])

    @contextmanager
    def _db(self) -> Iterator[sqlite3.Connection]:
        db = sqlite3.connect(self.path, timeout=10)
        db.execute("PRAGMA foreign_keys = ON")
        try:
            db.execute("BEGIN IMMEDIATE")  # read, check and write as one step
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    @staticmethod
    def _idea(db: sqlite3.Connection, idea_id: str) -> dict[str, Any]:
        row = db.execute("SELECT body FROM ideas WHERE id = ?", (idea_id,)).fetchone()
        if not row:
            raise KeyError(idea_id)
        return json.loads(row[0])

    @staticmethod
    def _save(db: sqlite3.Connection, idea: dict[str, Any]) -> None:
        db.execute("UPDATE ideas SET body = ? WHERE id = ?", (json.dumps(idea), idea["id"]))

    def studio(self, person: str, panel: bool) -> dict[str, Any]:
        with self._db() as db:
            others = dict(db.execute("SELECT idea, SUM(count) FROM votes WHERE person <> ? GROUP BY idea", (person,)))
            seen: dict[str, list[int]] = {}
            for a, b, winner in db.execute("SELECT a, b, winner FROM picks WHERE person <> ? AND winner <> 'tie'", (person,)):
                for i in (a, b):
                    tally = seen.setdefault(i, [0, 0])
                    tally[0] += winner == i
                    tally[1] += 1
            ideas = []
            for body, owner in db.execute("SELECT body, owner FROM ideas ORDER BY rowid"):
                idea = json.loads(body)
                idea["votes"] = idea.get("votes", 0) + others.get(idea["id"], 0)
                won, shown = seen.get(idea["id"], [0, 0])
                idea["won"], idea["seen"] = idea.get("won", 0) + won, idea.get("seen", 0) + shown
                idea["mine"] = bool(owner) and owner == person
                ideas.append(idea)
            helping: dict[str, list[int]] = {}
            for idea_id, need in db.execute("SELECT idea, need FROM helping WHERE person = ?", (person,)):
                helping.setdefault(idea_id, []).append(need)
            return {
                "ideas": ideas,
                "votes": dict(db.execute("SELECT idea, count FROM votes WHERE person = ?", (person,))),
                "picks": {f"{a}|{b}": w for a, b, w in db.execute("SELECT a, b, winner FROM picks WHERE person = ?", (person,))},
                "helping": helping, "me": {"name": person, "panel": panel}, "shared": True,
            }

    def suggest(self, person: str, new: dict[str, Any]) -> str:
        idea_id = "i" + uuid.uuid4().hex[:10]
        idea = {**new, "id": idea_id, "kind": "", "tech": "", "by": person, "on": rules.today(), "stage": "new", "lab": "", "team": "", "delivered": [],
                "size": "", "shape": "", "votes": 0, "need": [], "trail": [[rules.today(), "new", "Suggested"]], "notes": []}
        with self._db() as db:
            db.execute("INSERT INTO ideas (id, body, owner) VALUES (?, ?, ?)", (idea_id, json.dumps(idea), person))
        return idea_id

    def withdraw(self, person: str, idea_id: str) -> None:
        with self._db() as db:
            idea = self._idea(db, idea_id)
            owner = db.execute("SELECT owner FROM ideas WHERE id = ?", (idea_id,)).fetchone()[0]
            if not owner or owner != person or idea["stage"] != "new":
                raise rules.RuleBroken("Only a new idea of your own can be withdrawn.")
            db.execute("DELETE FROM ideas WHERE id = ?", (idea_id,))

    def vote(self, person: str, idea_id: str, count: int) -> None:
        with self._db() as db:
            idea = self._idea(db, idea_id)
            given = sum(c for i, c, body in db.execute("SELECT v.idea, v.count, i.body FROM votes v JOIN ideas i ON i.id = v.idea WHERE v.person = ?", (person,))
                        if i != idea_id and rules.is_open(json.loads(body)))
            rules.check_vote(idea, count, given)
            if count:
                db.execute("INSERT INTO votes VALUES (?, ?, ?) ON CONFLICT (idea, person) DO UPDATE SET count = excluded.count", (idea_id, person, count))
            else:
                db.execute("DELETE FROM votes WHERE idea = ? AND person = ?", (idea_id, person))

    def pick(self, person: str, a: str, b: str, winner: str) -> None:
        a, b = sorted((a, b))
        if a == b or winner not in (a, b, "tie"):
            raise rules.RuleBroken("Choose one of the two ideas.")
        with self._db() as db:
            self._idea(db, a), self._idea(db, b)
            db.execute("INSERT INTO picks VALUES (?, ?, ?, ?) ON CONFLICT (a, b, person) DO UPDATE SET winner = excluded.winner", (a, b, person, winner))

    def help(self, person: str, idea_id: str, need: int, on: bool) -> None:
        with self._db() as db:
            if not 0 <= need < len(self._idea(db, idea_id)["need"]):
                raise rules.RuleBroken("That request for help has gone.")
            if on:
                db.execute("INSERT OR IGNORE INTO helping VALUES (?, ?, ?)", (idea_id, person, need))
            else:
                db.execute("DELETE FROM helping WHERE idea = ? AND person = ? AND need = ?", (idea_id, person, need))

    def note(self, person: str, idea_id: str, text: str) -> None:
        with self._db() as db:
            idea = self._idea(db, idea_id)
            idea["notes"].append([person, rules.today(), text])
            self._save(db, idea)

    def decide(self, idea_id: str, d: dict[str, Any]) -> None:
        why = d.pop("why")
        rules.check_decision(why=why, **{k: d[k] for k in ("stage", "lab", "team", "size", "kind", "measured")})
        with self._db() as db:
            idea = self._idea(db, idea_id)
            measured = d.pop("measured")
            idea.update(d)
            idea.pop("measured", None)
            if measured:
                idea["measured"] = measured
            if d["stage"] == "delivered":
                idea["live"] = rules.today()
            idea["trail"].append([rules.today(), d["stage"], why.strip()])
            self._save(db, idea)
