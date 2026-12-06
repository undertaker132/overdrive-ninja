# OVERDRIVE: CYBER SLASH — Game Design Document for the Unreal Engine port

Source of truth: the web build **v130.0** (`undertaker132/overdrive-ninja`). Every number below was read from that
code or measured by running it headless (boss numbers: `Tools/measure.js`, December 2026). If a number here and the
DataTables disagree, the DataTables win (they are generated from the live data).

---

## 1. The game in one paragraph

A neon ninja fights on the roof of a speeding maglev train. One input does almost everything: **drag and release
(or tap) to dash-slash** in that direction. A dash cuts every enemy it passes through and **parries every bullet it
touches** (bullets fly back as homing shots). Dashes cost charges that refill on their own and on every hit, so a good
player chains dash → hit → dash without stopping. Blade **heat** punishes spam, **Overdrive** (a meter filled by
kills, parries and near misses) turns you into a golden storm for 5 seconds, and four **skills** (grapple, hijack,
laser web, time echo) add tactics. A run is a story stage (85 stages in 24 chapters), an arcade mode, or the endless
Maglev Run with route choices between cars. Between runs: blades, hero skins, pets, crates, mastery and talents.

## 2. Units, space and time

| Thing | Web build | Suggested in UE |
|---|---|---|
| Distance | 1 game pixel (px) | **1 px = 2.5 cm** (one `UnitScale` constant; keep every table in px and convert in one place) |
| Roof (arena) | x from 40 to 380 (**340 px wide**, 8.5 m), y from 0 to the view height (760–910 px) | a 8.5 m wide train roof, the train scrolls along the long axis |
| Up / forward | 2D top-down, y grows down the screen | play on the XY plane, Z up; screen "up" = the train's forward (+X) |
| Simulation | **fixed 60 Hz step** (`CFG.step = 1/60`, at most 5 steps per frame), seeded RNG | run gameplay in a fixed-step subsystem (`FTSTicker` or `AsyncPhysicsTick`); keep a seeded `FRandomStream` per run if replays are wanted |
| Time scale | `G.hs` hit-stop (seconds of frozen sim), `G.slowT/G.slowK` slow motion | `UGameplayStatics::SetGlobalTimeDilation` for slow-mo; a separate hit-stop timer that skips sim steps |
| Max live enemies | 22 (`CFG.maxEnemies`) | same cap (object pool) |

The camera in v130 is either a **top view** (classic) or a **chase camera** behind the hero (default in 3D). Both look
at the same 2D simulation: the port can keep a flat gameplay plane and render it in full 3D.

## 3. The player

### 3.1 Base stats
| Stat | Value | Notes |
|---|---|---|
| Body radius | 18 px | collision with enemies and bullets |
| Shields (HP) | 3 + upgrade `shield` + difficulty `PlayerShields` (min 2) | ROOKIE gives +2; assist mode +0..2 |
| Dash charges | weapon `Charges` (+1 in Highway, +1 at mastery 4) | |
| Charge recharge | `max(0.3, 0.66 − 0.04 × upgrade cool)` s per charge | a blade hit refunds 1 charge at once |
| Pickup magnet | 100 px + 32 per magnet upgrade | |
| Heat cooling | 12 heat/s + 3 per heat upgrade | |

### 3.2 Dash-slash (the core verb)
- Velocity = direction × weapon `DashSpeed` (1180–1560 px/s). **Dash time 0.24 s.**
- Friction after the dash: velocity × 0.004^dt (the hero glides to a stop in ~0.3 s).
- **Invulnerability**: 0.12 s at the start of each dash (v37 rule: only the first half of the dash is safe).
- Hit radius while dashing: `18 + 22 × reach + weapon Reach` px. Each enemy can be hit once per dash.
- On a blade hit: +1 charge, the dash lasts at least 0.12 s more, and if the enemy survived the hero bounces back at
  45% speed (the spear/drill pierce instead).
- **Wall bounce**: the roof edges reflect the dash at 92% speed and mark it *bounced*: a bounced hit is always a crit
  and breaks shields. A dash along a rail turns into a **wall run** (0.55 s, crit).
