# Building without admin rights

Use this instead of steps 1 to 3 of `01-build-guide.md` when you can create sites and own them, but can't get a SharePoint, Entra or Power Platform admin. Everything here is done in the browser as a site owner. The page build sheets, list definitions, formatting JSON, assets and Deneb specs are unchanged.

## What changes

| Needs an admin | What you do instead |
|---|---|
| Hub sites (CCS and the Labs as hubs, the hub bar, hub news roll-up) | Every site gets the same top navigation by hand, with a CCS menu first. News and site cards pull from named sites instead of "all sites in the hub" |
| Tenant-wide custom themes | A site theme created by you as owner on each site (Site branding, table below) |
| Organisation assets library | One `Brand` library on CCS holding `assets/`. Pick images from it through "Sites" in the file picker |
| PnP provisioning scripts | Create lists by hand from `07-lists-and-formatting/lists.json`, then paste the formatting JSON |
| Entra security groups | Use each site's Owners, Members and Visitors groups, adding people or existing groups you can already see |
| Agent environment and publishing | Leave the agent for later; the "Ask the CCS agent" buttons can open the front door page until it exists |

## 1. Create the sites

Create each site from the SharePoint start page: Create site, Communication site, Blank, language English (United Kingdom). Titles, addresses and descriptions are in `00-site-register.md`. Create private team sites from Teams. If "Create site" is missing for you, site creation is switched off in your tenant and that one step does need someone else.

## 2. Theme per site

Site owners can create their own theme on each site: Settings, Site branding, Theme, + New theme. It can't be switched off by admins, but a theme only exists on the site it was made on, so create it once on every site that uses that colour (a Lab's team sites need their Lab's theme too).

In the theme designer, add the colours below with + Add color (custom colour, type the hex), then add the four combinations with + New combination. Name the theme as shown, save, and pick it in Change the look, Theme.

| Theme name | Used on | Colours to add (primary, dark, soft, light) | Combinations (background / accent) |
|---|---|---|---|
| CCS platform | CCS | #243B6B, #15223E, #E8EBF2, #ACB5C7 | #FFFFFF / #243B6B · #E8EBF2 / #1C2E53 · #243B6B / #FFFFFF · #15223E / #ACB5C7 |
| CCS 24/7 Customer Support | 24/7 Customer Support Lab and its teams | #C8401A, #24100C, #FCEBE4, #F4B9A3 | #FFFFFF / #C8401A · #FCEBE4 / #8A2A0E · #C8401A / #FFFFFF · #24100C / #F4B9A3 |
| CCS Colleague Experience | Colleague Experience Lab and its teams | #0B7A69, #06382F, #E0F4EF, #9FDCCE | #FFFFFF / #0B7A69 · #E0F4EF / #085C4F · #0B7A69 / #FFFFFF · #06382F / #9FDCCE |
| CCS Customer Journey Transformation | Customer Journey Transformation Lab, Automated Services and its team site | #CE143D, #4A0816, #FBE7EB, #ECA6B5 | #FFFFFF / #CE143D · #FBE7EB / #A11030 · #CE143D / #FFFFFF · #4A0816 / #ECA6B5 |
| CCS Data | Data Lab and its teams | #A6168F, #3F0836, #F8E4F4, #E3A6D8 | #FFFFFF / #A6168F · #F8E4F4 / #7D106B · #A6168F / #FFFFFF · #3F0836 / #E3A6D8 |
| CCS Payments | Payments Lab and its teams | #1B4FC4, #0A1F52, #E3EAFB, #A9BEF1 | #FFFFFF / #1B4FC4 · #E3EAFB / #143B94 · #1B4FC4 / #FFFFFF · #0A1F52 / #A9BEF1 |
| CCS Frontier | Frontier and the Frontier team site | #4F2391, #1E0D3D, #EDE6F7, #D3C3EE | #FFFFFF / #4F2391 · #EDE6F7 / #2E1458 · #4F2391 / #FFFFFF · #1E0D3D / #D3C3EE |

The first colour is the primary (buttons, links, active navigation). The combinations become the section backgrounds you pick when editing a page: None (white), Soft (light tint), Strong (primary) and Dark (the title-image ground). The designs use only those four. Ember, seafoam, magenta and sapphire are provisional until the final Lab marks arrive; when they do, only these values and the images in `assets/` change.

If the designer won't take a value as typed, use the nearest it offers for that slot; the card, pill and chart colours come from the formatting JSON and Deneb config, so they stay exact regardless.

Fallback with no site branding: the closest Microsoft themes are Cobalt (CCS), Orange (24/7 Customer Support), Teal (Colleague Experience), Red (Customer Journey Transformation), Dark Yellow is not close to anything so use Purple for Frontier, Periwinkle or Blue for Payments, and none is close to magenta for Data. Avoid Dark Blue and Dark Teal, which give the whole site a dark background.

Then, on every site: Change the look, Header: Compact, site title on, logo and thumbnail from `assets/logos` (Lab sites use their Lab mark, Frontier its own logo, CCS the platform logo). Footer: on, logo `footer-logo-ccs-platform-dark_300x300.png`. Navigation: Horizontal, Mega menu on.

