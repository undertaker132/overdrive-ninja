// Turn the game's data (ue/gamedata.json, dumped from the live build) into Unreal Engine 5 import files:
//  · Data/DataTables/DT_*.csv     — one CSV per DataTable, columns named exactly like the row struct's properties
//  · Source/.../OverdriveDataRows.h — the row structs (FTableRowBase), generated from the SAME schema, so they always match
//  · Data/Localization/ST_Game.csv — a String Table (Key, SourceString) with every English string the tables and the UI use
//  · Data/Localization/{he,ar,ru}/Game.po — the translations, keyed "ST_Game,<Key>" for the Localization Dashboard
//  · Data/Localization/strings_all.csv — one sheet with Key / en / he / ar / ru side by side, for people
// Usage: node ue_tables.js <gamedata.json> <kitDir>
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), KIT = process.argv[3];
const M = process.argv[4] ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : { bosses: {}, stages: [] };
const MS = {}; for (const x of M.stages) MS[x.id] = x; const BHP = (D.difficulties[1] || {}).bhp || 1;
const ST_PATH = '/Game/Overdrive/Data/ST_Game.ST_Game';
const mk = p => fs.mkdirSync(p, { recursive: true });

// ---------- strings: every FText goes through the String Table ----------
const STR = new Map(); // english -> key
const slug = s => String(s).toUpperCase().replace(/\{(\d)\}/g, 'P$1').replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48) || 'TXT';
function key(en, hint) {
  en = String(en == null ? '' : en); if (!en) return null;
  if (STR.has(en)) return STR.get(en);
  let k = (hint ? hint + '_' : '') + slug(en), n = 2; const used = new Set(STR.values());
  while (used.has(k)) k = (hint ? hint + '_' : '') + slug(en) + '_' + n++;
  STR.set(en, k); return k;
}
const q = s => '"' + String(s).replace(/"/g, '""') + '"';
const loc = (en, hint) => { const k = key(en, hint); return k ? `LOCTABLE("${ST_PATH}", "${k}")` : ''; };

// ---------- value encoders (UE ImportText formats) ----------
function rgba(c) {
  if (!c) return [0, 0, 0, 0]; c = String(c).trim();
  let m = c.match(/^#([0-9a-f]{3})$/i); if (m) return [...m[1]].map(h => parseInt(h + h, 16)).concat(255);
  m = c.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i); if (m) return [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)).concat(m[2] ? parseInt(m[2], 16) : 255);
  m = c.match(/^rgba?\(([^)]+)\)$/i); if (m) { const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], Math.round((p[3] == null ? 1 : p[3]) * 255)]; }
  return [255, 0, 255, 255];
}
const ENC = {
  FText: v => v == null || v === '' ? '' : loc(v[0], v[1]),
  FName: v => v == null ? 'None' : String(v),
  FString: v => v == null ? '' : String(v),
  int32: v => String(Math.round(+v || 0)),
  float: v => { const n = +v || 0; return Number.isInteger(n) ? n.toFixed(1) : String(+n.toFixed(6)); },
  bool: v => v ? 'True' : 'False',
  FColor: v => { const [r, g, b, a] = rgba(v); return `(B=${b},G=${g},R=${r},A=${a})`; },
  'TArray<FName>': v => '(' + (v || []).map(x => q(x)).join(',') + ')',
  'TArray<float>': v => '(' + (v || []).map(x => ENC.float(x)).join(',') + ')',
  'TArray<int32>': v => '(' + (v || []).map(x => ENC.int32(x)).join(',') + ')',
  'TMap<FName, float>': v => '(' + Object.entries(v || {}).map(([k, x]) => '(' + q(k) + ', ' + ENC.float(x) + ')').join(',') + ')'
};
const T = (en, hint) => en == null || en === '' ? null : [en, hint];

// ---------- the schema: table -> struct -> columns ----------
const asArr = o => Array.isArray(o) ? o : Object.entries(o).map(([id, v]) => Object.assign({ id }, v));
const upg = [].concat(
  D.perks.map(r => Object.assign({ _k: 'Perk' }, r)), D.legends.map(r => Object.assign({ _k: 'Legend' }, r)),
  D.elements.map(r => Object.assign({ _k: 'Element' }, r)), D.hammers.map(r => Object.assign({ _k: 'Hammer' }, r)));
