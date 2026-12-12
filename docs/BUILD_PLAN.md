# Build Plan — Five Inning Slugger

## Architecture

Vanilla JS static site — same pattern as other remakes.

- `js/data.js` — innings, pitch types, timing windows, fielding
  parameters, colors
- `js/sim.js` — pure sim (`GF_SIM.step`): pitch/batter/field state
  machine, base advancement, outs/innings/score
- `js/render.js` — canvas diamond, batter/pitcher, timing meters
- `js/game.js` — SPACE/click input shell, title/game-over flow
- `tests/smoke.js` — headless Node test

## Design decisions

- Full half-inning loop (bat + field) rather than batting-cage only.
- Simplified scoring: left-on-base runners don't score.
- CPU at-bats resolve through a fielding timing minigame.
- All tuning invented — nothing numeric survived.

## Verification

`node game/tests/smoke.js` — boot, pitch/strike flow, swing
outcomes, full bot game, 300s soak.
