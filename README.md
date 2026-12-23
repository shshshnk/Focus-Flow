# FocusFlow

A React, TypeScript, Vite and Tailwind student dashboard. Run in Git Bash with Node.js and npm. Tested with Node 26 and Microsoft Edge on Windows.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the local URL printed by Vite. Keep the same browser profile, hostname and port to reuse your data. Use localhost or HTTPS for browser UUID support.

## Use

- Set your display name, daily goal, sound, theme and timer lengths in Settings. Duration changes apply to the next fresh timer.
- The dashboard includes overdue and undated tasks. My tasks shows all dates and supports filtering, sorting and search.
- Select a task before starting focus. A completed interval logs its minutes on the local date it ends. Every fourth focus offers a long break. Start each interval yourself. Skips, resets and breaks earn no minutes.
- The timer stores a deadline so reopening credits an elapsed focus once. Sound depends on browser audio permissions and an active page.
- History accepts manual entries. Streaks include consecutive study dates through today or yesterday. Analytics counts tasks completed during the selected window plus outstanding tasks due in it.
- Data stays in localStorage under focusflow.v1. Export JSON from Settings before clearing browser data. Import replaces current data after confirmation. Backups contain plain text. Avoid simultaneous edits in multiple tabs.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

The Playwright suite uses installed Microsoft Edge and starts Vite on port 5181. Screenshots appear under test-results. Production output goes to dist. Serve it over HTTP on localhost or HTTPS on a static host.

## Code map

- src/model.ts handles validation, calendar math and timer transitions.
- src/main.tsx owns routing, dashboard views, forms, storage and shared state.
- src/Chart.tsx loads Recharts separately. Countdown.tsx and Illustrations.tsx render the timer face and artwork.
- src/style.css contains theme variables, component styles and responsive layout rules.