# Data contract

The types are in `web/src/types.ts`. The server's rules are in `api/rules.py`.

## One idea

| Field | Type | Notes |
|---|---|---|
| `id` | text | Never changes |
| `name` | text, 40 | Shown on the print |
| `line` | text | One line under the name |
| `problem`, `what` | text | What gets in the way, and what the idea is |
| `cat` | choice | Problem it solves: `slow`, `rework`, `find`, `wait`, `risk`, `blind` |
| `kind` | choice or blank | Type of innovation: `agent`, `automation`, `app`, `data`, `way`. Set by the panel |
| `tech` | text | |
| `area`, `by`, `on` | choice, person, date | Where it came from, who suggested it, and when |
| `stage` | choice | `new`, `exploring`, `testing`, `deciding`, `delivered`, `stopped` |
| `lab`, `team` | choice or blank | Who owns it |
| `delivered` | people | Who worked on it |
| `size`, `shape` | choice or blank | XS to XL; Demoable, Incremental, Long-build |
| `volume`, `mins` | number | Times a month, and minutes saved each time, as expected |
| `measured` | number or blank | Minutes saved each time, as measured |
| `live` | date or blank | Go-live date |
| `votes` | number | Everyone else's votes. Your own are added on top |
| `won`, `seen` | number | Compare: times chosen, times shown |
| `need` | list of text | Help wanted |
| `trail` | list of date, stage, reason | Every move, oldest first |
| `notes` | list of name, date, text | Build on it |

## The calls

Every call returns the whole studio as that person sees it.

| Call | Does |
|---|---|
| `GET /api/studio` | Loads everything |
| `POST /api/ideas` | Suggests an idea |
| `DELETE /api/ideas/{id}` | Withdraws your own idea while it is new |
| `PUT /api/ideas/{id}/votes` | Sets your votes on one idea |
| `POST /api/picks` | Records one comparison |
| `PUT /api/ideas/{id}/help` | Offers or withdraws help |
| `POST /api/ideas/{id}/notes` | Adds a note |
| `POST /api/ideas/{id}/decision` | Panel only: moves, sizes and assigns an idea, with a reason |

## If the record lives in SharePoint or Dataverse

Keep votes in their own table, one row per person per idea. A running total on the idea loses votes when two people save at once.

The Frontier site already has an Ideas list and an Experiments list. `new` and `exploring` match Ideas. `testing` onwards matches Experiments. Choose one as the record before you connect it, so the site and the studio never disagree.
