# Overdrive: Cyber Slash — Unreal Engine 5 migration kit

Everything exported from the web build (v130) for a rebuild in Unreal Engine 5.5:

- data and rules
- models, audio, art and fonts
- text in four languages
- a C++ starter project that already runs the core loop

**Start with `README-HE.md`** (setup guide, in Hebrew), then `Docs/PORTING_PLAN.md` (the plan, in English).

| Folder | Contents |
|---|---|
| `UnrealProject/` | UE 5.5 C++ project: fixed-step plane simulation, hero, enemies, boss framework, bullets, debug HUD. Placeholder spheres until meshes are set. |
| `Data/` | 19 DataTables + 3 story tables (CSV, row structs in C++), String Tables, PO files (he/ar/ru). |
| `Assets/` | GLB models, hero art, SFX (WAV), music (OGG), fonts (TTF, OFL). |
| `Docs/` | `GDD.md` (every rule and number), `PORTING_PLAN.md`, `LICENSES.md`, reference screenshots. |
| `Tools/` | The scripts that regenerate all of the above from the web build. |

This is a rewrite kit, not an automatic conversion.
The C++ was syntax-checked against a mock of the Unreal API but has not been compiled against the real engine.
See "Limits" in `Docs/PORTING_PLAN.md`.

In this repository, `unreal/` holds the text parts: code, data, docs and tools. The binary assets (models, audio, art, fonts, screenshots, about 90 MB) are in the kit zips and can be regenerated with `Tools/` (see `Tools/README.md`).
