# HEROES — 3D models for all 101 playable characters

Give Gemini the MASTER PROMPT first, then one HERO PROMPT at a time. Attach that hero's picture from the 2d/ folder Gemini made (2d/<id>.png) as the reference image for each hero.

## MASTER PROMPT (paste once)

```
You are the lead character artist of OVERDRIVE: CYBER SLASH, a neon cyberpunk ninja action game. I will send you one hero at a time. For each hero, create a professional CHARACTER CONCEPT SHEET image for 3D modeling: the same character shown FRONT, SIDE and BACK in a strict T-pose, full body, plain neutral grey background, even flat lighting, no shadows on the background, no text, no weapon in the hands. Keep every design detail consistent between the three views. Match the attached reference picture of the hero exactly (face, hair, costume, colors), only change the pose to the T-pose.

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
```

## WORKFLOW

```
HOW TO USE THIS PROMPT
Step 1 (Gemini, image): paste the MASTER PROMPT once, then one ITEM PROMPT at a time. Ask Gemini for the CONCEPT SHEET image described in the item.
Step 2 (image to 3D): upload the front view of the sheet (or the whole sheet) to an image-to-3D tool that exports GLB with textures (for example Meshy, Tripo, Hunyuan3D or Rodin). Use the TECHNICAL SPEC as the settings.
Step 3 (rig, humanoids only): Mixamo auto-rig, download T-pose with skin (FBX or GLB, both are fine).
Do NOT ask Gemini to write code that builds the model from boxes and cylinders: that gives toy figures that look worse than the game has now.
```

## HERO PROMPTS (one at a time)

### CYBER CYAN — `cyan`
```
HERO: CYBER CYAN  (file id: cyan)
Reference picture: 2d/cyan.png (attached).
Who: The classic neon ninja.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #00f2fe (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as cyan.glb per the technical spec, rigged with the Mixamo skeleton.
```

### BLOOD NINJA — `crimson`
```
HERO: BLOOD NINJA  (file id: crimson)
Reference picture: 2d/crimson.png (attached).
Who: Red neon ninja with a gold scarf.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #ff0844 (armor/cloth accents and most neon lines), second #ffd700 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as crimson.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SOLAR FLARE — `solar`
```
HERO: SOLAR FLARE  (file id: solar)
Reference picture: 2d/solar.png (attached).
Who: Gold neon ninja with a fire scarf.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff5500 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as solar.glb per the technical spec, rigged with the Mixamo skeleton.
```

### VOID PHANTOM — `void`
```
HERO: VOID PHANTOM  (file id: void)
Reference picture: 2d/void.png (attached).
Who: Violet neon ninja with an ice scarf.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #b537f2 (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as void.glb per the technical spec, rigged with the Mixamo skeleton.
```

### VENOM MATRIX — `venom`
```
HERO: VENOM MATRIX  (file id: venom)
Reference picture: 2d/venom.png (attached).
Who: Toxic green neon ninja.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #00ff88 (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as venom.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STREET RONIN — `ronin`
```
HERO: STREET RONIN  (file id: ronin)
Reference picture: 2d/ronin.png (attached).
Who: A wandering swordsman under a wide straw hat.
Body type: street ronin: haori coat over light armor, straw-hat or topknot; sword-master frame: balanced samurai build, composed stance.
Colors: main #ffb347 (armor/cloth accents and most neon lines), second #8a1b1b (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as ronin.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON GOO — `goo`
```
HERO: NEON GOO  (file id: goo)
Reference picture: 2d/goo.png (attached).
Who: A wobbly slime monster. It bounces instead of walking.
Body type: slime/goo humanoid, glossy and translucent; sword-master frame: balanced samurai build, composed stance.
Colors: main #7dff6a (armor/cloth accents and most neon lines), second #ff4fd8 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as goo.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEKO-NIN — `neko`
```
HERO: NEKO-NIN  (file id: neko)
Reference picture: 2d/neko.png (attached).
Who: A cat ninja. Ears up, tail swishing.
Body type: cat-eared, cat-tailed agile girl in a short kimono-style suit; agile frame: slim, light armor, ready to sprint.
Colors: main #ff9ad8 (armor/cloth accents and most neon lines), second #7df9ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as neko.glb per the technical spec, rigged with the Mixamo skeleton.
```