const syn = [].concat(D.synergies.map(r => Object.assign({ _k: 'Synergy' }, r)), D.duos.map(r => Object.assign({ _k: 'Duo' }, r)));
const SCHEMA = [
  { t: 'Heroes', s: 'FOverdriveHeroRow', doc: 'A hero skin: a body type (the rig/mesh family) dressed in two colors', rows: D.heroes, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'HERO')], ['Description', 'FText', r => T(r.desc, 'HERO_DESC')],
    ['Body', 'FName', r => r.body, 'Body type = which skeletal mesh family (ninja, samurai, ronin, oni, wolf, kitsune, dragon, shogun, ...)'],
    ['PrimaryColor', 'FColor', r => r.a], ['SecondaryColor', 'FColor', r => r.b],
    ['Cost', 'int32', r => r.cost, 'Credits in the shop; 0 = free, -1 = only by unlock'],
    ['Archetype', 'FName', r => r.archetype, 'agile / heavy / master / ... (a small stat flavor)'],
    ['UnlockType', 'FName', r => r.unlock ? r.unlock.t : 'None', 'stars / ach / ref / event / season / feat'],
    ['UnlockValue', 'FString', r => r.unlock ? String(r.unlock.n != null ? r.unlock.n : r.unlock.id != null ? r.unlock.id : r.unlock.m != null ? r.unlock.m : r.unlock.ev || '') : ''],
    ['Season', 'int32', r => r.season || 0]] },
  { t: 'Weapons', s: 'FOverdriveWeaponRow', doc: 'A blade: every number the dash-slash uses', rows: D.weapons, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'WPN')], ['Description', 'FText', r => T(r.desc, 'WPN_DESC')],
    ['Family', 'FName', r => r.family, 'arc / heavy / twin / reach / sweep / fist / ranged / fan — sets the alterattack and the swing'],
    ['Damage', 'float', r => r.dmg, 'Damage per hit (enemy HP is in the same units)'],
    ['DashSpeed', 'float', r => r.speed, 'Dash speed in game px/s (1 px = 1 cm works well in UE)'],
    ['Charges', 'int32', r => r.ch, 'Dash charges'], ['CritChance', 'float', r => r.crit], ['CritMultiplier', 'float', r => r.cm],
    ['HeatPerDash', 'float', r => r.heat, 'Blade heat per dash (100 = overheat)'], ['Reach', 'float', r => r.reach, 'Extra hit radius in px'],
    ['Cost', 'int32', r => r.cost, '-1 = crate / relic only'], ['GlowColor', 'FColor', r => r.glow],
    ['AddedInVersion', 'int32', r => r.v || 0], ['bLimited', 'bool', r => r.lim], ['bRelic', 'bool', r => r.relic]] },
  { t: 'Enemies', s: 'FOverdriveEnemyRow', doc: 'An enemy type (behaviors are in the GDD, section Enemies)', rows: D.enemies, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'ENEMY')], ['Radius', 'float', r => r.r, 'Collision radius in px'], ['HP', 'float', r => r.hp],
    ['Speed', 'float', r => r.spd, 'px/s'], ['Color', 'FColor', r => r.col], ['Score', 'int32', r => r.v], ['Coins', 'int32', r => r.coins],
    ['bMiniBoss', 'bool', r => r.mb]] },
  { t: 'Bosses', s: 'FOverdriveBossRow', doc: 'A boss (HP, phases and attacks are in the GDD, section Bosses)', rows: D.bosses, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'BOSS')], ['Subtitle', 'FText', r => T(r.sub, 'BOSS_SUB')], ['Color', 'FColor', r => r.col],
    ['BaseHP', 'float', r => M.bosses[r.id] ? +(M.bosses[r.id].hp / BHP).toFixed(1) : 0, 'HP before the difficulty multiplier (x BossHP of DT_Difficulties; +35% per boss level)'],
    ['Radius', 'float', r => M.bosses[r.id] ? M.bosses[r.id].r : 0, 'Body hit radius in px'],
    ['PartNames', 'TArray<FName>', r => M.bosses[r.id] ? M.bosses[r.id].parts.map(p => String(p.name).replace(/ /g, '_')) : [], 'Breakable parts; while any lives the body usually takes reduced damage'],
    ['PartBaseHP', 'TArray<float>', r => M.bosses[r.id] ? M.bosses[r.id].parts.map(p => +(p.hp / BHP).toFixed(1)) : []],
    ['Phase2AtHPPercent', 'float', r => { const m = M.bosses[r.id]; const x = m && m.phaseAt.find(q => q[0] === 2); return x ? x[1] : 0; }, 'Measured in the web build; 0 = phase change is not HP based (e.g. all parts broken)'],
    ['Phase3AtHPPercent', 'float', r => { const m = M.bosses[r.id]; const x = m && m.phaseAt.find(q => q[0] === 3); return x ? x[1] : 0; }],
    ['States', 'TArray<FName>', r => M.bosses[r.id] ? Object.keys(M.bosses[r.id].states) : [], 'The state machine states seen in a measured fight']] },
  { t: 'Chapters', s: 'FOverdriveChapterRow', doc: 'A story chapter', rows: D.chapters, id: (r, i) => 'CH' + String(r.n).padStart(2, '0'), cols: [
    ['Number', 'int32', r => r.n], ['DisplayName', 'FText', r => T(r.name, 'CH')], ['Subtitle', 'FText', r => T(r.sub, 'CH_SUB')],
    ['Theme', 'FName', r => r.theme, 'Row in DT_Themes'], ['bBonus', 'bool', r => r.bonus], ['BonusNumber', 'int32', r => r.bn || 0],
    ['LockText', 'FText', r => T(r.lock, 'LOCK')], ['bSecret', 'bool', r => r.secret]] },
  { t: 'Stages', s: 'FOverdriveStageRow', doc: 'A story stage and its objective', rows: D.stages, id: r => 'S_' + r.id.replace(/[^A-Za-z0-9]/g, '_'), cols: [
    ['StageId', 'FString', r => r.id], ['Index', 'int32', r => r.index], ['Chapter', 'int32', r => r.ch, '0-based chapter index'],
    ['DisplayName', 'FText', r => T(r.name, 'STAGE')], ['Theme', 'FName', r => r.theme],
    ['Objective', 'FName', r => r.obj.t, 'kill / survive / boss / hack / defend / courier / nodes / collect / escort / reflect / gauntlet / combo'],
    ['ObjectiveCount', 'int32', r => r.obj.n || 0], ['ObjectiveSeconds', 'float', r => r.obj.s || 0],
    ['ObjectiveBoss', 'FName', r => r.obj.b || 'None'], ['ObjectiveHP', 'float', r => r.obj.hp || 0, 'Defend/courier/escort target HP, or boss HP multiplier in a chain'],
    ['ObjectiveList', 'TArray<FName>', r => r.obj.list || r.obj.chain || [], 'Gauntlet mini-bosses or a boss chain, in order'],
    ['Modifiers', 'TArray<FName>', r => Object.keys(r.mod || {}), 'dark / storm / reflectOnly / superhot'],
    ['bFinal', 'bool', r => r.final], ['SecretLevel', 'int32', r => r.secret || 0], ['bExtra', 'bool', r => r.ex],
    ['SpawnPool', 'TMap<FName, float>', r => (MS[r.id] || {}).pool || {}, 'Enemy type -> spawn weight'],
    ['MaxAlive', 'int32', r => (MS[r.id] || {}).max || 0, 'Base cap of live enemies (the director adds up to +2 with skill)'],
    ['SpawnInterval', 'float', r => (MS[r.id] || {}).rate || 0, 'Seconds between spawns before difficulty and skill scaling'],
    ['EliteChance', 'float', r => (MS[r.id] || {}).elite || 0],
    ['Traps', 'TArray<FName>', r => Object.keys((MS[r.id] || {}).traps || {}), 'Arena set pieces (turrets, mines, barrels, ...)'],
    ['UnlocksSkill', 'FName', r => (MS[r.id] || {}).unlock || 'None'], ['Tutorial', 'FName', r => (MS[r.id] || {}).tut || 'None'],
    ['bSafe', 'bool', r => (MS[r.id] || {}).safe, 'A first stage: shields reboot instead of failing']] },
  { t: 'Themes', s: 'FOverdriveThemeRow', doc: 'A stage look: sky, roof and neon colors, rain and scroll speed', rows: asArr(D.themes), id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'THEME')], ['Background', 'FColor', r => r.bg], ['SkyTop', 'FColor', r => r.sky1], ['SkyBottom', 'FColor', r => r.sky2],
    ['Roof', 'FColor', r => r.roof], ['Roof2', 'FColor', r => r.roof2], ['Seam', 'FColor', r => r.seam], ['Rail', 'FColor', r => r.rail],
    ['Building1', 'FColor', r => r.b1], ['Building2', 'FColor', r => r.b2], ['Window', 'FColor', r => r.win],
    ['Rain', 'float', r => r.rain, '0..1 rain density'], ['ScrollSpeed', 'float', r => r.speed, 'World scroll px/s (the train speed)'],
    ['bTunnel', 'bool', r => r.tunnel], ['bStars', 'bool', r => r.stars], ['bGrid', 'bool', r => r.grid], ['bStorm', 'bool', r => r.storm],
    ['bGlitchy', 'bool', r => r.glitchy], ['bDojo', 'bool', r => r.dojo]] },
  { t: 'Difficulties', s: 'FOverdriveDifficultyRow', doc: 'A difficulty: multipliers on the base numbers', rows: D.difficulties, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'DIFF')], ['Description', 'FText', r => T(r.desc, 'DIFF_DESC')],
    ['EnemyHP', 'float', r => r.ehp], ['EnemySpeed', 'float', r => r.espd], ['BulletSpeed', 'float', r => r.bspd], ['FireRate', 'float', r => r.fire],
    ['SpawnRate', 'float', r => r.spawn], ['PlayerShields', 'int32', r => r.hp], ['ParryWindowBonus', 'float', r => r.parry, 'Seconds added to the parry window'],
    ['ScoreMult', 'float', r => r.score], ['CreditMult', 'float', r => r.cred], ['BossHP', 'float', r => r.bhp], ['EliteChance', 'float', r => r.elite],
    ['DDAMin', 'float', r => (r.dda || [])[0], 'Adaptive difficulty lower bound'], ['DDAMax', 'float', r => (r.dda || [])[1]]] },
  { t: 'Upgrades', s: 'FOverdriveUpgradeRow', doc: 'A run upgrade card: perk, legend, element or hammer', rows: upg, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'UPG')], ['Description', 'FText', r => T(r.desc, 'UPG_DESC')], ['Kind', 'FName', r => r._k],
    ['Rarity', 'int32', r => r.r || 0, '0 common .. 3 legendary'], ['MaxStacks', 'int32', r => r.max || 1], ['Element', 'FName', r => r.el || 'None']] },
  { t: 'Synergies', s: 'FOverdriveSynergyRow', doc: 'Two upgrades that together unlock a bonus (synergy or duo hammer)', rows: syn, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'SYN')], ['Description', 'FText', r => T(r.desc, 'SYN_DESC')], ['Kind', 'FName', r => r._k],
    ['Requires', 'TArray<FName>', r => r.need]] },
  { t: 'Relics', s: 'FOverdriveRelicRow', doc: 'A run relic', rows: D.relics, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'RELIC')], ['Description', 'FText', r => T(r.desc, 'RELIC_DESC')], ['Color', 'FColor', r => r.c]] },
  { t: 'Pets', s: 'FOverdrivePetRow', doc: 'A pet that follows the hero', rows: D.pets, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'PET')], ['Kind', 'FText', r => T(r.kind, 'PET_KIND')], ['Description', 'FText', r => T(r.desc, 'PET_DESC')],
    ['Color', 'FColor', r => r.col], ['Cost', 'int32', r => r.cost], ['Event', 'FName', r => r.ev || 'None']] },
  { t: 'Achievements', s: 'FOverdriveAchievementRow', doc: 'An achievement and its credit reward', rows: D.achievements, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.name, 'ACH')], ['Description', 'FText', r => T(r.d, 'ACH_DESC')], ['Reward', 'int32', r => r.r]] },
  { t: 'Routes', s: 'FOverdriveRouteRow', doc: 'An endless-mode car you can pick at a fork', rows: asArr(D.routes), id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.n, 'ROUTE')], ['Description', 'FText', r => T(r.d, 'ROUTE_DESC')], ['Color', 'FColor', r => r.c], ['Tag', 'FText', r => T(r.tag, 'TAG')]] },
  { t: 'RouteShop', s: 'FOverdriveShopItemRow', doc: 'An item in the BLACK MARKET car', rows: D.routeShop, id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.n, 'SHOP')], ['Description', 'FText', r => T(r.d, 'SHOP_DESC')], ['Cost', 'int32', r => r.cost]] },
  { t: 'Rarities', s: 'FOverdriveRarityRow', doc: 'A crate rarity tier', rows: D.rarity.map((r, i) => Object.assign({ i }, r)), id: r => 'R' + r.i, cols: [
    ['DisplayName', 'FText', r => T(r.n, 'RARITY')], ['Color', 'FColor', r => r.c], ['Tier', 'int32', r => r.i]] },
  { t: 'Crates', s: 'FOverdriveCrateRow', doc: 'A crate: price, odds per rarity tier (percent), pity counters', rows: asArr(D.crateTypes), id: r => r.id, cols: [
    ['DisplayName', 'FText', r => T(r.n, 'CRATE')], ['Price', 'int32', r => r.price], ['Odds', 'TArray<float>', r => r.odds, 'Percent for tiers 0..4 (common..mythic)'],
    ['PityLegendary', 'int32', r => r.pl, 'Guaranteed LEGENDARY+ after this many opens without one'], ['PityMythic', 'int32', r => r.pm],
    ['Color', 'FColor', r => r.c], ['PoolKey', 'FName', r => r.k]] },
  { t: 'Talents', s: 'FOverdriveTalentRow', doc: 'A talent pick: at this mastery level choose A or B', rows: D.talents, id: (r, i) => 'T' + (i + 1), cols: [
    ['RequiredLevel', 'int32', r => r.need],
    ['OptionA', 'FName', r => r.a.id], ['OptionAName', 'FText', r => T(r.a.name, 'TAL')], ['OptionADescription', 'FText', r => T(r.a.desc, 'TAL_DESC')],
    ['OptionB', 'FName', r => r.b.id], ['OptionBName', 'FText', r => T(r.b.name, 'TAL')], ['OptionBDescription', 'FText', r => T(r.b.desc, 'TAL_DESC')]] },
  { t: 'MasteryLevels', s: 'FOverdriveMasteryRow', doc: 'Weapon mastery: total XP needed for each level', rows: D.masteryXP.map((x, i) => ({ i, x })), id: r => 'L' + r.i, cols: [
    ['Level', 'int32', r => r.i], ['XPRequired', 'int32', r => r.x]] }
];

