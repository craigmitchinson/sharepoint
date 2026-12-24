# Page build sheets

One file per site, generated from the designs so every web part on every page is covered. Each page lists its title area, then every section top to bottom with the web part, its numbered settings and the formatting JSON file where one is used.

| File | Site | Pages |
|---|---|---|
| `platform.md` | CCS, `/sites/ccs` | 9 |
| `lab-24-7-customer-support.md` | 24/7 Customer Support Lab, `/sites/ccs-support` | 6 |
| `lab-colleague-experience.md` | Colleague Experience Lab, `/sites/ccs-experience` | 6 |
| `lab-customer-journey-transformation.md` | Customer Journey Transformation Lab, `/sites/ccs-journeys` | 6 |
| `lab-data.md` | Data Lab, `/sites/ccs-data` | 6 |
| `lab-payments.md` | Payments Lab, `/sites/ccs-payments` | 6 |
| `team-business.md` | Automated Services, `/sites/ccs-journeys-services` | 9 |
| `team-private.md` | Automated Services Team, `/sites/ccs-journeys-services-team` | 6 |
| `teams.md` | The other 14 teams, one home page each | 14 |
| `frontier.md` | Frontier, `/sites/ccs-frontier` | 7 |

## How to read a sheet

| Term | What to do in SharePoint |
|---|---|
| Section N, column N | Add a section with the layout named in the design tag for that section, then add the web part to that column |
| Background None / Soft / Strong / Dark | Section, Background. The four come from the site theme (see `01a-build-without-admin.md`) |
| Title area, Image and title / Plain | Select the page title area and choose that layout. A site home page has no title area unless the sheet gives one |
| List web part · List, view View | Create that view in that list on the same site, paste the JSON into Format current view, Advanced mode, then add a List web part pointing at the view |
| Image web part, then Power BI web part | Use the placeholder image until the report is published, then swap in the Power BI web part |
