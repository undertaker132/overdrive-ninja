// Dump every game table from the running game (all modules applied) to one JSON file.
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
(async () => {
  const s = await serve(REPO); const b = await chromium.launch(); const p = await boot(b, s.url);
  const d = await p.evaluate(() => {
    const pick = (o, ks) => { const r = {}; for (const k of ks) if (o[k] !== undefined && typeof o[k] !== 'function') r[k] = o[k]; return r; };
    const plain = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'function' ? undefined : v));
    const uniq = (a, key = 'id') => { const m = new Map(); for (const x of a) if (!m.has(x[key])) m.set(x[key], x); return [...m.values()]; };
    const A = { heavy: ['oni','exo','mecha','knight','viking','yeti','shogun','ashura','dragon'], agile: ['ninja','shinobi2','neko','kitsune','wolf','netrunner','idol','rider'], arcane: ['seraph','lich','sovereign','yurei','raijin','tengu','witch'], master: ['ronin','chromesam','skull','blaze','pixel','goo','pumpkin'] };
    const arch = b => Object.keys(A).find(k => A[k].includes(b)) || 'agile';
    const fam = id => { try { return window.Arsenal124.famOf(id); } catch (e) { return ''; } };
    return {
      version: VERSION,
      heroes: uniq(SKINS).map(s => Object.assign(plain(pick(s, ['id', 'name', 'body', 'a', 'b', 'cost', 'desc', 'unlock', 'season'])), { archetype: arch(s.body) })),
      weapons: uniq(WEAPONS).map(w => Object.assign(plain(w), { family: fam(w.id), glow: (typeof SW_COL !== 'undefined' && SW_COL[w.id]) || '' })),
      enemies: plain(EDEF),
      bosses: Object.keys(BOSSDEF).map(id => Object.assign({ id }, plain(BOSS_INFO[id] || {}))),
      chapters: plain(CHAPTERS),
      stages: STAGES.map((s, i) => Object.assign({ index: i }, plain(pick(s, ['id', 'ch', 'name', 'sub', 'obj', 'mod', 'secret', 'ex', 'final', 'theme', 'boss', 'tr', 'tip', 'brief', 'idx'])))),
      themes: plain(THEMES),
      difficulties: plain(DIFFS),
      perks: plain(PERKS), synergies: plain(SYNERGIES), legends: plain(typeof LEGENDS !== 'undefined' ? LEGENDS : []), elements: plain(typeof ELEM_PERKS !== 'undefined' ? ELEM_PERKS : []),
      hammers: plain(window.Arsenal124 ? window.Arsenal124.HAMMERS : []), duos: plain(window.Arsenal124 ? window.Arsenal124.DUOS : []),
      relics: plain(typeof RELICS !== 'undefined' ? RELICS : []),
      pets: plain(PETS), achievements: plain(ACHS), routes: plain(ROUTES), routeShop: plain(RSHOP),
      rarity: plain(RAR), rarityOdds: plain(RAR_ODDS), crateTypes: plain(CRATE_T), pity: { legendary: PITY_LEG, mythic: PITY_MYTH, cratePrice: CRATE_PRICE },
      masteryXP: plain(MASTERY_XP), talents: plain(typeof TALENTS !== 'undefined' ? TALENTS : []),
      news: plain(NEWS).slice(0, 12),
      i18n: { he: plain(HE), ar: plain(AR), ru: plain(RU) }
    };
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(d, null, 1));
  console.log(Object.entries(d).map(([k, v]) => k + ':' + (Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).length : v)).join(' '), p.__errs.slice(0, 3));
  await b.close(); s.close();
})();
