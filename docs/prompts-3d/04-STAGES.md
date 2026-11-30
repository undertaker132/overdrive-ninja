# STAGES — a new look for every chapter (sky, city, train roof)

These are mostly IMAGES, which Gemini can make directly: a 360° sky, a city backdrop strip and a seamless train-roof texture for every theme. 3D props are optional.

## MASTER PROMPT (paste once)

```
You are the environment art director of OVERDRIVE: CYBER SLASH. Every fight happens on the ROOF OF A SPEEDING MAGLEV TRAIN at night (or in the sky, sea, space, depending on the chapter). The camera looks down and forward along the train, so the sky and the far city fill the upper half of the screen and the train roof fills the lower half. I will send you one theme at a time. For each theme create these images:
1) SKY: a seamless 360° equirectangular panorama, 4096 x 2048, horizon exactly in the middle, no ground in the lower half (dark haze below the horizon), no text, no characters.
2) CITY BACKDROP: a wide horizontal strip, 4096 x 1024, TRANSPARENT background (PNG), the distant skyline / landscape silhouette of the theme with lit windows and signs, designed to tile left-right seamlessly.
3) TRAIN ROOF: a SEAMLESS TILEABLE top-down texture, 2048 x 2048, of the train car roof for this theme (panels, seams, vents, warning stripes, wet reflections where it fits), plus a matching EMISSIVE mask image (black, with only the glowing lines in color) of the same size.
4) (optional) PROPS SHEET: 4–6 small objects that belong on this roof or beside the tracks (front/side views, grey background), for 3D.

STYLE BIBLE — OVERDRIVE: CYBER SLASH (apply to everything)
- Setting: Neo-Edo, a neon cyberpunk Japan. Fights happen on the roof of a speeding maglev train at night.
- Look: stylized anime-cyberpunk 3D, cel-shaded friendly (think a premium anime action game), NOT photoreal, NOT blocky, NOT low-effort primitives.
- Materials: dark, matte, saturated base armor/cloth + thin glowing neon lines (emissive) in the character's two colors. Glow lives on trims, visors, seams, blade edges — never the whole body.
- Readability: the camera is above and behind the player, objects are small on a phone screen. Use big, clear silhouette shapes (horns, hats, wings, shields, tails), strong color blocking, high contrast between body and neon trim.
- Proportions: heroic anime (about 7.5 heads tall for humans), slightly larger hands, feet and head than realistic for readability.

All images: no text or logos, no people, consistent lighting direction, rich but not noisy detail, readable contrast (the fight on top must stay readable: keep the roof darker and calmer than the sky).
```

## THEME PROMPTS (one at a time)

### TITAN EXPRESS — `maglev`
```
THEME: TITAN EXPRESS  (id: maglev)
Used in: Chapter 1 SKYFALL — The Titan Express
Mood: The Titan Express at night: a sleek white-and-cyan maglev train racing between neon skyscrapers, holographic billboards, rain.
Palette from the game: background #05060f, sky gradient #0b1030 to #22093a, roof #0b0f22, rail neon #00f2fe.
Deliver: maglev_sky.png (4096x2048 equirect), maglev_city.png (4096x1024 transparent, tiles left-right), maglev_roof.png + maglev_roof_emissive.png (2048x2048 seamless), optional maglev_props sheet.
```

### NEON UNDERCITY — `undercity`
```
THEME: NEON UNDERCITY  (id: undercity)
Used in: Chapter 2 NEON UNDERCITY — Black markets and checkpoints
Mood: The Neon Undercity: black markets under the elevated tracks, steam, paper lanterns mixed with neon kanji signs, crowded alleys far below.
Palette from the game: background #0a0410, sky gradient #2a0828 to #062028, roof #120a1c, rail neon #ff2bd6.
Deliver: undercity_sky.png (4096x2048 equirect), undercity_city.png (4096x1024 transparent, tiles left-right), undercity_roof.png + undercity_roof_emissive.png (2048x2048 seamless), optional undercity_props sheet.
```

### GHOST LINE — `ghost`
```
THEME: GHOST LINE  (id: ghost)
Used in: Chapter 3 GHOST PROTOCOL — The abandoned Ghost Line
Mood: The abandoned Ghost Line: a dead commuter line through a misty ruined district, flickering broken signs, overgrown concrete, pale green fog.
Palette from the game: background #020806, sky gradient #03140c to #010402, roof #06100c, rail neon #00ff88.
Deliver: ghost_sky.png (4096x2048 equirect), ghost_city.png (4096x1024 transparent, tiles left-right), ghost_roof.png + ghost_roof_emissive.png (2048x2048 seamless), optional ghost_props sheet.
```

