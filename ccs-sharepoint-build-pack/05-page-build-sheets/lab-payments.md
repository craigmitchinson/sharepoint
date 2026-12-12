# Payments Lab: page build sheets

Built as a site owner in SharePoint Online: standard sections (one, two or three columns, one-third left or right), standard web parts, list and view formatting JSON. No hub, no tenant theme, no custom web part.
Section backgrounds come from the site theme: None (white), Soft, Strong and Dark. List and document library web parts always keep a white background, so they sit on white sections.
A List web part shows only lists on its own site, grows with its list and never shows a scroll bar. Home pages use views with an item limit and a See all link.
The same notes, with the JSON to copy, are on every page of the design: open the page on the Claude canvas, or from `design/offline/index.html`, and use the purple markers.

## Lab · Payments home

Address: `/sites/ccs-payments (home page)` · Design: `design/offline/pages/Lab-pay-Home.html`

| Where | Web part | Settings | JSON |
|---|---|---|---|
| Title | Title area | 1. Edit the page, select the title area, choose layout Image and title. 2. Change image: Brand library, backgrounds/title-area-sapphire_2560x1440.png. Leave the focal point in the centre: the image is flat colour with the mark on the right, so the title always has a clear ground. 3. Alignment: Left. Turn on Show text block above title and type: Payments Lab · Colleague & Customer Service. 4. Turn off Show published date and remove the author. |  |
| Section 1, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. The two-thirds column keeps lines to a comfortable reading length. |  |
| Section 1, column 2 | Button web part and Text web part | 1. Add a Button web part. Label: Work with this Lab. Alignment: Left. 2. Link: the front door page on the CCS site. 3. Add a Text web part under it with one line at size 15. |  |
| Section 2, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Line 1: the figure at size 68, bold. Type the unit after it at size 24 in the lightest theme colour. Line 2: Normal text. 4. On a Dark section SharePoint turns the text white. These are typed, so anyone can update a figure in seconds; use published figures only. |  |
| Section 2, column 2 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Line 1: the figure at size 68, bold. Type the unit after it at size 24 in the lightest theme colour. Line 2: Normal text. 4. On a Dark section SharePoint turns the text white. These are typed, so anyone can update a figure in seconds; use published figures only. |  |
| Section 2, column 3 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Line 1: the figure at size 68, bold. Type the unit after it at size 24 in the lightest theme colour. Line 2: Normal text. 4. On a Dark section SharePoint turns the text white. These are typed, so anyone can update a figure in seconds; use published figures only. |  |
| Section 3 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 2, then one line at size 15 with a link to the Teams page. |  |
| Section 3 | List web part · Teams, view Compact | 1. In the Teams list, create a view named Compact: layout Gallery. Show these columns, because formatting can only read columns the view includes: Title, Description, Team mark. 2. View menu, Format current view, Advanced mode. Paste the JSON below and save. 3. On the page add a List web part: list Teams, view Compact, size Autosize. Turn off the command bar; leave See all on, and clear the web part title. 4. A list web part grows with its list and never shows a scroll bar of its own. It always keeps a white background, so it sits on a white section. 5. A List web part only shows a list held on the same site as the page, so this list lives on this Lab site. One row per team: Description, Team mark (hyperlink to the Lab mark PNG), Team site (hyperlink), People (number), SortOrder. 6. Cards are 380 wide and stretch to fill the row, so up to three sit across a full-width section. | `tile-teams-compact.json` |
| Section 4 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 2, then one line at size 15 with a link to the Programme page. |  |
| Section 4 | List web part · Programme, view Latest | 1. In the Programme list, create a view named Latest: layout List. Show these columns, because formatting can only read columns the view includes: Title, Stage, Team, State, sorted by Modified, newest first. 2. In Edit view set Item limit to 6 and choose Limit the total number of items returned, so the page stays the same length as the list grows. 3. View menu, Format current view, Advanced mode. Paste the JSON below and save. 4. On the page add a List web part: list Programme, view Latest, size Autosize. Turn off the command bar and See all, and clear the web part title. 5. A list web part grows with its list and never shows a scroll bar of its own. It always keeps a white background, so it sits on a white section. 6. The Programme list is on this Lab site, one per Lab. 7. The JSON is for the State column: Column settings, Format this column, Advanced mode. Working takes the site theme colour by itself. | `col-labstate.json` |
| Section 5 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 2, then one line at size 15. |  |
| Section 6, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. First line typed in capitals: size 12, bold, theme colour. Then Heading 3 and Normal text. |  |
| Section 6, column 2 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. First line typed in capitals: size 12, bold, theme colour. Then Heading 3 and Normal text. |  |
| Section 6, column 3 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. First line typed in capitals: size 12, bold, theme colour. Then Heading 3 and Normal text. |  |
| Section 7, column 1 | News web part | 1. Add a News web part. Source: Select sites: this Lab site and each of its team sites (Payment Operations, Reconciliation, Payment Controls). Layout: List. Number of posts: 3. 2. Title: News from across the Lab. 3. Turn off Show author and Show views, keep Show date. 4. Each post uses the dark or the light site thumbnail from backgrounds until it has a photo or screenshot of its own. Alternate them. 5. There is no hub to roll news up automatically, so the sites are picked by hand here. Add a team site to this list when a new team joins. |  |
| Section 7, column 2 | People web part | 1. Add a People web part, layout Descriptive. Title: Who leads the Lab. 2. Add each person by name; photo, name and job title come from their profile. 3. Type the one-line description under each person. The circle shows their photo, or their initials in a colour SharePoint picks. |  |
| Section 7, column 2 | Events web part | 1. Add an Events web part. Source: Events list on this site. Layout: Compact. Show up to 3 items. 2. Title: Coming up. |  |

