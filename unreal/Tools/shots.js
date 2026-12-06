// Reference screenshots of the web build for the Unreal port (menus, 3D gameplay, a boss).
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const path = require('path');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
const OUT = process.argv[2];
(async () => {
  const s = await serve(REPO);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [tag, vp] of [['phone', { width: 390, height: 844 }], ['pc', { width: 1280, height: 720 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: tag === 'phone' ? 2 : 1 }); const p0 = await ctx.newPage(); await p0.close();
    const p = await boot(b, s.url, vp);
    await p.evaluate(() => { window.__TEST3D = 1; const st = Store.data.settings; st.r3m = 1; st.d3 = 1; st.chase108 = 1; st.res = 'auto'; st.tips = 0; });
    const shot = async (name) => { await p.waitForTimeout(900); await p.screenshot({ path: path.join(OUT, tag + '_' + name + '.png') }); console.log('shot', tag, name); };
    const menus = process.argv[3] === 'play' ? [] : tag === 'phone' ? ['title', 'story', 'arcade', 'arsenal', 'hideout'] : ['title', 'arsenal'];
    for (const m of menus) { await p.evaluate(m => { try { if (m === 'title') UI.show('title'); else if (m === 'story') UI.openStory(); else if (m === 'arcade') UI.openArcade(); else if (m === 'arsenal') UI.openArsenal(); else if (m === 'hideout') Hideout.open(); } catch (e) { console.error(e.message); } }, m); await p.waitForTimeout(1500); await shot('menu_' + m); }
    await p.evaluate(() => { try { UI.show('title'); } catch (e) { } });
    // gameplay: the Maglev Run in 3D with a simple bot dashing at the nearest enemy, in real time
    await p.evaluate(() => { Flow.startArcade('endless'); });
    const play = async (ms) => {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        await p.evaluate(() => {
          if (Tut.cur) { Tut.cur.t = 1; Tut.dismiss(); }
          if (G.state === 'PERK') { const c = document.querySelector('#pkList .perk, #s-perk .perk'); if (c) c.click(); }
          if (G.state === 'ROUTE') { const c = document.querySelector('#s-route .route, #s-route button'); if (c) c.click(); }
          try { W3D.slow = false; W3D.slowN = 0; } catch (e) { }
          if (G.state !== 'PLAY') return; P.inv = Math.max(P.inv, .2); if (P.hp < 2) P.hp = P.maxHp;
          let best = null, bd = 1e9; for (let j = 0; j < EN.n; j++) { const e = EN.a[j]; if (!e.alive || e.al > 0) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; best = e; } }
          const B = Boss.cur; const t = best || (B && B.enter >= 1 ? B : null); if (t && P.dashT <= 0 && P.ch > 0) slash(Math.atan2(t.y - P.y, t.x - P.x));
        });
        await p.waitForTimeout(140);
      }
    };
    await play(7000); await shot('play_endless_chase');
    await p.evaluate(() => { Store.data.settings.chase108 = 0; }); await play(2500); await shot('play_endless_top');
    await p.evaluate(() => { Store.data.settings.chase108 = 1; }); await play(1500);
    await p.evaluate(() => { G.od = 100; overdrive(); }); await play(700); await shot('play_overdrive');
    for (const id of tag === 'phone' ? ['shogun', 'raijin', 'otakemaru'] : ['shogun']) {
      await p.evaluate(id => { for (let i = 0; i < EN.n; i++) EN.a[i].alive = false; if (Boss.cur) Boss.cur = null; Boss.spawn(id, 1); }, id);
      await play(5500); await shot('boss_' + id);
    }
    console.log('errors', p.__errs.slice(0, 4)); await p.close(); await ctx.close();
  }
  await b.close(); s.close();
})();
