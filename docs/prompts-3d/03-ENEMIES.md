# ENEMIES — 3D models for every regular enemy and mini-boss

Give Gemini the MASTER PROMPT first, then one ENEMY PROMPT at a time.

## MASTER PROMPT (paste once)

```
You are the enemy designer of OVERDRIVE: CYBER SLASH. Enemies are Kurogane corporation security machines and soldiers on a speeding maglev train at night. I will send you one enemy at a time. For each create a CONCEPT SHEET image: front, side and back views, plain neutral grey background, even lighting, no text (humanoids in a strict T-pose). Each enemy type has ONE signature neon color and a silhouette that is instantly recognizable from above at a small size, and must look dangerous but readable.

STYLE BIBLE — OVERDRIVE: CYBER SLASH (apply to everything)
- Setting: Neo-Edo, a neon cyberpunk Japan. Fights happen on the roof of a speeding maglev train at night.
- Look: stylized anime-cyberpunk 3D, cel-shaded friendly (think a premium anime action game), NOT photoreal, NOT blocky, NOT low-effort primitives.
- Materials: dark, matte, saturated base armor/cloth + thin glowing neon lines (emissive) in the character's two colors. Glow lives on trims, visors, seams, blade edges — never the whole body.
- Readability: the camera is above and behind the player, objects are small on a phone screen. Use big, clear silhouette shapes (horns, hats, wings, shields, tails), strong color blocking, high contrast between body and neon trim.
- Proportions: heroic anime (about 7.5 heads tall for humans), slightly larger hands, feet and head than realistic for readability.

TECHNICAL SPEC — humanoid (heroes, humanoid enemies, humanoid bosses)
- File: .glb (glTF 2.0 binary). One file per character, named exactly <id>.glb.
- Pose: strict T-pose (arms straight out to the sides, palms down, legs straight, feet shoulder width).
- Orientation and scale: Y is up, character faces +Z, feet on the ground at the origin (0,0,0), real-world scale in meters (heroes 1.75–1.85 m tall unless stated).
- Skeleton: standard Mixamo humanoid skeleton (bone names mixamorig:Hips, mixamorig:Spine, mixamorig:Spine1, mixamorig:Spine2, mixamorig:Neck, mixamorig:Head, mixamorig:LeftShoulder, mixamorig:LeftArm, mixamorig:LeftForeArm, mixamorig:LeftHand, the same for Right, mixamorig:LeftUpLeg, mixamorig:LeftLeg, mixamorig:LeftFoot, mixamorig:LeftToeBase, the same for Right). The easiest way: upload the mesh to Mixamo (free) and let it auto-rig, then download "T-pose, with skin", no animation.
- Animations: NOT needed — the game already has the animations (idle, walk, run, dash, sword combos, parry, hit, victory) and retargets them onto this skeleton.
- Budget: 8,000–20,000 triangles. One material if possible. Textures 1024 or 2048 px: base color + EMISSIVE map (the neon lines) + optional normal map. Under 3 MB per file.
- Weapons are separate files (do not model a weapon in the hands) unless the item says otherwise. Hats, masks, horns, wings, tails, capes and long hair ARE part of the character mesh.
- No ground plane, no lights, no camera, no background in the file.

TECHNICAL SPEC — non-humanoid (machines, serpents, drones, carts, floating parts)
- File: .glb (glTF 2.0 binary). Deliver EACH MOVING PART AS ITS OWN FILE (or as separately named meshes inside one file): the game moves, spins, orbits and breaks these parts in code, so they must be separate. Names are given per item (for example raijin_body.glb, raijin_drum.glb).
- No skeleton or animation needed for parts (the game animates them). If a part has a natural loop (wings flapping, jaw opening, wheels turning), you MAY add one baked animation, named exactly as given.
- Orientation and scale: Y up, the front faces +Z, the pivot (origin) at the point it rotates around or attaches at (given per part), meters.
- Budget: main body 10,000–30,000 triangles; each repeated part 500–4,000 triangles. Base color + EMISSIVE (neon) maps, 1024–2048 px. Under 5 MB per boss in total.
- No ground plane, no lights, no camera, no background.
```