- **Dash cancel**: a skill used mid-dash stops the dash (velocity × 0.15) for +6 heat.
- **Dodge** (no charge): 640 px/s sidestep, 0.26 s invulnerable, 1.05 s cooldown.
- **Chain slash**: lock up to 4 enemies (5 with a talent) while aiming; release dashes to each in turn; only the first
  link costs a charge.
- Input: drag & release or tap (touch), mouse drag & release (150 ms release buffer), gamepad left stick + A (hold LT
  for slow-motion aim). Keyboard: Q W E R skills, Space Overdrive, Esc pause.

### 3.3 Damage and crits
```
crit chance = weapon CritChance + clamp((speed − 400)/1000, 0, 1) × 0.25 + (heat ≥ 75 ? 0.10 : 0)
              + (Overdrive ? 0.20 : 0) + talents/mastery
a hit is always a crit when: inside the parry window, or the dash bounced off a wall
damage = weapon Damage × (1 + 0.15 × upgrade dmg) × (heat ≥ 75 ? 1.25 : 1) × (Overdrive ? 2 : 1) × mode mult
crit damage = damage × weapon CritMultiplier
```
Enemy HP is in the same units (a drone has 1 HP).

### 3.4 Heat
- Each dash adds weapon `HeatPerDash` (20–28), ×0.3 during Overdrive.
- **75+ = HOT**: +25% damage, +10% crit, the dash breaks front shields.
- **100 = OVERHEAT**: the blade locks for 1.3 s and heat drops to 62 (the COLD REACTOR perk turns this into 2 s of Overdrive).
- Getting hit removes 30 heat.

### 3.5 Parry, graze, shields
- **Every dash parries the bullets it touches.** The first `pwMax` seconds of a dash are the *perfect* window:
  `0.15 s + 0.025 × upgrade parry + difficulty ParryWindowBonus` (+0.05 with the TESSEN fan).
- Normal parry: bullet flies back ×1.8 faster, homing, 1.4 damage; +1 combo, +200 score, +8 Overdrive, charges refilled.
- Perfect parry: 2 damage, +2 combo, +500 score, +18 Overdrive, 35 ms hit-stop (70 ms from v124), counters by archetype.
- **Graze**: a bullet passing within 22 px of the body (not dashing): +100 score, +5 Overdrive.
- **Getting hit**: −1 shield, 1.25 s invulnerable, combo reset, style ×0.45, 80 ms hit-stop, red flash.
  At the last shield, Overdrive fills 60% faster and triggering it repairs one shield.

### 3.6 Overdrive
- Meter 0–100. Gains: kill +4 (+4 MURAMASA), perfect parry +18, parry +8, graze +5, boss hit +2, boss kill +40,
  courier kill +40; ×1.6 at the last shield.
- Lasts **5 s** (+1.5 at the last shield, +1.5 talent, +2.5 perk). On start: charges full, heat 0, every bullet on
  screen is reflected, enemies within 260 px take 2 damage and lose their shields, 120 ms hit-stop and 0.6 s slow-mo at 0.3.
- During it: unlimited charges, damage ×2, crit +20%, invulnerable, heat ×0.3.

### 3.7 Skills
| Skill | Key | Cooldown | Effect | Evolution (25 uses + 1500 credits) |
|---|---|---|---|---|
| GRAPPLE | Q | 6 s | zip to the nearest enemy and slam it, breaks shields | CHAIN GRAPPLE: hops on to 2 more enemies (cd ×1.2) |
| HIJACK | W | 9 s | the two nearest enemies fight for you for 8 s, then blow up | MIND STORM: 4 enemies, bigger blasts |
| LASER WEB | E | 10 s | three tripwires across the roof for 6 s (0.8 dmg per touch) | LASER CAGE: five wires, caught enemies slow down |
| TIME ECHO | R | 14 s | a clone dashes at enemies for 7 s; repairs 1 shield | TWIN ECHO: two clones |

Cooldowns × (1 − 0.05 × upgrade cool). Story stages unlock the skills one by one (`UnlocksSkill` in DT_Stages).

## 4. Score, combo, style, hit-stop