### ORBITAL SPIRE — `spire`
```
THEME: ORBITAL SPIRE  (id: spire)
Used in: Chapter 4 SHOGUN'S ASCENT — The top of Kurogane Tower
Mood: Shogun's Ascent: the tracks spiral up the side of Kurogane Tower above the clouds at sunset, gold-and-violet sky, corporate banners.
Palette from the game: background #07041a, sky gradient #1d0b4a to #ff6a3d, roof #100c26, rail neon #ffd700.
Deliver: spire_sky.png (4096x2048 equirect), spire_city.png (4096x1024 transparent, tiles left-right), spire_roof.png + spire_roof_emissive.png (2048x2048 seamless), optional spire_props sheet.
```

### SHOGUN CORE — `core`
```
THEME: SHOGUN CORE  (id: core)
Used in: Chapter 21 ENCORE — Every legend, one last time
Mood: The Core: the machine heart of the city, cables and reactors, white-hot energy conduits, a cathedral of servers.
Palette from the game: background #0d0204, sky gradient #2a0006 to #050001, roof #12060a, rail neon #ff0844.
Deliver: core_sky.png (4096x2048 equirect), core_city.png (4096x1024 transparent, tiles left-right), core_roof.png + core_roof_emissive.png (2048x2048 seamless), optional core_props sheet.
```

### ORBITAL RING — `storm`
```
THEME: ORBITAL RING  (id: storm)
Used in: Chapter 5 STORM FRONT — Bonus chapter: above the clouds; Chapter 22 AFTERGLOW — The storm after the show
Mood: Storm Front: tracks above the clouds in a lightning storm, black-violet clouds lit from inside, rain sweeping sideways.
Palette from the game: background #04060c, sky gradient #141c2e to #2b3550, roof #0c1220, rail neon #9fd8ff.
Deliver: storm_sky.png (4096x2048 equirect), storm_city.png (4096x1024 transparent, tiles left-right), storm_roof.png + storm_roof_emissive.png (2048x2048 seamless), optional storm_props sheet.
```

### NULL SPACE — `void`
```
THEME: NULL SPACE  (id: void)
Used in: Chapter 6 NULL PROTOCOL — Bonus chapter: the copy in the machine; Chapter 21 SECRETS — An EX boss for every act
Mood: Null Protocol: a digital void, black space with white wireframe grids, glitching geometry, inverted colors at the edges.
Palette from the game: background #050505, sky gradient #101012 to #1a0006, roof #0b0b0e, rail neon #f2f2f2.
Deliver: void_sky.png (4096x2048 equirect), void_city.png (4096x1024 transparent, tiles left-right), void_roof.png + void_roof_emissive.png (2048x2048 seamless), optional void_props sheet.
```

### NEON HARBOR — `harbor`
```
THEME: NEON HARBOR  (id: harbor)
Used in: Chapter 7 NEON TIDE — The Kurogane harbor
Mood: Neon Tide: the Kurogane harbor at night, container cranes, ships lit in teal, waves, lighthouse beams.
Palette from the game: background #03090c, sky gradient #06202a to #0a0f24, roof #081418, rail neon #2fe6c8.
Deliver: harbor_sky.png (4096x2048 equirect), harbor_city.png (4096x1024 transparent, tiles left-right), harbor_roof.png + harbor_roof_emissive.png (2048x2048 seamless), optional harbor_props sheet.
```

### IRON MONASTERY — `temple`
```
THEME: IRON MONASTERY  (id: temple)
Used in: Chapter 8 IRON MONASTERY — Where two brothers learned the blade; Chapter 23 THE ONI KING — The old legends wake in steel
Mood: The Iron Monastery: mountain temples with pagodas and bronze bells, autumn maples, incense smoke, torii gates lit by neon.
Palette from the game: background #0b0706, sky gradient #3a1a2a to #ff8a4a, roof #1a1210, rail neon #ff9a3d.
Deliver: temple_sky.png (4096x2048 equirect), temple_city.png (4096x1024 transparent, tiles left-right), temple_roof.png + temple_roof_emissive.png (2048x2048 seamless), optional temple_props sheet.
```

### BLACK TOWER — `summit`
```
THEME: BLACK TOWER  (id: summit)
Used in: Chapter 9 ZERO HOUR — The Black Tower
Mood: Zero Hour: the top of the Black Tower, a dark glass skyline, a huge clock face, red warning lights.
Palette from the game: background #05040a, sky gradient #120a24 to #2a0a12, roof #0b0a12, rail neon #ffd700.
Deliver: summit_sky.png (4096x2048 equirect), summit_city.png (4096x1024 transparent, tiles left-right), summit_roof.png + summit_roof_emissive.png (2048x2048 seamless), optional summit_props sheet.
```

