# Data contract

## One idea

| Field | Type | Notes |
|---|---|---|
| `id` | text | Never changes |
| `name` | text, 40 | Shown in the circle |
| `line` | text | One line under the name |
| `problem`, `what` | text | What gets in the way, and what the idea is |
| `cat` | choice | Problem it solves: `slow`, `rework`, `find`, `wait`, `risk`, `blind` |
| `kind` | choice or blank | Type of innovation: `agent`, `automation`, `app`, `data`, `way`. Set by the panel |
| `tech` | text | |
| `area`, `by`, `on` | choice, person, date | Who suggested it, from where, and when |
| `stage` | choice | `new`, `exploring`, `testing`, `deciding`, `delivered`, `stopped` |
| `lab`, `team` | choice or blank | Who owns it |
| `delivered` | people | Who worked on it |
| `size`, `shape` | choice or blank | XS to XL; Demoable, Incremental, Long-build |
| `volume`, `mins` | number | Times a month, minutes saved each time, as expected |
| `measured` | number or blank | Minutes saved each time, as measured |
| `live` | date or blank | Go-live date |
| `votes` | number | Everyone else's votes. The viewer's own are added on top |
| `won`, `seen` | number | Head to head: times chosen, times shown |
| `need` | list of text | Help wanted |
| `trail` | list of date, stage, reason | Every move, oldest first |
| `notes` | list of name, date, text | Build on it |

## The seven functions in `store.js`

Each returns a Promise.

| Function | Saves |
|---|---|
| `load()` | Returns `{ ideas, votes, picks, joined, me, draft }` for the person viewing |
| `saveIdea(idea)` | A new or changed idea |
| `removeIdea(id)` | Withdraws an idea |
| `setVotes(id, n)` | This person's votes on one idea, 0 to 3 |
| `setPick(pair, winner)` | One head to head choice. `pair` is the two ids joined by a bar; `winner` is an id or `tie` |
| `setMine(key, value)` | `me`, `draft` or `joined` |
| `reset()` | Clears this person's changes. Remove it in live use |

## In SharePoint lists or Dataverse tables

Use one table per row below. Keep votes in their own table, one row per person per idea: a running total on the idea loses votes when two people save at once.

| Table | Columns |
|---|---|
| Ideas | The fields above, except the four lists and the counts |
| IdeaVotes | Idea, Person, Votes. Unique on idea and person |
| IdeaPicks | IdeaA, IdeaB, Winner, Person |
| IdeaTrail | Idea, Date, Stage, Reason, Person |
| IdeaNotes | Idea, Date, Text, Person |
| IdeaHelp | Idea, What is needed, Person who offered |

The Frontier site already has an `Ideas` and an `Experiments` list. The studio joins them: `new` and `exploring` match Ideas, `testing` onwards matches Experiments (Test, Decide, Handed over, Stopped). Choose one as the record before connecting it, so the site and the studio never disagree.

## Rules the server must enforce

The browser checks these, but a browser can be changed by the person using it.

1. Five votes a person across open ideas, three at most on one.
2. Only the Frontier panel can change stage, owner, size or measured return.
3. Every stage change carries a reason.
4. Delivered needs an owning Lab, a team and a measured figure.
5. No customer data in any field. Say so beside the form, and check new ideas for it.
