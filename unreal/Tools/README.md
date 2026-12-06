# Tools — regenerate the kit from the web build

Every file in the kit was produced from the running web build by these scripts.
When the web game changes, re-run them so the Unreal data stays in sync.

## Requirements
- Node.js 18 or newer, with Playwright (`npm i -D playwright` in the web repo; its tests already use it) and a Chromium.
- `ffmpeg` on the PATH (music and sound conversion).
- The web game's repository (`overdrive-ninja`). The scripts use its `tests/lib.js` to serve and boot the game.
  - In the repo this folder is `unreal/Tools`, and the scripts find the repo by themselves.
  - Anywhere else, set `OVERDRIVE_REPO=/path/to/overdrive-ninja`.
- For `export3d.js` and `postglb.js`: `cd gltf && npm install && npm run build`. This builds `gltf/exporter.bundle.js`, the three.js GLTFExporter, and installs gltf-transform and sharp.

## Order and commands
Run from the kit's root folder. Commands 1–6 are the data; 7–10 are assets.

| # | Command | Produces |
|---|---|---|
| 1 | `node Tools/dumpdata.js work/gamedata.json` | Every game table from the live build, with all modules applied, as JSON. |
| 2 | `node Tools/measure.js work/measured.json` | Live measurements for bosses and stages: HP, radius, parts, phases, bullets per second. |
| 3 | `node Tools/ue_tables.js work/gamedata.json . work/measured.json` | `Data/DataTables/DT_*.csv`, `Data/Localization/{ST_Game.csv, strings_all.csv, <lang>/Game.po}`, `UnrealProject/.../OverdriveDataRows.h`, `Data/gamedata.json`. |
| 4 | `node Tools/dumpstory.js work/story.json` | Characters, dialogue, prologue and comics as JSON. |
| 5 | `node Tools/story_tables.js work/story.json Data/gamedata.json .` | `Data/Story/*.csv`, `Data/Localization/<lang>/Story.po` (also appended to `Game.po`, so run it after step 3), `OverdriveStoryRows.h`. |
| 6 | `Tools/uemock/check.sh` | Syntax check of `UnrealProject/Source/Overdrive` against a small mock of the Unreal API. This is not a real build. |
| 7 | `node Tools/export3d.js Assets/GameModels` | GLB of every runtime-built model: bosses, boss parts, enemies, pets, weapons, one hero per body type. |
| 8 | `node Tools/postglb.js Assets/GameModels` | Cleans the GLBs for Unreal: no quantization, PNG textures, prune and dedup. |
| 9 | `node Tools/sfx.js Assets/Audio/SFX` | Every synthesized sound effect as 44.1 kHz WAV. |
| 10 | `node Tools/music.js <wavDir> [seconds]` | Records every music track live (default 30 s each) and normalizes loudness. Then convert: `for f in <wavDir>/*.wav; do ffmpeg -i "$f" -q:a 5 "Assets/Audio/Music/$(basename "${f%.wav}").ogg"; done` |
| 11 | `node Tools/shots.js Docs/Screenshots [play]` | Reference screenshots at phone and PC sizes. Add `play` to skip the menus. |

Notes:
- The scripts drive a headless Chromium with SwiftShader (software WebGL), so 3D runs slowly but correctly.
  The game turns 3D off in automated browsers unless `window.__TEST3D` is set. `shots.js` and `export3d.js` set it.
- Generated C++ headers are kept ASCII-only. MSVC on a Hebrew or Arabic Windows code page fails on other characters.
- Do not hand-edit generated files (`DT_*.csv`, `Overdrive*Rows.h`, `*.po`). Change the generator and re-run it.
