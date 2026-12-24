"""The studio's rules, enforced here and not only in the browser."""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Any

SEED: dict[str, Any] = json.loads((Path(__file__).parent.parent / "shared" / "seed.json").read_text(encoding="utf-8"))
OPEN_STAGES = {"new", "exploring", "testing", "deciding"}
STAGES = [s[0] for s in SEED["stages"]] + ["stopped"]
PROBLEMS = {p[0] for p in SEED["problems"]}
KINDS = {k[0] for k in SEED["kinds"]} | {""}
SIZES = set(SEED["sizes"]) | {""}
VOTES_EACH: int = SEED["votesEach"]
MAX_PER_IDEA: int = SEED["maxPerIdea"]


class RuleBroken(ValueError):
    """Its message is shown to the person as it stands."""


def today() -> str:
    return max(date.today().isoformat(), SEED["today"])


def is_open(idea: dict[str, Any]) -> bool:
    return idea["stage"] in OPEN_STAGES


def check_vote(idea: dict[str, Any], count: int, given_elsewhere: int) -> None:
    if not is_open(idea):
        raise RuleBroken("Voting has closed on this idea.")
    if not 0 <= count <= MAX_PER_IDEA:
        raise RuleBroken(f"At most {MAX_PER_IDEA} votes on one idea.")
    if given_elsewhere + count > VOTES_EACH:
        raise RuleBroken(f"You have given all {VOTES_EACH} votes. Take one back to move it.")


def check_decision(stage: str, lab: str, team: str, size: str, kind: str, measured: float | None, why: str) -> None:
    if stage not in STAGES or size not in SIZES or kind not in KINDS:
        raise RuleBroken("Choose from the options given.")
    if not why.strip():
        raise RuleBroken("Say why. The person who suggested it reads this first.")
    if lab and lab not in SEED["labs"]:
        raise RuleBroken("That Lab is not on the list.")
    if team and team not in SEED["labs"].get(lab, []):
        raise RuleBroken("That team is not in that Lab.")
    if stage == "delivered" and not (lab and team):
        raise RuleBroken("A delivered idea needs an owning Lab and team.")
    if stage == "delivered" and not measured:
        raise RuleBroken("Add the measured minutes, so the return is real and not an estimate.")
