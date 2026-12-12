# Game Design

## Inferred structure

Baseball sports game with motion input: menu flow (create players →
game mode → select map/quest → play → high score), 1P and 2P modes,
quest structure, and a keyboard fallback.

## The

`game/` implements an original arcade baseball game:

- **Batting** — pitches (fastball/curveball/changeup with different
  speeds and break) travel toward the plate; SPACE times the swing.
  Contact quality (perfect/good/late/early/foul/whiff) maps to hit
  outcomes (HR/triple/double/single/out) and standard base
  advancement.
- **Fielding** — on CPU at-bats, hits trigger a sweeping glove
  marker; SPACE timing decides out vs. safe vs. error.
- **Game flow** — five innings plus extra innings until decided;
  top = player bats, bottom = player fields.
- **Scoring** — runs, outs (3 per half), strikes (3 per PA),
  left-on-base runners do not score (arcade simplification).

## What was invented

All numbers — pitch speeds, timing windows, hit distributions, fielding windows, AI probabilities — are original tuning.

## Verification

`game/tests/smoke.js` drives the sim headlessly: pitch/strike flow,
swing outcomes, a full bot-played game to completion, and a 300s
stability soak.