## Lab · Payments teams

Address: `/sites/ccs-payments/SitePages/teams.aspx` · Design: `design/offline/pages/Lab-pay-Teams.html`

| Where | Web part | Settings | JSON |
|---|---|---|---|
| Title | Title area | 1. Edit the page, select the title area, choose layout Plain, alignment Left. 2. Turn on Show text block above title and type: Payments Lab. 3. Turn off Show published date and remove the author. |  |
| Section 1, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. |  |
| Section 1, column 2 | Button web part and Text web part | 1. Add a Button web part. Label: Contact a team. Alignment: Left. 2. Link: the front door page on the CCS site. 3. Add a Text web part under it with one line at size 15. |  |
| Section 2 | List web part · Teams, view Cards | 1. In the Teams list, create a view named Cards: layout Gallery. Show these columns, because formatting can only read columns the view includes: Title, Description, Team mark, Team site, People. 2. View menu, Format current view, Advanced mode. Paste the JSON below and save. 3. On the page add a List web part: list Teams, view Cards, size Autosize. Turn off the command bar; leave See all on, and clear the web part title. 4. A list web part grows with its list and never shows a scroll bar of its own. It always keeps a white background, so it sits on a white section. 5. A List web part only shows a list held on the same site as the page, so this list lives on this Lab site. One row per team: Description, Team mark (hyperlink to the Lab mark PNG), Team site (hyperlink), People (number), SortOrder. 6. Cards are 380 wide and stretch to fill the row, so up to three sit across a full-width section. The team site link takes the site theme colour by itself. | `tile-teams.json` |
| Section 3, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 3, then Insert table: two columns, table style Subtle header. |  |
| Section 3, column 2 | People web part | 1. Add a People web part, layout Descriptive. Title: Who to talk to. 2. Add each person by name; photo, name and job title come from their profile. 3. Type the one-line description under each person. The circle shows their photo, or their initials in a colour SharePoint picks. 4. One Product Owner per team; type the team name as the description. |  |

## Lab · Payments programme

Address: `/sites/ccs-payments/SitePages/programme.aspx` · Design: `design/offline/pages/Lab-pay-Programme.html`

| Where | Web part | Settings | JSON |
|---|---|---|---|
| Title | Title area | 1. Edit the page, select the title area, choose layout Plain, alignment Left. 2. Turn on Show text block above title and type: Payments Lab. 3. Turn off Show published date and remove the author. |  |
| Section 1, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. |  |
| Section 1, column 2 | Button web part and Text web part | 1. Add a Button web part. Label: Open the full board. Alignment: Left. 2. Link: the Programme list Board view (grouped by Stage). A page section stops at three columns, so the four-stage board lives in the list and this page shows the same items grouped by stage. 3. Board card format for that view: tile-programme-board.json in the same GitHub folder. 4. Add a Text web part under it with one line at size 15. |  |
| Section 2 | List web part · Programme, view By stage | 1. In the Programme list on this Lab site add two choice columns: Shape (Demoable, Incremental, Long-build) and Size (XS, S, M, L, XL). Format Shape with col-shape.json, Size with col-size.json and State with the JSON below (Column settings, Format this column, Advanced mode). 2. Name the Stage choices 1 Sense, 2 Understand, 3 Act, 4 Prove. Groups sort alphabetically, and the number keeps them in order. 3. Create a view named By stage: layout List, group by Stage, groups shown expanded, sorted by SortOrder. Show Title, Description, Team, Shape, Size and State. 4. On the page add a List web part: list Programme, view By stage, size Autosize. Turn off the command bar and See all, and clear the web part title. 5. The web part grows with the list and never shows a scroll bar of its own. It keeps a white background, so it sits on a white section. 6. Working takes the site theme colour by itself, so the same JSON serves every Lab. | `col-labstate.json` |
| Section 3 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 2. |  |
| Section 3 | Quick links web part | 1. Add a Quick links web part. Layout: Button. Show descriptions: on. Show icons: on, icon on the left. Button appearance: Outline. 2. Clear the web part title. 3. Add three links, each to the front door page on the CCS site. For each: the title, the description as shown, and an icon picked from the built-in icon list. 4. Quick links takes the site theme colours by itself and reflows to the column width, so there is no JSON and nothing to line up. |  |

