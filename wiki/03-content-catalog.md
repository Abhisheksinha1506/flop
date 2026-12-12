# Content Catalog

## UI layouts (24 `.arc` files)

- **MainMenu** (14): back, create_players, credits, game_mode, go,
  high_score, high_score_type, keyboard, main_view, new_game,
  options, select_map, select_quest, view_map
- **GameGui**: Cursor1, Cursor2 (two cursor styles — likely
  Wiimote + keyboard/mouse)
- **LensFlare** — visual effect overlay
- **Loading**: Loading_00
- **Pause**: Pause
- **Countdown**: 3_2_1_go

The menu set implies the flow: main → new game → create players →
game mode → select quest/map → play → high scores.

## Models

`Models/Primary.brres` — a single binary resource bundle, likely containing all characters and stadium geometry.

## Config

`Config/ButtonsEnumeration.txt` — input mapping table.

## Strings of note

`1player` / `2player` mode strings; `select_quest` implies mission
structure beyond exhibition play.
