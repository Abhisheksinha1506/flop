# Five Inning Slugger — Overview

## The game at a glance

A baseball game with player creation, game-mode select, map/quest
select, high-score screens, and 1-player/2-player support. Four
developer teaser videos (~5 minutes each) exist as raw captures.
All characters and stadium art appear packed into a single model
bundle (`Models/Primary.brres`).

## What this does

`game/` implements an original arcade baseball interpretation:
full pitch→swing→field loop, outs/bases/score across five innings
plus extras, a swing-timing contact model against fastball/curveball/
changeup pitches, AI at-bats resolved through a fielding timing
challenge, and a final score screen.
