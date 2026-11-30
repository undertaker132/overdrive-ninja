# BOSSES — 3D models for all 17 bosses

Give Gemini the MASTER PROMPT first, then one BOSS PROMPT at a time.

## MASTER PROMPT (paste once)

```
You are the lead creature and mech designer of OVERDRIVE: CYBER SLASH. I will send you one boss at a time. For each boss create: (1) a CONCEPT SHEET image — front, side and back views, plain neutral grey background, even lighting, no text — plus (2) a PARTS SHEET image showing every separate part listed for that boss on its own, also front/side views. Bosses must look like the climax of a premium anime action game: dramatic silhouettes, readable from above at a distance, with glowing weak points and a signature color.

STYLE BIBLE — OVERDRIVE: CYBER SLASH (apply to everything)
- Setting: Neo-Edo, a neon cyberpunk Japan. Fights happen on the roof of a speeding maglev train at night.
- Look: stylized anime-cyberpunk 3D, cel-shaded friendly (think a premium anime action game), NOT photoreal, NOT blocky, NOT low-effort primitives.
- Materials: dark, matte, saturated base armor/cloth + thin glowing neon lines (emissive) in the character's two colors. Glow lives on trims, visors, seams, blade edges — never the whole body.
- Readability: the camera is above and behind the player, objects are small on a phone screen. Use big, clear silhouette shapes (horns, hats, wings, shields, tails), strong color blocking, high contrast between body and neon trim.
- Proportions: heroic anime (about 7.5 heads tall for humans), slightly larger hands, feet and head than realistic for readability.

TECHNICAL SPEC — non-humanoid (machines, serpents, drones, carts, floating parts)
- File: .glb (glTF 2.0 binary). Deliver EACH MOVING PART AS ITS OWN FILE (or as separately named meshes inside one file): the game moves, spins, orbits and breaks these parts in code, so they must be separate. Names are given per item (for example raijin_body.glb, raijin_drum.glb).
- No skeleton or animation needed for parts (the game animates them). If a part has a natural loop (wings flapping, jaw opening, wheels turning), you MAY add one baked animation, named exactly as given.
- Orientation and scale: Y up, the front faces +Z, the pivot (origin) at the point it rotates around or attaches at (given per part), meters.
- Budget: main body 10,000–30,000 triangles; each repeated part 500–4,000 triangles. Base color + EMISSIVE (neon) maps, 1024–2048 px. Under 5 MB per boss in total.
- No ground plane, no lights, no camera, no background.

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

## BOSS PROMPTS (one at a time)

### WARDEN MK-II — `warden`
```
BOSS: WARDEN MK-II — TRAIN SECURITY MECH  (id: warden)
Signature color: #ff6a00 (neon, weak points, eyes), on dark armor.
Design: A four-legged train SECURITY MECH the size of a truck (about 4 m tall): heavy riot-police armor plates in black and hazard orange, a sensor head with a single orange visor, two shoulder GUN TURRETS, and a glowing orange WEAKPOINT CORE on its back that opens when it is staggered.
What it does in the fight (design the shapes so these read clearly): Stomps, sweeps turret fire, charges along a line; the core glows before it opens.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- warden_body.glb — body and four legs (pivot: center of the body at ground level). Optional baked loop 'walk'.
- warden_turret.glb — one shoulder turret, used twice (pivot: the turret's base).
- warden_core.glb — the weakpoint core on its back (pivot: its center).
```

### HYDRA CARRIER — `hydra`
```
BOSS: HYDRA CARRIER — THREE-HEADED GUNSHIP  (id: hydra)
Signature color: #00ffd0 (neon, weak points, eyes), on dark armor.
Design: A flying THREE-HEADED GUNSHIP (wingspan about 6 m): an armored teal-and-black carrier hull with jet pods, and three long serpent-like gun HEADS on armored necks that aim independently.
What it does in the fight (design the shapes so these read clearly): Each head spins bullet spirals; break the heads to expose the hull.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- hydra_hull.glb — the carrier body (pivot: center).
- hydra_head.glb — one gun head with its neck (pivot: where the neck joins the hull), used three times.
```

### KAGE — `kage`
```
BOSS: KAGE — THE SHADOW RONIN  (id: kage)
Signature color: #a66bff (neon, weak points, eyes), on dark armor.
Design: THE SHADOW RONIN: a tall, slim samurai assassin (1.9 m) in tattered violet-black robes, a smooth faceless black mask with one violet slit, a long torn scarf, wrapped forearms. He creates shadow clones.
What it does in the fight (design the shapes so these read clearly): Blocks from the front, dashes along red lines, leaves shadow clones.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- kage.glb — humanoid, Mixamo skeleton, T-pose.
- kage_katana.glb — a long black katana with a violet edge (grip at the origin, blade along +Y).
```

### SHOGUN.EXE — `shogun`
```
BOSS: SHOGUN.EXE — KUROGANE TRANSIT AI  (id: shogun)
Signature color: #ff0844 (neon, weak points, eyes), on dark armor.
Design: SHOGUN.EXE, the transit AI in a giant shogun war-frame (3.5 m): crimson lacquered o-yoroi armor plates, a black kabuto helmet with a tall golden crescent crest and a glowing red visor, a holographic war-banner on its back.
What it does in the fight (design the shapes so these read clearly): Calls down firewall bars across the roof; heavy sword sweeps.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- shogun.glb — humanoid, Mixamo skeleton, T-pose.
- shogun_blade.glb — a huge nodachi with a red energy edge.
```

### RAIJIN.SYS — `raijin`
```
BOSS: RAIJIN.SYS — ORBITAL STORM GOD  (id: raijin)
Signature color: #9fd8ff (neon, weak points, eyes), on dark armor.
Design: RAIJIN.SYS, an orbital STORM GOD (about 4 m): a floating muscular demon-god upper body in pale-blue armor with lightning-white hair streaming up, horns, and a thunder halo; below the waist, a swirl of storm clouds and light. Six THUNDER DRUMS orbit it.
What it does in the fight (design the shapes so these read clearly): The drums call lightning; curtains of lightning sweep the roof; it dashes trailing strikes.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- raijin_body.glb — the floating god (pivot: the center of the chest). Optional baked loop 'idle'.
- raijin_drum.glb — one taiko-style thunder drum with a lightning tomoe emblem (pivot: its center), used six times.
```

### REN.NULL — `renull`
```
BOSS: REN.NULL — YOUR OWN COMBAT DATA  (id: renull)
Signature color: #f2f2f2 (neon, weak points, eyes), on dark armor.
Design: REN.NULL is a corrupted copy of the PLAYER'S OWN HERO: the game draws it with the player's model in inverted white-and-red colors. No model needed. Optional: a 'glitch' overlay texture (1024 px, tileable, white and red digital noise) named renull_glitch.png.
What it does in the fight (design the shapes so these read clearly): Fights like the player: dash-slashes, guards, echo dashes.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- (no model)
```

### LEVIATHAN — `leviathan`
```
BOSS: LEVIATHAN — HARBOR SERPENT MECH  (id: leviathan)
Signature color: #2fe6c8 (neon, weak points, eyes), on dark armor.
Design: A HARBOR SERPENT MECH: a long sea-serpent made of armored teal-and-black hull segments, a crocodile-like armored head with glowing teal eyes and a jaw full of blades, and six HULL PLATES on its sides that fire broadsides.
What it does in the fight (design the shapes so these read clearly): Lunges along red lines, dives under the roof and breaches, broadside volleys.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- leviathan_head.glb — the head (pivot: where it joins the body; front faces +Z). Optional baked 'bite'.
- leviathan_segment.glb — one body segment, about 2 m long, designed to repeat nine times in a chain (pivot: its center).
- leviathan_tail.glb — the tail end (pivot: its front).
- leviathan_plate.glb — one hull plate with cannon ports (pivot: its inner face).
```

### BENKEI.SYS — `benkei`
```
BOSS: BENKEI.SYS — MONASTERY GUARDIAN  (id: benkei)
Signature color: #ff9a3d (neon, weak points, eyes), on dark armor.
Design: BENKEI.SYS, the MONASTERY GUARDIAN (3.2 m): a giant warrior-monk robot in bronze and saffron-orange robes over heavy temple armor, a monk's hood with a glowing orange visor, prayer beads the size of fists, wielding a giant naginata. Four bronze temple BELLS orbit it.
What it does in the fight (design the shapes so these read clearly): Ring the bells in order to break its seal; it sweeps red sectors with the naginata.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- benkei.glb — humanoid, Mixamo skeleton, T-pose.
- benkei_naginata.glb — the naginata (grip at the origin, blade along +Y).
- benkei_bell.glb — one bronze temple bell with a number plate (pivot: its top), used four times.
```

### KUROGANE PRIME — `prime`
```
BOSS: KUROGANE PRIME — THE FOUNDER, UPLOADED  (id: prime)
Signature color: #ffd700 (neon, weak points, eyes), on dark armor.
Design: KUROGANE PRIME, the company founder uploaded into a golden WAR FRAME (3.5 m): an elegant gold-and-black mech with a clock-face core in its chest, a cape of light, and two massive ARM CANNONS.
What it does in the fight (design the shapes so these read clearly): Aimed bursts, rings, stomps; clock hands sweep the roof; blade rain.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- prime_body.glb — the frame without the cannons (humanoid, Mixamo skeleton, T-pose).
- prime_cannon.glb — one arm cannon (pivot: where it mounts on the forearm), used twice.
```

### VALKYRIE.SYS — `valkyrie`
```
BOSS: VALKYRIE.SYS — ORBITAL GUARDIAN  (id: valkyrie)
Signature color: #00f2fe (neon, weak points, eyes), on dark armor.
Design: VALKYRIE.SYS, an ORBITAL GUARDIAN: an armored angel-frame (2.4 m) in white and cyan with a winged helm, a long lance, and two great blade WINGS made of feather-shaped energy blades.
What it does in the fight (design the shapes so these read clearly): Feather fans, spear dives along red lines, orbital lance columns.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- valkyrie_body.glb — humanoid, Mixamo skeleton, T-pose, no wings.
- valkyrie_wing.glb — the left wing (pivot: where it joins the back); the game mirrors it for the right. Optional baked 'flap'.
- valkyrie_spear.glb — the lance (grip at the origin, tip along +Y).
```

### CHIMERA.OS — `chimera`
```
BOSS: CHIMERA.OS — CORRUPTED COMPOSITE  (id: chimera)
Signature color: #c45bff (neon, weak points, eyes), on dark armor.
Design: CHIMERA.OS, a CORRUPTED COMPOSITE: a hulking violet glitch-machine torso stitched from three old bosses, with three different heads on long cable necks: a HYDRA gun head, the KAGE black mask, and the SHOGUN golden crown helm.
What it does in the fight (design the shapes so these read clearly): Each head brings its old attack; the body blinks; corruption circles decay the roof.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- chimera_body.glb — the torso (pivot: center).
- chimera_hydra.glb, chimera_kage.glb, chimera_shogun.glb — the three heads with their necks (pivot: where each neck joins the body).
```

### DEUS EX KUROGANE — `genesis`
```
BOSS: DEUS EX KUROGANE — THE FINAL MACHINE  (id: genesis)
Signature color: #ffd700 (neon, weak points, eyes), on dark armor.
Design: DEUS EX KUROGANE, THE FINAL MACHINE: a golden angel-machine (4 m) of smooth white-gold plates, six thin light-wings, a faceless crowned head, and four HALO NODES orbiting it.
What it does in the fight (design the shapes so these read clearly): Judgement dashes along red lines, rotating judgement beams, code rain.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- genesis_body.glb — the angel-machine (pivot: chest center).
- genesis_node.glb — one halo node (pivot: its center), used four times.
```

### ORYU.EXE — `oryu`
```
BOSS: ORYU.EXE — THE LAST ECHO  (id: oryu)
Signature color: #2ee6c8 (neon, weak points, eyes), on dark armor.
Design: ORYU.EXE, THE LAST ECHO: a serpent dragon made of deep-sea data cable, teal and black, with a dragon head of cable and glass, whiskers of light, and three CABLE CORES riding on its back.
What it does in the fight (design the shapes so these read clearly): Venom fans, a closing constrict ring, and in phase 3 the tail splits off as a second serpent.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- oryu_head.glb (pivot: neck joint, faces +Z; optional baked 'jaw').
- oryu_segment.glb — one cable segment to repeat 14 times (pivot: center).
- oryu_tail.glb (pivot: its front).
- oryu_core.glb — one cable core (pivot: its base), used three times.
```

### TENKAI.SYS — `tenkai`
```
BOSS: TENKAI.SYS — THE ORBITAL JUDGE  (id: tenkai)
Signature color: #fff3c4 (neon, weak points, eyes), on dark armor.
Design: TENKAI.SYS, THE ORBITAL JUDGE: a great floating EYE of white-gold glass and gold filigree (about 3 m across) with an iris of light, and four MIRROR PANELS orbiting it.
What it does in the fight (design the shapes so these read clearly): Solar lance beams, prism rain columns, supernova rings.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- tenkai_eye.glb — the eye (pivot: its center; the iris looks along +Z).
- tenkai_panel.glb — one mirror panel (pivot: its center), used four times.
```

### IZANAMI — `izanami`
```
BOSS: IZANAMI — THE FIRST CODE  (id: izanami)
Signature color: #f4f4f4 (neon, weak points, eyes), on dark armor.
Design: IZANAMI, THE FIRST CODE: a tall serene figure (3 m) in a flowing robe that is half white and half black, a halo of ancient circuit script, long hair floating; two great floating hands beside her: the HAND OF LIFE (white, gentle) and the HAND OF DEATH (black, clawed), and two YOMI GATES (torii-like gates of shadow).
What it does in the fight (design the shapes so these read clearly): Petal fans, creation of drones, hand slams, homing shots from the gates, twin spirals of light.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- izanami_body.glb — the figure (pivot: chest center; can be static with floating cloth).
- izanami_hand_life.glb, izanami_hand_death.glb (pivot: the wrist).
- izanami_gate.glb — a Yomi gate (pivot: base center), used twice.
```

### HYAKKI — `hyakki`
```
BOSS: HYAKKI — THE NIGHT PARADE  (id: hyakki)
Signature color: #ff7a1a (neon, weak points, eyes), on dark armor.
Design: HYAKKI, THE NIGHT PARADE: a giant haunted LANTERN OX-CART (5 m long) of black lacquered wood with a huge demon face on the front, two big wheels of fire, and three SPIRIT LANTERNS swinging from its roof; small YOKAI PHANTOMS run beside it.
What it does in the fight (design the shapes so these read clearly): Rolls side to side, charges down marked lanes; blood-moon phase.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- hyakki_cart.glb — the cart without wheels (pivot: center at ground level).
- hyakki_wheel.glb — one wheel of fire (pivot: its axle), used twice. Optional baked 'spin'.
- hyakki_lantern.glb — one spirit lantern (pivot: its hanging point), used three times.
- hyakki_yokai.glb — a small yokai phantom minion (humanoid-ish, can be rigged with Mixamo).
```

### OTAKEMARU.EXE — `otakemaru`
```
BOSS: OTAKEMARU.EXE — THE ONI KING  (id: otakemaru)
Signature color: #ff3b2f (neon, weak points, eyes), on dark armor.
Design: OTAKEMARU.EXE, THE ONI KING: a colossal oni machine as tall as a building (12 m), red iron skin, golden horns, a wild white mane of cables, a demon face mask with glowing eyes; it stands at the far end of the roof and fights with two giant FISTS.
What it does in the fight (design the shapes so these read clearly): Fist slams on red circles, the fallen fist stays down to be cut; roars.
Deliver: CONCEPT SHEET + PARTS SHEET, then these 3D files per the technical spec:
- otakemaru_body.glb — the body without forearms (pivot: ground center; the camera sees mostly the upper body).
- otakemaru_fist.glb — one giant fist with forearm (pivot: the elbow), used for left and right (mirrored).
```
