# Frontier Studio

A place where colleagues suggest ideas, vote on them, and see what happened next: who suggested it, who delivered it, which Lab and team owns it, what problem it solves and what it returned.

## Open it

Download the repository, open `frontier-studio/index.html` in Edge or Chrome. No server, no install, nothing loaded from the internet.

## How it works

| View | What people do there |
|---|---|
| The floor | Every idea is a circle. Colour is the problem, size is votes, the ring is how far it has got. Four buttons rearrange the floor: by problem, stage, owner, or worth against effort. Selecting a circle opens the idea beside the floor and draws lines to ideas like it. A list view shows the same thing as rows. |
| Suggest an idea | One sentence with gaps to fill. As people write, their idea takes shape, its yearly return is worked out, and the closest existing ideas appear, so they can vote for one instead of repeating it. Drafts are kept. |
| Head to head | Two ideas, one question: which would you test first? It gives the panel a preference between ideas, which votes alone do not. |
| Delivered | Each live idea as a relay: suggested by, delivered by, lives with, then expected return against measured. Stopped ideas are shown with what was learned. |
| Frontier desk | For the panel. Shows which ideas are waiting for a reply and how late, and which give most return for the effort. Moving an idea needs a reason the suggester can read. Delivered needs an owning team and a measured figure. |

**Votes.** Five each, at most three on one idea. They come back when an idea is delivered or stopped, so people keep choosing. The limit is what makes the count mean something.

**Return.** Times a month × minutes saved × 12, at £19.60 an hour: the same definition as How we count value on the CCS site. Shown as an estimate until measured.

## Apply your own design system

Change `css/tokens.css` only. Every colour, font and corner radius comes from there. Text inside tints needs 4.5:1 contrast with `--ink`; text inside solids needs it with `--bg`.

## Files

| File | Purpose |
|---|---|
| `index.html` | The frame: header, floor, drawer |
| `css/tokens.css` | Design tokens. Yours to replace |
| `css/studio.css` | Layout and behaviour |
| `js/data.js` | Stages, problem types, Labs and teams, vote limits, sample ideas |
| `js/store.js` | Where things are saved. Replace this to share it |
| `js/studio.js` | How the studio works |
| `docs/data-contract.md` | The shape of an idea, and how it maps to SharePoint or Dataverse |

## Before it goes live

1. **It is a prototype.** Votes and ideas are saved in one person's browser. Nobody else sees them until `store.js` is replaced.
2. **It needs a home.** SharePoint Online downloads an HTML file rather than running it. The options are a Power Apps code app, a small web app on Google Cloud behind your sign-in, or an SPFx web part. Each needs approval; none is something a site owner can do alone.
3. **Names and roles come from sign-in.** Today people type their name, and anyone can open the desk. In live use take the name from the signed-in user and enforce the panel role on the server.
4. **Replace the sample ideas** in `js/data.js`. People, ideas and figures are invented.