### OOKAMI — `wolf`
```
HERO: OOKAMI  (file id: wolf)
Reference picture: 2d/wolf.png (attached).
Who: A wolf warrior with a fur mane and a bushy tail.
Body type: wolf-headed hunter with fur collar; agile frame: slim, light armor, ready to sprint.
Colors: main #ffd23f (armor/cloth accents and most neon lines), second #8fa4d8 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as wolf.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ONI BERSERKER — `oni`
```
HERO: ONI BERSERKER  (file id: oni)
Reference picture: 2d/oni.png (attached).
Who: A horned demon with a fanged war mask and spiked shoulders.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff6a3d (armor/cloth accents and most neon lines), second #3a0a10 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as oni.glb per the technical spec, rigged with the Mixamo skeleton.
```

### JARL — `viking`
```
HERO: JARL  (file id: viking)
Reference picture: 2d/viking.png (attached).
Who: A viking berserker: horned helmet, braided beard, round shield.
Body type: cyber viking with fur, braids and a horned helm; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff9a3c (armor/cloth accents and most neon lines), second #3a6ea5 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as viking.glb per the technical spec, rigged with the Mixamo skeleton.
```

### KITSUNE — `kitsune`
```
HERO: KITSUNE  (file id: kitsune)
Reference picture: 2d/kitsune.png (attached).
Who: A fox spirit with three flowing tails.
Body type: fox spirit with fox ears, fox mask and several glowing tails; agile frame: slim, light armor, ready to sprint.
Colors: main #ff8a3d (armor/cloth accents and most neon lines), second #ffffff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as kitsune.glb per the technical spec, rigged with the Mixamo skeleton.
```

### IRON PALADIN — `knight`
```
HERO: IRON PALADIN  (file id: knight)
Reference picture: 2d/knight.png (attached).
Who: A knight in a great helm with a red plume and a long cape.
Body type: cyber knight in plate armor with a helm; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #e8eef8 (armor/cloth accents and most neon lines), second #c0102e (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as knight.glb per the technical spec, rigged with the Mixamo skeleton.
```

### KARASU TENGU — `tengu`
```
HERO: KARASU TENGU  (file id: tengu)
Reference picture: 2d/tengu.png (attached).
Who: A crow warrior. Its wings spread when it dashes.
Body type: tengu with a long-nosed red mask and black wings; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #e8b030 (armor/cloth accents and most neon lines), second #2a2a3a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as tengu.glb per the technical spec, rigged with the Mixamo skeleton.
```

### MECH-07 — `mecha`
```
HERO: MECH-07  (file id: mecha)
Reference picture: 2d/mecha.png (attached).
Who: A combat robot with jet boots and a visor.
Body type: small mecha pilot suit / armored robot body; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #8fa4c8 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as mecha.glb per the technical spec, rigged with the Mixamo skeleton.
```

### GASHADOKURO — `skull`
```
HERO: GASHADOKURO  (file id: skull)
Reference picture: 2d/skull.png (attached).
Who: A skeleton spirit with glowing eyes.
Body type: skeleton samurai with bone armor; sword-master frame: balanced samurai build, composed stance.
Colors: main #7dff6a (armor/cloth accents and most neon lines), second #e8e2d0 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as skull.glb per the technical spec, rigged with the Mixamo skeleton.
```

### YUREI — `yurei`
```
HERO: YUREI  (file id: yurei)
Reference picture: 2d/yurei.png (attached).
Who: A ghost. It floats instead of walking.
Body type: Japanese ghost: long black hair, white kimono, floating; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #bfe6ff (armor/cloth accents and most neon lines), second #0a0a12 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as yurei.glb per the technical spec, rigged with the Mixamo skeleton.
```

### RYU — `ryu`
```
HERO: RYU  (file id: ryu)
Reference picture: 2d/ryu.png (attached).
Who: A young dragon with horns, bat wings and a long spiked tail.
Body type: dragon-humanoid with scales, horns and a tail; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #6dff9e (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as ryu.glb per the technical spec, rigged with the Mixamo skeleton.
```

### GOLDEN SHOGUN — `gold`
```
HERO: GOLDEN SHOGUN  (file id: gold)
Reference picture: 2d/gold.png (attached).
Who: Gold armor with a horned kabuto helmet.
Body type: shogun armor (o-yoroi) with a horned kabuto; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #c0102e (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as gold.glb per the technical spec, rigged with the Mixamo skeleton.
```

### TIDE DRAGON — `tide`
```
HERO: TIDE DRAGON  (file id: tide)
Reference picture: 2d/tide.png (attached).
Who: A sea-green dragon from the harbor. Defeat LEVIATHAN to claim it.
Body type: dragon-humanoid with scales, horns and a tail; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #2fe6c8 (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as tide.glb per the technical spec, rigged with the Mixamo skeleton.
```

### IRON MONK — `monk`
```
HERO: IRON MONK  (file id: monk)
Reference picture: 2d/monk.png (attached).
Who: Saffron robes of the old monastery. Defeat BENKEI.SYS to claim it.
Body type: street ronin: haori coat over light armor, straw-hat or topknot; sword-master frame: balanced samurai build, composed stance.
Colors: main #ff9a3d (armor/cloth accents and most neon lines), second #7a2a10 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as monk.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ASCENDANT — `ascendant`
```
HERO: ASCENDANT  (file id: ascendant)
Reference picture: 2d/ascendant.png (attached).
Who: Gold wings from the top of the Neon Tower. Clear floor 5 to claim it.
Body type: armored angel with large mechanical wings and a halo; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff9a3d (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as ascendant.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CURSED CLIMBER — `cursed`
```
HERO: CURSED CLIMBER  (file id: cursed)
Reference picture: 2d/cursed.png (attached).
Who: Wears every curse the tower threw at it. Clear floor 10 to claim it.
Body type: undead sorcerer with a crown and tattered robes; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ff2a2a (armor/cloth accents and most neon lines), second #3a0610 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as cursed.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SKYBREAKER — `skybreak`
```
HERO: SKYBREAKER  (file id: skybreak)
Reference picture: 2d/skybreak.png (attached).
Who: Broke through the roof of the sky. Clear floor 20 to claim it.
Body type: regal emperor with a long cape and crown; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #ffffff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as skybreak.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ABYSS DRAGON — `abyssal`
```
HERO: ABYSS DRAGON  (file id: abyssal)
Reference picture: 2d/abyssal.png (attached).
Who: Scales of deep-sea cable. Defeat ORYU.EXE to claim it.
Body type: dragon-humanoid with scales, horns and a tail; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #2ee6c8 (armor/cloth accents and most neon lines), second #7a5cff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as abyssal.glb per the technical spec, rigged with the Mixamo skeleton.
```

### PRIME FRAME — `primegold`
```
HERO: PRIME FRAME  (file id: primegold)
Reference picture: 2d/primegold.png (attached).
Who: The founder's gold war frame, now yours. Defeat KUROGANE PRIME to claim it.
Body type: small mecha pilot suit / armored robot body; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as primegold.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NULL REN — `nullren`
```
HERO: NULL REN  (file id: nullren)
Reference picture: 2d/nullren.png (attached).
Who: Your own copy, white and red. Defeat REN.NULL to claim it.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #f2f2f2 (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as nullren.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON TWINS — `twin`
```
HERO: NEON TWINS  (file id: twin)
Reference picture: 2d/twin.png (attached).
Who: Invite reward: you and your friend both get it when the friend finishes chapter 1.
Body type: cat-eared, cat-tailed agile girl in a short kimono-style suit; agile frame: slim, light armor, ready to sprint.
Colors: main #00ff88 (armor/cloth accents and most neon lines), second #ff2bd6 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as twin.glb per the technical spec, rigged with the Mixamo skeleton.
```

### RAIJIN — `raijin`
```
HERO: RAIJIN  (file id: raijin)
Reference picture: 2d/raijin.png (attached).
Who: The thunder god, with a ring of storm drums.
Body type: thunder god with a ring of drums on the back; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #9fd8ff (armor/cloth accents and most neon lines), second #b537f2 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as raijin.glb per the technical spec, rigged with the Mixamo skeleton.
```

### 8-BIT BRAWLER — `retro`
```
HERO: 8-BIT BRAWLER  (file id: retro)
Reference picture: 2d/retro.png (attached).
Who: A fighter straight out of an old arcade cabinet, drawn in chunky pixels.
Body type: 8-bit retro pixel warrior (blocky by design, still clean); sword-master frame: balanced samurai build, composed stance.
Colors: main #00ff88 (armor/cloth accents and most neon lines), second #ff2bd6 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as retro.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON RIDER — `rider`
```
HERO: NEON RIDER  (file id: rider)
Reference picture: 2d/rider.png (attached).
Who: A riding jacket with neon piping and a full-face helmet with a comm unit.
Body type: motorbike courier with a jacket and helmet; agile frame: slim, light armor, ready to sprint.
Colors: main #00ff88 (armor/cloth accents and most neon lines), second #9fffcf (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as rider.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SHADOW SOVEREIGN — `sung`
```
HERO: SHADOW SOVEREIGN  (file id: sung)
Reference picture: 2d/sung.png (attached).
Who: A long dark coat, glowing eyes and a ring of shadow wisps. Pairs with the SOVEREIGN DAGGERS.
Body type: regal emperor with a long cape and crown; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #7aa8ff (armor/cloth accents and most neon lines), second #9b5bff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as sung.glb per the technical spec, rigged with the Mixamo skeleton.
```

### BIO-TITAN — `eva`
```
HERO: BIO-TITAN  (file id: eva)
Reference picture: 2d/eva.png (attached).
Who: A bio-mechanical frame. On your last shield it goes berserk: red eyes and a blood aura.
Body type: small mecha pilot suit / armored robot body; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #2fe6c8 (armor/cloth accents and most neon lines), second #ff6a00 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as eva.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SERAPH FRAME — `seraph`
```
HERO: SERAPH FRAME  (file id: seraph)
Reference picture: 2d/seraph.png (attached).
Who: An angel-frame with folded blade wings. Defeat VALKYRIE.SYS to claim it.
Body type: armored angel with large mechanical wings and a halo; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #00f2fe (armor/cloth accents and most neon lines), second #e8fbff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as seraph.glb per the technical spec, rigged with the Mixamo skeleton.
```