- **Combo**: +1 per kill (and parry), resets after **3.4 s** without one, or when hit.
- **Kill score** = enemy `Score` × max(1, combo) × difficulty `ScoreMult` × mode mult (×2 in a blackout).
- **Style rank** D C B A S SS SSS at style points 0 / 90 / 200 / 340 / 500 / 680 / 860 (max 1000).
  Points: slash kill 30, chain kill 50, bounced kill 55, reflected kill 60, skill kill 40, train kill 80, parry 35,
  perfect parry 70, graze 15, dodge 12, boss hit 18, weakpoint 90, zandatsu tap 22, clash 120.
  The same action repeated is worth less: ×1.25 for a fresh one, then ×1, ×0.7, ×0.45, ×0.25 (last 6 actions).
  Drain per second: 10 + 5.5% of the current style. A hit multiplies style by 0.45.
- **Hit-stop table** (v124): hit 25 ms, crit 50 ms, kill 70 ms, perfect parry 70 ms, alterattack 70 ms, hurt 80 ms,
  boss part broken 100 ms, mini-boss execution 120 ms, Overdrive 120 ms, boss kill 200 ms + 1.8 s slow-mo at ×0.25.
- **WIPEOUT**: the kill that clears a stage freezes the frame for a moment (v123).

## 5. Enemies

All numbers at base (DT_Enemies); speed × difficulty `EnemySpeed` × (0.85 + 0.3 × skill). Fire timers × difficulty `FireRate`.