// ---------- write the DataTables ----------
const DTD = path.join(KIT, 'Data', 'DataTables'); mk(DTD);
const csvCell = s => /[",\n]/.test(s) ? q(s) : s;
const summary = [];
for (const sc of SCHEMA) {
  const lines = [['Name'].concat(sc.cols.map(c => c[0])).join(',')], seen = new Set();
  sc.rows.forEach((r, i) => {
    let id = String(sc.id(r, i)); if (seen.has(id)) id += '_' + i; seen.add(id);
    lines.push([id].concat(sc.cols.map(c => csvCell(ENC[c[1]](c[2](r, i))))).join(','));
  });
  fs.writeFileSync(path.join(DTD, 'DT_' + sc.t + '.csv'), '﻿' + lines.join('\r\n') + '\r\n');
  summary.push([sc.t, sc.s, sc.rows.length]);
}

// ---------- the matching C++ row structs ----------
const SRC = path.join(KIT, 'UnrealProject', 'Source', 'Overdrive', 'Public', 'Data'); mk(SRC);
let h = `// GENERATED by tools/ue_tables.js from the web game's data — do not edit by hand; edit the generator and re-run it.
// Each struct matches one CSV in Data/DataTables (DT_<Table>.csv): the column names ARE the property names.
#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "OverdriveDataRows.generated.h"
`;
for (const sc of SCHEMA) {
  h += `\n/** ${sc.doc}. Import Data/DataTables/DT_${sc.t}.csv with this row type. */\nUSTRUCT(BlueprintType)\nstruct OVERDRIVE_API ${sc.s} : public FTableRowBase\n{\n\tGENERATED_BODY()\n`;
  for (const c of sc.cols) {
    const ty = c[1], def = ty === 'int32' ? ' = 0' : ty === 'float' ? ' = 0.f' : ty === 'bool' ? ' = false' : ty === 'FColor' ? ' = FColor::White' : '';
    h += (c[3] ? `\n\t/** ${c[3]} */` : '\n') + `\n\tUPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Overdrive")\n\t${ty} ${c[0]}${def};\n`;
  }
  h += '};\n';
}
// MSVC on a non-English Windows (e.g. Hebrew code page) warns or fails on non-ASCII source: keep the header ASCII
const ascii = t => t.replace(/[\u2014\u2013]/g, '-').replace(/\u00b7/g, '-').replace(/\u00d7/g, 'x').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2026/g, '...').replace(/\u2192/g, '->').replace(/[^\x00-\x7f]/g, '?');
fs.writeFileSync(path.join(SRC, 'OverdriveDataRows.h'), ascii(h));