### VOID LICH — `voidlich`
```
HERO: VOID LICH  (file id: voidlich)
Reference picture: 2d/voidlich.png (attached).
Who: A hooded lich in torn void robes that floats above the roof. Defeat CHIMERA.OS to claim it.
Body type: undead sorcerer with a crown and tattered robes; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #b537f2 (armor/cloth accents and most neon lines), second #2a1a3a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as voidlich.glb per the technical spec, rigged with the Mixamo skeleton.
```

### DEUS FRAME — `deus`
```
HERO: DEUS FRAME  (file id: deus)
Reference picture: 2d/deus.png (attached).
Who: The final machine's golden frame, now yours. Defeat DEUS EX KUROGANE to claim it.
Body type: armored angel with large mechanical wings and a halo; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #fff3c4 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as deus.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NETRUNNER — `netrunner`
```
HERO: NETRUNNER  (file id: netrunner)
Reference picture: 2d/netrunner.png (attached).
Who: A hooded hacker with a glowing implant eye, cables from the neck jack and a ring of floating data.
Body type: hacker with visor, cables and holo-gloves; agile frame: slim, light armor, ready to sprint.
Colors: main #00f2fe (armor/cloth accents and most neon lines), second #ff2bd6 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as netrunner.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CYBER SHINOBI — `shinobi2`
```
HERO: CYBER SHINOBI  (file id: shinobi2)
Reference picture: 2d/shinobi2.png (attached).
Who: A white cyber-ninja frame with a red visor slit and a lit spine.
Body type: classic shinobi with mask and hood; agile frame: slim, light armor, ready to sprint.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as shinobi2.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CHROME SAMURAI — `chromesam`
```
HERO: CHROME SAMURAI  (file id: chromesam)
Reference picture: 2d/chromesam.png (attached).
Who: A street samurai: a long coat with neon lining, a mohawk, mirror shades and chrome arms.
Body type: chrome samurai with mirror-polished plates; sword-master frame: balanced samurai build, composed stance.
Colors: main #ff2bd6 (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as chromesam.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STARLIGHT WITCH — `witch`
```
HERO: STARLIGHT WITCH  (file id: witch)
Reference picture: 2d/witch.png (attached).
Who: A wide pointed hat with a band of stars, a long cape and a little star that follows her.
Body type: witch with a wide brimmed hat and a long coat; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #b48cff (armor/cloth accents and most neon lines), second #ff4fd8 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as witch.glb per the technical spec, rigged with the Mixamo skeleton.
```

