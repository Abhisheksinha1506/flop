# Playtest Notes — Five Inning Slugger

## How to run

Open `game/index.html` in a browser (no server needed).

## Controls

- SPACE or click: swing (batting) / catch (fielding)
- R: restart after game over · T: title

## Expected experience

Five-inning arcade baseball. Batting: swing as the pitch dot enters
the green zone — perfect timing yields HRs. Fielding: swing when the
red marker sweeps through the green center band.

## Automated coverage

`game/tests/smoke.js` covers pitch flow, swings, a full bot game,
and stability.
