# WEAPONS — 3D models for all 37 blades

Give Gemini the MASTER PROMPT first, then one WEAPON PROMPT at a time.

## MASTER PROMPT (paste once)

```
You are the weapon designer of OVERDRIVE: CYBER SLASH. I will send you one weapon at a time. For each create a WEAPON SHEET image: the weapon from the side and from the front edge, plus a close-up of the grip and of the glowing edge, plain neutral grey background, no hands, no text.

STYLE BIBLE — OVERDRIVE: CYBER SLASH (apply to everything)
- Setting: Neo-Edo, a neon cyberpunk Japan. Fights happen on the roof of a speeding maglev train at night.
- Look: stylized anime-cyberpunk 3D, cel-shaded friendly (think a premium anime action game), NOT photoreal, NOT blocky, NOT low-effort primitives.
- Materials: dark, matte, saturated base armor/cloth + thin glowing neon lines (emissive) in the character's two colors. Glow lives on trims, visors, seams, blade edges — never the whole body.
- Readability: the camera is above and behind the player, objects are small on a phone screen. Use big, clear silhouette shapes (horns, hats, wings, shields, tails), strong color blocking, high contrast between body and neon trim.
- Proportions: heroic anime (about 7.5 heads tall for humans), slightly larger hands, feet and head than realistic for readability.

TECHNICAL SPEC — weapon
- File: .glb, one per weapon, named <id>.glb (two-piece weapons: <id>.glb for one piece; the game mirrors it).
- The GRIP (where the hand holds it) at the origin (0,0,0); the blade/tip points along +Y; the cutting edge faces +Z.
- Real scale in meters (katana about 1.0 m; nodachi 1.6 m; spear 2.0 m; daggers 0.4 m).
- 1,000–5,000 triangles, base color + EMISSIVE (the glowing edge/runes) 512–1024 px, under 1 MB.
- Separate the glowing blade edge as its own material if you can (the game makes it brighter as weapon mastery grows).
```

## WEAPON PROMPTS (one at a time)

### CYBER KATANA — `katana`
```
WEAPON: CYBER KATANA  (id: katana)
Kind: a katana-type blade.
What it does in the game: Balanced. Wide crescent arc.
Glow color: #e8fbff.
Deliver: WEAPON SHEET, then katana.glb per the spec.
```

### TWIN HOLO-DAGGERS — `daggers`
```
WEAPON: TWIN HOLO-DAGGERS  (id: daggers)
Kind: a pair of short blades or claws (deliver one; the game mirrors it).
What it does in the game: 4 dash charges. High crit chance, runs hot.
Glow color: pick one that fits the name.
Deliver: WEAPON SHEET, then daggers.glb per the spec.
```

### GRAVITY HAMMER — `hammer`
```
WEAPON: GRAVITY HAMMER  (id: hammer)
Kind: a heavy two-handed weapon.
What it does in the game: Heavy hits. Wall bounces shatter armor in a shockwave.
Glow color: #ffb347.
Deliver: WEAPON SHEET, then hammer.glb per the spec.
```

### VOID CHAIN-SCYTHE — `scythe`
```
WEAPON: VOID CHAIN-SCYTHE  (id: scythe)
Kind: a chain or sweeping weapon.
What it does in the game: Pulls nearby enemies into your slash path.
Glow color: #b537f2.
Deliver: WEAPON SHEET, then scythe.glb per the spec.
```

### SHADOW KUNAI — `kunai`
```
WEAPON: SHADOW KUNAI  (id: kunai)
Kind: a throwing/ranged weapon.
What it does in the game: Every dash also throws 3 kunai in a fan.
Glow color: #c9d6ff.
Deliver: WEAPON SHEET, then kunai.glb per the spec.
```

### CHAIN WHIP — `whip`
```
WEAPON: CHAIN WHIP  (id: whip)
Kind: a chain or sweeping weapon.
What it does in the game: When a dash ends, the chain cracks a wide arc in front of you.
Glow color: pick one that fits the name.
Deliver: WEAPON SHEET, then whip.glb per the spec.
```

### PLASMA SPEAR — `spear`
```
WEAPON: PLASMA SPEAR  (id: spear)
Kind: a long polearm/spear.
What it does in the game: Fast and long. Pierces shields, bubbles and mirrors, and never bounces back.
Glow color: #7df9ff.
Deliver: WEAPON SHEET, then spear.glb per the spec.
```

### TITAN GAUNTLETS — `fists`
```
WEAPON: TITAN GAUNTLETS  (id: fists)
Kind: gauntlets (deliver the right one; the game mirrors it).
What it does in the game: Short, heavy punches that launch enemies into walls and each other.
Glow color: #ffd23f.
Deliver: WEAPON SHEET, then fists.glb per the spec.
```

### SOVEREIGN DAGGERS — `monarch`
```
WEAPON: SOVEREIGN DAGGERS  (id: monarch)
Kind: a pair of short blades or claws (deliver one; the game mirrors it).
What it does in the game: Twin curved shadow daggers. Kills store shadows; Overdrive releases them as a hunting swarm.
Glow color: #9b5bff.
Deliver: WEAPON SHEET, then monarch.glb per the spec.
```