### BLAZE FIST — `blaze`
```
HERO: BLAZE FIST  (file id: blaze)
Reference picture: 2d/blaze.png (attached).
Who: A street brawler with burning spiky hair, a long headband and an aura that flares when he dashes.
Body type: flame-wreathed fighter with burning hair; sword-master frame: balanced samurai build, composed stance.
Colors: main #ff6a00 (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as blaze.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ASHURA — `ashura`
```
HERO: ASHURA  (file id: ashura)
Reference picture: 2d/ashura.png (attached).
Who: A war god with six arms, three faces and a gold crown. The extra arms punch when you dash.
Body type: four-armed (or six-armed) wrathful warrior in temple armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff3b3b (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as ashura.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SYNTH IDOL — `idol`
```
HERO: SYNTH IDOL  (file id: idol)
Reference picture: 2d/idol.png (attached).
Who: An android pop idol with big headphones. Leaves music notes behind her.
Body type: pop idol performer with a stage outfit and light-up accessories; agile frame: slim, light armor, ready to sprint.
Colors: main #ff9ad8 (armor/cloth accents and most neon lines), second #7df9ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as idol.glb per the technical spec, rigged with the Mixamo skeleton.
```

### EXO TITAN — `exo`
```
HERO: EXO TITAN  (file id: exo)
Reference picture: 2d/exo.png (attached).
Who: A heavy exosuit with shoulder blocks, a shoulder cannon, a reactor core and jet boots.
Body type: powered exo-suit with chunky plates; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ffd23f (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as exo.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STAR FRAME — `starframe`
```
HERO: STAR FRAME  (file id: starframe)
Reference picture: 2d/starframe.png (attached).
Who: A white-gold orbital exosuit from the mirror station. Defeat TENKAI.SYS to claim it.
Body type: powered exo-suit with chunky plates; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #fff3c4 (armor/cloth accents and most neon lines), second #7df9ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as starframe.glb per the technical spec, rigged with the Mixamo skeleton.
```

### FIRST BLADE — `firstblade`
```
HERO: FIRST BLADE  (file id: firstblade)
Reference picture: 2d/firstblade.png (attached).
Who: The armor of the first blade, gold and white. Defeat IZANAMI to claim it.
Body type: classic shinobi with mask and hood; agile frame: slim, light armor, ready to sprint.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #f4f4f4 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as firstblade.glb per the technical spec, rigged with the Mixamo skeleton.
```

### LANTERN ONI — `lanternoni`
```
HERO: LANTERN ONI  (file id: lanternoni)
Reference picture: 2d/lanternoni.png (attached).
Who: The parade leader's colors: lantern orange and night black. Defeat HYAKKI to claim it.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff7a1a (armor/cloth accents and most neon lines), second #1a0806 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as lanternoni.glb per the technical spec, rigged with the Mixamo skeleton.
```

### EX FRAME — `exframe`
```
HERO: EX FRAME  (file id: exframe)
Reference picture: 2d/exframe.png (attached).
Who: A black war frame with a red EX core. Beat every EX boss to claim it.
Body type: small mecha pilot suit / armored robot body; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff0844 (armor/cloth accents and most neon lines), second #14141a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as exframe.glb per the technical spec, rigged with the Mixamo skeleton.
```

### PUMPKIN KING — `pumpking`
```
HERO: PUMPKIN KING  (file id: pumpking)
Reference picture: 2d/pumpking.png (attached).
Who: A jack-o-lantern head with a burning grin and a tattered cape. NEON HALLOWEEN event reward.
Body type: pumpkin-headed night stalker; sword-master frame: balanced samurai build, composed stance.
Colors: main #ff7a1a (armor/cloth accents and most neon lines), second #6a1aa0 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as pumpking.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON YETI — `yeti`
```
HERO: NEON YETI  (file id: yeti)
Reference picture: 2d/yeti.png (attached).
Who: A shaggy snow beast with ice horns and glowing eyes. FROSTBYTE WINTER event reward.
Body type: furry hulking yeti in a tech harness; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #9fe8ff (armor/cloth accents and most neon lines), second #ffffff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as yeti.glb per the technical spec, rigged with the Mixamo skeleton.
```

### VOID ONI — `voidoni`
```
HERO: VOID ONI  (file id: voidoni)
Reference picture: 2d/voidoni.png (attached).
Who: An oni from the void, cold and glowing.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #1a0830 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as voidoni.glb per the technical spec, rigged with the Mixamo skeleton.
```

### EMBER SHINOBI — `emberninja`
```
HERO: EMBER SHINOBI  (file id: emberninja)
Reference picture: 2d/emberninja.png (attached).
Who: A cyber-ninja frame glowing like coals in the wind.
Body type: classic shinobi with mask and hood; agile frame: slim, light armor, ready to sprint.
Colors: main #ff6a00 (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as emberninja.glb per the technical spec, rigged with the Mixamo skeleton.
```

### MIDNIGHT WOLF — `midnightwolf`
```
HERO: MIDNIGHT WOLF  (file id: midnightwolf)
Reference picture: 2d/midnightwolf.png (attached).
Who: A wolf warrior in black armor with moonlit eyes.
Body type: wolf-headed hunter with fur collar; agile frame: slim, light armor, ready to sprint.
Colors: main #7d8cff (armor/cloth accents and most neon lines), second #05060f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as midnightwolf.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SAKURA WITCH — `sakurawitch`
```
HERO: SAKURA WITCH  (file id: sakurawitch)
Reference picture: 2d/sakurawitch.png (attached).
Who: A street witch whose hat sheds cherry petals.
Body type: witch with a wide brimmed hat and a long coat; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffb7d5 (armor/cloth accents and most neon lines), second #7928ca (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as sakurawitch.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ENCORE RONIN — `encore`
```
HERO: ENCORE RONIN  (file id: encore)
Reference picture: 2d/encore.png (attached).
Who: A neon-pink ronin with a gold hat band, dressed for the last act.
Body type: street ronin: haori coat over light armor, straw-hat or topknot; sword-master frame: balanced samurai build, composed stance.
Colors: main #ff2bd6 (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as encore.glb per the technical spec, rigged with the Mixamo skeleton.
```

### GLITCH SAMURAI — `glitchsam`
```
HERO: GLITCH SAMURAI  (file id: glitchsam)
Reference picture: 2d/glitchsam.png (attached).
Who: A street samurai whose coat flickers between frames.
Body type: chrome samurai with mirror-polished plates; sword-master frame: balanced samurai build, composed stance.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as glitchsam.glb per the technical spec, rigged with the Mixamo skeleton.
```

### AURORA SERAPH — `auroraseraph`
```
HERO: AURORA SERAPH  (file id: auroraseraph)
Reference picture: 2d/auroraseraph.png (attached).
Who: Wings of green and violet light, like the northern sky.
Body type: armored angel with large mechanical wings and a halo; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #00ff88 (armor/cloth accents and most neon lines), second #b537f2 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as auroraseraph.glb per the technical spec, rigged with the Mixamo skeleton.
```

### FIREWORK NINJA — `season0`
```
HERO: FIREWORK NINJA  (file id: season0)
Reference picture: 2d/season0.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff2bd6 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season0.glb per the technical spec, rigged with the Mixamo skeleton.
```

### FROST OOKAMI — `season1`
```
HERO: FROST OOKAMI  (file id: season1)
Reference picture: 2d/season1.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: wolf-headed hunter with fur collar; agile frame: slim, light armor, ready to sprint.
Colors: main #e8f6ff (armor/cloth accents and most neon lines), second #4d7cff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season1.glb per the technical spec, rigged with the Mixamo skeleton.
```

### BLOSSOM KITSUNE — `season2`
```
HERO: BLOSSOM KITSUNE  (file id: season2)
Reference picture: 2d/season2.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: fox spirit with fox ears, fox mask and several glowing tails; agile frame: slim, light armor, ready to sprint.
Colors: main #ff9ad8 (armor/cloth accents and most neon lines), second #ffe0ee (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season2.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CHROME MECH — `season3`
```
HERO: CHROME MECH  (file id: season3)
Reference picture: 2d/season3.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: small mecha pilot suit / armored robot body; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #00ff88 (armor/cloth accents and most neon lines), second #e8eef8 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season3.glb per the technical spec, rigged with the Mixamo skeleton.
```

### MARKET GHOST — `season4`
```
HERO: MARKET GHOST  (file id: season4)
Reference picture: 2d/season4.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: Japanese ghost: long black hair, white kimono, floating; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #7dff6a (armor/cloth accents and most neon lines), second #0a0a12 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season4.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SUNSET RONIN — `season5`
```
HERO: SUNSET RONIN  (file id: season5)
Reference picture: 2d/season5.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: street ronin: haori coat over light armor, straw-hat or topknot; sword-master frame: balanced samurai build, composed stance.
Colors: main #ff6a00 (armor/cloth accents and most neon lines), second #1a1a36 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season5.glb per the technical spec, rigged with the Mixamo skeleton.
```

### TIDE JARL — `season6`
```
HERO: TIDE JARL  (file id: season6)
Reference picture: 2d/season6.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: cyber viking with fur, braids and a horned helm; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #1e3a6e (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season6.glb per the technical spec, rigged with the Mixamo skeleton.
```

### FESTIVAL NEKO — `season7`
```
HERO: FESTIVAL NEKO  (file id: season7)
Reference picture: 2d/season7.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: cat-eared, cat-tailed agile girl in a short kimono-style suit; agile frame: slim, light armor, ready to sprint.
Colors: main #ff2bd6 (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season7.glb per the technical spec, rigged with the Mixamo skeleton.
```

### MOON TENGU — `season8`
```
HERO: MOON TENGU  (file id: season8)
Reference picture: 2d/season8.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: tengu with a long-nosed red mask and black wings; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffb347 (armor/cloth accents and most neon lines), second #3a1a08 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season8.glb per the technical spec, rigged with the Mixamo skeleton.
```

### MIDNIGHT ONI — `season9`
```
HERO: MIDNIGHT ONI  (file id: season9)
Reference picture: 2d/season9.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #b537f2 (armor/cloth accents and most neon lines), second #0a0410 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season9.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STORM PALADIN — `season10`
```
HERO: STORM PALADIN  (file id: season10)
Reference picture: 2d/season10.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: cyber knight in plate armor with a helm; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #9fd8ff (armor/cloth accents and most neon lines), second #2a3550 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season10.glb per the technical spec, rigged with the Mixamo skeleton.
```

### AURORA RYU — `season11`
```
HERO: AURORA RYU  (file id: season11)
Reference picture: 2d/season11.png (attached).
Who: A season-only hero skin: the tier 10 reward of its season.
Body type: dragon-humanoid with scales, horns and a tail; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #ffffff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as season11.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON SHOGUN — `neonshogun`
```
HERO: NEON SHOGUN  (file id: neonshogun)
Reference picture: 2d/neonshogun.png (attached).
Who: Black lacquer armor with gold neon seams and a crescent crest.
Body type: shogun armor (o-yoroi) with a horned kabuto; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ffd23f (armor/cloth accents and most neon lines), second #1a1a2a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as neonshogun.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CHROME ONI — `chromeoni`
```
HERO: CHROME ONI  (file id: chromeoni)
Reference picture: 2d/chromeoni.png (attached).
Who: A mirror-chrome demon mask over red armor.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #e8f0ff (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as chromeoni.glb per the technical spec, rigged with the Mixamo skeleton.
```

### PHANTOM FOX — `phantomfox`
```
HERO: PHANTOM FOX  (file id: phantomfox)
Reference picture: 2d/phantomfox.png (attached).
Who: A pink spirit fox that leaves a glowing tail of light.
Body type: fox spirit with fox ears, fox mask and several glowing tails; agile frame: slim, light armor, ready to sprint.
Colors: main #ff4fd8 (armor/cloth accents and most neon lines), second #ffffff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as phantomfox.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STAR SERAPH — `starseraph`
```
HERO: STAR SERAPH  (file id: starseraph)
Reference picture: 2d/starseraph.png (attached).
Who: Golden wings and a violet halo of starlight.
Body type: armored angel with large mechanical wings and a halo; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffd23f (armor/cloth accents and most neon lines), second #7a3aff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as starseraph.glb per the technical spec, rigged with the Mixamo skeleton.
```

### VOID SOVEREIGN — `voidking`
```
HERO: VOID SOVEREIGN  (file id: voidking)
Reference picture: 2d/voidking.png (attached).
Who: A crowned war frame of black void steel.
Body type: regal emperor with a long cape and crown; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #b537f2 (armor/cloth accents and most neon lines), second #0a0614 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as voidking.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STORM DRAGON — `stormdragon`
```
HERO: STORM DRAGON  (file id: stormdragon)
Reference picture: 2d/stormdragon.png (attached).
Who: A lightning-blue dragon helm with crackling horns.
Body type: dragon-humanoid with scales, horns and a tail; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #7df9ff (armor/cloth accents and most neon lines), second #1a2a6a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as stormdragon.glb per the technical spec, rigged with the Mixamo skeleton.
```

### APEX RONIN — `apex`
```
HERO: APEX RONIN  (file id: apex)
Reference picture: 2d/apex.png (attached).
Who: White chrome and gold. Reach PLATINUM rank.
Body type: chrome samurai with mirror-polished plates; sword-master frame: balanced samurai build, composed stance.
Colors: main #ffffff (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as apex.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON MASTER — `neonmaster`
```
HERO: NEON MASTER  (file id: neonmaster)
Reference picture: 2d/neonmaster.png (attached).
Who: The colors of the city itself. Reach MASTER rank.
Body type: sleek neon ninja bodysuit with a long glowing scarf; agile frame: slim, light armor, ready to sprint.
Colors: main #ff2bd6 (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as neonmaster.glb per the technical spec, rigged with the Mixamo skeleton.
```

### LIVING LEGEND — `legendk`
```
HERO: LIVING LEGEND  (file id: legendk)
Reference picture: 2d/legendk.png (attached).
Who: Worn by very few. Reach LEGEND rank.
Body type: regal emperor with a long cape and crown; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff0844 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as legendk.glb per the technical spec, rigged with the Mixamo skeleton.
```

### DEATH GOD — `reaper`
```
HERO: DEATH GOD  (file id: reaper)
Reference picture: 2d/reaper.png (attached).
Who: Beat any chapter boss on SHINIGAMI.
Body type: undead sorcerer with a crown and tattered robes; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #c9c2ff (armor/cloth accents and most neon lines), second #4b1a8a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as reaper.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CROWNED SHOGUN — `crowned`
```
HERO: CROWNED SHOGUN  (file id: crowned)
Reference picture: 2d/crowned.png (attached).
Who: Win 8 OVERDRIVE crowns from chapter bosses.
Body type: shogun armor (o-yoroi) with a horned kabuto; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ffd23f (armor/cloth accents and most neon lines), second #14141e (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as crowned.glb per the technical spec, rigged with the Mixamo skeleton.
```

### STARBORN — `starborn`
```
HERO: STARBORN  (file id: starborn)
Reference picture: 2d/starborn.png (attached).
Who: A spirit fox made of starlight. Earn 150 story stars.
Body type: fox spirit with fox ears, fox mask and several glowing tails; agile frame: slim, light armor, ready to sprint.
Colors: main #00f2fe (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as starborn.glb per the technical spec, rigged with the Mixamo skeleton.
```

### THE COMPLETE — `complete`
```
HERO: THE COMPLETE  (file id: complete)
Reference picture: 2d/complete.png (attached).
Who: Reach 75% completion.
Body type: armored angel with large mechanical wings and a halo; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #ffffff (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as complete.glb per the technical spec, rigged with the Mixamo skeleton.
```

### WORLD-EATER — `worldeater_s`
```
HERO: WORLD-EATER  (file id: worldeater_s)
Reference picture: 2d/worldeater_s.png (attached).
Who: Worn by the World Boss itself. A very rare World Boss drop.
Body type: four-armed (or six-armed) wrathful warrior in temple armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff2b5e (armor/cloth accents and most neon lines), second #1a0510 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as worldeater_s.glb per the technical spec, rigged with the Mixamo skeleton.
```

### COPPER SURGE — `surge`
```
HERO: COPPER SURGE  (file id: surge)
Reference picture: 2d/surge.png (attached).
Who: Swept copper hair with burning tips, a dark combat suit traced in orange and blue neon, and a tail that never stops moving.
Body type: spiky-haired martial artist with a tail; agile frame: slim, light armor, ready to sprint.
Colors: main #ff7a1a (armor/cloth accents and most neon lines), second #1f4fff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as surge.glb per the technical spec, rigged with the Mixamo skeleton.
```

### LANTERN REAPER — `cleaver`
```
HERO: LANTERN REAPER  (file id: cleaver)
Reference picture: 2d/cleaver.png (attached).
Who: A shaved head behind a white skull mask, a black robe with a white collar, two spirit lanterns at the hips and a blade as big as a door.
Body type: reaper; agile frame: slim, light armor, ready to sprint.
Colors: main #1a1a22 (armor/cloth accents and most neon lines), second #f2f2f2 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as cleaver.glb per the technical spec, rigged with the Mixamo skeleton.
```

### FOREST HUNTER — `wildhunter`
```
HERO: FOREST HUNTER  (file id: wildhunter)
Reference picture: 2d/wildhunter.png (attached).
Who: A green undercut, armor of living leaves over gold plates and the quiet aura of the deep woods.
Body type: hunter; agile frame: slim, light armor, ready to sprint.
Colors: main #1e9a4a (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as wildhunter.glb per the technical spec, rigged with the Mixamo skeleton.
```

### VOLT COURIER — `stormkid`
```
HERO: VOLT COURIER  (file id: stormkid)
Reference picture: 2d/stormkid.png (attached).
Who: A silver buzz cut, a violet courier suit traced with lightning, and sparks that jump from the fingertips.
Body type: stormkid; agile frame: slim, light armor, ready to sprint.
Colors: main #5a5aff (armor/cloth accents and most neon lines), second #7df9ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as stormkid.glb per the technical spec, rigged with the Mixamo skeleton.
```

### FOXFIRE SAGE — `foxsage`
```
HERO: FOXFIRE SAGE  (file id: foxsage)
Reference picture: 2d/foxsage.png (attached).
Who: A white fox mask, a long black ponytail, an orange robe licked with flame over violet hakama, and tails of foxfire.
Body type: fox-masked sage in robes; agile frame: slim, light armor, ready to sprint.
Colors: main #ff8a00 (armor/cloth accents and most neon lines), second #1a1a2a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as foxsage.glb per the technical spec, rigged with the Mixamo skeleton.
```

### THIRD-EYE SORCERER — `veil`
```
HERO: THIRD-EYE SORCERER  (file id: veil)
Reference picture: 2d/veil.png (attached).
Who: Long violet hair, a glowing third eye, a deep-blue robe full of stars and an orb that bends space.
Body type: veil; agile frame: slim, light armor, ready to sprint.
Colors: main #20243a (armor/cloth accents and most neon lines), second #7ab8ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as veil.glb per the technical spec, rigged with the Mixamo skeleton.
```

### TIDE SWORDSMAN — `breather`
```
HERO: TIDE SWORDSMAN  (file id: breather)
Reference picture: 2d/breather.png (attached).
Who: Long sea-green braids, a teal robe printed with waves, and water that spirals along the blade.
Body type: breather; agile frame: slim, light armor, ready to sprint.
Colors: main #1e8a5a (armor/cloth accents and most neon lines), second #2a9cff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as breather.glb per the technical spec, rigged with the Mixamo skeleton.
```

### NEON SKY CAPTAIN — `captain`
```
HERO: NEON SKY CAPTAIN  (file id: captain)
Reference picture: 2d/captain.png (attached).
Who: A tricorn hat strung with lights, an eyepatch, a long red coat with gold trim and a grin for every storm.
Body type: sky pirate captain with a tricorn hat and long coat; agile frame: slim, light armor, ready to sprint.
Colors: main #d81e2a (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as captain.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ONI KING — `oniking`
```
HERO: ONI KING  (file id: oniking)
Reference picture: 2d/oniking.png (attached).
Who: The oni king's own armor, red iron over black. Defeat OTAKEMARU to claim it.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff3b2f (armor/cloth accents and most neon lines), second #1a0606 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as oniking.glb per the technical spec, rigged with the Mixamo skeleton.
```

### PRISM RONIN — `prism_ronin`
```
HERO: PRISM RONIN  (file id: prism_ronin)
Reference picture: 2d/prism_ronin.png (attached).
Who: Holographic cyber-ronin in shifting cyan and magenta armor under a glowing straw hat.
Body type: street ronin: haori coat over light armor, straw-hat or topknot; sword-master frame: balanced samurai build, composed stance.
Colors: main #00f5ff (armor/cloth accents and most neon lines), second #ff2bd6 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as prism_ronin.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SOLAR SERAPH — `solar_seraph`
```
HERO: SOLAR SERAPH  (file id: solar_seraph)
Reference picture: 2d/solar_seraph.png (attached).
Who: Radiant golden cyber-angel with blazing solar wings and a sun-forged visor.
Body type: angel; agile frame: slim, light armor, ready to sprint.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff5e1a (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as solar_seraph.glb per the technical spec, rigged with the Mixamo skeleton.
```

### CYBER KITSUNE — `cyber_kitsune`
```
HERO: CYBER KITSUNE  (file id: cyber_kitsune)
Reference picture: 2d/cyber_kitsune.png (attached).
Who: Neon spirit-fox assassin with glowing crimson ears, cyan tails and holographic charms.
Body type: fox; agile frame: slim, light armor, ready to sprint.
Colors: main #ff3b7f (armor/cloth accents and most neon lines), second #7df9ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as cyber_kitsune.glb per the technical spec, rigged with the Mixamo skeleton.
```

### OBSIDIAN SHOGUN — `obsidian_shogun`
```
HERO: OBSIDIAN SHOGUN  (file id: obsidian_shogun)
Reference picture: 2d/obsidian_shogun.png (attached).
Who: Pitch-black carbon warlord armor veined with molten crimson reactor lines.
Body type: shogun armor (o-yoroi) with a horned kabuto; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff1e42 (armor/cloth accents and most neon lines), second #1a1f36 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as obsidian_shogun.glb per the technical spec, rigged with the Mixamo skeleton.
```

### EMERALD PHANTOM — `emerald_phantom`
```
HERO: EMERALD PHANTOM  (file id: emerald_phantom)
Reference picture: 2d/emerald_phantom.png (attached).
Who: Sleek jade-and-cyan cyber coat built for silent rooftop strikes.
Body type: regal emperor with a long cape and crown; arcane frame: robes, wings, halos or floating elements; graceful.
Colors: main #00ff9d (armor/cloth accents and most neon lines), second #00b8ff (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as emerald_phantom.glb per the technical spec, rigged with the Mixamo skeleton.
```

### ASTRAL ONI — `astral_oni`
```
HERO: ASTRAL ONI  (file id: astral_oni)
Reference picture: 2d/astral_oni.png (attached).
Who: Cosmic violet-and-gold horned demon warrior channeling starlight energy.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #b84dff (armor/cloth accents and most neon lines), second #ffd23f (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as astral_oni.glb per the technical spec, rigged with the Mixamo skeleton.
```

### SSS SAINT — `saint125`
```
HERO: SSS SAINT  (file id: saint125)
Reference picture: 2d/saint125.png (attached).
Who: A gold-and-magenta ronin for an SSS grade. Cannot be bought.
Body type: street ronin: haori coat over light armor, straw-hat or topknot; sword-master frame: balanced samurai build, composed stance.
Colors: main #ffd700 (armor/cloth accents and most neon lines), second #ff2bd6 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as saint125.glb per the technical spec, rigged with the Mixamo skeleton.
```

### GHOST BLADE — `ghost125`
```
HERO: GHOST BLADE  (file id: ghost125)
Reference picture: 2d/ghost125.png (attached).
Who: A white shinobi for a boss beaten without a hit. Cannot be bought.
Body type: classic shinobi with mask and hood; agile frame: slim, light armor, ready to sprint.
Colors: main #f4fbff (armor/cloth accents and most neon lines), second #00f2fe (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as ghost125.glb per the technical spec, rigged with the Mixamo skeleton.
```

### INFERNO ONI — `inferno125`
```
HERO: INFERNO ONI  (file id: inferno125)
Reference picture: 2d/inferno125.png (attached).
Who: A molten oni for a boss beaten at heat 7. Cannot be bought.
Body type: horned oni demon in samurai armor; heavy frame: broad, armored, grounded stance; moves with weight.
Colors: main #ff3b2f (armor/cloth accents and most neon lines), second #ffb000 (secondary neon trim, inner lining, eyes or visor).
Must read from above and behind at a small size: make the most iconic part of this design (head shape, hat, mask, horns, ears, wings, tail, cape or scarf) big and clear.
Deliver: CONCEPT SHEET (front, side, back, T-pose, no weapon) — then 3D as inferno125.glb per the technical spec, rigged with the Mixamo skeleton.
```
