# Frontier Studio

Where colleagues suggest ideas, back them, and see who suggested and delivered each one. React and TypeScript in the browser, Python on the server. All ideas, people and figures in it are samples.

## Open it

**To look round:** double-click `studio/index.html`. It is one file and needs nothing installed. Votes and ideas stay in your browser.

**To share votes and ideas through the server:** in Terminal, go to this folder and run `python3 start.py`. It needs Python 3.10 or later. The first run installs FastAPI and Uvicorn, then the studio opens at http://127.0.0.1:8000. Only your own computer can reach it.

## The rooms

| Room | What people do there |
|---|---|
| Wall | Every idea is a print. It starts as a pencil outline and gains colour at each stage, until it is framed when delivered. Bigger prints have more votes. Drag, zoom, or rehang the wall by stage, problem, owner or worth. The timeline winds the wall back, or plays the year |
| Suggest | Finish a sentence. The print develops as you type, the return is estimated, and similar ideas appear |
| Compare | Two ideas, one choice: which would you test first? |
| Mix | Faders for votes, return, ease, preference and waiting time. The running order changes live. The panel decides here and replies to each person |
| Showreel | Delivered ideas with credits and measured hours, then the ideas that stopped and what was learned. Made for a big screen |

Open any print for its problem, credits, expected and measured return, help wanted, log and notes. ⌘K or Ctrl K finds ideas and people. Lights switches between dark and light.

## Change it

| To change | Edit |
|---|---|
| Colours, fonts, corners, motion | `web/src/tokens.ts`. Your design system goes here first |
| Layout and component styling | `web/src/styles.ts` |
| The logo | `web/src/mark.ts` |
| The drawings | `web/src/art.tsx` |
| Labs, teams, stages, sample ideas | `shared/seed.json`. The browser and the server both read it |
| Rules, such as five votes each | `shared/seed.json` for the numbers, `api/rules.py` and `web/src/api.ts` for the logic |

To build after a change you need Node 20.19 or later:

```
cd web
npm install
npm run build     # checks the types, then writes ../studio/index.html
npm run dev       # live changes while you work; run start.py as well for the server
```

To test the server: `pip install -r api/requirements-dev.txt`, then `python3 -m pytest api`.

## Before other people use it

1. **Sign-in.** The server believes whatever name the browser sends. This is for development only. Replace `who()` in `api/main.py` with your own sign-in.
2. **The panel.** Everyone can decide until you set `STUDIO_PANEL` to a list of names, or read a group in `who()`.
3. **A home.** It needs an approved place to run. SharePoint pages cannot host it as a file.
4. **The data.** Votes and ideas are in `studio.db` in this folder, a SQLite file. For wider use, replace the `Store` class in `api/store.py`. Fields are in `docs/data-contract.md`.
5. **Sample ideas.** Clear the `ideas` list in `shared/seed.json`, delete `studio.db` and build again.