### NEON HIGHWAY — `highway`
```
THEME: NEON HIGHWAY  (id: highway)
Used in: Arcade
Mood: The Neon Highway: a sky-highway of light trails, cars streaking below, billboards.
Palette from the game: background #06060c, sky gradient #0a0618 to #2a0a2a, roof #0c0d14, rail neon #ffd23f.
Deliver: highway_sky.png (4096x2048 equirect), highway_city.png (4096x1024 transparent, tiles left-right), highway_roof.png + highway_roof_emissive.png (2048x2048 seamless), optional highway_props sheet.
```

### ORBITAL ELEVATOR — `orbital`
```
THEME: ORBITAL ELEVATOR  (id: orbital)
Used in: Chapter 10 ORBITAL SPIRE — The space elevator tracks
Mood: Orbital Spire: the space elevator tracks, Earth below, stars, solar panels, a thin atmosphere glow.
Palette from the game: background #020205, sky gradient #000000 to #1a0b2e, roof #111522, rail neon #00f2fe.
Deliver: orbital_sky.png (4096x2048 equirect), orbital_city.png (4096x1024 transparent, tiles left-right), orbital_roof.png + orbital_roof_emissive.png (2048x2048 seamless), optional orbital_props sheet.
```

### THE DATA VOID — `datavoid`
```
THEME: THE DATA VOID  (id: datavoid)
Used in: Chapter 11 THE DATA VOID — Corrupted neural servers
Mood: The Data Void: corrupted neural servers, floating data blocks, magenta corruption, scanlines.
Palette from the game: background #04020a, sky gradient #0a0414 to #1a0628, roof #0c0814, rail neon #c45bff.
Deliver: datavoid_sky.png (4096x2048 equirect), datavoid_city.png (4096x1024 transparent, tiles left-right), datavoid_roof.png + datavoid_roof_emissive.png (2048x2048 seamless), optional datavoid_props sheet.
```

### PROJECT GENESIS — `apex`
```
THEME: PROJECT GENESIS  (id: apex)
Used in: Chapter 12 PROJECT GENESIS — The heart of the machine
Mood: Project Genesis: the heart of the machine, golden halos of machinery, white light, an artificial sky.
Palette from the game: background #0a0804, sky gradient #1a1408 to #3a2a08, roof #141008, rail neon #ffd700.
Deliver: apex_sky.png (4096x2048 equirect), apex_city.png (4096x1024 transparent, tiles left-right), apex_roof.png + apex_roof_emissive.png (2048x2048 seamless), optional apex_props sheet.
```

### SHRINE OF ECHOES — `sakura`
```
THEME: SHRINE OF ECHOES  (id: sakura)
Used in: Chapter 13 SHRINE OF ECHOES — The old shrine district
Mood: Shrine of Echoes: an old shrine district in full cherry blossom, petals in the wind, stone lanterns, pink neon.
Palette from the game: background #0b0610, sky gradient #2a0a2a to #ff6aa8, roof #160c16, rail neon #ff9ad5.
Deliver: sakura_sky.png (4096x2048 equirect), sakura_city.png (4096x1024 transparent, tiles left-right), sakura_roof.png + sakura_roof_emissive.png (2048x2048 seamless), optional sakura_props sheet.
```

### THE ABYSS LINE — `abyss`
```
THEME: THE ABYSS LINE  (id: abyss)
Used in: Chapter 14 THE ABYSS LINE — The deep-sea data cable
Mood: The Abyss Line: tracks through a deep-sea data cable tunnel, bioluminescent creatures, teal light, bubbles.
Palette from the game: background #01070a, sky gradient #021418 to #04303a, roof #061214, rail neon #2ee6c8.
Deliver: abyss_sky.png (4096x2048 equirect), abyss_city.png (4096x1024 transparent, tiles left-right), abyss_roof.png + abyss_roof_emissive.png (2048x2048 seamless), optional abyss_props sheet.
```

### SKY ELEVATOR — `skyroad`
```
THEME: SKY ELEVATOR  (id: skyroad)
Used in: Chapter 15 SKY ELEVATOR — The road to the sky
Mood: Sky Elevator: a road to the sky through towering clouds at dawn, the city far below, warm light.
Palette from the game: background #03040c, sky gradient #060a20 to #2a3a6a, roof #0a0e1c, rail neon #9fb8ff.
Deliver: skyroad_sky.png (4096x2048 equirect), skyroad_city.png (4096x1024 transparent, tiles left-right), skyroad_roof.png + skyroad_roof_emissive.png (2048x2048 seamless), optional skyroad_props sheet.
```

