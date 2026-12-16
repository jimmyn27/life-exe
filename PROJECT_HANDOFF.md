# Life.exe project handoff

Updated 16 December 2026 · Game snapshot `9bc9a84` on `main` · [GitHub repository](https://github.com/jimmyn27/life-exe)

Life.exe is a browser-based life simulator with a desktop-style interface. Players age up one year at a time, make choices, and build a history through family, school, relationships and work. The current priority is **shared workplaces and coworkers**. Character art is paused.

## Start here on the new computer

Open the repository root in Codex and start a chat with this prompt.

> Read AGENTS.md and PROJECT_HANDOFF.md. Check the current branch and working tree. Resume the shared workplace review after Art Gallery and Museum. Show me the two pending proposals with counts, including the manager separately. Wait for my feedback before editing. Keep GitHub pushes and Netlify deployments paused.

If the game is not on this computer yet, install Git, Node.js 24 and pnpm, then run the following in a folder where you keep projects. Sign in with an account that has repository access if prompted.

```sh
git clone https://github.com/jimmyn27/life-exe.git
cd life-exe
pnpm install --frozen-lockfile
pnpm dev
```

For a clean existing checkout on `main`, use `git pull --ff-only` instead of cloning. Preserve local changes before synchronizing. Open the local address printed by Vite. If generated names are missing, run `pnpm generate:catalogs` and restart the dev server.

**What moves with the repository** — The source, tracked assets, tests and this handoff travel together. The old Codex chat and browser saves are separate. Saves use browser local storage under `life.exe.saves.v3` in `src/saves.ts`. Keep the old browser profile available if a saved life matters. The browser, host and port affect which saves are visible. Do not commit personal saves or credentials.

## Where the design review stopped

The last completed pair was **Art Gallery** and **Museum**. The gallery uses an archivist in place of a photographer. The next two ideas are **proposals only**. Neither has a dedicated shared roster in the snapshot.

| Proposed employer | Coworkers excluding the player | Manager |
| --- | --- | --- |
| Design Studio | 2 Graphic Design, 2 Interior Design, 2 Fashion Design, 2 Illustration | 1 |
| Animation and Game Studio | 4 Animation, 3 Game Design, 1 Graphic Design | 1 |

Review two workplaces at a time. Present counts and career names, let the user revise them, then implement approved decisions and propose the next pair. Check the current catalog for exact names before wiring any proposal. Do not assume a suggested roster is approved. The user deferred the jobs workbook update. Use the TypeScript catalog for current game data.

### Rules to preserve

- Each shared workplace has one manager in addition to the listed coworkers. The player does not consume a slot. Show the manager first as `Name (Manager)` without a separate career rank. Other coworkers sort alphabetically, with relationship bars and their actual position in parentheses, e.g. `Name (Junior Bank Teller)`.
- A coworker's title comes from a random rank in that career. The employer does not determine the title. Medicine supplies physicians, Airport supplies baggage handlers, Publishing supplies editors, and Journalism and Reporting are separate tracks.
- Keep the roster and relationships across saves and years. On age-up exactly one person leaves, chosen from everyone including the manager. Replace that slot with the same career and a newly rolled rank, or another manager. A promotion alone should not create a new employer or reset the whole roster.
- Careers can appear at several employers. The careers available to the player for hiring and the careers present in a coworker roster are independent lists. Confirm both. Adding a slot alone does not create a posting.

### How to add a shared workplace

1. In `src/catalogs/us/fullTimeCareers.ts`, look up each exact career name, position title and ID. Check for existing employers before adding a new route.
2. In `src/careerHiring.ts`, inspect `employerFor`, `workplaceGroupsFor` and `employerForPosition`. Preserve seeded choices, existing standalone options and shared routes. Graphic Design already appears in publishing houses and Illustration in art galleries.
3. In `src/workplaces.ts`, add the ordered slots, employer matcher, `workplaceSlots` selection and the identifier used by `initialWorkplaceRoster`. Check suffix collisions such as Restaurant and Fast Food Restaurant. Keep slot order stable because `rosterMatchesSlots` checks it when loading an existing roster.
4. Extend `tests/careerHiring.test.mjs`. Check each hiring route, exact counts, one manager, position labels, stable identities across reloads and a single same-career replacement on age-up. Include a case where the manager changes. Run `node --test tests/careerHiring.test.mjs` first.

<details>
<summary>38 implemented shared workplaces at the handoff snapshot</summary>

These are the career keys in the slot arrays, grouped for readability. Add one manager to every row. Consult the source for the original slot order.

| Workplace | Coworkers |
| --- | --- |
| Bank | 3 Bank Teller, 2 Banker, 1 Lending, 2 Financial Advising, 1 Security, 1 Janitorial |
| Hospital | 5 Nursing, 3 Medicine, 2 Surgery, 1 Psychology, 1 Physical Therapy, 1 Pharmacy, 1 Janitorial |
| School | 6 School, 1 Psychology, 1 Social Work, 1 Library, 1 Janitorial |
| Hotel | 4 Hotel, 3 Hotel Housekeeping, 1 Restaurant, 1 Culinary, 1 Janitorial |
| Restaurant | 4 Restaurant, 4 Culinary, 2 Bartending |
| Grocery | 4 Grocery, 2 Baking, 2 Butchery |
| Law firm | 7 Law Firm, 3 Paralegal |
| Corporate office | 2 Corporate Finance, 2 Business Analysis, 2 Business Operations, 2 Corporate Sales, 1 Human Resources, 2 Accounting, 1 IT Support |
| Technology company | 3 Software Development, 2 IT Support, 1 Cybersecurity, 2 Data Analysis, 1 Network Administration, 1 Database Administration, 1 Cloud Engineering, 1 Human Resources |
| City government | 3 Government Policy, 3 Tax Administration, 3 City Planning, 1 Human Resources |
| Airline | 3 Commercial Pilot, 5 Flight Attendant, 2 Airport |
| City police | 8 City Police |
| State police | 8 State Police |
| Fire department | 8 Fire Department |
| EMS | 6 EMS |
| Corrections | 6 Corrections |
| Diocese | 6 Priesthood |
| Convent | 6 Sisterhood |
| Casino | 6 Casino, 2 Bartending, 2 Security |
| Retail store | 6 Retail |
| Fast food | 6 Fast Food |
| Car dealership | 4 Car Dealership, 4 Automotive |
| Beauty salon | 4 Hairdressing, 3 Nail Technician, 2 Massage Therapy, 1 Makeup Artistry |
| Barbershop | 4 Barber |
| Tattoo studio | 4 Tattoo Artistry |
| Real estate agency | 6 Real Estate |
| Security company | 6 Security |
| Strip club | 6 Strip Club, 2 Bartending, 2 Security |
| Bakery | 6 Baking |
| Accounting firm | 6 Accounting, 1 IT Support, 1 Human Resources |
| Investment firm | 4 Investment Banking, 3 Stock Brokerage, 2 Corporate Finance, 1 Human Resources |
| Insurance company | 6 Insurance, 1 Accounting, 1 Human Resources |
| Financial advisory firm | 6 Financial Advising, 1 Accounting, 1 Human Resources |
| Business consulting firm | 3 Business Analysis, 3 Business Operations, 1 Economics, 1 Accounting, 1 Human Resources |
| News organization | 4 Journalism, 2 Reporting, 1 Publishing, 1 Photography, 2 Cinematography |
| Publishing house | 4 Publishing, 3 Copywriting, 1 Graphic Design |
| Art gallery | 5 Art Gallery, 2 Illustration, 1 Archives |
| Museum | 5 Museum, 2 Archaeology, 1 Archives |

</details>

## Game rules worth preserving

### Careers, education and money

- Full-time listings refresh yearly with up to 48 openings, targeting 32 entry and 16 advanced roles. Sort by salary descending. Show one whole-dollar salary and the employer. Show education and prior position in details, with required years checked internally. Use **Employer** in the UI.
- Players can apply without qualifying. Employer rejection costs 10 happiness. Rejecting an offer as the player blocks that posting for the year without the employer rejection penalty. Hiring removes the accepted posting. Application history resets the next year.
- Interviews and negotiations use four outcomes. Negotiation can exceed the posting range. A success adds 4–7%, a critical success adds 8–12%, and a critical failure can lose the offer. Nevermind returns to the offer without another negotiation.
- Work Harder adds 10 performance once per year. Raise requests are unavailable in the first year and limited to one per year. Performance, tenure, the chosen approach and manager relationship matter. Successful raises add 1–3% or 4–6% with no hard salary ceiling. Happiness changes by 5 or 10 in the direction of the result. Failures also cost 5 or 10 performance.
- Automatic promotion is evaluated on age-up at 100 performance, subject to eligibility. It increases current pay by 10–20%, grants 20 happiness, resets performance to 50 and shows the new role and salary. Resume lists each position separately, newest first. Track experience by position, career and category. Use position experience for current prerequisites.
- The education design uses high school or GED, community college (2 years), university (4), business school (2), law school (3) and medical school (4). No separate licenses or residency. Check actual school flows before assuming every catalog requirement has a playable path.
- Military is separate from full-time listings. Army, Marine Corps, Navy, Air Force and Coast Guard start at the bottom of the chosen track. Officer entry requires university or higher. School and full-time work block enlistment.

### Relationships and yearly flow

- The usual approaches are Charisma, Intelligence and Creativity. The first check decides success versus rejection. The second checks the player's chosen stat and decides severity. Passing both is critical success, passing only the first is success, passing only the second is failure, and failing both is critical failure.
- For social checks, start with relationship. Where applicable add NPC affinity `round((matching stat - 50) × 0.2)`, appearance and a random integer between plus and minus `floor(NPC craziness / 2)`. Clamp to 0–100. Incompatible romantic checks halve the target. Check the action-specific exceptions in code before reusing a formula. Keep roll details out of player-facing narratives.
- Compliment, Conversation and Flirt give ±5 or ±10 on the first attempt per person each year. Ask Out and Hook Up use ±10 or ±20. Critical failures on Ask Out, Hook Up and Ask for Money block further success for that person and action that year.
- Befriend uses a single relationship and craziness check, no appearance, with ±20 effects. Make Love is a partner interaction with a single check including appearance and no aftermath. A successful Hook Up shows the narrative, applicable Safe sex choices, then Aftermath with Stay the night or Leave quietly. Pregnancy and sexual health probabilities were deferred.
- Age-up returns to Memories. Show a heading for every age, including uneventful years. Repetitive annual random events are paused. Preserve milestone and decision flows. Use brief emoji action titles, an explanatory question, and explicit choices. Outside clicks should not dismiss dialogs.

## Source map and checks

Paths below are relative to the repository root so the project can move between computers.

| Area | Start with |
| --- | --- |
| React 19, TypeScript, Vite and desktop UI | `src/App.tsx`, `src/Programs.tsx`, `src/OccupationViews.tsx`, `src/xp.css` |
| Job definitions, hiring, coworkers | `src/catalogs/us/fullTimeCareers.ts`, `src/careerHiring.ts`, `src/workplaces.ts` |
| Work history, school and yearly progression | `src/occupation.ts`, `src/partTimeWork.ts`, `src/schoolCommunity.ts`, `src/mail.ts` |
| Social checks, outcomes and dialogs | `src/socialInteractions.ts`, `src/relationships.ts`, `src/interactionResults.ts`, `src/interactionConfirmations.ts`, `src/interactionText.ts` |
| Life state, saves and family | `src/data.ts`, `src/saves.ts`, `src/family.ts` |
| Catalog generation | `scripts/generate-catalogs.mjs` reads `src/data/csv/` and generates `src/data/generated/names.ts` |

Follow `AGENTS.md` for current working preferences. Check `git status --short` before editing, preserve uncommitted work, use focused searches and prefer small modules over expanding `src/App.tsx`. Start with the closest test file. Reserve `pnpm test` and `pnpm build` for broad changes or release checks. Keep progress reports concise. No external research, GitHub pushes or Netlify deployments without a fresh request. The handoff upload was a one-time exception.

**Verification baseline** — On `9bc9a84`, the direct Node test run reported 233 passes and 8 failures out of 241 results. Seven tests failed on their own. I stopped the remaining `tests/schoolSystems.test.mjs` process after it stalled for over seven minutes, which accounts for the eighth failure. This was a documentation-only handoff. Investigate whether the tests or the game rules need updating before changing behavior.

| Failing test file under `tests/` | Area to investigate |
| --- | --- |
| `catalogs.test.mjs` | National salary and hourly wage models |
| `familyHistory.test.mjs` | Parent promotion history |
| `graduateEducation.test.mjs` | Law and medical admissions, unknown career position |
| `schoolMechanics.test.mjs` | Staff interactions and school transfers, two failures |
| `yearlyWorkProfiles.test.mjs` | Part-time pay on age-up and flirt behavior, two failures |

**Paused artwork** — The latest direction was neutral neck-up pixel portraits with nine skin tones. The proposed layers were back hair, head/ears/neck, facial features, glasses and front hair. Head proportions were unresolved. Leave artwork and older experiments alone while the focus is gameplay.
