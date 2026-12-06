# Overdrive: Cyber Slash — Unreal Engine 5 porting plan

This is the plan for rebuilding the web game (HTML5 + three.js, v130) in Unreal Engine 5.5.
It goes with the rest of the kit:

| Kit folder | What it is |
|---|---|
| `Docs/GDD.md` | Every rule and number of the web build: units, the player, scoring, enemies, the director, bosses, economy, look. |
| `Data/DataTables`, `Data/Story` | All game content as DataTable CSVs (19 tables + 3 story tables), with the row structs already in C++. |
| `Data/Localization` | String Tables (`ST_Game`, `ST_Story`) and PO files for Hebrew, Arabic and Russian. |
| `UnrealProject` | A C++ starter project: the fixed-step simulation, the hero, generic enemies, the boss framework, bullets, debug HUD. |
| `Assets` | Models (GLB), art (PNG/JPG), audio (WAV/OGG), fonts (TTF). |
| `Docs/Screenshots` | Reference shots of the web build (phone 390×844 and PC 1280×720): menus, 3D gameplay, bosses. |
| `Tools` | The scripts that produced all of the above from the web build (re-run them after the web game changes). |

## 1. Strategy: a plane simulation with Unreal as the view

The web game's feel comes from exact numbers: a 0.24 s dash, i-frames only at its start, friction 0.004^dt, 25–200 ms hit-stops, a 0.15 s parry window.
Unreal's CharacterMovement and physics would drift from all of them.
So the starter does what the web build does:

- **Gameplay runs on a flat 2D plane in game pixels, at a fixed 60 Hz.** `UOverdriveSimSubsystem` (a `UTickableWorldSubsystem`) owns the accumulator, the hit-stop and the slow-motion, and steps the player, director, boss, enemies and bullets in the web build's order. The cap is 5 steps per frame.
- **Actors are views.** Every `SimStep` ends with `SyncTransform`, which maps the plane to the world with `OD::ToWorld`: 1 px = 2.5 cm, X forward along the train, Y across the roof.
- **Visuals and sound are Blueprint events**, such as `OnSlash`, `OnBladeHitFX`, `OnParry`, `OnHurt`, `OnPartBroken`, `OnTelegraph` and `OnBossDeath`. Artists can build FX in Blueprints and Niagara without touching the simulation.
- **Every number in the GDD and the DataTables can be used as is**, because the units are the same.

Do not move gameplay to Unreal collision or physics. Use them only for cosmetic things like debris and cloth.

### Why the web code is not a 1:1 source map
The web build is 260 files that load in order, and later files often wrap a function from an earlier one (`const f0 = fn; fn = function () { f0(); ... }`).
A function's real behavior is the composition of all its wrappers.
When porting a rule:

1. Read `GDD.md` first. The numbers there were read or measured from the running v130 build.
2. Then grep `source/src` for the function name across all files.

## 2. What the starter already contains

| Class | Ported from (web) | Status |
|---|---|---|
| `UOverdriveSimSubsystem` | `51-sim.js`, `50-director.js`, `47-style.js` | Fixed step, hit-stop, slow-mo. Run start, clear and fail. Director spawning with DDA, attack tokens. Score, combo, style ranks, Overdrive meter. Endless cars and bosses. Delegates for UI. |
| `ANinjaPawn` | `41-player.js` | Dash-slash, charges and recharge, heat and overheat, parry and perfect parry, graze, hurt and i-frames, wall bounce, dodge, Overdrive blast, damage and crit. Input for mouse, touch drag/tap, gamepad and keyboard, with Enhanced Input actions created at runtime. |
| `AOverdriveEnemy` | `42-enemies.js`, `42b-enemies2.js` | HP formula, elites and affixes, front shield. Behaviors ported: drone, mini, splitter, sniper (token), brute, bomber, weaver, phantom, mimic, clone, enforcer. **TODO:** warden, medic, miner, mirror, courier, treasure, spider, wraith, diver. They fall back to chase. |
| `AOverdriveBoss` | `43-boss-core.js` | Breakable parts, armored body, shield, rotating weakpoint (×3, 2 s stagger), ZANDATSU taps, phases by HP, kill-cam. `TickAttacks` holds a generic pattern. **TODO:** each boss's own attacks (17 bosses, `44*.js`, GDD §7). |
| `AOverdriveBulletView` | `52-draw.js` (bullets) | Two instanced meshes, rebuilt each frame: hostile and reflected shots. |
| `AOverdriveGameMode`, `AOverdriveDebugHUD` | `63-flow.js` | Starts a run, restarts 3 s after it ends, and prints the state as text. |
| `UOverdriveSettings` | `10-config.js` | Project Settings › Overdrive: DataTables, enemy and boss classes, tuning (every constant of the core loop). |
| `OverdriveDataRows.h` | `dumpdata.js` | 19 row structs (generated). |
| `OverdriveStoryRows.h` | `11-story.js`, `69i-comic.js` | Characters, dialogue lines, comic panels (generated). |

