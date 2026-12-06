// Measure live numbers for the design document: every boss (HP, radius, parts, the attack states it uses,
// the HP % where its phases change, bullets it fires per second) and the story stages' spawn settings.
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const fs = require('fs');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
(async () => {
  const s = await serve(REPO); const b = await chromium.launch(); const p = await boot(b, s.url);
  const out = await p.evaluate(() => {
    const res = { bosses: {}, stages: [] };
    const ids = Object.keys(BOSSDEF);
    for (const id of ids) {
      Store.data.diff = 1; Flow.startArcade('endless'); for (let i = 0; i < 30; i++) safeStep();
      for (let i = 0; i < EN.n; i++) EN.a[i].alive = false; Director.max = 0;
      const B = Boss.spawn(id, 1); const r0 = { name: B.info && B.info.name, hp: +B.mhp.toFixed(1), r: B.r, parts: B.parts.map(q => ({ name: q.name, hp: +(q.mhp || q.hp).toFixed(1), r: q.r })), shield0: !!B.shield, states: {}, phaseAt: [], bulletsPerSec: [0, 0, 0], beams: 0, minions: 0 };
      let ph = B.ph || 1, steps = [0, 0, 0], bul = [0, 0, 0], prevBU = 0, beam0 = 0;
      for (let i = 0; i < 60 * 150 && Boss.cur === B && B.dying <= 0; i++) {
        P.inv = 9; P.hp = P.maxHp; if (G.state !== 'PLAY') { if (G.state === 'PERK') { const c = document.querySelector('#pkList .perk, #s-perk .perk'); if (c) c.click(); } safeStep(); continue; }
        if (Tut.cur) { Tut.cur.t = 1; Tut.dismiss(); }
        safeStep();
        if (B.enter < 1 || G.freeze > 0) continue;
        r0.states[B.st] = (r0.states[B.st] | 0) + 1;
        const k = Math.min(3, B.ph || 1) - 1; steps[k]++;
        let nb = 0; for (let j = 0; j < BU.n; j++) if (BU.a[j].alive && !BU.a[j].rf && BU.a[j].t <= 1 / 60 + 1e-6) nb++; bul[k] += nb;
        if (B.beam && B.beam.on > 0 && beam0 <= 0) r0.beams++; beam0 = B.beam ? B.beam.on : 0;
        if ((B.ph || 1) !== ph) { r0.phaseAt.push([B.ph, Math.round(B.hp / B.mhp * 100)]); ph = B.ph; }
        if (i % 30 === 0 && i > 60 * 6) { // chip it down: 1.6% of max HP every half second after 6 s, parts first
          const pt = B.parts.find(q => q.alive); if (pt) Boss.hitPart(B, pt, pt.mhp * .2, 0); else { B.shield = false; B.stag = 0; B.hp -= B.mhp * .016; B.fl = 1; if (B.hp <= 0) Boss.kill(B); }
        }
      }
      let mins = 0; for (let j = 0; j < EN.n; j++) if (EN.a[j].alive) mins++; r0.minionsAtEnd = mins;
      r0.bulletsPerSec = bul.map((n, k) => steps[k] ? +(n / steps[k] * 60).toFixed(1) : null); r0.secondsPerPhase = steps.map(n => +(n / 60).toFixed(1));
      r0.defeated = B.dying > 0 || Boss.cur !== B;
      res.bosses[id] = r0; Boss.cur = null; Flow.quit && Flow.quit();
    }
    res.stages = STAGES.map(s => ({ id: s.id, pool: s.pool, max: s.max, rate: s.rate, elite: s.elite || 0, traps: s.traps || {}, unlock: s.unlock || '', tut: s.tut || '', safe: !!s.safe, time: s.time || 0 }));
    res.player = { r: P.r, maxHp: P.maxHp, rc: P.rc, pwMax: P.pwMax, magR: P.magR, heatCool: P.heatCool };
    res.view = { VW: V.VW, VH: V.VH, L0: V.L0, R0: V.R0, CFG };
    res.skills = SKILLS; res.skillEvo = SKILL_EVO; res.contracts = typeof CONTRACTS !== 'undefined' ? CONTRACTS : null;
    res.ranks = typeof RANKS !== 'undefined' ? RANKS : null; res.styleRk = STYLE_RK;
    return res;
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); console.log('errors', p.__errs.slice(0, 5));
  await b.close(); s.close();
})();
