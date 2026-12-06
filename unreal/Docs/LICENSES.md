# Licenses and credits for the kit's assets

Most of the kit was made by the game itself or by you. The third-party pieces are listed below with their licenses.
Keep this file with the project and put the credits in the game's credits screen.

## Made for this game (yours)
| Assets | Source |
|---|---|
| `Assets/Audio/SFX/*.wav` | Recorded from the game's own sound synthesizer (code in the web build). |
| `Assets/Audio/Music/*.ogg` | Recorded from the game's own procedural music (code in the web build). |
| `Assets/GameModels/**` | Exported from the web build's 3D scene, which builds these shapes in code. If a model there was drawn on top of a third-party model (Mixamo, Quaternius; see below), that model's license applies to it. |
| `Assets/Art/HeroFullArt`, `Assets/Art/HeroPortraits` | The hero art you supplied (made with Gemini). Check that Google's terms for generated images fit your release. |
| `Assets/Art/AppIcons`, `Docs/StoreMedia`, `Docs/Screenshots` | The game's icons and captures of the web build. |
| `Data/**`, `Docs/**`, `UnrealProject/**`, `Tools/**` | Generated from the web build for this port. |

## Third-party
| Asset | Author | License | Notes |
|---|---|---|---|
| `Assets/Models/robot.glb` ("RobotExpressive") | Tomás Laulhé (Quaternius) | CC0 1.0 | No attribution required (credit is nice). |
| `Assets/Models/fox.glb` | Model: PixelMannen (CC0). Rigging and animation: tomkranis (CC BY 4.0). glTF conversion: AsoboStudio and scurest (CC BY 4.0) | CC BY 4.0 | **Attribution required** in the credits. |
| `Assets/Models/xbot.glb`, `soldier.glb` ("X Bot", "Soldier") | Mixamo (Adobe) | Mixamo terms: free to use in games and films | **Do not redistribute the raw model files** outside a built game. For the Unreal project, download them yourself as FBX from mixamo.com with your Adobe account, and do not commit them to a public repository. |
| `Assets/Models/melee.glb` (sword animations, "KayKit Character Animations") | Kay Lousberg | CC0 1.0 | |
| `Assets/Models/orc.glb`, `demon.glb`, `bluedemon.glb` ("Ultimate Monsters") | Quaternius | CC0 1.0 | |
| `Assets/Audio/SFX_Samples/*.wav` | Kenney (Impact Sounds, RPG Audio, Sci-Fi Sounds, Digital Audio, Music Jingles) | CC0 1.0 | |
| `Assets/Fonts/ChakraPetch-*.ttf` | The Chakra Petch Project Authors | SIL Open Font License 1.1 (`OFL_chakrapetch.txt`) | Free to embed in a game. Ship the OFL text with it. |
| `Assets/Fonts/Rajdhani-*.ttf` | Indian Type Foundry | SIL OFL 1.1 (`OFL_rajdhani.txt`) | |
| `Assets/Fonts/ShareTechMono-Regular.ttf` | Carrois Type Design, Ralph du Carrois (Reserved Font Name "Share") | SIL OFL 1.1 (`OFL_sharetechmono.txt`) | |
| `Assets/Fonts/Rubik-*.ttf` | The Rubik Project Authors | SIL OFL 1.1 (`OFL_rubik.txt`) | Hebrew, Latin, Cyrillic, Arabic. |
| `Assets/Fonts/Cairo-*.ttf` | The Cairo Project Authors | SIL OFL 1.1 (`OFL_cairo.txt`) | Arabic and Latin. |
| three.js r160 (used only by the web build and `Tools/gltf`) | three.js authors | MIT | Not needed inside Unreal. |

## Unreal Engine
Unreal Engine is free to use. Epic takes a 5% royalty on a game's gross revenue above US$1,000,000 (lifetime, per product), with exceptions such as revenue through the Epic Games Store.
Read the current EULA at https://www.unrealengine.com/eula before release, because the terms change.