| Enemy | Behavior |
|---|---|
| DRONE / MINI | flies at you weaving ±0.45 rad; touching you hurts and kills it |
| SNIPER | keeps 190–320 px away, strafes; every 2.2 s: 0.7 s red aim line, then a fast shot (420 px/s) |
| BRUTE | walks at you with a **front shield** (±1.15 rad): a plain dash bounces off; break it with a bounce, a perfect parry, heat 75+, Overdrive, grapple or the spear. From v126 a brute guards the nearest sniper (stands between it and you) until you come within 160 px |
| BOMBER | flies to you, lights a 0.8 s fuse within 110 px, explodes (90 px, hurts you and enemies) |
| WEAVER | orbits at 200 px, every 2.4 s a 3-shot fan (290 px/s) |
| PHANTOM | drifts, fades out (0.35 s), reappears 120–170 px from you (v126: behind you), then lunges at 520 px/s |
| SPLITTER | splits into two MINIs on death |
| WARDEN | keeps 210–300 px, every 3.5 s gives a bubble shield to the nearest enemy (blue link), slow big shots every 3 s |
| COURIER | (objective) flees, rings of 6 shots every 1.6 s; when hit it blinks to the far corner |
| TREASURE | flees; escapes after its timer (8 s) — catch it for a jackpot |
| MEDIC | keeps 170–280 px, every 2.6 s heals the most hurt nearby enemy (35% HP) and gives it a bubble |
| MIMIC | copies your dash 0.45 s later in the same direction at 1100 px/s |
| MINER | circles at 250 px, drops a proximity mine every 3.4 s |
| MIRROR | a mirror arc orbits it (1.5 rad/s): dashing into the arc bounces you off like a rail (counts as bounced) |
| CLONE | (Kage's shadow) 0.55 s wind-up, then a 1100 px/s dash |
| DUMMY | training post |
| ENFORCER (mini-boss) | front shield, 0.75 s wind-up then a 640 px/s charge; hitting a wall stuns it 1.5 s, drops the shield and fires a 10-shot ring |
| SPIDER TANK (mini-boss) | keeps 200–300 px, 5-shot fans every 1.7 s, two mines every 4.5 s |
| VOID WRAITH (mini-boss) | spiral shots every 0.55 s, then fades and blinks next to you with an 8-shot ring |
| DIVER | drops from the sky; out of reach while high (`alt > .35`), shadow marks the landing |

**Elites**: HP × 2.5 + 1, radius ×1.2, speed ×1.12, score and coins ×3, a bubble shield, and one affix:
1 SWIFT (speed ×1.45), 2 STORM (leaves a lightning strike where it dies), 3 SPLIT (splits into two minis),
4 REGEN (bubble comes back every 4 s), 5 THORNS (a plain dash into it hurts you; bounce or Overdrive is safe).
**Bubble shield**: absorbs one hit of any kind ("SHIELD POP"). **Hit reaction**: 16 px knock-back, flash.
**Mini-boss death = EXECUTION**: 120 ms hit-stop, cross cut, shield pickup.

### 5.1 Attack tokens (v123)
Only a few enemies may wind up an attack at the same time: **2 on ROOKIE and while a boss is up, 3 on RONIN and
SAMURAI, 4 above**. The others keep moving and wait. Mini-bosses and bosses never wait. This keeps crowds readable —
implement it in the Director as a token pool that an enemy must take before its telegraph state.

## 6. The Director (spawning)

- Live cap = min(20, stage `MaxAlive` + round(2 × skill)) (+4 in time attack and race).
- Spawn timer = stage `SpawnInterval` / (difficulty `SpawnRate` × (0.75 + 0.5 × skill)). Type by `SpawnPool` weights.
  New enemies enter from above or below the view at a random x, with a 0.45 s pop-in (no attacks while spawning).
- Elite chance = stage `EliteChance` + difficulty `EliteChance` (never in chapter 1).
- **Skill estimate** (dynamic difficulty) starts at 0.5, clamped to the difficulty's `DDAMin..DDAMax`:
  +0.015 per kill, +0.03 per perfect parry, −0.06 per hit taken (−0.12 on ROOKIE).
- **Designed waves**: announced set pieces every 11–15 s in kill/survive/defend/hack/nodes stages and arcade modes.
- **Mini-boss** enters when the stage is about half done (New Game+ and later chapters).
- **Random events** (arcade, every 14–22 s): BLACKOUT (dark, score ×2, 9 s), TREASURE drone, DATA SURGE (double
  credits, 10 s), EMP STORM (circles that strike 1.3 s after they appear, 8 s).
- **Roof hazards** (v125, one per chapter from chapter 3, and odd cars from car 3 in the endless run):
  SHOCK RAILS (two bands flicker, then run live — stand off them; enemies on them burn),
  LASER GATES (a gate sweeps down the roof every 10 s — dash through it, never walk into it),
  SCANNERS (drones sweep a cone — stay in it and they call two more enemies; dash into one to break it).
  Boss fights keep a clear roof.

## 7. Bosses

### 7.1 The boss framework (all bosses)
- Enter from the top (2.2 s intro, 2.6 s camera freeze with name card). HP = `BaseHP` × difficulty `BossHP` ×
  (1 + 0.35 × (level − 1)) (× 1.3 New Game+). Parts: `PartBaseHP` × difficulty `BossHP` × (1 + 0.25 × (level − 1)).
- **Parts** (cannons, heads, drums, wings…): while any part lives the body takes reduced damage (`bodyMul` 0.3–0.45)
  or is fully shielded. Breaking one drops a green weapon core (pick it up = a boss cannon for a few seconds).
- **Weakpoint**: a gold arc circles the body (1.1 rad/s, 1.6 in phase 2+). A dash hitting within ±0.85 rad of it
  does ×3 damage and **staggers** the boss for 2 s (then 3.5 s cooldown). While staggered every hit does ×1.25,
  and **ZANDATSU**: tapping the boss lands up to 8 quick cuts (0.42 × blade damage each, +150 score, +1 combo).
- Body contact hurts outside a dash. Every telegraphed attack plays a chime and a red ring/line first.
- **Phases** at about 65% and 33% HP for most bosses (see table); a new phase shows a banner and tints the light.
  A failed fight can resume from the last phase (checkpoint).
- Death: 2.2 s kill-cam with explosions, 200 ms hit-stop, 1.8 s slow-mo, 40 coins, +5000 × level score, +40 Overdrive.

### 7.2 The 17 bosses (measured at RONIN, level 1)
`HP` = with RONIN's ×1.15. Bullets/s = new enemy shots per second in phase 1 / 2 / 3 with the hero standing still.

| Boss | HP | Body r | Parts | Phase 2 / 3 at | Bullets/s | What it does |
|---|---|---|---|---|---|---|
| WARDEN MK-II | 138 | 44 | missile pod, plasma cannon | 50% / – | 3.5 / 8.2 | plasma shots and missiles; STOMP: a target circle under you, it jumps there, 120 px blast + 10-shot ring. Phase 2 OVERCLOCK: everything 28% faster |
| HYDRA CARRIER | 115 | 56 | left head, laser head, hangar head | all heads broken | 1.6 / 25 | shielded until all three heads are broken (gun spread, sweeping laser, drone hangar); then the core is exposed and fires dense patterns |
| KAGE | 92 | 21 | – | 58% / 30% | 0.4 / 0.6 / 2 | a ronin who **blocks from the front**; stalks, red aim line, dashes. Dash INTO his dash = CLASH (1.7 s stun). Shadow clones later |
| SHOGUN.EXE | 276 | 50 | firewall nodes (phase 2) | 66% / 33% | 10.6 / 9.9 / 13.3 | spinning spokes of fire, bursts; phase 2 three firewall nodes shield the core; phase 3 the roof narrows and the spokes multiply |
| RAIJIN.SYS | 299 | 46 | 6 thunder drums | 58% / 30% | 2.4 / 10.4 / 11.6 | drums orbit and call lightning on you (body ×0.4 while they live); phase 2 lightning curtains sweep the roof; phase 3 lightning dashes leave strikes |
| REN.NULL | 265 | 20 | – | 65% / 30% | 1.2 / 1.4 / 1.4 | your own combat data: fights like you (aim line, dash, front guard, open after a dash, clash). Phase 2 paired dashes with echoes; phase 3 three-dash chains, narrow roof, mines |
| LEVIATHAN | 437 | 30 | 6 hull plates | 60% / 30% | 3.8 / 5.1 / 6 | serpent mech: broadsides from the plates, lunges along a red line; phase 2 dives under the roof and breaches at a marked circle; phase 3 double lunges, spiral broadsides |
| BENKEI.SYS | 391 | 40 | 4 bells | by bells | 7.3 | sealed body; ring the 4 bells **in order** (the lit one is next) to open the seal; a wrong bell fires back and resets. Naginata sweeps a red sector. Phase 2 bells toll on their own; phase 3 double sweeps, new order every time |
| KUROGANE PRIME | 713 | 52 | 2 arm cannons | 65% / 33% | 5.6 / 4.5 / 5.4 | aimed bursts from the arms, rings and stomps; phase 2 ZERO HOUR: two clock hands sweep the roof + lightning; phase 3 LAST ORDER: blade rain on red lines |
| VALKYRIE.SYS | 644 | 34 | 2 blade wings | 65% / 33% | 1.5 / 0.4 / 3.6 | feather fans; SPEAR DIVE along a red line (hits a rail = stunned, weakpoint open); phase 2 orbital lance columns; phase 3 double dives and feather rings |
| CHIMERA.OS | 736 | 40 | hydra head, kage mask, shogun crown | 65% / 33% | 2.2 / 1.9 / 3.1 | three old bosses as heads (spirals, shadow clones, firewall bars); each broken head removes its attack; phase 2 blinks; phase 3 decaying roof circles |
| DEUS EX KUROGANE | 1035 | 46 | 4 halo nodes | 65% / 33% | 3.4 / 1.9 / 5 | JUDGEMENT dashes along a red line (clash it head-on); phase 2 the roof breaks inward + two turning beams; phase 3 code rain columns |
| ORYU.EXE | 736 | 30 | 3 cable cores | 65% / 33% | 3.4 / 4.9 / 7 | data-cable serpent, body hurts to touch; venom fans; phase 2 a closing ring around you; phase 3 the tail becomes a second serpent |
| TENKAI.SYS | 805 | 34 | 4 mirror panels | 65% / 33% | 1.2 / 4.1 / 11.9 | a great eye; SOLAR LANCE beams along thin red lines; phase 2 prism rain columns with gaps; phase 3 SUPERNOVA rings, two lances |
| IZANAMI | 943 | 38 | hand of life, hand of death | 65% / 33% | 3.9 / 4.9 / 16.2 | petal fans; the life hand creates drones, the death hand slams where you stand; phase 2 two Yomi gates spit homing shots; phase 3 twin light spirals |
| HYAKKI | 1035 | 44 | 3 spirit lanterns | 65% / 33% | 2.9 / 4.3 / 7.9 | a lantern ox-cart: rolls, marks a lane and charges down it; phase 2 yokai phantoms + wheel of fire; phase 3 blood moon, dark roof |
| OTAKEMARU (THE ONI KING) | 1127 | 58 | left fist, right fist | 65% / 33% | 0.4 / 0.5 / 0.5 | a giant oni: the fists rise over a marked spot and slam (rock shards), roars, falling rocks (body ×0.3 while a fist lives) |

The EX chapter re-uses SHOGUN, PRIME and GENESIS at a higher level. Boss rush runs the first five in order.

## 8. Story, modes and the run structure

All story text is in `Data/Story`: the speakers (`DT_Characters`), every line of the prologue and of each stage's before and after scenes (`DT_Dialogue`, rows `<StageId>_pre_NN` / `<StageId>_post_NN`), and the comic panels shown between chapters (`DT_ComicPanels`). The text is in the `ST_Story` String Table, with he, ar and ru in the PO files.

- **24 chapters, 85 stages** (DT_Chapters, DT_Stages). Chapter 1–4 = act I (ends with SHOGUN.EXE), 5–6 bonus,
  then acts II–VII, a SECRETS chapter (EX I–III). Stage objectives:
  `kill` N, `survive` S seconds, `boss`, `hack` N terminals (stand in the circle), `defend` a node for S s (node HP),
  `courier` (catch the courier before S s), `nodes` (destroy N nodes), `collect` N items, `escort` a cart for S s,
  `reflect` (only reflected shots hurt enemies), `gauntlet` (mini-bosses in a row), `combo` (reach a combo of N),
  boss chains (several bosses at a fraction of their HP).
  Modifiers: `dark` (limited light), `storm` (lightning circles), `reflectOnly`, `superhot` (time moves when you move).
- **Stars**: 1–3 per stage (clear, no hit / under a time, etc.). Stars unlock heroes and talents.
- **Arcade**: Maglev Run (endless), Boss Rush, Boss Arena, Tower (rogue-lite floors), Highway chase, Time Attack,
  Mayhem (×1.3 speed, ×2 score, half cooldowns), Daily (two modifiers + a daily blade, seeded by the date),
  Weekly (a rule + a blade, seeded by the week), Puzzles, Dojo (training, no damage), level editor, live race/raid.
- **Maglev Run**: cars of 10 kills; every 3rd car is a boss car; between cars a fork offers two route cars (DT_Routes):
  STANDARD, ELITE (mini-boss, double bonus), BLACK MARKET (spend run credits, DT_RouteShop), REPAIR, MYSTERY,
  CURSED (all hazards, more elites, a hammer), CARGO (crack three guarded pods). Enemy HP +6% per car.
  After each car an **upgrade card** pick (DT_Upgrades: perks, legends, elements, hammers; DT_Synergies: synergies and duos).
- **Contracts** (heat): optional handicaps for more reward — OVERCLOCKED (enemies +20% speed, heat 1), ELITE GUARD
  (+15% elites, 1), HOT BLADE (heat ×1.5, 1), ARMORED (enemies +40% HP, bosses +25%, 2), BULLET HELL (fire ×1.35,
  shot speed ×1.15, 2), NO PERFECT PARRY (2), SLOW RECHARGE (charges ×1.3 slower, 2), GLASS BODY (1 shield, 3),
  BLADE ONLY (no skills, 3).

## 9. Weapons

37 blades (DT_Weapons) in 8 families. The family decides the swing animation and the **alterattack** (v124: swap to
your second blade within 0.5 s of a hit or 0.7 s of a perfect parry and the incoming blade unleashes its family move):
`arc` cut line · `heavy` quake · `twin` flurry · `reach` lance · `sweep` reaping arc · `fist` uppercut ·
`ranged` volley · `fan` gale. Signature behaviors by blade (unlocked at mastery 2), for example: KUNAI throws a fan
of knives each dash; WHIP cracks an arc when the dash ends; DOMINATOR sprays pellets at the dash end; NODACHI cuts a
full circle at the dash end; SCYTHE pulls enemies within 240 px into the cut; SPEAR/DRILL pierce shields and bubbles;
HAMMER (or the RICOCHET perk) makes wall bounces blast 160 px; FISTS launch enemies (wall slam damage);
SOVEREIGN DAGGERS store shadows from kills and release them in Overdrive; CHAKRAM is thrown and returns.
**Mastery** (kills with the blade, DT_MasteryLevels: 60 / 200 / 500 / 1200): L1 +5% damage, L2 signature, L3 +8% crit,
L4 +1 charge. **Hero mastery** level 4 adds a hero burst on Overdrive.

## 10. Economy and progression

- **Credits** drop as coins: each enemy drops `Coins` coins worth 2 credits each (× difficulty `CreditMult`,
  × perks/talents); bosses drop 40 coins worth 3. Coins fly to you inside the magnet radius, or after 6 s anyway.
  End of run bonus = score / 400 × `CreditMult`. Achievements pay their `Reward`.
- **Cores**: the second currency (forge, evolution).
- **Crates** (DT_Crates, no real money): BASIC 600, NEON 1500, LIMITED 3000 credits. Odds per tier
  (common/rare/epic/legendary/mythic), e.g. NEON 52 / 28 / 14 / 5 / 1 %. **Pity**: a LEGENDARY+ is guaranteed after
  30 opens without one (60 for basic), a MYTHIC after 100 (300 for basic). Duplicates turn into cores.
- **Talents** (DT_Talents): at 3 / 8 / … stars choose A or B (QUICK HANDS charges +12% faster or STEADY BLADE heat
  −15%, HEAD START 40 Overdrive or SCAVENGER +15% credits, …).
- **Heroes** (DT_Heroes): 101 skins on ~40 body types; most are bought, some unlocked by stars, a boss, a referral,
  an event, a season or a feat. **Pets** (DT_Pets): 19, each with a passive (KAYA pulls credits from farther away and
  barks before boss attacks, TURTLE blocks one bullet with a shell…). Pets level up.
- **Difficulties** (DT_Difficulties): ROOKIE, RONIN, SAMURAI, OVERDRIVE, SHINIGAMI — multipliers on enemy HP/speed,
  bullet speed, fire rate, spawn rate, shields, parry window, score, credits, boss HP, elites, and the DDA range.

## 11. Look and feel

- **Style**: dark navy night, saturated neon (cyan #00f2fe, magenta #ff0844, purple #b537f2, gold #ffd700), wet
  reflective train roof, rain, a city far below, anime speed lines. Toon-lit characters with emissive trims and a
  dark outline. Each chapter has a theme (DT_Themes: sky, roof, rail and building colors, rain, scroll speed).
- **Camera**: chase camera behind and above the hero (follows the dash direction smoothly), push-in on boss entry and
  death, shake on hits (0.18 hit, 0.38 crit, 0.65 hurt, 1.0 boss death), short zoom "punch" on crits and big moments.
- **VFX**: crescent slash arcs in the blade's color, afterimages above 500 px/s, sparks, rings, slice-in-half deaths,
  damage numbers (×100 shown), gold Overdrive cut-in, boss phase banners and edge tint in the boss color.
- **Audio**: 48 SFX + 24 recorded samples, a procedural soundtrack with ~60 tracks whose intensity follows the fight
  (1 normal, 2 boss or style B+, 3 Overdrive / boss phase 3 / style S+); the key shifts up with the style rank.
  Comms voice lines ("Chain", "Overdrive", "Boss destroyed"…). Rain is silent by design.
- **Accessibility**: assist mode (slower game ×0.7–1, extra shields), color-blind enemy palette, reduced motion
  (no shake/flash), left-hand layout, adjustable HUD, four languages (EN, HE, AR, RU — two are right-to-left).

## 12. What the web build has that the port can skip at first
Replays and ghost runs (they rely on the bit-exact fixed step), the level editor, live race/raid (WebRTC), QR
sharing, offline service worker, store/payments stubs, the 2D canvas renderer and the classic 3D mode.