The C++ (about 2,900 lines) is **syntax-checked against a small mock of the engine API** (`Tools/uemock/check.sh`). It has **not** been compiled against the real engine.
Expect a short round of fixes on the first build: includes, a changed engine signature, a UHT complaint.

## 3. Milestones

Each milestone ends with a side-by-side check against the web build (https://undertaker132.github.io/overdrive-ninja/).

| # | Milestone | Done when |
|---|---|---|
| M0 | **Compile and run.** UE 5.5 project builds, the `Roof` level opens, PIE shows the debug HUD, the placeholder hero dashes, generic enemies spawn and die. | A full run (win or lose) plays with no crash or warnings in the log. |
| M1 | **Hero feel.** Real hero mesh with dash, slash, hurt and idle animations. Camera like the web build's chase view (`Docs/Screenshots/*play_endless_chase*`). Slash trail, hit-stop shake, parry flash. | Dash distance, recharge time, parry window and heat timings match GDD §3 (record both at 60 fps and compare frame counts). |
| M2 | **All 21 enemies.** Port the 9 TODO behaviors, elite auras, affixes, telegraphs, attack tokens. | Each enemy's description in GDD §5 is visibly true. Elites spawn at the stage's EliteChance. |
| M3 | **Director and stages.** Spawn pools, waves, events, traps and roof hazards per stage (`DT_Stages`), objectives, the train-car flow of the Maglev Run, routes and the black market (`DT_Routes`, `DT_RouteShop`). | All story stages of chapter 1 and the endless run play start to finish. |
| M4 | **17 bosses.** One Blueprint child (or C++ subclass) of `AOverdriveBoss` per row of `DT_Bosses`: part layout, `TickAttacks`, phase changes, special rules (Hydra heads, Benkei's bell order, Leviathan's dives). | Each boss's measured HP, parts and bullets per second roughly match GDD §7. |
| M5 | **Meta and save.** `USaveGame` with the web build's fields (GDD §10): two currencies, heroes, weapons, upgrades, crates with pity, talents, mastery, achievements, settings. | A new profile can unlock, buy and upgrade everything the web build allows, and the save survives restart. |
| M6 | **UI (UMG) and story.** HUD, title, story map, arcade, arsenal, hideout, shop, results. Dialogue box from `DT_Dialogue`, comics from `DT_ComicPanels`. Hebrew and Arabic right-to-left. | Every screen in `Docs/Screenshots/*menu_*` exists and works with touch, mouse and gamepad. Switching the culture to he, ar or ru translates it. |
| M7 | **Look.** Neon toon material, outlines, bloom, rain, a city and train environment per theme (`DT_Themes`), Niagara FX, 2D hero art in menus. | The game reads like the reference screenshots at a glance. |
| M8 | **Platforms.** Android and iOS packaging, PC, scalability settings, touch layout. | 60 fps on a mid-range phone at medium settings. Store build signed. |

A reasonable order for a solo developer is M0 → M1 → M2/M3 together → M4 → M6 → M5 → M7 → M8. Get the feel right (M1) before anything else.

## 4. Web module → Unreal map

| Web build | Unreal |
|---|---|
| `10-config.js` (CFG) | `FOverdriveTuning` in `UOverdriveSettings` |
| `11*-story*.js` (CHARS, STAGES pre/post, PROLOGUE) | `DT_Characters`, `DT_Dialogue`, `DT_Stages` |
| `12-i18n.js`, `13*-he*.js`, `lang/*.js` | String Tables + Localization Dashboard (cultures en, he, ar, ru) |
| `21-store.js` (save) | `USaveGame` subclass + `UGameInstanceSubsystem` for the profile |
| `22-audio.js`, `22b-sfx*.js`, `23-music.js` | Sound Waves, MetaSounds (random variants), Sound Classes and a Sound Mix for the volume sliders; music as looping waves crossfaded by an audio component |
| `30-render.js`, `52-draw.js`, `69zl-gl3d.js`, `69zm-world3d.js`, `71j-three39.js` | Actors, materials, Niagara, post-process (the web build draws everything itself) |
| `31-fx.js`, `69zp-fx3d.js`, `69zq-bossfx.js` | Niagara systems triggered from the Blueprint events |
| `40-state.js` (G), `51-sim.js` | `UOverdriveSimSubsystem` |
| `40b-gamepad.js`, `69zw-controls.js` | Enhanced Input (Input Actions + a Mapping Context per device) |
| `41-player.js` + `41b..41i`, `72*` moves/bodies | `ANinjaPawn` + Animation Blueprint |
| `42-enemies.js`, `42b-enemies2.js`, `69zk-monsters.js` | `AOverdriveEnemy` (+ BP children for the look) |
| `43-boss-core.js`, `44*-*.js` (one per boss), `69zn-bosses3d.js` | `AOverdriveBoss` + one child per boss |
| `45-arena.js`, `50c-bossarena.js` | The `Roof` level and arena actors (walls, hazards) |
| `46-tut.js`, `69e-coach.js` | A tutorial subsystem with UMG prompts |
| `47-style.js` | Style in `UOverdriveSimSubsystem` (`AddStyle`, `HurtStyle`) |
| `50-director.js`, `50b-obj2.js`, `50d..50f` | The director in the subsystem; objectives as a component or subsystem |
| `60-ui.js`, `61-ui2.js`, `66-menus.js`, `69zo-hud.js` | UMG widgets + CommonUI (for gamepad focus) |
| `62-dlg.js`, `69i-comic.js` | Dialogue and comic widgets fed by `DT_Dialogue` and `DT_ComicPanels` |
| `63-flow.js` | Game mode + a flow subsystem (title → story → stage → results) |
| `65-shop.js`, `69zh-tiers.js`, `72p-v69cratehero.js` | Shop, crates and pity on top of the save |
| `67-replay.js` | Optional: record inputs per fixed step (the sim is deterministic with a seeded `FRandomStream`) |
| `68-route.js` | Routes and black market for the endless run |
| `64-social.js`, `69s-p2p.js`, `69h-season.js`, `69k-sync.js` | Leave for last. Online features need a backend in Unreal (EOS, or your own) |

## 5. Asset pipeline

### Models
- `Assets/GameModels/{Heroes,Enemies,Bosses,Pets,Weapons}`: every in-game model exported from the web build as GLB. They are **rigid hierarchies, not skinned**. Import them with Interchange (drag the `.glb` in, UE 5.5). Keep the hierarchy for things that move in parts (boss parts, pets), or combine meshes for props.
- `Assets/Models`: the 8 **skinned and animated** GLBs the web build loads: robot, fox, xbot, soldier, melee animations, orc, demon, bluedemon. Import them as skeletal meshes with their animations.
- **Heroes in Unreal:** the practical path is the UE5 mannequin (Manny/Quinn) or a Mixamo character, with animations retargeted through the **IK Retargeter**. Re-download X Bot and Soldier as FBX from mixamo.com yourself (see `LICENSES.md`). Then dress the body per hero using the colors in `DT_Heroes` (PrimaryColor and SecondaryColor) and the full art in `Assets/Art/HeroFullArt` as the reference.
- Scale: the web build's hero is 18 px in radius, which is 45 cm. A 1.8 m mannequin fits as is.

### Materials and look
- **M_NeonToon** (master material): base color + a strong emissive Fresnel rim tinted by a `RimColor` parameter + an emissive pulse parameter for hit flash. Material instances per hero and enemy are driven from the DataTable colors.
- **Outlines:** a post-process edge detect on depth and normals, or inverted-hull meshes for heroes.
- **Post-process volume:** strong bloom, slight chromatic aberration pulses on big hits, vignette, a color grade per theme (`DT_Themes` colors).
- **Bullets:** many at once, so keep `AOverdriveBulletView` (instanced meshes with an emissive material). Do not spawn a Niagara system per bullet.

### Niagara systems to build
Slash trail (ribbon from the weapon tip), hit sparks (crit variant), parry ring flash, graze sparks, overheat steam, dodge afterimage, Overdrive aura + blast shockwave, enemy death burst, elite aura, telegraph decals (lines and circles on the roof), boss part break debris, weakpoint glow, stagger stars, boss death sequence, rain and speed lines for the train.

### Audio
- `Assets/Audio/SFX`: 48 WAV, the game's synthesized sound effects. `_v2` files are alternate takes; put them in a random node.
- `Assets/Audio/SFX_Samples`: 24 WAV samples (Kenney, CC0).
- `Assets/Audio/Music`: 60 looping tracks, 30 s OGG each, recorded from the game's procedural music. UE5 imports OGG. If an import fails, convert with `ffmpeg -i in.ogg out.wav`.
  The web build generates music live and changes intensity with the action. To get that in Unreal, use two layers per track (calm and intense) or MetaSounds.

### Fonts and right-to-left text
- `Assets/Fonts`: Chakra Petch (headings), Rajdhani (body), Share Tech Mono (numbers), Rubik (Hebrew; also covers Arabic and Cyrillic), Cairo (Arabic). All are SIL Open Font License.
- Make one **Composite Font** asset with Chakra Petch or Rajdhani as the default. Add sub-font ranges: Hebrew → Rubik, Arabic → Cairo, Cyrillic → Rubik.
- UMG lays out right-to-left text through ICU. Set **Text Flow Direction = Auto** on text blocks and on the root widgets, so Hebrew and Arabic flip per culture.

### Data
See `README-HE.md` for the exact import steps. In short:

1. String Tables first: `ST_Game`, `ST_Story`.
2. Then the DataTables with their row structs.
3. Then gather in the Localization Dashboard and import the PO files.

## 6. Checking parity

- The web build runs `?selftest=all` (every stage, weapon, hero and boss in a bot run).
  In Unreal, write Automation or Functional tests that start each stage with a scripted bot and check that the run ends with a clear and no errors.
- Feel: record the same 10-second input sequence in both builds and compare dash distance, kill timing and hit-stop frames.
- Numbers: `Tools/measure.js` re-measures the web build's bosses and stages into `measured.json`. Compare it with the same values printed from Unreal.

## 7. Limits of this kit (be honest with yourself)

- **This is a rewrite, not a conversion.** No tool turns this JavaScript into Unreal. The kit removes the guesswork: rules, numbers, content, assets, a working core loop. The rest is still real development work, probably months for one developer to reach the web build's scope.
- The C++ was **not compiled against Unreal** here (no engine in this environment). It passes a syntax check against a mock of the engine API.
- 9 enemy behaviors and all 17 bosses' attack scripts are still TODO (described in GDD §5 and §7).
- The GameModels are low-poly stylized shapes that match the web build. For a console-quality look, plan on new art. The prompts written earlier for Gemini can be reused for that.
- Online features (live events, P2P duels, cloud sync, social login) depend on the web build's services and are out of scope.
