# Design spec

What the designs are made of. Section by section settings are in `05-page-build-sheets/`; site themes are created as `01a-build-without-admin.md` describes.

## Page and type

| Item | Value |
|---|---|
| Design width | 1366 desktop, 390 mobile |
| Header | Compact layout, site title on, logo, one row of navigation |
| Content width | 1204, inside SharePoint's own margins |
| Columns | One, two (586 each), three (380 each), one-third (380 and 790) |
| Private team site | 1040 wide, navigation down the left, no footer |
| Font | Segoe UI, SharePoint's default |
| Page title | Set by the title area |
| Heading 2 | Section headings |
| Heading 3 | Blocks inside a section |
| Normal text | All body copy. Never resized block by block |
| Size 15 | One-line notes under a button or table |
| Size 68 with size 24 | The three figures in a Dark section |

## Colours

Every primary keeps white text at 4.5:1 or better. The Dark ground is the background of the title image, so the two meet without a seam.

| Site | Primary | Dark | Strong text on Soft | Middle | Light | Soft |
|---|---|---|---|---|---|---|
| CCS (platform) | #006A4D | #01291C | #024731 | #11B67A | #A5E8C6 | #E3F5EC |
| 24/7 Customer Support Lab and its teams (ember) | #C2410F | #2A0A08 | #9A2F0C | #F47A3C | #FFC394 | #FFF0E5 |
| Colleague Experience Lab and its teams (seafoam) | #0A6E8C | #052A45 | #07536B | #14C8B4 | #9FE3EA | #E2F6F7 |
| Customer Journey Transformation Lab and its teams (crimson) | #C91F37 | #4A0812 | #A11030 | #FF4D6D | #FFB3C3 | #FDEAEE |
| Data Lab and its teams (magenta) | #B8166F | #3A0624 | #8A0F55 | #E0449A | #F9B0D5 | #FCEAF4 |
| Payments Lab and its teams (sapphire) | #2059DC | #0B1738 | #1D3F9E | #3B82F6 | #A9CEFD | #E8F0FE |
| Frontier (frontier) | #4F2391 | #1E0D3D | #2E1458 | #7A4CC4 | #D3C3EE | #EDE6F7 |

Status pills are the same on every site: live or done #E3F1DF / #39682E; pilot or in progress #DDE3EF / #273860; long-build #F6DFD5 / #6B3415; next or building #F5EAD1 / #754F00. Card formats take the site colour from the theme, so one JSON file serves every site.

Neutrals: headings #252423, body #323130, secondary #605E5C, lines #EDEBE9 and #E1DFDD.

## Marks

Six CCS marks share one shape and differ in colour. Frontier has its own shape. The SVG files are the owner's source of 24 December 2026. The same file works on dark and light grounds.

- Clear space: a quarter of the mark's height on every side.
- Smallest size: 28 px on a page, 32 px as a file.
- Do not recolour, outline, rotate or add effects. A team uses its Lab's mark.

| Site | Mark | Site logo | Title image | News thumbnails | Moving mark | SharePoint theme | Power BI theme | Deneb config |
|---|---|---|---|---|---|---|---|---|
| CCS | `ccs-mark-platform.svg` | `site-logo-platform_300x300.png` | `title-area-platform_2560x1440.png` | `news-thumb-platform_1200x675.png` | `ccs-mark-breathe-platform_720x540.gif` | `sharepoint-theme-platform.json` | `powerbi-theme-platform.json` | `ccs-config-platform.json` |
| 24/7 Customer Support Lab and its teams | `ccs-mark-ember.svg` | `site-logo-ember_300x300.png` | `title-area-ember_2560x1440.png` | `news-thumb-ember_1200x675.png` | `ccs-mark-breathe-ember_720x540.gif` | `sharepoint-theme-ember.json` | `powerbi-theme-ember.json` | `ccs-config-ember.json` |
| Colleague Experience Lab and its teams | `ccs-mark-seafoam.svg` | `site-logo-seafoam_300x300.png` | `title-area-seafoam_2560x1440.png` | `news-thumb-seafoam_1200x675.png` | `ccs-mark-breathe-seafoam_720x540.gif` | `sharepoint-theme-seafoam.json` | `powerbi-theme-seafoam.json` | `ccs-config-seafoam.json` |
| Customer Journey Transformation Lab and its teams | `ccs-mark-crimson.svg` | `site-logo-crimson_300x300.png` | `title-area-crimson_2560x1440.png` | `news-thumb-crimson_1200x675.png` | `ccs-mark-breathe-crimson_720x540.gif` | `sharepoint-theme-crimson.json` | `powerbi-theme-crimson.json` | `ccs-config-crimson.json` |
| Data Lab and its teams | `ccs-mark-magenta.svg` | `site-logo-magenta_300x300.png` | `title-area-magenta_2560x1440.png` | `news-thumb-magenta_1200x675.png` | `ccs-mark-breathe-magenta_720x540.gif` | `sharepoint-theme-magenta.json` | `powerbi-theme-magenta.json` | `ccs-config-magenta.json` |
| Payments Lab and its teams | `ccs-mark-sapphire.svg` | `site-logo-sapphire_300x300.png` | `title-area-sapphire_2560x1440.png` | `news-thumb-sapphire_1200x675.png` | `ccs-mark-breathe-sapphire_720x540.gif` | `sharepoint-theme-sapphire.json` | `powerbi-theme-sapphire.json` | `ccs-config-sapphire.json` |
| Frontier | `frontier-mark--for-dark.svg` | `site-logo-frontier_300x300.png` | `title-area-frontier_2560x1440.png` | `news-thumb-frontier_1200x675.png` | `frontier-mark-breathe_720x540.gif` | `sharepoint-theme-frontier.json` | `powerbi-theme-frontier.json` | `ccs-config-frontier.json` |

Each site has a dark, a light and a close-up news thumbnail (`news-thumb-{colour}`, `-light`, `-abstract`). Use them in turn until a post has a photo or screenshot of its own. The moving mark plays once and rests; use it on a home page or in a presentation, never beside text people need to read.

## Power BI page sizes

| Use | Page size | Embedded with | Height on the page |
|---|---|---|---|
| Charts side by side (two columns) | 640 × 360 (16:9, custom), so text keeps its designed size in a column | Power BI web part, 16:9 | 330 px at 586 wide; 278 px at 494 wide |
| Full-width chart or table | 1280 × 720 (16:9) | Power BI web part, 16:9 | 677 px at 1204 wide |
| KPI strip (four cards) | 1280 × 220 (custom) | Power BI web part, or a typed figure in a Text web part | 220 px |
| Gate pipeline | 1280 × 180 (custom) | Power BI web part | 180 px |


## Asset register

| Folder | Files | What they are |
|---|---|---|
| `assets/backgrounds/` | 60 | Title images and news thumbnails |
| `assets/icons/` | 58 | Route and interface icons |
| `assets/images/` | 5 | The mark family on dark and light, and the six-layer diagram |
| `assets/logos/` | 25 | Site logos (300 and 64) and the footer logo |
| `assets/marks/` | 38 | The seven marks as SVG, with PNG at 512, 300, 128, 64 and 32 |
| `assets/motion/` | 21 | The moving marks, with a still of each |
| `assets/placeholders/` | 4 | Frontier pictures to use until each Power BI report is published |
| `assets/tiles/` | 8 | Frontier route card art |