// ---------- localization ----------
// every UI string the game translates is also a String Table entry (so Blueprints/UMG can use LOCTABLE too)
const I = D.i18n, langs = ['he', 'ar', 'ru'];
const dict = {}; for (const L of langs) { dict[L] = new Map(); const src = I[L]; if (Array.isArray(src)) src.forEach(([a, b]) => dict[L].set(a, b)); else for (const k in src) dict[L].set(k, src[k]); }
for (const L of ['ar', 'ru']) { // the full Arabic and Russian dictionaries live in lang/<id>.js (loaded on demand by the game)
  try { const src = fs.readFileSync(REPO + '/lang/' + L + '.js', 'utf8'), a = src.indexOf('{'), b = src.indexOf('};\n'); const o = JSON.parse(src.slice(a, b + 1)); for (const k in o) dict[L].set(k, o[k]); } catch (e) { console.error('lang', L, e.message); }
}
for (const L of langs) for (const en of dict[L].keys()) key(en, 'UI');
const LD = path.join(KIT, 'Data', 'Localization'); mk(LD);
const st = ['Key,SourceString']; const all = ['Key,en,he,ar,ru'];
for (const [en, k] of STR) { st.push(q(k) + ',' + q(en)); all.push([k, en].concat(langs.map(L => dict[L].get(en) || '')).map(q).join(',')); }
fs.writeFileSync(path.join(LD, 'ST_Game.csv'), '﻿' + st.join('\r\n') + '\r\n');
fs.writeFileSync(path.join(LD, 'strings_all.csv'), '﻿' + all.join('\r\n') + '\r\n');
const po = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
const cover = {};
for (const L of langs) {
  mk(path.join(LD, L)); let out = `msgid ""\nmsgstr ""\n"Content-Type: text/plain; charset=UTF-8\\n"\n"Language: ${L}\\n"\n"Project-Id-Version: Overdrive\\n"\n\n`; let n = 0;
  for (const [en, k] of STR) { const tr = dict[L].get(en); if (tr) n++; out += `#. Key:\t${k}\n#: ST_Game\nmsgctxt ${po('ST_Game,' + k)}\nmsgid ${po(en)}\nmsgstr ${po(tr || '')}\n\n`; }
  fs.writeFileSync(path.join(LD, L, 'Game.po'), out); cover[L] = n;
}
fs.writeFileSync(path.join(KIT, 'Data', 'gamedata.json'), JSON.stringify(D, null, 1));
console.log(summary.map(s => s.join(' ')).join('\n'));
console.log('strings', STR.size, 'translated', JSON.stringify(cover));
