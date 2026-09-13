# Ride the Bus

A static, mobile-first React version of the custom Ride the Bus card game. It is designed for GitHub Pages, iPhone Safari, and home-screen PWA play with no backend, auth, database, or server functions.

## Stack

- Vite
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Vitest
- `vite-plugin-pwa`
- `localStorage` save/resume

## Local Development

Install Node.js 22 or newer, then run:

```bash
npm install
npm run generate:icons
npm run dev
```

Validation:

```bash
npm test
npm run build
```

## Game Rules

The game has three phases: Deal, The Table, and The Bus.

Deal and The Table share a calculated multi-deck shoe:

```ts
requiredCards = players.length * 4 + 11
phaseOneTwoDecks = Math.ceil(requiredCards / 52)
```

During a match, the Players drawer supports joining and leaving:

- Deal arrivals receive cards for completed rounds without awards or penalties, then guess at the end of the current round.
- Table arrivals receive four cards; ranks already revealed are removed without retroactive awards.
- From Bus introduction onward, arrivals are queued for the next match.
- Departing players take their remaining cards out of play. Bus riders are recalculated before starting; after starting, departing riders are not replaced.
- Joining reserves unfinished hands plus the 11-card table during Deal, or four cards during Table. If needed, complete decks with new card IDs are shuffled into only the undrawn shoe. Decks never shrink and discarded cards never return.
- Roster changes clear gameplay undo. Empty rosters and departing final Bus riders end the match without an escape celebration.

The Bus always starts with a fresh shuffled single 52-card deck. Riders escape after four correct bus guesses in a row, or immediately after a correct Same on card 2 or 3. In single-deck mode, the bus stops if cards run out before the riders escape. In endless mode, only The Bus may refresh into another fresh single deck.

Drink values are stored as units so a future points or non-drinking mode can reuse the same engine.

## PWA

The app includes:

- Web app manifest
- Service worker/offline shell
- Apple home-screen meta tags
- Safe-area viewport handling
- Source icon at `assets/brand/ride-the-bus-icon.png`
- PNG icon generation through `npm run generate:icons`

## Save and resume

In-progress games auto-resume on refresh or reopening the PWA. Quit to setup clears the active save. Settings persist separately in `localStorage`.

Before sharing a beta build, run the device checklist in [docs/BETA_QA_CHECKLIST.md](docs/BETA_QA_CHECKLIST.md).

## Deployment

GitHub Actions deploys the Vite build to GitHub Pages on pushes to `main` or `master`.

The Vite base path defaults to `/Ride-the-Bus/`. If the repository name is different, the GitHub Actions build automatically uses `GITHUB_REPOSITORY` to set the deployed base path.


### Tablet and Home Screen support

On iPhone or iPad, open the game in Safari, choose Share → Add to Home Screen,
keep **Open as Web App** enabled if offered, and tap Add. Open once online to
prepare offline play. Saved games belong to the current browser or installed app.
The installed app supports portrait and landscape; iPad split-view uses the compact layout.
Small phones still request portrait in short landscape windows.

The interface respects Reduce Motion and supports pinch zoom, keyboard navigation,
and accessible modal drawers. Tablet landscape places Deal and Table summaries
beside the cards. Apple installation and physical-device keyboard/safe-area behavior
should also be checked on actual hardware when releasing.

Run `npx playwright install chromium webkit` once, then `npm run test:e2e` for
phone/tablet layout, interaction, rotation, reduced-motion, and focus checks in
Chromium and iPad-emulated WebKit. The test server starts automatically.