### DOMINATOR — `dominator`
```
WEAPON: DOMINATOR  (id: dominator)
Kind: a throwing/ranged weapon.
What it does in the game: A blade with a plasma barrel. Every dash ends in a point-blank spray of pellets.
Glow color: #ff9a3d.
Deliver: WEAPON SHEET, then dominator.glb per the spec.
```

### STORM NODACHI — `nodachi`
```
WEAPON: STORM NODACHI  (id: nodachi)
Kind: a heavy two-handed weapon.
What it does in the game: A huge two-handed blade. When a dash ends, it cuts a full circle around you.
Glow color: #9fe8ff.
Deliver: WEAPON SHEET, then nodachi.glb per the spec.
```

### NEON CHAKRAM — `chakram`
```
WEAPON: NEON CHAKRAM  (id: chakram)
Kind: a throwing/ranged weapon.
What it does in the game: Every dash throws a bladed ring that flies out and comes back, cutting everything both ways.
Glow color: #ff4fd8.
Deliver: WEAPON SHEET, then chakram.glb per the spec.
```

### STEEL FAN — `tessen`
```
WEAPON: STEEL FAN  (id: tessen)
Kind: a folding war fan.
What it does in the game: A folding war fan. A wider perfect-parry window, and parried shots split into three.
Glow color: #bff3ff.
Deliver: WEAPON SHEET, then tessen.glb per the spec.
```

### TITAN CLEAVER — `cleaver`
```
WEAPON: TITAN CLEAVER  (id: cleaver)
Kind: a heavy two-handed weapon.
What it does in the game: A slab of raw iron as tall as you. Every hit cleaves the enemies around the target too.
Glow color: #ff9a3d.
Deliver: WEAPON SHEET, then cleaver.glb per the spec.
```

### THUNDER FANG — `thunder`
```
WEAPON: THUNDER FANG  (id: thunder)
Kind: a katana-type blade.
What it does in the game: A lightning katana. Every hit jumps as lightning to two more enemies.
Glow color: #ffe14d.
Deliver: WEAPON SHEET, then thunder.glb per the spec.
```

### ZERO-CUT — `zerocut`
```
WEAPON: ZERO-CUT  (id: zerocut)
Kind: a katana-type blade.
What it does in the game: The delayed cut. When a dash ends, the whole path you ran is cut a beat later.
Glow color: #ffffff.
Deliver: WEAPON SHEET, then zerocut.glb per the spec.
```

### NYOI STAFF — `staff`
```
WEAPON: NYOI STAFF  (id: staff)
Kind: a long polearm/spear.
What it does in the game: A red-and-gold war staff. When a dash ends it shoots out far ahead and knocks a whole line of enemies away.
Glow color: #ffd23f.
Deliver: WEAPON SHEET, then staff.glb per the spec.
```

### MONO-WIRE — `monowire`
```
WEAPON: MONO-WIRE  (id: monowire)
Kind: a chain or sweeping weapon.
What it does in the game: A monofilament wire from a street-samurai implant. It stays strung along your dash and cuts anything that crosses it.
Glow color: #7df9ff.
Deliver: WEAPON SHEET, then monowire.glb per the spec.
```

### SPIRAL DRILL — `drill`
```
WEAPON: SPIRAL DRILL  (id: drill)
Kind: a long polearm/spear.
What it does in the game: A mecha drill arm. It pierces like the spear, and every enemy it drills through in one dash makes it hit harder.
Glow color: #3dff9a.
Deliver: WEAPON SHEET, then drill.glb per the spec.
```

### SPIRIT BOW — `bow`
```
WEAPON: SPIRIT BOW  (id: bow)
Kind: a throwing/ranged weapon.
What it does in the game: A bow of light. When a dash ends, a piercing arrow flies at the nearest enemy.
Glow color: #7dff9a.
Deliver: WEAPON SHEET, then bow.glb per the spec.
```

### BEAST CLAWS — `claws`
```
WEAPON: BEAST CLAWS  (id: claws)
Kind: a pair of short blades or claws (deliver one; the game mirrors it).
What it does in the game: Four dash charges and very fast claws. Every hit makes the enemy bleed.
Glow color: #ff2a4a.
Deliver: WEAPON SHEET, then claws.glb per the spec.
```

### SINGULARITY GLAIVE — `glaive`
```
WEAPON: SINGULARITY GLAIVE  (id: glaive)
Kind: a long polearm/spear.
What it does in the game: Where a dash ends it leaves a small black hole that pulls enemies in, then collapses.
Glow color: #b48cff.
Deliver: WEAPON SHEET, then glaive.glb per the spec.
```

### PHOENIX BLADE — `phoenix`
```
WEAPON: PHOENIX BLADE  (id: phoenix)
Kind: a katana-type blade.
What it does in the game: A blade of living fire. Every dash leaves burning ground behind it.
Glow color: #ff6a00.
Deliver: WEAPON SHEET, then phoenix.glb per the spec.
```