## WORKFLOW

```
HOW TO USE THIS PROMPT
Step 1 (Gemini, image): paste the MASTER PROMPT once, then one ITEM PROMPT at a time. Ask Gemini for the CONCEPT SHEET image described in the item.
Step 2 (image to 3D): upload the front view of the sheet (or the whole sheet) to an image-to-3D tool that exports GLB with textures (for example Meshy, Tripo, Hunyuan3D or Rodin). Use the TECHNICAL SPEC as the settings.
Step 3 (rig, humanoids only): Mixamo auto-rig, download T-pose with skin (FBX or GLB, both are fine).
Do NOT ask Gemini to write code that builds the model from boxes and cylinders: that gives toy figures that look worse than the game has now.
```

## ENEMY PROMPTS (one at a time)

### DRONE — `drone`
```
ENEMY: DRONE  (id: drone)
Signature color: #ff3b5c.
Design: A small hovering attack drone with four blade-legs and a red eye; quick, darting.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- drone.glb — the body (pivot: center).
- drone_leg.glb — one blade-leg (pivot: its joint), used four times (they fly off on death).
```

### SNIPER — `sniper`
```
ENEMY: SNIPER  (id: sniper)
Signature color: #ff9a00.
Design: A hooded corporate sniper in a long coat with a glowing orange scope over one eye and a long rail rifle; keeps its distance and aims for 0.7 s (the scope glows brighter) before it fires.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- sniper.glb — humanoid, Mixamo skeleton, T-pose.
- sniper_rifle.glb — the rail rifle (grip at the origin, barrel along +Z).
```

### BRUTE — `brute`
```
ENEMY: BRUTE  (id: brute)
Signature color: #00ff88.
Design: A big armored riot enforcer with a heavy FRONT SHIELD (green neon edge); slow, blocks from the front, must be hit from behind or after a rail bounce.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- brute.glb — humanoid, Mixamo skeleton, T-pose, bulky (2.2 m).
- brute_shield.glb — the riot tower shield (pivot: its grip).
```

### BOMBER — `bomber`
```
ENEMY: BOMBER  (id: bomber)
Signature color: #ff5500.
Design: A round rolling/flying bomb drone with a burning fuse light on top that blinks faster before it blows.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- bomber.glb — the bomb (pivot: center).
```

### WEAVER — `weaver`
```
ENEMY: WEAVER  (id: weaver)
Signature color: #c45bff.
Design: A circling violet caster drone with three emitter prongs that fires a three-shot fan.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- weaver.glb — the body (pivot: center).
```

### PHANTOM — `phantom`
```
ENEMY: PHANTOM  (id: phantom)
Signature color: #7df9ff.
Design: A translucent cyan assassin in a hooded cloak with a glowing visor; shimmers, fades out, blinks in behind you and dashes.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- phantom.glb — humanoid, Mixamo skeleton, T-pose (materials allow transparency).
```

### SPLITTER — `splitter`
```
ENEMY: SPLITTER  (id: splitter)
Signature color: #ffd23f.
Design: A chunky yellow blob-machine made of locked segments that splits into small MINIS when destroyed.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- splitter.glb — the body (pivot: center).
- mini.glb — the small piece it splits into.
```

### WARDEN — `warden`
```
ENEMY: WARDEN  (id: warden)
Signature color: #4d7cff.
Design: A support unit (blue) with a tall antenna staff that projects a shield beam onto other enemies.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- warden_unit.glb — the unit (pivot: ground center).
```

