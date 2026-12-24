# CCS SharePoint build pack

Everything needed to build the Colleague & Customer Service (CCS) SharePoint estate in SharePoint Online as a site owner, with no admin help: the CCS site, the five Lab sites, Frontier, and a home page for every team. Automated Services, in the Customer Journey Transformation Lab, is the worked example of a full team site, with a private site beside it.

All solution names, teams, people, quotes and figures in the designs and seed data are illustrative. They reconcile: teams add up to their Lab, and Labs to CCS. Replace them before launch.

## Start here

1. Open the live designs on the Claude canvas (link below), or `design/offline/index.html` in Edge or Chrome. Every page has Build mode: section tags name the layout and background, and each purple marker gives the web part, its settings and, where a list is involved, the JSON to paste.
2. Read `01a-build-without-admin.md` for the order of work: site, theme, navigation, Brand library, lists, pages.
3. Build each page from the canvas in Build mode, or from `05-page-build-sheets/`, which holds the same notes as tables.

## Contents

| Folder or file | What it holds |
|---|---|
| `00-site-register.md` | Title, address, theme and description for every site |
| `01a-build-without-admin.md` | The build as a site owner: themes, navigation instead of hubs, lists by hand, what a page can and cannot do |
| `02-access-and-permissions.md` | Groups, site and list permissions, Power BI and agent access |
| `03-sites-urls-and-folders.md` | How the sites link up, every site and page address, every list and library, folder structures, naming |
| `04-design-spec.md` | Page and type, every colour, the marks, Power BI sizes and the asset register |
| `05-page-build-sheets/` | Every page on every site: title area, then every section and web part with numbered settings and its JSON file |
| `06-power-bi/` | Workspaces, the semantic model and measures, every visual with its Deneb spec |
| `07-lists-and-formatting/` | List schemas, seed rows, and the card, board and column formatting JSON |
| `09-agent/` | The CCS agent: instructions, knowledge, actions, evaluation set |
| `10-governance-and-maintenance.md` | Who owns what, rules, review cycles, adding a team or a Lab |
| `assets/` | Marks, logos, title images, news thumbnails, icons and animation, SVG and PNG |
| `theme/` | Seven SharePoint themes and seven Power BI themes, one per site colour |
| `archive-admin-route/` | The earlier route for when an admin is available. Do not build from it |
| `design/` | The offline copy of every page, and one PDF per site |

The live designs, for building from and for showing stakeholders: https://claude.ai/artifact/QffCJTsbWMGufEMsgcRAS4

## The estate

| Level | Site | Address (suggested) | Colour |
|---|---|---|---|
| Platform | Colleague & Customer Service | `/sites/ccs` | Green #006A4D |
| Lab | 24/7 Customer Support Lab | `/sites/ccs-support` | Ember #C2410F |
| Lab | Colleague Experience Lab | `/sites/ccs-experience` | Seafoam #0A6E8C |
| Lab | Customer Journey Transformation Lab | `/sites/ccs-journeys` | Crimson #C91F37 |
| Lab | Data Lab | `/sites/ccs-data` | Magenta #B8166F |
| Lab | Payments Lab | `/sites/ccs-payments` | Sapphire #2059DC |
| Forum | Frontier | `/sites/ccs-frontier` | Purple #4F2391 |
| Team | Automated Services (business site) | `/sites/ccs-journeys-services` | Crimson, its Lab's theme |
| Team | Automated Services Team (private site) | `/sites/ccs-journeys-services-team` | Crimson, its Lab's theme |
| Team | 14 other teams, one home page each | in `00-site-register.md` | Their Lab's theme |

No site is a registered hub. Every site except CCS starts its navigation with a CCS menu that links back to the CCS site.

Everything is native SharePoint Online: standard sections and web parts, list and view formatting, site themes created by the site owner, plus Power BI. No custom code runs on any page.

## What every page obeys

- Sections are one, two or three columns, or one-third left or right. Never more than three columns.
- Section backgrounds are None, Soft, Strong and Dark, from the site theme.
- List and document library web parts keep a white background, show only lists on their own site, grow with the list and never show a scroll bar. Home pages use views with an item limit and a See all link.
- Each chart or group of figures is one Power BI or Image web part.

## The story every site tells

Each home page answers the same questions in the same order, so a reader who has seen one can read them all: what we are for, what we deliver, what changed, what it costs and what it returns, what we do for you, what is next, and how to work with us.