## Lab · Payments tools and skills

Address: `/sites/ccs-payments/SitePages/tools-and-skills.aspx` · Design: `design/offline/pages/Lab-pay-Tools.html`

| Where | Web part | Settings | JSON |
|---|---|---|---|
| Title | Title area | 1. Edit the page, select the title area, choose layout Plain, alignment Left. 2. Turn on Show text block above title and type: Payments Lab. 3. Turn off Show published date and remove the author. |  |
| Section 1, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. |  |
| Section 1, column 2 | Button web part and Text web part | 1. Add a Button web part. Label: See every tool across CCS. Alignment: Left. 2. Link: the Tools and partners page on the CCS site. 3. Add a Text web part under it with one line at size 15. |  |
| Section 2 | List web part · Tools, view All tools | 1. In the Tools list, create a view named All tools: layout List. Show these columns, because formatting can only read columns the view includes: Title, Vendor, What we use it for, Status, Licence owner, sorted by Title. 2. View menu, Format current view, Advanced mode. Paste the JSON below and save. 3. On the page add a List web part: list Tools, view All tools, size Autosize. Turn off the command bar; leave See all on, and clear the web part title. 4. A list web part grows with its list and never shows a scroll bar of its own. It always keeps a white background, so it sits on a white section. 5. The JSON is for the Status column: Column settings, Format this column, Advanced mode. 6. A List web part only shows a list held on the same site as the page, so this list lives on this Lab site. When a tool changes, update it here and on the CCS Tools list. | `col-toolstatus.json` |
| Section 3, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 2, Normal text, then one line at size 15. |  |
| Section 3, column 2 | Image web part, then Power BI web part | 1. Until the report is published: Image web part with a placeholder PNG from the Brand library, alt text "Placeholder: {visual name}". 2. When the report is live: delete the image and add the Power BI web part with the report page link. Turn off the navigation pane, filter pane and action bar. 3. One Power BI web part holds the whole visual, so nothing inside it has to be lined up by hand in SharePoint. |  |

## Lab · Payments rules

Address: `/sites/ccs-payments/SitePages/rules.aspx` · Design: `design/offline/pages/Lab-pay-Rules.html`

| Where | Web part | Settings | JSON |
|---|---|---|---|
| Title | Title area | 1. Edit the page, select the title area, choose layout Plain, alignment Left. 2. Turn on Show text block above title and type: Payments Lab. 3. Turn off Show published date and remove the author. |  |
| Section 1, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. |  |
| Section 1, column 2 | Button web part and Text web part | 1. Add a Button web part. Label: See trust and controls. Alignment: Left. 2. Link: the Trust and controls page on the CCS site. 3. Add a Text web part under it with one line at size 15. |  |
| Section 2, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Line 1: the number at size 68, bold, theme colour. Line 2: Heading 2. |  |
| Section 2, column 2 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Normal text, then Insert table: two columns, one row, table style Subtle header. |  |
| Section 3, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Line 1: the number at size 68, bold, theme colour. Line 2: Heading 2. |  |
| Section 3, column 2 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Normal text, then Insert table: two columns, one row, table style Subtle header. |  |
| Section 4, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Line 1: the number at size 68, bold, theme colour. Line 2: Heading 2. |  |
| Section 4, column 2 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Normal text, then Insert table: two columns, one row, table style Subtle header. |  |

## Lab · Payments news

Address: `/sites/ccs-payments/SitePages/news.aspx` · Design: `design/offline/pages/Lab-pay-News.html`

| Where | Web part | Settings | JSON |
|---|---|---|---|
| Title | Title area | 1. Edit the page, select the title area, choose layout Plain, alignment Left. 2. Turn on Show text block above title and type: Payments Lab. 3. Turn off Show published date and remove the author. |  |
| Section 1, column 1 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. |  |
| Section 1, column 2 | Button web part and Text web part | 1. Add a Button web part. Label: News from every Lab. Alignment: Left. 2. Link: the News page on the CCS site. 3. Add a Text web part under it with one line at size 15. |  |
| Section 2 | News web part | 1. Add a News web part. Source: Select sites: this Lab site and each of its team sites (Payment Operations, Reconciliation, Payment Controls). Layout: Top story. Number of posts: 5. 2. Clear the web part title. 3. Turn off Show author and Show views, keep Show date. 4. Each post uses the dark or the light site thumbnail from backgrounds until it has a photo or screenshot of its own. Alternate them. 5. Keep descriptions on. There is no hub to roll news up automatically, so the sites are picked by hand; add a team site here when a new team joins. |  |
| Section 3, column 1 | Events web part | 1. Add an Events web part. Source: Events list on this site. Layout: Compact. Show up to 3 items. 2. Title: Coming up. |  |
| Section 3, column 2 | Text web part | 1. Add a Text web part. 2. Headings use the Heading 2 and Heading 3 styles; body copy is Normal text. Type the copy as shown. 3. Heading 3, Normal text, then one line at size 15. |  |
