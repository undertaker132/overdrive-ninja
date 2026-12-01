
/* --- MODULE 36: v127.0 FULL TEST — ?selftest=all goes through everything in the game on this device --- */
(function () {
  'use strict';
  // Open the game with ?selftest=all. It runs for about ten minutes on this device and goes through:
  //  device and graphics card · smoothness in every graphics mode and at low and ultra effects · every setting and
  //  every value · every screen in all four languages (anything off the screen, buttons too small to tap, text too
  //  small to read) · every weapon (a run, its alterattack, its 3D blade) · every hero skin (3D hero and portrait) ·
  //  every pet · every boss · every story stage · every mode · every upgrade card (perks, legendaries, elements,
  //  hammers, duos) · the roof hazards and the cursed and cargo cars · the three crates · the hideout, the upgrade,
  //  route and results screens and the run card · a recorded run replayed tick by tick on this device · the save ·
  //  pause and resume, the camera switch mid-fight, a resize, the tab hidden and back · touch controls · sound.
  // Then it scores it all, says what is good and what needs work, and downloads a report to send back.
  // The save is put back exactly as it was afterwards (nothing earned, nothing lost).
  let on = false; try { on = /[?&]selftest=all\b/.test(location.search); } catch (e) { }
  if (!on) return;
  const he = () => typeof LANG !== 'undefined' && LANG.id === 'he';
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99999;padding:10px 12px;border-radius:10px;background:rgba(5,8,20,.9);color:#cfefff;font:600 13px/1.45 system-ui,sans-serif;border:1px solid #ff2bd6;pointer-events:none;direction:ltr;text-align:left;white-space:pre-line';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const T0 = performance.now(); let secName = '', secI = 0;
  const SECS = ['device', 'smoothness', 'settings', 'screens and languages', 'weapons', 'heroes', 'pets', 'bosses', 'story stages', 'modes', 'upgrade cards', 'roof and route cars', 'crates and screens', 'replay on this device', 'save, pause, camera, resize, tab', 'touch controls and sound'];
  const say = item => { const el = ((performance.now() - T0) / 1000) | 0; box.textContent = 'OVERDRIVE FULL TEST · ' + (secI + 1) + '/' + SECS.length + ' · ' + secName + '\n' + (item || '') + '\n' + (el / 60 | 0) + ':' + String(el % 60).padStart(2, '0') + ' · about 10 minutes · keep the screen on'; };
  const errs = []; const onErr = e => { try { errs.push(String(e && (e.message || (e.reason && e.reason.message) || e.reason) || e).slice(0, 200)); } catch (er) { } };
  const mark = () => [errs.length, (ERRLOG.a || []).length];
  const since = m => errs.slice(m[0]).concat((ERRLOG.a || []).slice(m[1]).map(q => q.m)).slice(0, 3);
  const REP = { kind: 'all', sections: {} };
  let cur = null;
  const section = name => { secName = name; secI = SECS.indexOf(name); cur = REP.sections[name] = { checks: [] }; say(''); };
  const check = async (what, fn, ms) => { say(what); const m = mark(), t = performance.now(); let extra = null; try { extra = await fn(); } catch (e) { errs.push(what + ': ' + (e && e.message || e)); } if (ms) await wait(ms); const e = since(m); const bad = extra && extra.bad; cur.checks.push(Object.assign({ what, ok: !e.length && !bad, errors: e, ms: Math.round(performance.now() - t) }, extra && typeof extra === 'object' ? extra : {})); };
  const quit = () => { try { if (G.state === 'PAUSE') Flow.togglePause(); } catch (e) { } try { document.querySelectorAll('#crate98-ov,.cr-rev,.unlock39,.wipe123,.phase125').forEach(x => x.remove()); } catch (e) { } try { if (G.state !== 'MENU') Flow.quit(true); } catch (e) { } };
  const run = async (mode, ms) => { quit(); Flow.startArcade(mode || 'endless'); await wait(ms == null ? 1200 : ms); };
  function bot() { // aim at the nearest target and dash; never die; pick the first card and route; close tips and dialogue
    try {
      if (Tut.cur) Tut.dismiss(); if (typeof P !== 'undefined' && P.hp != null) P.hp = Math.max(P.hp, 2);
      try { if (Dlg.active) Dlg.next(); if (UI.cur === 'comic') Comic.end(); if (UI.cur === 'intro') Intro.end(); } catch (e) { }
      if (G.state === 'PERK') { const c = document.querySelector('#s-perk .perk'); if (c) c.click(); }
      if (UI.cur === 'route') { const c = document.querySelector('#s-route button.route'); if (c) c.click(); }
      if (G.state === 'PLAY' && In.buf <= 0 && !(P.dashT > 0)) {
        let best = null, bd = 1e9; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!e.alive || e.al > 0) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; best = e; } }
        const B = Boss.cur; if (B && B.enter >= 1 && !(B.dying > 0)) { const q = Math.hypot(B.x - P.x, B.y - P.y); if (q < bd) best = B; }
        if (best && P.ch > 0) slash(Math.atan2(best.y - P.y, best.x - P.x));
      }
    } catch (e) { }
  }
  const spillOf = () => { const out = []; let small = 0, tiny = 0; try { const sec = document.querySelector('section.scr:not(.hidden)'); if (!sec) return { spill: out, small, tiny };
    for (const el of sec.querySelectorAll('button, .btn, .chip, h1, h2, .panel, input')) { const r = el.getBoundingClientRect(); if (!r.width) continue; let sc = false; for (let q = el.parentElement; q && q !== sec; q = q.parentElement) { const ox = getComputedStyle(q).overflowX; if (ox === 'auto' || ox === 'scroll') { sc = true; break; } } if (sc) continue; if (r.right > innerWidth + 2 || r.left < -2) out.push((el.id || el.textContent || el.tagName).trim().slice(0, 24)); }
    for (const el of sec.querySelectorAll('button')) { const r = el.getBoundingClientRect(); if (r.width && r.height && r.top < innerHeight && r.bottom > 0 && (r.height < 30 || r.width < 30)) small++; }
    for (const el of sec.querySelectorAll('div, span, p, button, label')) { if (!el.childNodes.length || el.children.length) continue; const r = el.getBoundingClientRect(); if (!r.width || r.top > innerHeight) continue; if (parseFloat(getComputedStyle(el).fontSize) < 9.5 && el.textContent.trim().length > 2) tiny++; }
  } catch (e) { } return { spill: out.slice(0, 4), small, tiny }; };
  const gpu = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl'); if (!g) return 'no WebGL'; const x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); } catch (e) { return '?'; } };
  async function measure(name, secs) { // frames for a few seconds, with the autopilot playing
    const dts = []; let last = 0, live = true; const tick = t => { if (last) dts.push(t - last); last = t; if (live) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    let calls = 0, n = 0; try { if (window.HookCost125) window.HookCost125.start(); } catch (e) { }
    const t0 = performance.now(); while (performance.now() - t0 < secs * 1000) { await wait(400); try { if (R3.on && R3.rn) { calls += R3.rn.info.render.calls; n++; } } catch (e) { } }
    live = false; let hooks = null; try { hooks = window.HookCost125 ? window.HookCost125.stop() : null; } catch (e) { }
    const s = dts.slice().sort((a, b) => a - b), avg = dts.reduce((a, b) => a + b, 0) / Math.max(1, dts.length), p99 = s[Math.floor(s.length * .99)] || 0;
    return { name, fps: +(1000 / Math.max(1, avg)).toFixed(1), low1: +(1000 / Math.max(1, p99)).toFixed(1), frames: dts.length, over33ms: dts.filter(d => d > 33).length, calls: n ? Math.round(calls / n) : 0, threeD: !!(typeof W3D !== 'undefined' && W3D.live), hooks };
  }

  async function main() {
    document.body.appendChild(box); secName = 'starting'; say('');
    for (let i = 0; i < 100 && !(document.getElementById('bootGo') && !document.getElementById('bootGo').classList.contains('hidden')); i++) await wait(200);
    const bootMs = Math.round(performance.now()); try { document.getElementById('bootGo').click(); } catch (e) { }
    await wait(1500);
    window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onErr);
    let wl = null; try { wl = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) { }
    const snap = JSON.stringify(Store.data), err0 = (ERRLOG.a || []).length;
    const d = Store.data, s = d.settings; d.uiAll = 1; d.seenVer = VERSION; s.tips = 0; d.story.unlocked = 999; d.credits = 1e7;
    const bt = setInterval(bot, 90);
    try {
      // ---------------- device ----------------
      section('device');
      REP.device = { version: VERSION, ua: navigator.userAgent, gpu: gpu(), screen: screen.width + 'x' + screen.height, view: innerWidth + 'x' + innerHeight, dpr: devicePixelRatio, cores: navigator.hardwareConcurrency || 0, memory: navigator.deviceMemory || 0, touch: navigator.maxTouchPoints || 0, lang: navigator.language, bootMs, webgl2: (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })(), audio: typeof Aud !== 'undefined' && Aud.c ? Aud.c.state : 'none', when: new Date().toISOString() };
      await check('device info', () => ({ bad: false }));
      // ---------------- smoothness ----------------
      section('smoothness'); REP.perf = [];
      const userRes = JSON.parse(snap).settings.res || 'auto'; REP.userRes = userRes; // (v130: measured at AUTO; the player's own resolution as one more line)
      const PH = [['2D', 0, 0, 'auto'], ['CLASSIC 3D', 2, 0, 'auto'], ['3D MODELS', 1, 0, 'auto'], ['CHASE CAMERA', 1, 1, 'auto'], ['CHASE · LOW EFFECTS', 1, 1, 'low'], ['CHASE · ULTRA EFFECTS', 1, 1, 'ultra']];
      if (userRes !== 'auto') PH.push(['CHASE · YOUR RESOLUTION (' + String(userRes).toUpperCase() + ')', 1, 1, 'auto', userRes]);
      for (const [nm, d3, ch, fx, rs] of PH) {
        await check('smoothness: ' + nm, async () => { s.r3m = 1; s.d3 = d3; s.chase108 = ch; s.fx = fx; s.res = rs || 'auto'; await run('endless', 2500); const p = await measure(nm, nm.indexOf('·') > 0 ? 6 : 9); REP.perf.push(p); return { fps: p.fps, low1: p.low1, bad: false }; });
      }
      s.fx = 'auto'; s.res = 'auto'; s.d3 = 1; s.chase108 = 0;
      // ---------------- settings ----------------
      section('settings'); await run('endless', 1500);
      const SET = [['d3', [1, 2, 0]], ['chase108', [1, 0]], ['res', ['auto', 'max', 'high', 'med', 'low']], ['fx', ['auto', 'ultra', 'high', 'low']], ['bat', ['auto', 'on', 'off']], ['hud', ['clean', 'full']], ['shake', [1, .5, 0]], ['nums', ['all', 'crit', 'off']], ['calm', [0, 1]], ['cb', [0, 1]], ['flashes', ['full', 'soft', 'off']], ['tsz', [0, 1, 2]], ['fps', [0, 1]], ['smooth', ['auto', 'on', 'off']], ['speed', [1, .9, .8]], ['ahp', [0, 1, 2]], ['tap', [1, 0]], ['assist', [1, 0]], ['sens', [1, 2, 0]], ['btn', [1, 2, 0]], ['lefty', [0, 1]], ['bop', [1, .75, .5]], ['stick', [0, 1]], ['haptics', [1, 0]], ['voice', [1, 0]], ['style3d91', ['anime', 'metallic']], ['actionCam101', [1, 0]], ['fpsCap', [0, 120, 60]], ['dockMode98', ['auto', 'compact', 'hidden', 'always']], ['sfx102', [1, 0]], ['ost95', [1, 0]], ['air96', [1, 0]], ['props96', [1, 0]], ['events96', [1, 0]], ['armor96', [1, 0]], ['fcam96', [1, 0]]];
      const s0 = JSON.parse(JSON.stringify(s));
      for (const [k, vals] of SET) await check('setting: ' + k + ' = ' + vals.join(' / '), async () => { for (const v of vals) { s[k] = v; try { if (k === 'bat' && typeof Power !== 'undefined') Power.check(); Aud.setVol && Aud.setVol(); } catch (e) { } await wait(350); } s[k] = s0[k]; if (G.state !== 'PLAY' && G.state !== 'PERK') await run('endless', 900); });
      // ---------------- screens in every language ----------------
      section('screens and languages'); quit();
      const SCR = [['home', () => UI.openTitle()], ['story map', () => UI.openStory()], ['arcade', () => UI.openArcade()], ['arsenal', () => UI.openArsenal()], ['settings', () => UI.openSettings()], ['profile', () => UI.openProfile()], ['what\'s new', () => UI.openNews()], ['music', () => UI.openMusic()], ['device', () => UI.openDevice()], ['save code', () => UI.openSave()], ['season', () => UI.openSeason()], ['puzzles', () => UI.openPuzzles()], ['play live', () => UI.openLive()], ['legend bosses', () => UI.openLegend()], ['crates', () => UI.openCrates ? UI.openCrates() : Crates.render && Crates.render()], ['hideout', () => Hideout.open()]];
      for (const lg of ['en', 'he', 'ar', 'ru']) {
        s.lang = lg; try { applyLang(); } catch (e) { }
        for (const [nm, open] of SCR) await check(lg + ' · ' + nm, async () => { try { if (Hideout.on && Hideout.close) Hideout.close(); } catch (e) { } open(); await wait(450); const L = spillOf(); return Object.assign(L, { bad: L.spill.length > 0 }); });
      }
      s.lang = s0.lang; try { applyLang(); } catch (e) { } try { if (Hideout.on && Hideout.close) Hideout.close(); } catch (e) { }
      // ---------------- weapons ----------------
      section('weapons'); const wids = [...new Set(WEAPONS.map(w => w.id))];
      for (const id of wids) await check('weapon: ' + id, async () => { d.owned[id] = 1; d.weapon = id; d.weapon2 = id === 'katana' ? 'hammer' : 'katana'; d.owned.hammer = 1; await run('endless', 1300); if (P.w.id !== id) return { bad: true, note: 'not equipped' }; try { window.Arsenal124 && window.Arsenal124.alter(P.w, 1); } catch (e) { errs.push('alter ' + id + ': ' + e.message); } await wait(300); try { swapWeapon(); } catch (e) { } await wait(200); return { fam: window.Arsenal124 ? window.Arsenal124.famOf(id) : '' }; });
      d.weapon = JSON.parse(snap).weapon || 'katana'; d.weapon2 = JSON.parse(snap).weapon2 || '';
      // ---------------- heroes ----------------
      section('heroes'); await run('endless', 2000); const sk = [...new Set(SKINS.map(k => k.id))]; const cvs = document.createElement('canvas'); cvs.width = cvs.height = 96; const g2 = cvs.getContext('2d');
      for (const id of sk) await check('hero: ' + id, async () => { const L = skinLook(id); P.skin = L; P.ca = L.a; P.cb = L.b; try { drawIcon(g2, { tab: 'heroes', id, tier: 1 }, 96); } catch (e) { errs.push('portrait ' + id + ': ' + e.message); } await wait(220); });
      // ---------------- pets ----------------
      section('pets'); const pets = PETS.map(p => p.id).filter(id => id && id !== 'none');
      for (const id of pets) await check('pet: ' + id, async () => { d.pets = d.pets || {}; d.pets[id] = 1; d.pet = id; await run('endless', 1100); });
      d.pet = JSON.parse(snap).pet;
      // ---------------- bosses ----------------
      section('bosses'); const bosses = Object.keys(BOSSDEF);
      for (const id of bosses) await check('boss: ' + id, async () => { await run('endless', 900); for (let i = 0; i < EN.n; i++) EN.a[i].alive = false; Director.q && (Director.q.length = 0); Boss.spawn(id, 1); await wait(3400); const ok = !!(Boss.cur && Boss.cur.id === id); try { if (Boss.cur) Boss.cur.hp = Math.min(Boss.cur.hp, Boss.cur.mhp * .3); } catch (e) { } await wait(900); return { bad: !ok }; });
      // ---------------- story stages ----------------
      section('story stages');
      for (let i = 0; i < STAGES.length; i++) await check('stage ' + STAGES[i].id, async () => { quit(); window.__OD.startStory(i); await wait(2100); const st = G.state; return { state: st, bad: !/PLAY|PAUSE|PERK|DIALOG|OVER|CLEAR|ROUTE|MENU/.test(st) }; });
      // ---------------- modes ----------------
      section('modes');
      for (const m of ['endless', 'bossrush', 'arena', 'tower', 'highway', 'timeattack', 'mayhem', 'daily', 'weekly', 'dojo']) await check('mode: ' + m, async () => { await run(m, 3500); return { state: G.state, bad: !/PLAY|PAUSE|PERK|DIALOG|OVER|CLEAR|ROUTE/.test(G.state) }; });
      // ---------------- upgrade cards ----------------
      section('upgrade cards'); await run('endless', 1500);
      const cards = [].concat(PERKS.map(p => p.id), typeof SYNERGIES !== 'undefined' ? SYNERGIES.map(p => p.id) : [], typeof LEGENDS !== 'undefined' ? LEGENDS.map(p => p.id) : [], typeof ELEM_PERKS !== 'undefined' ? ELEM_PERKS.map(p => p.id) : [], window.Arsenal124 ? window.Arsenal124.HAMMERS.concat(window.Arsenal124.DUOS).map(p => p.id) : []);
      await check('every card (' + cards.length + ') applied in a run', async () => { const bad = []; for (const id of cards) { const m = mark(); try { applyPerk(id); } catch (e) { bad.push(id); } for (let k = 0; k < 6; k++) { bot(); await wait(60); } if (since(m).length) bad.push(id); P.hp = Math.max(P.hp, 3); } return { bad: bad.length > 0, failed: bad.slice(0, 8) }; });
      await check('upgrade screen with a hammer and a duo', async () => { G.state = 'PERK'; UI.openPerk(() => { }); const A = window.Arsenal124; if (A) UI.renderPerks([A.DUOS[0], A.HAMMERS[0], PERKS[0]]); await wait(500); const L = spillOf(); G.state = 'PLAY'; UI.show(null); return Object.assign(L, { bad: L.spill.length > 0 }); });
      // ---------------- roof and route cars ----------------
      section('roof and route cars'); await run('endless', 1500);
      for (const [nm, k] of [['shock rails, gates, scanners (cursed car)', 'cursed'], ['cargo pods', 'cargo']]) await check(nm, async () => { Director.setupCar(4, k); G.freeze = 0; G.cine = null; await wait(3000); const H = window.World125 && window.World125.HZ; return { bad: !H || !H.on }; });
      await check('route screen', async () => { G.state = 'ROUTE'; UI.openRoute(['std', 'cursed', 'cargo'], () => { }); await wait(500); const L = spillOf(); G.state = 'PLAY'; UI.show(null); return Object.assign(L, { bad: L.spill.length > 0 }); });
      // ---------------- crates and screens ----------------
      section('crates and screens'); quit();
      for (const t of ['basic', 'neon', 'lim']) await check('crate: ' + t, async () => { const b = Crates.bag(); b.crates = 3; try { b[CRATE_T[t].k] = 3; } catch (e) { } try { UI.openCrates && UI.openCrates(); } catch (e) { } Crates.play(t); await wait(2200); const sk2 = document.getElementById('crate98-skip'); if (sk2) sk2.click(); await wait(1200); const ok = document.querySelector('#c98-ok'); if (ok) ok.click(); await wait(900); const eq = !!document.querySelector('.cr-rev'); document.querySelectorAll('#crate98-ov,.cr-rev,.unlock39').forEach(x => x.remove()); return { reveal: eq }; });
      await check('hideout', async () => { Hideout.open(); await wait(1800); try { Hideout.close && Hideout.close(); } catch (e) { } });
      await check('results screen and run card', async () => { await run('endless', 1500); Flow.over(false, ''); for (let i = 0; i < 30 && UI.cur !== 'result'; i++) await wait(200); await wait(1500); const L = spillOf(); let card = false; try { const c = window.Combat123.card({ title: 'TEST', eyebrow: 'x', stats: [['SCORE', '1']] }); card = c.width === 1080; } catch (e) { } return Object.assign(L, { card, bad: UI.cur !== 'result' || !card || L.spill.length > 0 }); });
      // ---------------- replay on this device ----------------
      section('replay on this device'); quit();
      await check('a recorded run replays tick by tick', async () => {
        const snapF = () => [TICK.n, Math.round(P.x * 64), Math.round(P.y * 64), P.hp, G.score | 0, G.kills | 0, EN.n, R.s >>> 0].join();
        clearInterval(bt); let rec = null; const s1 = step; step = function () { const r = s1.apply(this, arguments); if (rec && G.state === 'PLAY' && (REC.on || REPLAY.on)) rec.push(snapF()); return r; };
        try {
          rec = []; const live = rec; Flow.startArcade('endless');
          for (let i = 0; i < 2400; i++) { if (G.state === 'PERK') { const c = document.querySelector('#pkList .perk'); if (c) c.click(); } if (G.state === 'ROUTE') { const c = document.querySelector('#s-route .route, #s-route button'); if (c) c.click(); } if (Tut.cur) { Tut.cur.t = 1; Tut.dismiss(); } if (G.state !== 'PLAY') { safeStep(); continue; }
            if (i % 25 === 0) { let t = null, bd = 1e9; for (let j = 0; j < EN.n; j++) { const e = EN.a[j]; if (!e.alive || e.al > 0) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; t = e; } } if (t) slash(Math.atan2(t.y - P.y, t.x - P.x)); } safeStep(); }
          const rep = REC.end(); try { Flow.quit(true); } catch (e) { }
          rec = []; const again = rec; REPLAY.start(rep, { fast: true }); let k = 0; while (REPLAY.on && k < 40000) { REPLAY.tick(); k++; } rec = null; try { Flow.quit(true); } catch (e) { }
          let first = -1; for (let i = 0; i < Math.min(live.length, again.length); i++) if (live[i] !== again[i]) { first = i; break; }
          return { ticks: live.length, replayed: again.length, firstDiff: first, bad: first >= 0 || again.length < live.length || live.length < 200 };
        } finally { step = s1; }
      });
      const bt2 = setInterval(bot, 90);
      // ---------------- save, pause, camera, resize, tab ----------------
      section('save, pause, camera, resize, tab');
      await check('save survives a round trip', () => { const a = JSON.stringify(Store.data), b = JSON.stringify(JSON.parse(a)); return { bad: a !== b, kb: Math.round(a.length / 1024) }; });
      await check('pause and resume mid-fight', async () => { await run('endless', 2000); Flow.togglePause(); await wait(500); const p = G.state === 'PAUSE'; Flow.togglePause(); await wait(500); return { bad: !p || G.state !== 'PLAY' }; });
      await check('camera switch (T) mid-fight', async () => { s.d3 = 1; s.r3m = 1; s.chase108 = 0; await run('endless', 3000); for (let k = 0; k < 2; k++) { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT', key: 't', bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT', key: 't', bubbles: true })); await wait(1200); } });
      await check('a resize mid-fight', async () => { window.dispatchEvent(new Event('resize')); await wait(600); window.dispatchEvent(new Event('orientationchange')); await wait(600); });
      await check('the tab hidden and back', async () => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('blur')); await wait(500); window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); await wait(600); if (G.state === 'PAUSE') Flow.togglePause(); });
      // ---------------- touch and sound ----------------
      section('touch controls and sound');
      await check('a swipe dashes', async () => { s.d3 = 0; await run('endless', 2500); for (let i = 0; i < 60 && (G.freeze > 0 || P.dashT > 0); i++) await wait(50); clearInterval(bt2); P.ch = Math.max(P.ch, 2); const r = cv.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .6, x0 = P.x, y0 = P.y, ev = (t, a, b, tg) => (tg || cv).dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: a, clientY: b, bubbles: true, cancelable: true }));
        ev('pointerdown', x, y); for (let k = 1; k <= 6; k++) { await wait(16); ev('pointermove', x, y - k * 18, window); } ev('pointerup', x, y - 108, window); let moved = false; for (let i = 0; i < 20; i++) { await wait(50); if (P.dashT > 0 || Math.hypot(P.x - x0, P.y - y0) > 30) { moved = true; break; } } return { bad: !moved }; });
      await check('sound engine', async () => { try { Aud.init(); } catch (e) { } await wait(300); for (const n of ['slash', 'hit', 'parry', 'win', 'buy', 'warp', 'roar', 'lock', 'crit', 'star']) { try { Aud.sfx(n); } catch (e) { errs.push('sfx ' + n + ': ' + e.message); } await wait(60); } return { state: Aud.c ? Aud.c.state : 'none', bad: !Aud.c }; });
    } catch (e) { errs.push('full test: ' + (e && e.message || e)); }
    clearInterval(bt); quit();
    window.removeEventListener('error', onErr); window.removeEventListener('unhandledrejection', onErr);
    REP.gameErrors = (ERRLOG.a || []).slice(err0).map(e => ({ m: e.m, s: e.s, c: e.c })).slice(0, 60); REP.errors = errs.slice(0, 60);
    REP.minutes = +((performance.now() - T0) / 60000).toFixed(1);
    try { Store.data = JSON.parse(snap); Store.touch(); Store.flush(true); applyLang(); } catch (e) { } // (the save exactly as it was)
    try { if (wl) wl.release(); } catch (e) { }
    REP.score = grade(REP); report(REP);
  }
  // ---------------- the score: every section, then smoothness ----------------
  function grade(R) {
    const H = he(), Tt = (a, b) => H ? b : a, L = x => '⁦' + x + '⁩', good = [], bad = [], parts = {};
    const NAME_HE = { device: 'מכשיר', smoothness: 'חלקות', settings: 'הגדרות', 'screens and languages': 'מסכים ושפות', weapons: 'נשקים', heroes: 'דמויות', pets: 'חיות', bosses: 'בוסים', 'story stages': 'שלבי סיפור', modes: 'מצבי משחק', 'upgrade cards': 'קלפי שדרוג', 'roof and route cars': 'גגות וקרונות', 'crates and screens': 'תיבות ומסכים', 'replay on this device': 'הקלטה חוזרת', 'save, pause, camera, resize, tab': 'שמירה, השהיה, מצלמה, גודל, לשונית', 'touch controls and sound': 'מגע וסאונד' };
    for (const [k, sct] of Object.entries(R.sections)) {
      if (k === 'smoothness' || k === 'device') continue; const n = sct.checks.length, ok = sct.checks.filter(c => c.ok).length; parts[k] = n ? Math.round(100 * ok / n) : 100;
      const nm = H ? NAME_HE[k] || k : k;
      if (ok === n) good.push(nm + ': ' + L(ok + '/' + n)); else bad.push(nm + ': ' + L(ok + '/' + n) + ' · ' + sct.checks.filter(c => !c.ok).slice(0, 4).map(c => c.what + (c.errors && c.errors[0] ? ' (' + c.errors[0].slice(0, 60) + ')' : c.spill && c.spill.length ? ' (' + Tt('off screen: ', 'מחוץ למסך: ') + c.spill.join(', ') + ')' : '')).join(' | '));
    }
    let perf = 0; const W = { '2D': .15, 'CLASSIC 3D': .1, '3D MODELS': .3, 'CHASE CAMERA': .3, 'CHASE · LOW EFFECTS': .1, 'CHASE · ULTRA EFFECTS': .05 }; // (the YOUR RESOLUTION line is reported, not scored)
    for (const p of R.perf || []) { const sc = Math.max(0, Math.round(100 * Math.min(1, p.fps / 58) - (p.frames ? p.over33ms / p.frames * 400 : 100))); perf += sc * (W[p.name] || 0); (sc >= 90 ? good : bad).push(p.name + ': ' + L(p.fps + ' FPS') + (p.over33ms ? ' · ' + L(p.over33ms) + Tt(' long frames', ' פריימים ארוכים') : '') + (p.name !== '2D' && !p.threeD ? Tt(' · 3D turned itself off here (too slow on this device), so this is the 2D speed', ' · התלת־ממד כבה כאן מעצמו (איטי מדי במכשיר הזה), אז זו מהירות הדו־ממד') : '')); }
    parts.smoothness = Math.round(perf);
    const nErr = (R.errors || []).length + (R.gameErrors || []).length; parts.stability = Math.max(0, 100 - nErr * 5);
    if (!nErr) good.push(Tt('No errors anywhere', 'אפס שגיאות בכל המשחק')); else bad.push(L(nErr) + Tt(' errors (listed in the report)', ' שגיאות (מפורטות בדוח)'));
    const vals = Object.values(parts), content = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    const overall = Math.round(content * .7 + parts.smoothness * .2 + parts.stability * .1);
    const total = Object.values(R.sections).reduce((a, x) => a + x.checks.length, 0), passed = Object.values(R.sections).reduce((a, x) => a + x.checks.filter(c => c.ok).length, 0);
    return { overall, grade: overall >= 95 ? 'A+' : overall >= 90 ? 'A' : overall >= 80 ? 'B' : overall >= 70 ? 'C' : 'D', checks: total, passed, parts, good, bad };
  }
  function report(R) {
    const txt = JSON.stringify(R), name = 'overdrive-full-test-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json', a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.appendChild(a); try { a.click(); } catch (e) { }
    const H = he(); box.style.pointerEvents = 'auto'; box.style.maxHeight = '92vh'; box.style.overflowY = 'auto'; box.style.whiteSpace = 'normal'; box.innerHTML = ''; if (H) { box.style.direction = 'rtl'; box.style.textAlign = 'right'; }
    const add = (t, css) => { const dv = document.createElement('div'); dv.textContent = t; if (css) dv.style.cssText = css; box.appendChild(dv); return dv; }, S = R.score;
    add((H ? 'בדיקה מלאה · גרסה ' : 'Full test · version ') + VERSION, 'opacity:.8');
    add((H ? 'בדיקה מלאה · ציון: ' : 'Full test · score: ') + '⁦' + S.overall + '/100 · ' + S.grade + '⁩', 'font:900 20px system-ui;color:' + (S.overall >= 90 ? '#7dffb0' : S.overall >= 75 ? '#ffd23f' : '#ff8a8a'));
    add((H ? 'בדיקות שעברו: ' : 'Checks passed: ') + '⁦' + S.passed + '/' + S.checks + '⁩ · ' + (H ? 'דקות: ' : 'minutes: ') + '⁦' + R.minutes + '⁩');
    if (S.good.length) { add(H ? 'עובד מצוין:' : 'Works well:', 'margin-top:6px;color:#7dffb0;font-weight:800'); for (const t of S.good) add('✓ ' + t); }
    if (S.bad.length) { add(H ? 'דורש תיקון:' : 'Needs work:', 'margin-top:6px;color:#ff8a8a;font-weight:800'); for (const t of S.bad) add('✗ ' + t); }
    add(H ? 'הדוח נשמר: ' + name + ' — שלח אותו.' : 'Report saved: ' + name + ' — send it back.', 'margin-top:6px;opacity:.8');
    const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'margin:6px 6px 0 0;padding:8px 12px;border-radius:8px;border:0;background:#ff2bd6;color:#fff;font-weight:800'; b.onclick = f; box.appendChild(b); };
    const file = (() => { try { return new File([txt], name, { type: 'application/json' }); } catch (e) { return null; } })();
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) btn(H ? 'שתף את הדוח' : 'Share the report', () => navigator.share({ files: [file], title: 'Overdrive full test' }).catch(() => { }));
    btn(H ? 'הורד שוב' : 'Download again', () => a.click());
    btn(H ? 'העתק כטקסט' : 'Copy as text', () => { try { navigator.clipboard.writeText(txt); } catch (e) { } });
    btn(H ? 'סגור' : 'Close', () => box.remove());
    window.__FULLTEST = R;
  }
  window.addEventListener('load', () => setTimeout(() => main().catch(e => { box.textContent = 'Full test failed: ' + (e && e.message || e); }), 300));
})();