## 3. Navigation instead of hubs

Without hubs there is no shared bar, so every site carries the CCS structure in its own navigation. Build it once on CCS, then copy it on each site (Edit, under the navigation).

CCS (top level): Home, Labs (sub-links: the five Lab sites), Find a solution, Tools and partners, Front door, Trust and controls, How we count value, Frontier, News.

Each Lab site: first link "CCS" with sub-links Home, Labs, Find a solution, Front door, Trust and controls, How we count value, Frontier; then the Lab's own pages (Home, Teams, Programme, Tools and skills, Rules, News) and a "Teams" heading with its team sites.

Frontier: "CCS" menu as above, then Home, Ideas, Experiments, Showcase, Methods, Get involved.

Team business sites: "CCS" menu, a link back to their Lab, then their own pages.

Where a page build sheet says "News web part, source: this site and all sites associated with the hub", choose Source: Select sites and add the sites. The same for Sites and Highlighted content web parts.

## 4. Brand library

On CCS: New, Document library, name `Brand`. Upload `assets/` keeping the folders. Give Visitors read (it inherits from the site). When an Image web part or title area asks for an image, choose Sites, Colleague & Customer Service, Brand.

## 5. Lists

For each list in `lists.json` on the site you are building: New, List, Blank list, the name exactly as written. Add each column with the type, name and choices listed (create the column with the internal name first, then rename the display name if one is given, so formulas in the formatting JSON find it). Then:
- Column formats: column header, Column settings, Format this column, Advanced mode, paste the `col-*.json` named in `lists.json`.
- Gallery and board views: + Add view, Gallery or Board, then Format current view, Advanced mode, paste the `tile-*.json`.
- Requests: List settings, Advanced settings, Read access "Read items that were created by the user", Create and Edit access "Create items and edit items that were created by the user".
- Ideas on Frontier: List settings, Rating settings, Likes. Then List settings, Permissions for this list, Stop inheriting, give Visitors Contribute.
- Sample rows: paste from `seed.json` in grid view, or leave them out and add real ones.

## 6. Power BI and showing lists from other sites

Power BI web part: works with no admin change, for anyone who has access to the report through a workspace or app you share.

Deneb: try adding it from AppSource in Power BI Desktop. Most tenants allow certified visuals; if yours blocks it, use the native visuals with the Power BI theme and keep the PNG placeholders until it's allowed.

A List web part shows only lists on its own site, so every list a page shows lives on that page's site (the build notes say which). The designs do not show a list from another site: they link to it with a Button or Quick links instead, because embedding a list view gives a fixed-height frame with its own scroll bar. News from other sites uses the News web part with Source: Select sites.

If you do use the Embed web part for a Power BI report or a prototype: Settings, Site information, View all site settings, HTML Field Security, and allow the domain (for example `app.powerbi.com`). You can do this as the site's owner.

## 7. Flows

Create them in Power Automate under your own account to start with. Before launch, share each flow with a second owner so it doesn't stop if you're away, and ask for a service account when you can.

## What you lose, and why it's acceptable

The hub bar and automatic news roll-up are the visible losses. A consistent mega menu on every site gives visitors the same way around, and named-site news gives the same roll-up. Search across the estate still works because it's one tenant. If admin help arrives later, registering the hubs and adding the themes changes nothing you've built.

## 8. What a page can and cannot do

These rules are why the designs look the way they do. Every page on the canvas follows them.

| Rule | Why |
|---|---|
| Sections are one, two or three columns, or one-third left or right | Those are the standard section layouts. Four or five things side by side do not fit, so boards are three columns, with a Button to the list's own Board view for the rest |
| Backgrounds are None, Soft, Strong and Dark | They come from the four combinations in the site theme |
| List and document library web parts sit on white sections | They keep a white background whatever the section colour |
| A list web part shows only lists on its own site | Content owned by another site is linked, not embedded |
| No scroll bars inside web parts | A list web part set to Autosize grows with its list. Home pages use views with an item limit (Edit view, Item limit, Limit the total number of items returned) and a See all link |
| One web part per chart or group of figures | A Power BI or Image web part holds the whole visual, so nothing is lined up by hand |
| Home pages have no title area unless the sheet gives one | A site home page is created without one. Inner pages use the Plain or Image and title layout |
| Body copy is Normal text | Headings are Heading 2 and Heading 3. Nobody resizes text block by block |
| Animated images stop by themselves | SharePoint cannot pause a GIF, so the Frontier mark plays twice and holds still |

## 9. Build mode on the canvas

Every page of the design carries its own instructions. Open the page on the Claude canvas with Build mode on (it is on by default; turn it off under Tweaks to present). Each section has a tag naming its layout and background. Each web part has a purple marker: hover it for the web part name, select it for the numbered settings. Markers showing braces also hold the JSON, with a Copy button. `05-page-build-sheets/` holds the same notes as tables.