### ORBITAL RING — `starring`
```
THEME: ORBITAL RING  (id: starring)
Used in: Chapter 16 ORBITAL RING — The mirror station
Mood: Orbital Ring: a mirror station ringing the planet, polished mirror panels, sunlight glare, deep space.
Palette from the game: background #020208, sky gradient #000004 to #0a1a3a, roof #0c0e18, rail neon #fff3c4.
Deliver: starring_sky.png (4096x2048 equirect), starring_city.png (4096x1024 transparent, tiles left-right), starring_roof.png + starring_roof_emissive.png (2048x2048 seamless), optional starring_props sheet.
```

### OVERGROWN RUINS — `ruins`
```
THEME: OVERGROWN RUINS  (id: ruins)
Used in: Chapter 17 OVERGROWN RUINS — Below the oldest district
Mood: Overgrown Ruins: the oldest district swallowed by jungle, vines over neon, ancient statues, fireflies.
Palette from the game: background #040a06, sky gradient #06140a to #1a3a18, roof #0e140c, rail neon #7dff9a.
Deliver: ruins_sky.png (4096x2048 equirect), ruins_city.png (4096x1024 transparent, tiles left-right), ruins_roof.png + ruins_roof_emissive.png (2048x2048 seamless), optional ruins_props sheet.
```

### THE FIRST CODE — `origin`
```
THEME: THE FIRST CODE  (id: origin)
Used in: Chapter 18 THE FIRST CODE — Where every machine began
Mood: The First Code: where every machine began, white endless space, floating circuit script, a calm ancient feeling.
Palette from the game: background #0c0c10, sky gradient #e8e6e0 to #9a968e, roof #16161c, rail neon #ffd700.
Deliver: origin_sky.png (4096x2048 equirect), origin_city.png (4096x1024 transparent, tiles left-right), origin_roof.png + origin_roof_emissive.png (2048x2048 seamless), optional origin_props sheet.
```

### FROSTBYTE WINTER — `winter`
```
THEME: FROSTBYTE WINTER  (id: winter)
Used in: Arcade
Mood: A frozen line: snow-covered tracks, aurora in the sky, icy neon, breath steam.
Palette from the game: background #05080e, sky gradient #0a1424 to #2a4a6a, roof #0e141e, rail neon #bff4ff.
Deliver: winter_sky.png (4096x2048 equirect), winter_city.png (4096x1024 transparent, tiles left-right), winter_roof.png + winter_roof_emissive.png (2048x2048 seamless), optional winter_props sheet.
```

### NIGHT PARADE — `parade`
```
THEME: NIGHT PARADE  (id: parade)
Used in: Chapter 19 NIGHT PARADE — A hundred demons walk
Mood: Night Parade: a hundred demons walk, a street festival of yokai lanterns, red and orange, masks and banners.
Palette from the game: background #0a0504, sky gradient #1a0806 to #4a1a08, roof #140a06, rail neon #ff7a1a.
Deliver: parade_sky.png (4096x2048 equirect), parade_city.png (4096x1024 transparent, tiles left-right), parade_roof.png + parade_roof_emissive.png (2048x2048 seamless), optional parade_props sheet.
```

### THE HOLLOW MOON — `hollow`
```
THEME: THE HOLLOW MOON  (id: hollow)
Used in: Chapter 20 THE HOLLOW MOON — Where the parade ends
Mood: The Hollow Moon: a giant red moon over a dark city, the parade's end, silence, long shadows.
Palette from the game: background #06040c, sky gradient #0e0618 to #2a0a2a, roof #0e0a16, rail neon #ff4a6a.
Deliver: hollow_sky.png (4096x2048 equirect), hollow_city.png (4096x1024 transparent, tiles left-right), hollow_roof.png + hollow_roof_emissive.png (2048x2048 seamless), optional hollow_props sheet.
```

### TRAINING DOJO — `dojo`
```
THEME: TRAINING DOJO  (id: dojo)
Used in: arcade modes
Mood: The training dojo: a calm wooden dojo floor on a rooftop with paper screens and soft neon, practice dummies.
Palette from the game: background #0a0806, sky gradient #1a120a to #0a0604, roof #1c140c, rail neon #ffb347.
Deliver: dojo_sky.png (4096x2048 equirect), dojo_city.png (4096x1024 transparent, tiles left-right), dojo_roof.png + dojo_roof_emissive.png (2048x2048 seamless), optional dojo_props sheet.
```
