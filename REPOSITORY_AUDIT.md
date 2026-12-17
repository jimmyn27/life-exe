# Life.exe cleanup report

16 December 2026 · Baseline `2fcec11`

## Removed

- Character art and experiments, head exports, portrait generators and their Python caches.
- The jobs workbook, preview images, inspection data and workbook generators. [The career catalog](src/catalogs/us/fullTimeCareers.ts) still supplies game data.
- The archived desktop wallpaper, sound files and helper, old windows, shortcuts, taskbar, legacy profile and command views, and their unused styles.
- Lookout Express, mail delivery and decisions, the unused romance formula, generic yearly event pools, and Social Media accounts, posts and navigation.
- Tests dedicated to the deleted features. Graduation, other required decisions, school transitions and ordinary years without an event still have coverage.

The two workbook folders contained links to an external dependency directory. Only the local links were removed. The shared directory remains intact.

## What still works

The sidebar, character selection, emoji portraits, Memories, active school and job views, relationships and current romantic interaction rules remain in place. [Yearly progression](src/mail.ts) still handles graduation, family changes, friendships, promotions and other decisions. The module retained its path for existing imports.

[Save loading](src/saves.ts) discards retired fields and recovers an older accepted job when the inbox was its only record. The local development reset is opt-in, restricted to loopback hosts and keyed per browser storage area. It clears existing lives and their backup on the next local launch. New saves survive subsequent launches. The private reset request is excluded from Git and the production build. Actual browser storage was not accessible during verification.

## Measurements

| Production output | Before optimization | After cleanup |
| --- | ---: | ---: |
| Complete folder | 2,825,305 bytes | 648,353 bytes |
| Minified JavaScript | 576.56 kB | 568.73 kB |
| Minified CSS | 99.68 kB | 78.46 kB |

Most of the difference came from removing unused media copied to the build. Folder size alone cannot predict page speed. Vite still warns that the main JavaScript file exceeds 500 kB.

The production build, TypeScript unused-code checks and static rendering checks passed. The seven outdated tests were corrected and the school progression test now exits the graduation decision loop. All 229 tests passed with no skips or timeouts.

## Remaining design decisions

- The active [Job screen](src/Programs.tsx) exposes Resign and Work Harder. Raise and part-time hours handlers still need controls if those actions are wanted.
- Current job rows open a shared detail view that picks the full-time job or first available job. Passing the selected job ID would distinguish multiple jobs.
- Coworkers appear in read-only rows. The roster and turnover logic are active.
- Dating, Investments, Properties, Garage, Doctor, Psychiatrist, Shopping and Travel remain disabled destinations. Romance actions in Relationships are still active.
