import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parent.parent))
from fastapi.testclient import TestClient  # noqa: E402

from main import create_app  # noqa: E402
from store import Store  # noqa: E402

NEW = {"name": "Type it once", "line": "Enter it once.", "problem": "We type it three times.", "what": "One form.", "cat": "rework", "area": "Insurance", "volume": 100, "mins": 5}
DONE = {"stage": "delivered", "lab": "Data", "team": "Reporting", "size": "M", "kind": "data", "delivered": ["Sam"], "measured": 4, "why": "It works."}


@pytest.fixture
def studio(tmp_path):
    return TestClient(create_app(Store(tmp_path / "t.db")))


def as_(name): return {"X-Studio-Person": name}
def idea(body, idea_id): return next(i for i in body["ideas"] if i["id"] == idea_id)


def test_votes_are_shared_and_counted_once(studio):
    before = idea(studio.get("/api/studio", headers=as_("Ann")).json(), "address")["votes"]
    studio.put("/api/ideas/address/votes", json={"count": 2}, headers=as_("Bob"))
    studio.put("/api/ideas/address/votes", json={"count": 3}, headers=as_("Bob"))
    ann, bob = (studio.get("/api/studio", headers=as_(n)).json() for n in ("Ann", "Bob"))
    assert idea(ann, "address")["votes"] == before + 3
    assert idea(bob, "address")["votes"] == before and bob["votes"] == {"address": 3}


def test_vote_limits(studio):
    assert studio.put("/api/ideas/address/votes", json={"count": 4}).status_code == 409
    assert studio.put("/api/ideas/address/votes", json={"count": 3}).status_code == 200
    assert studio.put("/api/ideas/claim-status/votes", json={"count": 3}).status_code == 409
    assert studio.put("/api/ideas/claim-status/votes", json={"count": 2}).status_code == 200
    assert studio.put("/api/ideas/payee-check/votes", json={"count": 1}).json()["detail"].startswith("Voting has closed")


def test_votes_come_back_when_an_idea_is_decided(studio):
    studio.put("/api/ideas/address/votes", json={"count": 3})
    studio.put("/api/ideas/claim-status/votes", json={"count": 2})
    assert studio.post("/api/ideas/address/decision", json=DONE).status_code == 200
    assert studio.put("/api/ideas/who-knows/votes", json={"count": 3}).status_code == 200


@pytest.mark.parametrize("change", [{"why": " "}, {"team": ""}, {"measured": None}, {"lab": "Payments"}, {"stage": "shipped"}])
def test_a_decision_needs_its_evidence(studio, change):
    assert studio.post("/api/ideas/address/decision", json=DONE | change).status_code == 409


def test_only_the_panel_decides(studio, monkeypatch):
    monkeypatch.setenv("STUDIO_PANEL", "Priya Nair")
    assert studio.post("/api/ideas/address/decision", json=DONE, headers=as_("Bob")).status_code == 403
    assert studio.post("/api/ideas/address/decision", json=DONE, headers=as_("Priya%20Nair")).status_code == 200


def test_suggest_and_withdraw(studio):
    mine = studio.post("/api/ideas", json=NEW, headers=as_("Bob")).json()["ideas"][-1]
    assert mine["by"] == "Bob" and mine["stage"] == "new" and mine["mine"]
    assert studio.delete(f"/api/ideas/{mine['id']}", headers=as_("Ann")).status_code == 409
    assert studio.delete(f"/api/ideas/{mine['id']}", headers=as_("Bob")).status_code == 200
    assert studio.delete("/api/ideas/address", headers=as_("")).status_code == 409
    assert studio.post("/api/ideas", json=NEW | {"name": ""}).status_code == 422


def test_picks_help_notes(studio):
    body = studio.post("/api/picks", json={"a": "who-knows", "b": "address", "winner": "address"}, headers=as_("Bob")).json()
    assert body["picks"] == {"address|who-knows": "address"}
    assert idea(studio.get("/api/studio", headers=as_("Ann")).json(), "address")["won"] == 48
    assert studio.post("/api/picks", json={"a": "address", "b": "address", "winner": "address"}).status_code == 409
    assert studio.put("/api/ideas/claim-status/help", json={"index": 0, "on": True}).json()["helping"] == {"claim-status": [0]}
    assert studio.put("/api/ideas/claim-status/help", json={"index": 9, "on": True}).status_code == 409
    assert idea(studio.post("/api/ideas/address/notes", json={"text": "Yes"}, headers=as_("Ann")).json(), "address")["notes"][-1][0] == "Ann"
    assert studio.get("/api/studio").json()["shared"] and studio.post("/api/ideas/nope/notes", json={"text": "x"}).status_code == 404
