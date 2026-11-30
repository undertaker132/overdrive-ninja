
/* --- MODULE 32: v123.0 COMBAT DIRECTOR — fair crowds, a finish you feel, threats you hear, and every run counts --- */
(function () {
  'use strict';
  // Simulation (live play and replays recorded on 123 or newer; older replays keep their rules through simV):
  //  · ATTACK TOKENS: only a few enemies may wind up an attack at the same moment (2 on ROOKIE and beside a boss,
  //    3 on RONIN and SAMURAI, 4 above). The rest keep moving and wait their turn: a crowd stays fierce, but every
  //    attack gets its full telegraph and can be read. Mini-bosses and bosses never wait.
  //  · WIPEOUT: the kill that clears a stage freezes the frame for a moment.
  // Drawing, sound and menus only:
  //  · a pivot skid: reversing hard at speed throws sparks from the boots
  //  · a threat you cannot see (behind the chase camera, or off the side) is heard from its side when it winds up
  //  · EQUIP NOW on a crate reveal; a run card to share from the results; a small payout for a failed stage that got
  //    far (NEVER A WASTED RUN); after three failures in a row on one stage, an offer of one extra shield for it
  const T = {
    "WIPEOUT": ["חיסול מוחלט", "إبادة", "ЗАЧИСТКА"],
    "EQUIP NOW": ["הצטייד עכשיו", "جهّز الآن", "ЭКИПИРОВАТЬ"],
    "EQUIPPED": ["מצויד", "مُجهّز", "ЭКИПИРОВАНО"],
    "RUN CARD": ["כרטיס ריצה", "بطاقة الجولة", "КАРТА ЗАБЕГА"],
    "Saved the run card.": ["כרטיס הריצה נשמר.", "تم حفظ بطاقة الجولة.", "Карта забега сохранена."],
    "NEVER A WASTED RUN": ["אף ריצה לא הולכת לפח", "لا جولة ضائعة", "НИ ОДНОГО ПУСТОГО ЗАБЕГА"],
    "+{0} CR for getting {1}% of the way": ["+{0} CR על התקדמות של {1}%", "+{0} CR لإنجاز {1}% من الطريق", "+{0} CR за {1}% пути"],
    "Three tries on this stage. Want one extra shield for it? (You can turn it off in Settings → Assist mode.)": ["שלושה ניסיונות בשלב הזה. רוצה מגן נוסף אחד בשבילו? (אפשר לכבות בהגדרות → מצב סיוע.)", "ثلاث محاولات في هذه المرحلة. هل تريد درعًا إضافيًا واحدًا لها؟ (يمكن إيقافه من الإعدادات ← وضع المساعدة.)", "Три попытки на этом этапе. Добавить один щит? (Отключается в Настройках → Режим помощи.)"],
    "+1 SHIELD FOR THIS STAGE": ["+1 מגן לשלב הזה", "+1 درع لهذه المرحلة", "+1 ЩИТ НА ЭТОТ ЭТАП"],
    "Extra shield on until you clear this stage.": ["מגן נוסף פעיל עד שתסיים את השלב.", "الدرع الإضافي مفعّل حتى تنهي المرحلة.", "Дополнительный щит действует до прохождения этапа."]
  };
  try { for (const k in T) { HE[k] = T[k][0]; AR[k] = T[k][1]; RU[k] = T[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = T[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = T[k][2]; } } catch (e) { }

  // ======================= ATTACK TOKENS (simulation) =======================
  const S = ET; // which enemies wait their turn, and how each one shows that it is attacking
  const GATED = {}; for (const k of ['SNIPER', 'PHANTOM', 'MIMIC', 'WEAVER', 'WARDEN', 'MEDIC', 'MINER']) if (S[k] != null) GATED[S[k]] = 1;
  const attacking = e => {
    if (!e.alive || e.al > 0 || e.spawnT > 0 || e.stun > 0) return false;
    if (e.type === S.PHANTOM) return e.st >= 1 && e.st <= 4;
    if (e.type === S.MIMIC) return e.st === 1 || e.st === 2;
    if (e.type === S.SNIPER) return e.st === 1;
    try { return EAnim.windup(e) > 0; } catch (er) { return false; }
  };
  const cap = () => { if (Boss.cur) return 2; const i = G.di | 0; return i <= 0 ? 2 : i <= 2 ? 3 : 4; };
  let tick = -1, used = 0;
  const count = () => { if (tick === TICK.n) return; tick = TICK.n; used = 0; for (let i = 0; i < EN.n; i++) if (attacking(EN.a[i])) used++; };
  // hold an enemy just short of starting its attack (its own timer is not touched otherwise)
  function hold(e, dt) {
    const f = dt * ((G.diff && G.diff.fire) || 1);
    switch (e.type) {
      case S.SNIPER: if (e.st === 0) e.cd = Math.max(e.cd, f + .02); break;
      case S.PHANTOM: if (e.st === 0) e.stT = Math.max(e.stT, dt + .02); break;
      case S.MIMIC: if (e.st === 0) e.pseq = P.seq; break; // (it lets this dash go and copies the next one)
      default: e.cd = Math.max(e.cd, .4 + f + .01); // (the shooters: the windup starts under 0.4 s)
    }
  }
  const on = () => simV(123) && G.mode !== 'puzzle' && G.mode !== 'dojo';
  const ue0 = updateEnemy;
  updateEnemy = function (e, dt) {
    if (!e || !GATED[e.type] || e.mb || e.al > 0 || !on()) return ue0.apply(this, arguments);
    count(); const was = attacking(e);
    if (!was && used >= cap()) hold(e, dt);
    const r = ue0.apply(this, arguments);
    if (!was && attacking(e)) used++;
    return r;
  };
  // the attackers that never wait (mini-bosses, brutes, bombers) still take a place: counted once per step above

  // ======================= WIPEOUT (simulation: one short freeze) =======================
  let lastKill = -9, killSeed = -1;
  const ke0 = killEnemy;
  killEnemy = function (e) { const r = ke0.apply(this, arguments); try { if (G.state === 'PLAY') { lastKill = G.time; killSeed = G.seed; } } catch (er) { } return r; };
  const sc0 = Flow.stageClear.bind(Flow);
  Flow.stageClear = function () {
    const wipe = G.state === 'PLAY' && !this.sr && killSeed === G.seed && G.time >= lastKill && G.time - lastKill < .35 && simV(123);
    const r = sc0.apply(this, arguments);
    if (wipe) { G.hs = Math.max(G.hs, .2); if (!REPLAY.on) Wipe.show(); }
    return r;
  };
  const Wipe = {
    show() {
      try {
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const m = Store.data.settings.flashes; const o = el('div', 'wipe123' + (m === 'off' ? ' nofl' : m === 'soft' ? ' soft' : ''));
        o.appendChild(el('i', 'w123-lines')); o.appendChild(el('b', 'w123-t', lt('WIPEOUT')));
        document.body.appendChild(o); setTimeout(() => o.remove(), 1500);
        try { Aud.sfx('crit'); } catch (e) { } try { vibe('win'); } catch (e) { }
      } catch (e) { errLog(e); }
    }
  };

  // ======================= PIVOT SKID + DIRECTIONAL THREAT SOUND (drawing and sound) =======================
  const hist = new Float32Array(16); let hi = 0, skidT = 0; // the velocity of the last 8 frames (x, y pairs), no allocation
  let pan = null;
  function cue(x) { // a short two-note ping from the threat's side
    const c = Aud.c; if (!c || c.state !== 'running' || !Aud.sfxBus || !Aud.gate('threat123', 260)) return;
    try {
      if (!pan) { pan = c.createStereoPanner(); pan.connect(Aud.sfxBus); }
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      pan.pan.setValueAtTime(clamp(x, -1, 1), t);
      o.type = 'square'; o.frequency.setValueAtTime(1180, t); o.frequency.setValueAtTime(880, t + .07);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .18);
      o.connect(g); g.connect(pan); o.start(t); o.stop(t + .2); o.onended = () => { try { g.disconnect(); } catch (e) { } };
    } catch (e) { }
  }
  const chase = () => { try { return window.ChaseCam108 && window.ChaseCam108.on(); } catch (e) { return false; } };
  Pipe.on('post', 'v123', () => {
    try {
      if (G.state !== 'PLAY' || REPLAY.on && REPLAY.fast) { skidT = 0; return; }
      // pivot skid: fast, then the other way within a few frames
      const vx = P.vx || 0, vy = P.vy || 0, sp = Math.hypot(vx, vy), j = (hi + 2) % 16, ox = hist[j], oy = hist[j + 1], os = Math.hypot(ox, oy);
      hist[hi] = vx; hist[hi + 1] = vy; hi = (hi + 2) % 16; if (skidT > 0) skidT -= RDT || 1 / 60;
      if (skidT <= 0 && sp > 230 && os > 230 && (vx * ox + vy * oy) / (sp * os) < -.5 && P.dashT <= 0) {
        skidT = .45; const a = Math.atan2(oy, ox);
        FX.spark(P.x - Math.cos(a) * 6, P.y - Math.sin(a) * 6, '#ffb347', 9, .7); FX.ring(P.x, P.y, 22, '#ffd27a', 2);
        try { Aud.tone(420, 160, .09, .05, 'sawtooth'); } catch (e) { }
      }
      // a threat out of sight starts its attack: it is heard from its side
      const ch = chase();
      for (let i = 0; i < EN.n; i++) {
        const e = EN.a[i]; const w = e.alive && e.al <= 0 ? attacking(e) : false;
        if (w && !e._w123) {
          const behind = ch && e.y > P.y + 30, side = e.x < V.L + 8 || e.x > V.R - 8 || e.y < -10 || e.y > V.VH + 10;
          if (behind || side || e.type === S.SNIPER && ch) cue((e.x - P.x) / 260);
        }
        e._w123 = w;
      }
    } catch (e) { }
  }, 61);

  // ======================= CRATES: EQUIP NOW =======================
  const EQ = { blades: 'weapon', heroes: 'skin', pets: 'pet', fx: 'blade' };
  const rv0 = Crates.reveal.bind(Crates);
  Crates.reveal = function (res) {
    const r = rv0.apply(this, arguments);
    try {
      const it = res && res.item, k = it && EQ[it.tab]; if (!k) return r;
      const row = document.querySelector('.cr-rev .row'); if (!row) return r;
      const b = el('button', 'btn gold eq123', lt('EQUIP NOW')); b.type = 'button';
      b.onclick = () => { const d = Store.data; d[k] = it.id; Store.touch(); Store.flush && Store.flush(); Aud.sfx('buy'); b.textContent = '✓ ' + lt('EQUIPPED'); b.disabled = true; try { toast(lt(it.name), '#ffd700'); } catch (e) { } };
      row.insertBefore(b, row.firstChild);
    } catch (e) { errLog(e); }
    return r;
  };

  // ======================= RESULTS: run card, never a wasted run, adaptive support =======================
  const cardFrom = o => {
    const S0 = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = S0; cv.height = H; const g = cv.getContext('2d'), col = o.col || '#00f2fe';
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b0f26'); bg.addColorStop(1, '#03040c'); g.fillStyle = bg; g.fillRect(0, 0, S0, H);
    g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(30, 30, S0 - 60, H - 60);
    const sk = (typeof SKINS !== 'undefined' && SKINS.find(s => s.id === Store.data.skin)) || null, im = sk && window.SkinArt120 ? window.SkinArt120.get(sk.id) : null;
    const fa = sk && window.FullArt128 ? window.FullArt128.get(sk.id) : null; // (v128: the full-body art when it is there)
    if (fa) { const k = Math.min(790 / fa.naturalHeight, 740 / fa.naturalWidth), w = fa.naturalWidth * k, h = fa.naturalHeight * k; const gl = g.createRadialGradient(S0 / 2, 560, 40, S0 / 2, 560, 520); gl.addColorStop(0, col + '55'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 100, S0, 900); g.drawImage(fa, (S0 - w) / 2, 960 - h, w, h); const sh = g.createLinearGradient(0, 820, 0, 960); sh.addColorStop(0, 'rgba(3,4,12,0)'); sh.addColorStop(1, 'rgba(3,4,12,.85)'); g.fillStyle = sh; g.fillRect(0, 820, S0, 140); }
    else if (im) { const w = im.naturalWidth, h = im.naturalHeight, s = Math.min(w, h * .9); g.save(); g.globalAlpha = .9; g.drawImage(im, (w - s) / 2, 0, s, s, 140, 150, 800, 800); g.restore(); const sh = g.createLinearGradient(0, 650, 0, 950); sh.addColorStop(0, 'rgba(3,4,12,0)'); sh.addColorStop(1, 'rgba(3,4,12,1)'); g.fillStyle = sh; g.fillRect(140, 650, 800, 300); }
    const rtl = document.documentElement.dir === 'rtl'; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'center';
    g.fillStyle = '#ffffff'; g.font = '900 64px system-ui, sans-serif'; g.fillText('OVERDRIVE: CYBER SLASH', S0 / 2, 118);
    g.fillStyle = col; g.font = '900 96px system-ui, sans-serif'; g.fillText(String(o.title || ''), S0 / 2, 1010);
    g.fillStyle = '#9fb3d9'; g.font = '600 38px system-ui, sans-serif'; g.fillText(String(o.eyebrow || ''), S0 / 2, 1068);
    const st = (o.stats || []).slice(0, 4), w = (S0 - 160) / Math.max(1, st.length);
    st.forEach(([k, v], i) => { const x = 80 + w * (i + .5); g.fillStyle = '#ffffff'; g.font = '900 54px system-ui, sans-serif'; g.fillText(String(v), x, 1170); g.fillStyle = '#7f8fb5'; g.font = '600 26px system-ui, sans-serif'; g.fillText(String(k), x, 1212); });
    const wp = typeof WEAPONS !== 'undefined' && WEAPONS.find(x => x.id === Store.data.weapon);
    g.fillStyle = '#c9d6ff'; g.font = '700 32px system-ui, sans-serif'; g.fillText([sk ? lt(sk.name) : '', wp ? lt(wp.name) : ''].filter(Boolean).join(' · '), S0 / 2, 1272);
    g.fillStyle = '#5d6b90'; g.font = '500 24px system-ui, sans-serif'; g.fillText('v' + VERSION + ' · seed ' + ((G.seed >>> 0).toString(36)) + ' · undertaker132.github.io/overdrive-ninja', S0 / 2, 1312);
    return cv;
  };
  function shareCard(o) {
    try {
      const cv = cardFrom(o);
      cv.toBlob(b => {
        if (!b) return; const f = typeof File === 'function' ? new File([b], 'overdrive-run.png', { type: 'image/png' }) : null;
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'OVERDRIVE: CYBER SLASH' }).catch(() => { }); return; }
        const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'overdrive-run.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        try { toast(lt('Saved the run card.'), '#00f2fe'); } catch (e) { }
      }, 'image/png');
    } catch (e) { errLog(e); }
  }
  const as = () => { const d = Store.data; if (!d.as123 || typeof d.as123 !== 'object') d.as123 = { id: '', n: 0, temp: null, paid: {} }; if (!d.as123.paid) d.as123.paid = {}; return d.as123; };
  // a failed story stage pays a little for how far it got: once a day per stage, at least half the way
  function consolation() {
    try {
      if (G.mode !== 'story' || !G.stage) return null;
      const o = G.stage.obj || {}, p = o.t === 'kill' || o.t === 'hack' || o.t === 'nodes' ? (G.objV | 0) / Math.max(1, o.n) : o.s ? G.time / o.s : Boss.cur && Boss.cur.mhp ? 1 - Boss.cur.hp / Boss.cur.mhp : 0;
      const pc = Math.round(clamp(p, 0, 1) * 100); if (pc < 50) return null;
      const a = as(), key = G.stage.id + '|' + todayKey(); if (a.paid[key]) return null;
      for (const k in a.paid) if (!k.endsWith('|' + todayKey())) delete a.paid[k];
      const cr = Math.round((20 + 6 * (G.stage.idx | 0)) * pc / 100); a.paid[key] = 1; Store.data.credits += cr; Store.touch(); return [cr, pc];
    } catch (e) { return null; }
  }
  const sf0 = Flow.storyFail.bind(Flow);
  Flow.storyFail = function () {
    let pay = null; try { const a = as(), id = G.stage && G.stage.id; if (id) { if (a.id !== id) { a.id = id; a.n = 0; } a.n++; } pay = consolation(); } catch (e) { }
    const r = sf0.apply(this, arguments);
    try {
      const notes = $('rsNotes'), a = as();
      if (pay && notes) { notes.classList.remove('hidden'); const n = el('div', 'gold', lt('NEVER A WASTED RUN') + ' · ' + ltf('+{0} CR for getting {1}% of the way', pay[0], pay[1])); notes.insertBefore(n, notes.firstChild); }
      const s = Store.data.settings;
      if (notes && a.n >= 3 && !(s.ahp > 0) && !a.temp) {
        const box = el('div', 'assist123'); box.appendChild(el('div', '', lt('Three tries on this stage. Want one extra shield for it? (You can turn it off in Settings → Assist mode.)')));
        const b = el('button', 'btn', lt('+1 SHIELD FOR THIS STAGE')); b.type = 'button';
        b.onclick = () => { s.ahp = 1; a.temp = { id: G.stage.id, ahp: 0 }; Store.touch(); Aud.sfx('ui'); box.textContent = lt('Extra shield on until you clear this stage.'); };
        box.appendChild(b); notes.classList.remove('hidden'); notes.appendChild(box);
      }
    } catch (e) { errLog(e); }
    return r;
  };
  const fs0 = Flow.finishStory.bind(Flow);
  Flow.finishStory = function () {
    try { const a = as(), id = G.stage && G.stage.id; if (a.id === id) a.n = 0; if (a.temp && a.temp.id === id) { Store.data.settings.ahp = a.temp.ahp | 0; a.temp = null; } Store.touch(); } catch (e) { }
    return fs0.apply(this, arguments);
  };
  const or0 = UI.openResult.bind(UI);
  UI.openResult = function (o) {
    const r = or0.apply(this, arguments);
    try {
      let b = document.getElementById('rsCard123'); const m = $('rsShare');
      if (!b && m) { b = el('button', 'btn ghost rscard123', '🖼 ' + lt('RUN CARD')); b.id = 'rsCard123'; b.type = 'button'; m.parentElement.insertBefore(b, m.nextSibling); }
      if (b) b.onclick = () => { Aud.sfx('ui'); shareCard(o || {}); };
    } catch (e) { errLog(e); }
    return r;
  };
  // a new run (live or a replay) starts with clean counters: a value left by the run before must never decide a step
  function reset() { tick = -1; used = 0; lastKill = -9; killSeed = -1; }
  window.Combat123 = { attacking, cap, used: () => used, card: cardFrom, hold, reset };
})();