### COURIER — `courier`
```
ENEMY: COURIER  (id: courier)
Signature color: #ffd700.
Design: A fast gold data courier carrying a glowing case; runs away and fires rings of shots.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- courier.glb — humanoid, Mixamo skeleton, T-pose.
- courier_case.glb — the data case.
```

### TREASURE DRONE — `treasure`
```
ENEMY: TREASURE DRONE  (id: treasure)
Signature color: #ffd700.
Design: A small gold treasure drone that flees and escapes if you are slow; shiny, coin-like details.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- treasure.glb — the drone (pivot: center).
```

### DUMMY — `dummy`
```
ENEMY: DUMMY  (id: dummy)
Signature color: #d9b46a.
Design: A training post for the dojo: a wooden-and-steel practice dummy on a stand, with a red target ring.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- dummy.glb — the post (pivot: ground center).
```

### MEDIC — `medic`
```
ENEMY: MEDIC  (id: medic)
Signature color: #5dffb4.
Design: A teal support drone with two healing beam emitters and a cross-shaped light.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- medic.glb — the drone (pivot: center).
```

### MIMIC — `mimic`
```
ENEMY: MIMIC  (id: mimic)
Signature color: #ff6ad5.
Design: A pink shape-shifter humanoid with a smooth mirrored face that copies your dash a moment later.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- mimic.glb — humanoid, Mixamo skeleton, T-pose.
```

### MINER — `miner`
```
ENEMY: MINER  (id: miner)
Signature color: #ffb000.
Design: An amber mine-laying crawler that circles at mid range and drops proximity mines.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- miner.glb — the crawler (pivot: ground center).
- mine.glb — the mine it drops.
```

### MIRROR — `mirror`
```
ENEMY: MIRROR  (id: mirror)
Signature color: #c9e6ff.
Design: A pale-blue unit with a curved MIRROR SHIELD arc orbiting it; your dash bounces off the mirror.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- mirror.glb — the unit (pivot: center).
- mirror_arc.glb — the mirror arc (pivot: the unit's center, so it can orbit).
```

### ENFORCER — `enforcer`
```
ENEMY: ENFORCER  (id: enforcer)  — MINI-BOSS
Signature color: #3dff8a.
Design: MINI-BOSS: a heavy riot mech (2.8 m) with a huge tower shield; charges in a line, a wall slam stuns it and drops the shield.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- enforcer.glb — humanoid, Mixamo skeleton, T-pose.
- enforcer_shield.glb — the tower shield (pivot: its grip).
```

### SPIDER TANK — `spider`
```
ENEMY: SPIDER TANK  (id: spider)  — MINI-BOSS
Signature color: #ff8a3d.
Design: MINI-BOSS: SPIDER TANK, a slow six-legged tank with a turret that fires bullet fans and drops mines.
Type: machine (separate parts, animated by the game).
Deliver: CONCEPT SHEET, then:
- spider_body.glb — body and turret base (pivot: center).
- spider_leg.glb — one leg (pivot: the hip joint), used six times.
- spider_turret.glb — the turret (pivot: its base).
```

### VOID WRAITH — `wraith`
```
ENEMY: VOID WRAITH  (id: wraith)  — MINI-BOSS
Signature color: #b98cff.
Design: MINI-BOSS: VOID WRAITH, a floating violet ghost-sorcerer in tattered robes with long sleeves; spiral shots, fades and blinks next to you.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- wraith.glb — floating figure; may be rigged with Mixamo or delivered static (pivot: chest center).
```

### SKY DIVER — `diver`
```
ENEMY: SKY DIVER  (id: diver)
Signature color: #ff4fd8.
Design: A sky-diver trooper who drops onto the roof from above with a compact jetpack and a glowing landing ring under the feet; red-orange visor.
Type: humanoid (Mixamo skeleton).
Deliver: CONCEPT SHEET, then:
- diver.glb — humanoid, Mixamo skeleton, T-pose.
- diver_pack.glb — the jetpack (pivot: where it mounts on the back).
```
