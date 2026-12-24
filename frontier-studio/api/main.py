"""Frontier Studio API. Run from the frontier-studio folder with: python3 start.py"""
from __future__ import annotations

import os
from pathlib import Path
from typing import Annotated
from urllib.parse import unquote

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field, StringConstraints

import rules
from store import Store

ROOT = Path(__file__).parent.parent
Short = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=600)]


class Suggestion(BaseModel):
    name: Short
    line: Text
    problem: Text
    what: Text
    cat: str
    area: str
    volume: float = Field(0, ge=0, le=10_000_000)
    mins: float = Field(0, ge=0, le=100_000)


class Votes(BaseModel):
    count: int


class Pick(BaseModel):
    a: str
    b: str
    winner: str


class Help(BaseModel):
    index: int
    on: bool


class NoteIn(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=400)]


class Decision(BaseModel):
    stage: str
    lab: str = ""
    team: str = ""
    size: str = ""
    kind: str = ""
    delivered: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]] = []
    measured: float | None = Field(None, ge=0, le=100_000)
    why: str = Field(max_length=600)


class Person(BaseModel):
    name: str
    panel: bool


def who(x_studio_person: Annotated[str, Header()] = "") -> Person:
    """Who is asking. DEVELOPMENT ONLY: it believes the name the browser sends.
    Before anyone else can reach the studio, replace this one function with your sign-in, and read panel membership from a group."""
    name = unquote(x_studio_person).strip()[:80] or "You"
    panel = [p.strip() for p in os.environ.get("STUDIO_PANEL", "*").split(",")]
    return Person(name=name, panel="*" in panel or name in panel)


Me = Annotated[Person, Depends(who)]


def create_app(store: Store) -> FastAPI:
    app = FastAPI(title="Frontier Studio")

    @app.exception_handler(rules.RuleBroken)
    async def broken(_: Request, e: rules.RuleBroken) -> JSONResponse:
        return JSONResponse({"detail": str(e)}, status_code=409)

    @app.exception_handler(KeyError)
    async def missing(_: Request, __: KeyError) -> JSONResponse:
        return JSONResponse({"detail": "That idea is no longer here."}, status_code=404)

    def now(me: Person) -> dict:
        return store.studio(me.name, me.panel)

    @app.get("/api/health")
    def health() -> dict:
        return {"studio": True}

    @app.get("/api/studio")
    def studio(me: Me) -> dict:
        return now(me)

    @app.post("/api/ideas", status_code=201)
    def suggest(new: Suggestion, me: Me) -> dict:
        if new.cat not in rules.PROBLEMS or new.area not in rules.SEED["areas"]:
            raise rules.RuleBroken("Choose from the options given.")
        store.suggest(me.name, new.model_dump())
        return now(me)

    @app.delete("/api/ideas/{idea_id}")
    def withdraw(idea_id: str, me: Me) -> dict:
        store.withdraw(me.name, idea_id)
        return now(me)

    @app.put("/api/ideas/{idea_id}/votes")
    def vote(idea_id: str, votes: Votes, me: Me) -> dict:
        store.vote(me.name, idea_id, votes.count)
        return now(me)

    @app.post("/api/picks")
    def pick(choice: Pick, me: Me) -> dict:
        store.pick(me.name, choice.a, choice.b, choice.winner)
        return now(me)

    @app.put("/api/ideas/{idea_id}/help")
    def offer(idea_id: str, offer_in: Help, me: Me) -> dict:
        store.help(me.name, idea_id, offer_in.index, offer_in.on)
        return now(me)

    @app.post("/api/ideas/{idea_id}/notes")
    def note(idea_id: str, new: NoteIn, me: Me) -> dict:
        store.note(me.name, idea_id, new.text)
        return now(me)

    @app.post("/api/ideas/{idea_id}/decision")
    def decide(idea_id: str, d: Decision, me: Me) -> dict:
        if not me.panel:
            raise HTTPException(403, "Only the Frontier panel can decide.")
        store.decide(idea_id, d.model_dump())
        return now(me)

    @app.get("/")
    def page() -> FileResponse:
        return FileResponse(ROOT / "studio" / "index.html")

    return app


def app() -> FastAPI:
    return create_app(Store(os.environ.get("STUDIO_DB", ROOT / "studio.db"), samples=os.environ.get("STUDIO_SAMPLES", "1") == "1"))