### PHOTON SABER — `beamsaber`
```
WEAPON: PHOTON SABER  (id: beamsaber)
Kind: a katana-type blade.
What it does in the game: A beam sword. Every dash also throws a crescent sword beam ahead of you.
Glow color: #ff3df0.
Deliver: WEAPON SHEET, then beamsaber.glb per the spec.
```

### CRYO KATANA — `cryo`
```
WEAPON: CRYO KATANA  (id: cryo)
Kind: a katana-type blade.
What it does in the game: A katana colder than space. Every hit freezes the enemy for a moment.
Glow color: #bff4ff.
Deliver: WEAPON SHEET, then cryo.glb per the spec.
```

### MURAMASA.EXE — `muramasa`
```
WEAPON: MURAMASA.EXE  (id: muramasa)
Kind: a katana-type blade.
What it does in the game: Cursed blade. Every kill feeds Overdrive. Story reward.
Glow color: #ff0844.
Deliver: WEAPON SHEET, then muramasa.glb per the spec.
```

### SOLAR LANCE — `solarlance`
```
WEAPON: SOLAR LANCE  (id: solarlance)
Kind: a long polearm/spear.
What it does in the game: A spear of sunlight. When a dash ends, light falls from the sky on the three nearest enemies.
Glow color: #ffd23f.
Deliver: WEAPON SHEET, then solarlance.glb per the spec.
```

### MIRROR TWINBLADES — `mirrorblade`
```
WEAPON: MIRROR TWINBLADES  (id: mirrorblade)
Kind: a pair of short blades or claws (deliver one; the game mirrors it).
What it does in the game: Two mirrored daggers. Every dash also cuts the same distance behind you.
Glow color: #bfe8ff.
Deliver: WEAPON SHEET, then mirrorblade.glb per the spec.
```

### ECLIPSE FANG — `eclipse`
```
WEAPON: ECLIPSE FANG  (id: eclipse)
Kind: a heavy two-handed weapon.
What it does in the game: A long blade forged in a solar eclipse. Limited crate only.
Glow color: #ffb000.
Deliver: WEAPON SHEET, then eclipse.glb per the spec.
```

### NOVA GAUNTLETS — `nova`
```
WEAPON: NOVA GAUNTLETS  (id: nova)
Kind: gauntlets (deliver the right one; the game mirrors it).
What it does in the game: Star-core fists. Every hit bursts into a nova that hits the enemies around it; every 4th hit stuns them.
Glow color: #ffb000.
Deliver: WEAPON SHEET, then nova.glb per the spec.
```

### SERPENT CHAIN — `serpent`
```
WEAPON: SERPENT CHAIN  (id: serpent)
Kind: a chain or sweeping weapon.
What it does in the game: A living chain with a viper head. Hits poison, and when a dash ends the chain lashes all around you.
Glow color: #5dff7a.
Deliver: WEAPON SHEET, then serpent.glb per the spec.
```

### CHRONO EDGE — `chrono`
```
WEAPON: CHRONO EDGE  (id: chrono)
Kind: a katana-type blade.
What it does in the game: A blade cut from stopped time. Every 3rd dash ends in a time field that freezes and cuts everything inside.
Glow color: #7df9ff.
Deliver: WEAPON SHEET, then chrono.glb per the spec.
```

### STORM CALLER — `stormfang`
```
WEAPON: STORM CALLER  (id: stormfang)
Kind: a long polearm/spear.
What it does in the game: A spear that hums with lightning. Limited crate only.
Glow color: #7df9ff.
Deliver: WEAPON SHEET, then stormfang.glb per the spec.
```

### WORLD-EATER — `worldeater`
```
WEAPON: WORLD-EATER  (id: worldeater)
Kind: a heavy two-handed weapon.
What it does in the game: A relic cleaver rebuilt from the World Boss. Restore three broken pieces.
Glow color: #ff2b5e.
Deliver: WEAPON SHEET, then worldeater.glb per the spec.
```

### PLASMA ODACHI — `plasma_odachi`
```
WEAPON: PLASMA ODACHI  (id: plasma_odachi)
Kind: a heavy two-handed weapon.
What it does in the game: Colossal neon greatsword. Every dash launches a twin plasma wave that slices foes and melts bullets.
Glow color: pick one that fits the name.
Deliver: WEAPON SHEET, then plasma_odachi.glb per the spec.
```

### CYBER KUSARIGAMA — `cyber_kusari`
```
WEAPON: CYBER KUSARIGAMA  (id: cyber_kusari)
Kind: a chain or sweeping weapon.
What it does in the game: Weighted neon chain-sickle. Kills pull nearby enemies inward and arc lightning to the nearest target.
Glow color: pick one that fits the name.
Deliver: WEAPON SHEET, then cyber_kusari.glb per the spec.
```

### CHRONO GLAIVE — `chrono_glaive`
```
WEAPON: CHRONO GLAIVE  (id: chrono_glaive)
Kind: a long polearm/spear.
What it does in the game: Temporal twin-blade polearm. Wall ricochets drop a stasis field that slows enemies and bullets.
Glow color: pick one that fits the name.
Deliver: WEAPON SHEET, then chrono_glaive.glb per the spec.
```
