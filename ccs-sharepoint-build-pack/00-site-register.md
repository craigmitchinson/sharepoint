# Site register

Title, address and description for every site, as you type them when creating the site (Create site in SharePoint). Address assumes the tenant `https://{tenant}.sharepoint.com`. Descriptions are kept under 150 characters so they show in full in search and site cards.

The addresses below are suggestions. A site address is fixed when the site is created and only a SharePoint admin can change it, so if a site already exists keep its address and use it wherever these sheets show one.

| Site | Type | Title | Address | Theme | Description |
|---|---|---|---|---|---|
| CCS platform | Communication | Colleague & Customer Service | `/sites/ccs` | CCS platform (green) | The automation, tools and insight behind our colleagues and customers. One front door to every Lab and team. |
| Lab | Communication | 24/7 Customer Support Lab | `/sites/ccs-support` | CCS 24/7 Customer Support (ember) | Keeps every CCS service running around the clock: monitoring, incident response, resilience and safe releases. |
| Lab | Communication | Colleague Experience Lab | `/sites/ccs-experience` | CCS Colleague Experience (seafoam) | The tools colleagues use every day: case and claims workspaces, knowledge, and the desktop that joins them up. |
| Lab | Communication | Customer Journey Transformation Lab | `/sites/ccs-journeys` | CCS Customer Journey Transformation (crimson) | Digital workers, apps and agents that take routine work off colleagues, so time goes on decisions and customers. |
| Lab | Communication | Data Lab | `/sites/ccs-data` | CCS Data (magenta) | One trusted set of numbers behind every decision on the platform, from the estate model to every dashboard. |
| Lab | Communication | Payments Lab | `/sites/ccs-payments` | CCS Payments (sapphire) | The payment journeys behind every customer and colleague transaction: run, reconciled and controlled. |
| Forum | Communication | Frontier | `/sites/ccs-frontier` | CCS Frontier (purple) | Bring us a problem. We test new ways to solve it with you, check what CCS already runs, and share what we learn. |
| Forum | Team (Teams-connected) | Frontier Team | `/sites/ccs-frontier-team` | CCS Frontier (purple) | Where Frontier experiments are worked on: one channel per experiment, drafts and sandbox notes. |
| Team | Communication | Automated Services | `/sites/ccs-journeys-services` | CCS Customer Journey Transformation (crimson) | Digital workers and Power Platform that take routine work off your teams. What we run, what it delivers, how to ask. |
| Team | Team (Teams-connected) | Automated Services Team | `/sites/ccs-journeys-services-team` | CCS Customer Journey Transformation (crimson) | The Automated Services team's working site: delivery, service, cost and value, capability and ways of working. |

No site is registered as a hub: that needs a SharePoint admin. Every site except CCS starts its navigation with a CCS menu that links back to the CCS site, and news is pulled from named sites. See `01a-build-without-admin.md`.

Every other team follows the Automated Services pattern: title is the team name (the private site adds "Team"), address `ccs-{lab}-{team}` and `ccs-{lab}-{team}-team`, the Lab's theme, and a description that says what the team does for the people it serves in one sentence, then what the site holds.

| Lab | Team | Business site address | Description |
|---|---|---|---|
| 24/7 Customer Support | Monitoring | `/sites/ccs-support-monitoring` | Watches every CCS service and automation, raises the alarm early, and shows how each one is performing. |
| 24/7 Customer Support | Incident Response | `/sites/ccs-support-incidents` | On call around the clock for anything stopping work. How to reach us, what happens next and what we learned. |
| 24/7 Customer Support | Resilience | `/sites/ccs-support-resilience` | Recovery plans and testing for critical services, so a failure costs minutes, not days. |
| 24/7 Customer Support | Release Management | `/sites/ccs-support-releases` | Safe changes into production: what is releasing when, and how to get a change on the calendar. |
| Colleague Experience | Case Tools | `/sites/ccs-experience-case` | The case and claims workspaces colleagues work in, and the changes coming to them. |
| Colleague Experience | Knowledge | `/sites/ccs-experience-knowledge` | Answers and guidance at the point of need, kept right and easy to find. |
| Colleague Experience | Desktop | `/sites/ccs-experience-desktop` | The colleague desktop and its integrations, so the right screen is one click away. |
| Customer Journey Transformation | Automated Services | `/sites/ccs-journeys-services` | Digital workers and Power Platform that take routine work off your teams. What we run, what it delivers, how to ask. |
| Customer Journey Transformation | Agent Engineering | `/sites/ccs-journeys-agents` | Builds and shadow-tests the Lab's agents. Agents prepare, people decide. |
| Customer Journey Transformation | Process Intelligence | `/sites/ccs-journeys-intelligence` | Finds the next work worth automating, from how work is really done today. |
| Data | Reporting | `/sites/ccs-data-reporting` | The CCS estate model and every dashboard built on it. |
| Data | Data Engineering | `/sites/ccs-data-engineering` | The pipelines that feed every CCS report, on time and checked. |
| Payments | Payment Operations | `/sites/ccs-payments-operations` | Runs the payment journeys customers rely on, and shows how each one is performing. |
| Payments | Reconciliation | `/sites/ccs-payments-reconciliation` | Matches what was paid to what was due, every day, and resolves the breaks. |
| Payments | Payment Controls | `/sites/ccs-payments-controls` | The checks that keep every payment safe, and the evidence that they ran. |

The team names under each Lab are illustrative. Where to set them: the title and description go in the create-site panel (or Settings, Site information afterwards); the address is set at creation.
