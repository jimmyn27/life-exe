# Life.exe working guide

Keep changes focused and conserve Codex usage.

## Current user preferences

- Do not browse or research externally unless the user explicitly approves it.
- Keep GitHub pushes and Netlify deployments paused until the user asks to resume them.
- Use concise progress updates and final responses.
- Preserve existing uncommitted work. Check `git status --short` before editing.

## Efficient workflow

1. Read only the files involved in the requested feature. Use `rg` to locate symbols before opening files.
2. Do not read the full README or design catalogs unless the request concerns them.
3. Prefer extending an existing small module over adding logic to `src/App.tsx`.
4. Run the narrowest relevant test file first. Run the full suite and build only for broad or release-ready changes.
5. Do not re-run successful checks unless later edits could affect them.
6. Summarize results; do not paste long command output.

## Project map

- Desktop shell and orchestration: `src/App.tsx`
- Windows and taskbar behavior: `src/windowManager.ts`, `src/FloatingWindow.tsx`, `src/TaskbarPrograms.tsx`, `src/DesktopIcons.tsx`
- Program views: `src/Programs.tsx`, `src/OccupationViews.tsx`
- Relationships and interactions: `src/relationships.ts`, `src/interactionResults.ts`, `src/interactionText.ts`, `src/interactionConfirmations.ts`
- Family and growing up: `src/family.ts`, `src/siblingAges.ts`, `src/childhoodEvents.ts`, `src/mail.ts`
- School: `src/occupation.ts`, `src/schoolCommunity.ts`, `src/schoolActivities.ts`, `src/schoolCommitments.ts`, `src/schoolDance.ts`
- Work: `src/partTimeWork.ts`, `src/occupation.ts`
- Saves and life types: `src/saves.ts`, `src/data.ts`
- US catalogs: `src/catalogs/us/`
- Styling: `src/xp.css`

## Focused checks

- Relationships: `tests/relationships.test.mjs`, `tests/rebalancedInteractions.test.mjs`, `tests/interactionResults.test.mjs`
- Family: `tests/family.test.mjs`, `tests/familyHistory.test.mjs`, `tests/parentAges.test.mjs`, `tests/growingUp.test.mjs`
- School: `tests/schoolMechanics.test.mjs`, `tests/schoolSystems.test.mjs`, `tests/schoolCommitments.test.mjs`, `tests/usSchoolActivities.test.mjs`
- Work: `tests/workInteractions.test.mjs`, `tests/yearlyWorkProfiles.test.mjs`, `tests/occupation.test.mjs`
- Desktop: `tests/windowManager.test.mjs`, `tests/desktopLayout.test.mjs`
- Saves: `tests/saves.test.mjs`
- Catalogs: `tests/catalogs.test.mjs`, `tests/graduateEducation.test.mjs`

Use the bundled pnpm command already configured for this workspace when Node is unavailable globally.

