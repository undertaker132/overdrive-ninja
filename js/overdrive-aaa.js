/* ==========================================================================
   OVERDRIVE: CYBER SLASH — UNIFIED AAA ENGINE BUNDLE (v100.0 PRO)
   Consolidated & conflict-free single-file bundle:
     - v96 Core AAA Systems (60 FPS Governor, Air Juggle, Train Props, Chips, Dojo, Ghosts)
     - v97 7-Topic Master Polish (Zero DOM-thrashing, Roster Archetypes, 1.6x Armor Break)
     - v98 Masterwork Visuals & UX (Cyber-Anime 3D Body, Pure 3D Bosses, Clean Home & 5-Tab Settings, AAA Crates)
     - v100 Definitive Animations (3D Blade Ribbons, Weapon Stances, Braking Slides, 360° Somersault, Hit-Recoil & Boss Cinema)
   ========================================================================== */

/* --- MODULE 1: v96 (reworked in v98/v103: rules in the simulation step, recorded input) --- */
/* ==========================================================================
   OVERDRIVE: CYBER SLASH — VERSION 96 SYSTEMS (reworked in 98)
     PerfGov96     — FPS badge (the resolution itself stays with the game's own governor)
     QuickUX96     — HUD declutter in a big combo (the pause menu already restarts: [R] / RESTART)
     VoiceBarks96  — combat announcer
     WeaponChips96 — boss-drop weapon chips (2 slots)
     AirCombat96   — launcher / helm breaker [F], air juggle
     TrainProps96  — destructible roof props (plasma barrel, tesla pylon, neon sign)
     TrackEvents96 — rail events (dark tunnel, lightning storm, ambush)
     ArmorBreak96  — boss armor breaks at 72% health: 10 s of 1.6x damage and a 1.4 s stagger
     GhostRun96    — personal-best ghost
     FinisherCam96 — finisher camera
   v98: every rule here runs in the simulation step (Sim98.steps), rolls its dice through R,
   reads the settings recorded for the run (Sim98.on) and deals its damage through
   damageEnemy, on the game's own health scale (most enemies have 1-3). The [F] key is a
   recorded action (RA.LAUNCH). The 3D props, plates and ghost are drawn from that state
   in R3.render (R3 has no sync()), with shared geometries and materials.
   ========================================================================== */
(function () {
  'use strict';

  try {
    if (typeof HE !== 'undefined') Object.assign(HE, {
      "AAA SYSTEMS (v96)": "מערכות AAA מתקדמות (v96)",
      "Show FPS Counter": "הצג מד FPS",
      "HUD Chaos Declutter": "דילול HUD בעומס קרב",
      "Air Juggle & Launcher [F]": "קומבו אווירי ושיגור [F]",
      "Destructible Train Props": "סביבה הריסה על הגג",
      "Dynamic Track Events": "אירועי מסילה דינמיים",
      "3D Boss Armor Break": "שבירת שריון 3D לבוסים",
      "Combat Voice Announcer": "קריינות קרב (Voice Barks)",
      "3D Ghost Racing": "מרוץ רוחות רפאים 3D",
      "Cinematic Finisher Cam": "מצלמת Finisher קולנועית",
      "CHIPS": "צ'יפים",
      "WEAPON CHIPS (v96)": "צ'יפים לנשק (v96)",
      "WEAPON CHIPS": "צ'יפים לנשק",
      "ARMOR BREAK!": "שריון נשבר!",
      "AIR JUGGLE": "קומבו אווירי",
      "LAUNCH": "הקפצה",
      "SLAM": "הנחתה",
      "HELM BREAKER!": "הנחתת להב!",
      "DARK TUNNEL AHEAD": "כניסה למנהרה חשוכה",
      "LIGHTNING STORM": "סופת ברקים על המסילה",
      "PARALLEL TRAIN AMBUSH": "מארב מרכבת מקבילה!",
      "NEEDS A CHARGE": "צריך מטען",
      "GAMEPLAY": "משחקיות",
      "Roof Set-Pieces": "אירועי גג",
      "Blade Clash": "התנגשות להבים",
      "Shadow Rival": "יריב הצללים",
      "Awakened Blade": "הלהב המתעורר",
      "Synergies": "סינרגיות",
      "Enemy Squads": "חוליות אויבים"
    });
    if (typeof AR !== 'undefined') Object.assign(AR, { "AAA SYSTEMS (v96)": "أنظمة AAA المتقدمة (v96)", "CHIPS": "شرائح" });
    if (typeof RU !== 'undefined') Object.assign(RU, { "AAA SYSTEMS (v96)": "AAA-СИСТЕМЫ (v96)", "CHIPS": "ЧИПЫ" });
  } catch (e) {}

  const S96 = {
    on(k, defVal) { // a display setting (live, the viewer's own)
      try {
        const s = Store && Store.data && Store.data.settings;
        if (!s || s[k] == null) return defVal == null ? true : !!defVal;
        return !!s[k];
      } catch (e) { return defVal == null ? true : !!defVal; }
    },
    isHe() { return typeof LANG !== 'undefined' && LANG.id === 'he'; },
    L(s) { return typeof lt === 'function' ? lt(s) : s; }
  };
  const base = () => ((P.w && P.w.dmg) || 1) * (P.dmgMul || 1) * (G.dmgMod || 1); // (one slash's damage)
  const quiet = () => REPLAY.fast || (typeof Aud !== 'undefined' && Aud.quiet);
  const setTxt = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const setShow = (el, on, disp) => { const v = on ? (disp || 'block') : 'none'; if (el && el.style.display !== v) el.style.display = v; };

  /* ---------------- PerfGov96 — FPS badge ---------------- */
  const PerfGov96 = {
    frames: 0, acc: 0, fps: 60, badge: null,
    tick(rd) {
      this.frames++; this.acc += Math.max(0.001, Math.min(0.1, rd || 0.016));
      if (this.acc < 0.6) return;
      this.fps = Math.round(this.frames / this.acc); this.frames = 0; this.acc = 0;
      const show = S96.on('fps96', false) && !(typeof PC !== 'undefined' && PC.isPC); // (v106: one meter: on a computer the frame-time graph shows instead)
      if (!this.badge) { if (!show) return; const b = document.createElement('div'); b.id = 'fps96-badge'; document.body.appendChild(b); this.badge = b; }
      setShow(this.badge, show);
      if (show) { setTxt(this.badge, this.fps + ' FPS'); this.badge.style.color = this.fps >= 55 ? '#00ff9d' : this.fps >= 40 ? '#ffd700' : '#ff0844'; }
    }
  };

  /* ---------------- QuickUX96 — declutter ---------------- */
  const QuickUX96 = {
    dc: false,
    tick() {
      const on = S96.on('declutter96', true) && G.state === 'PLAY' && (G.combo | 0) >= 12;
      if (on !== this.dc) { this.dc = on; document.body.classList.toggle('declutter96', on); }
    }
  };

  /* ---------------- VoiceBarks96 ---------------- */
  const VoiceBarks96 = {
    lastT: 0,
    say(text, pitch, rate) {
      if (!S96.on('voice96', true) || quiet()) return;
      const now = performance.now();
      if (now - this.lastT < 1300) return;
      this.lastT = now;
      try {
        if (typeof speechSynthesis === 'undefined') return;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US'; u.pitch = pitch != null ? pitch : 0.88; u.rate = rate != null ? rate : 1.18; u.volume = 0.72;
        speechSynthesis.speak(u);
      } catch (e) {}
    }
  };

  /* ---------------- WeaponChips96 ---------------- */
  const WeaponChips96 = {
    CHIPS: [
      { id: 'volt',  name: 'VOLT COIL',      he: 'סליל ברקים',    col: '#00f2fe', desc: '28% chance on a dash hit to chain lightning to a nearby foe.', heDesc: '28% סיכוי בפגיעת דאש לשרשרת ברק לאויב סמוך.' },
      { id: 'vamp',  name: 'VAMPIRIC EDGE',  he: 'להב ערפדי',     col: '#ff0844', desc: 'Restore +1 HP every 14 kills.', heDesc: 'משחזר +1 חיים על כל 14 חיסולים.' },
      { id: 'aegis', name: 'AEGIS FRAME',    he: 'מסגרת אגיס',    col: '#00ff9d', desc: '+35% wider dash crit window.', heDesc: '+35% הרחבת חלון הקריט של הדאש.' },
      { id: 'crit',  name: 'OVERCLOCK CRIT', he: 'קריט אוברקלוק', col: '#ffd700', desc: '+24% damage on dash hits at Combo 10 or higher.', heDesc: '+24% נזק בפגיעות דאש בקומבו 10 ומעלה.' },
      { id: 'sky',   name: 'SKY MASTER',     he: 'שליט האוויר',   col: '#ff4fd8', desc: '+45% Air Juggle damage & higher launch lift.', heDesc: '+45% נזק בקומבו אווירי ושיגור גבוה יותר.' }
    ],
    killCnt: 0, btnEl: null, modalEl: null,
    data() {
      const s = (typeof Store !== 'undefined' && Store.data && Store.data.settings) || {};
      if (!s.chips96) s.chips96 = { owned: ['volt', 'sky'], eq: ['volt'] };
      return s.chips96;
    },
    grantRandom() { // (a meta reward, outside the simulation: never in a replay)
      if (REPLAY.on) return;
      const d = this.data(), locked = this.CHIPS.filter(c => !d.owned.includes(c.id));
      if (!locked.length) return;
      const pick = locked[Math.floor(Math.random() * locked.length)];
      d.owned.push(pick.id);
      try { Store.touch(); } catch (e) {}
      FX.call('💎 ' + (S96.isHe() ? 'צ׳יפ חדש: ' + pick.he : 'CHIP DROP: ' + pick.name), pick.col, 3, 22);
      VoiceBarks96.say('Tech chip acquired!', 1.05, 1.15);
    },
    onHit(e) { // (a dash hit, in the simulation)
      if (!simV(98) || !e) return;
      if (e.alive && Sim98.chip('crit') && (G.combo | 0) >= 10) { damageEnemy(e, 0.24 * base(), -Math.PI / 2, 1); if (!REPLAY.fast) FX.spark(e.x, e.y, '#ffd700', 4); }
      if (Sim98.chip('volt') && R.f() < 0.28) {
        let best = null, bd = 210;
        for (let i = 0; i < EN.n; i++) { const o = EN.a[i]; if (!o.alive || o === e || o.al > 0) continue; const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; best = o; } }
        if (best) { damageEnemy(best, 0.5 * base(), Math.atan2(best.y - e.y, best.x - e.x), 1); if (!REPLAY.fast) { FX.spark(best.x, best.y, '#00f2fe', 8); FX.ring(best.x, best.y, 26, '#00f2fe', 3); } }
      }
    },
    onKill(e) {
      if (simV(98) && Sim98.chip('vamp')) {
        this.killCnt++;
        if (this.killCnt >= 14) { this.killCnt = 0; if (P.hp < P.maxHp) { P.hp = Math.min(P.maxHp, P.hp + 1); if (!REPLAY.fast) FX.text(P.x, P.y - 24, '+1 HP', '#00ff9d', 14); } }
      }
      if (e && e.elite && !REPLAY.on && Math.random() < 0.35) this.grantRandom();
    },
    openModal() {
      if (!this.modalEl) {
        const m = document.createElement('div'); m.className = 'modal92-bg';
        m.onclick = ev => { if (ev.target === m) m.classList.remove('on'); };
        document.body.appendChild(m); this.modalEl = m;
      }
      const d = this.data(), he = S96.isHe();
      const rows = this.CHIPS.map(c => {
        const own = d.owned.includes(c.id), eq = d.eq.includes(c.id);
        return '<div class="chip96-card ' + (eq ? 'eq' : '') + (own ? '' : ' locked') + '">' +
          '<div><div style="font-weight:900;font-size:13px;color:' + c.col + '">💎 ' + (he ? c.he : c.name) + '</div>' +
          '<div style="font-size:11px;opacity:.82">' + (he ? c.heDesc : c.desc) + '</div></div>' +
          (own ? '<button class="modal92-close" data-cid="' + c.id + '" style="border-color:' + (eq ? '#00ff9d' : '#ffd700') + ';color:' + (eq ? '#00ff9d' : '#ffd700') + '">' + (eq ? (he ? 'מצויד ✓' : 'EQUIPPED ✓') : (he ? 'שבץ' : 'EQUIP')) + '</button>'
               : '<span style="font-size:10px;opacity:.7">' + (he ? 'נופל מבוסים' : 'BOSS DROP') + '</span>') + '</div>';
      }).join('');
      this.modalEl.innerHTML =
        '<div class="modal92-box"><div class="modal92-head"><h3>💎 ' + S96.L('WEAPON CHIPS') + ' (' + d.eq.length + '/2)</h3><button class="modal92-close" id="c96-x">✕</button></div>' +
        '<p style="font-size:12px;opacity:.82;margin:0 0 10px">' + (he ? 'שבץ עד 2 צ׳יפים טקטיים בנשק שלך. בוסים ואויבי עילית מפילים צ׳יפים נדירים נוספים. השינוי חל מהריצה הבאה.' : 'Socket up to 2 tactical chips into your weapon. Defeat Bosses & Elites to unlock more. Changes apply from your next run.') + '</p>' + rows + '</div>';
      this.modalEl.querySelector('#c96-x').onclick = () => this.modalEl.classList.remove('on');
      this.modalEl.querySelectorAll('button[data-cid]').forEach(b => {
        b.onclick = () => {
          const cid = b.getAttribute('data-cid'), idx = d.eq.indexOf(cid);
          if (idx >= 0) d.eq.splice(idx, 1); else { if (d.eq.length >= 2) d.eq.shift(); d.eq.push(cid); }
          try { Store.touch(); } catch (e) {}
          this.openModal();
        };
      });
      this.modalEl.classList.add('on');
    },
    tickUI() { // (the menu loop: the title screen)
      if (!this.btnEl) { const b = document.createElement('button'); b.id = 'chips96-btn'; b.onclick = () => this.openModal(); document.body.appendChild(b); this.btnEl = b; }
      const onTitle = UI.cur === 'title' && G.state !== 'PLAY';
      setShow(this.btnEl, onTitle);
      if (onTitle) setTxt(this.btnEl, '💎 ' + S96.L('CHIPS') + ' (' + this.data().eq.length + '/2)');
    }
  };

  /* ---------------- AirCombat96 — launcher / helm breaker [F] ---------------- */
  const AirCombat96 = {
    cd: 0, juggleCount: 0, btnEl: null,
    reset() { this.cd = 0; this.juggleCount = 0; },
    init() {
      window.addEventListener('keydown', e => {
        if (e.repeat || e.code !== 'KeyF' || G.state !== 'PLAY') return;
        if (typeof BladeClash91 !== 'undefined' && BladeClash91.active) return; // ([F] mashes a blade clash)
        e.preventDefault(); this.press();
      });
    },
    hasAirborne() { for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (e.alive && (e._z96 || 0) > 10) return true; } return false; },
    ready() { return this.cd <= 0 && P.ch >= 1; },
    press() { // the live key or button: a recorded action, applied at once
      if (REPLAY.on || G.state !== 'PLAY' || !Sim98.on('air96')) return;
      if (!this.ready()) { FX.text(P.x, P.y - 30, S96.L('NEEDS A CHARGE'), '#8890a8', 12); return; }
      REC.act(RA.LAUNCH); this.act();
    },
    act() { // (between two simulation steps, live and in a replay alike)
      if (!Sim98.on('air96') || G.state !== 'PLAY' || !this.ready()) return;
      P.ch -= 1; // a launcher or a slam spends one dash charge
      const sky = Sim98.chip('sky') ? 1.45 : 1, dmg = base() * sky;
      if (this.hasAirborne()) { // HELM BREAKER: everything in the air is slammed down
        this.cd = 0.65; let n = 0;
        for (let i = 0; i < EN.n; i++) {
          const e = EN.a[i]; if (!e.alive || !(e._z96 > 6)) continue;
          e._z96 = 0; e._vz96 = 0; damageEnemy(e, 1.6 * dmg, Math.PI / 2, 1); n++;
          if (!REPLAY.fast) { FX.ring(e.x, e.y, 95, '#ffd700', 7); FX.spark(e.x, e.y, '#ffd700', 18); }
        }
        if (n) { this.juggleCount = 0; if (!REPLAY.fast) { shake(0.8); FX.call('⚡ ' + S96.L('HELM BREAKER!'), '#ffd700', 3, 24); Aud.sfx('boom'); } VoiceBarks96.say('Helm Breaker!', 0.85, 1.25); }
      } else { // RISING FANG: everything near is thrown into the air
        this.cd = 0.5; let n = 0; const lift = Sim98.chip('sky') ? 390 : 320;
        for (let i = 0; i < EN.n; i++) {
          const e = EN.a[i]; if (!e.alive || e.al > 0 || Math.hypot(e.x - P.x, e.y - P.y) > 155) continue;
          e._z96 = Math.max(e._z96 || 0, 14); e._vz96 = lift; damageEnemy(e, 0.45 * dmg, Math.atan2(e.y - P.y, e.x - P.x), 1); n++;
          if (!REPLAY.fast) FX.spark(e.x, e.y, '#00f2fe', 10);
        }
        if (n) { this.juggleCount = 1; if (!REPLAY.fast) { FX.ring(P.x, P.y, 130, '#00f2fe', 5); FX.text(P.x, P.y - 34, 'LAUNCH! [F]', '#00f2fe', 16); Aud.sfx('slash'); } }
      }
    },
    onEnemyHit(e) { // (a dash hit on an enemy in the air keeps it up)
      if (!e || !e.alive || !(e._z96 > 6) || !Sim98.on('air96')) return;
      e._vz96 = Math.max(e._vz96 || 0, 250);
      P.ch = Math.min(P.maxCh, P.ch + 0.35); G.hs = Math.max(G.hs || 0, 0.032);
      damageEnemy(e, 0.3 * base() * (Sim98.chip('sky') ? 1.45 : 1.25), -Math.PI / 2, 1);
      this.juggleCount++;
      if (!REPLAY.fast) { FX.text(e.x, e.y - 38, S96.L('AIR JUGGLE') + ' x' + this.juggleCount, '#ff4fd8', 15); FX.spark(e.x, e.y, '#ff4fd8', 8); }
      if (this.juggleCount === 3) VoiceBarks96.say('Air Combo!', 1.05, 1.22);
    },
    simStep(dt) {
      if (this.cd > 0) this.cd -= dt;
      for (let i = 0; i < EN.n; i++) {
        const e = EN.a[i]; if (!e.alive || !(e._z96 > 0 || e._vz96 > 0)) continue;
        e._vz96 = (e._vz96 || 0) - 720 * dt; e._z96 = Math.max(0, (e._z96 || 0) + e._vz96 * dt); if (e._z96 <= 0) e._vz96 = 0;
      }
    },
    tick() { // the on-screen button (drawing side)
      if (!this.btnEl) { const b = document.createElement('button'); b.id = 'air96-btn'; b.onclick = () => this.press(); document.body.appendChild(b); this.btnEl = b; }
      const show = S96.on('air96', true) && (typeof Sim98 === 'undefined' || Sim98.on('air96')) && G.state === 'PLAY' && !G.photo && !REPLAY.on; // (v106: only when the launcher is on in this run)
      setShow(this.btnEl, show);
      if (!show) return;
      const air = this.hasAirborne();
      this.btnEl.classList.toggle('slam', air); this.btnEl.classList.toggle('off', !this.ready());
      const key = typeof S90 !== 'undefined' && S90.isDesk() ? ' [F]' : ''; // (v105: the key only where there is a keyboard)
      setTxt(this.btnEl, (air ? '⚡ ' + S96.L('SLAM') : '▲ ' + S96.L('LAUNCH')) + key);
    }
  };

  /* ---------------- TrainProps96 — destructible roof props ---------------- */
  const TrainProps96 = {
    props: [], spawnT: null, seq: 1, meshes: new Map(), G3: null,
    reset() { this.props = []; this.spawnT = null; this.clearMeshes(); },
    simStep(dt) {
      if (!Sim98.on('props96') || G.state !== 'PLAY' || G.mode === 'puzzle' || G.mode === 'dojo') return;
      if (this.spawnT == null) this.spawnT = 2.5 + R.f() * 2;
      this.spawnT -= dt;
      if (this.spawnT <= 0 && this.props.length < 3) { this.spawnOne(); this.spawnT = 10 + R.f() * 6; }
      for (const pr of this.props) if (pr.alive && P.dashT > 0 && Math.hypot(P.x - pr.x, P.y - pr.y) <= pr.r + 44) this.detonate(pr);
      this.props = this.props.filter(p => p.alive);
    },
    spawnOne() { // on the roof, away from the hero
      const kinds = ['barrel', 'tesla', 'neon'], kind = kinds[(R.f() * 3) | 0];
      const minX = V.L + 32, maxX = V.R - 32, minY = 120, maxY = Math.max(260, V.VH - 130);
      let x = (minX + maxX) / 2, y = (minY + maxY) / 2;
      for (let k = 0; k < 8; k++) { const tx = minX + R.f() * Math.max(20, maxX - minX), ty = minY + R.f() * Math.max(40, maxY - minY); if (Math.hypot(tx - P.x, ty - P.y) > 95) { x = tx; y = ty; break; } }
      this.props.push({ id: this.seq++, kind, x, y, r: 28, alive: true });
    },
    detonate(pr) {
      pr.alive = false;
      const fx = !REPLAY.fast;
      if (pr.kind === 'barrel') {
        if (fx) { FX.ring(pr.x, pr.y, 175, '#ff6a00', 9); FX.spark(pr.x, pr.y, '#ffd700', 26); FX.text(pr.x, pr.y - 26, 'PLASMA BLAST!', '#ff6a00', 16); shake(0.75); Aud.sfx('boom'); }
        for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!e.alive || e.al > 0 || Math.hypot(e.x - pr.x, e.y - pr.y) > 185) continue; e._z96 = 16; e._vz96 = 260; damageEnemy(e, 2 * (G.dmgMod || 1), Math.atan2(e.y - pr.y, e.x - pr.x), 1); }
      } else if (pr.kind === 'tesla') {
        if (fx) { FX.ring(pr.x, pr.y, 210, '#00f2fe', 7); FX.spark(pr.x, pr.y, '#00f2fe', 24); FX.text(pr.x, pr.y - 26, 'TESLA SHOCK!', '#00f2fe', 16); Aud.sfx('zap'); }
        let n = 0;
        for (let i = 0; i < EN.n && n < 5; i++) { const e = EN.a[i]; if (!e.alive || e.al > 0 || Math.hypot(e.x - pr.x, e.y - pr.y) > 230) continue; e.stun = Math.max(e.stun || 0, 1.8); damageEnemy(e, 1.5 * (G.dmgMod || 1), Math.atan2(e.y - pr.y, e.x - pr.x), 1); n++; if (fx) FX.spark(e.x, e.y, '#00f2fe', 10); }
      } else { // a neon sign: overdrive and score (no credits: those come with the run's own results)
        addOD(14); G.score += Math.round(300 * (G.scoreMul || 1));
        if (fx) { FX.ring(pr.x, pr.y, 110, '#ff4fd8', 6); FX.spark(pr.x, pr.y, '#ff4fd8', 22); FX.text(pr.x, pr.y - 24, '+OD', '#ff4fd8', 15); Aud.sfx('glass'); }
      }
    },
    /* the 3D side: one mesh per prop, from shared geometries and materials */
    geo() {
      if (this.G3) return this.G3; const T = THREE;
      return (this.G3 = {
        ring: new T.TorusGeometry(19, 1.4, 6, 24), barrel: new T.CylinderGeometry(11, 11, 24, 12).rotateX(Math.PI / 2), band: new T.TorusGeometry(11.4, 1.4, 6, 16),
        pole: new T.CylinderGeometry(4, 6, 36, 8).rotateX(Math.PI / 2), orb: new T.OctahedronGeometry(8.5, 0), sign: new T.BoxGeometry(4, 34, 28), frame: new T.BoxGeometry(5, 36, 30),
        m: { ringB: new T.MeshBasicMaterial({ color: 0xff6a00, transparent: true, opacity: .65 }), ringT: new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: .65 }), ringN: new T.MeshBasicMaterial({ color: 0xff4fd8, transparent: true, opacity: .65 }),
          barrel: new T.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff4500, emissiveIntensity: .5, metalness: .5, roughness: .3 }), gold: new T.MeshBasicMaterial({ color: 0xffd700 }),
          pole: new T.MeshStandardMaterial({ color: 0x1a2238, metalness: .8, roughness: .25 }), orb: new T.MeshBasicMaterial({ color: 0x00f2fe }),
          sign: new T.MeshBasicMaterial({ color: 0xff4fd8, transparent: true, opacity: .86 }), frame: new T.MeshStandardMaterial({ color: 0x101426, wireframe: true }) }
      });
    },
    build(pr) {
      const T = THREE, g = this.geo(), M = g.m, grp = new T.Group(), add = (geo, mat, z) => { const m = new T.Mesh(geo, mat); m.position.z = z; grp.add(m); return m; };
      add(g.ring, pr.kind === 'barrel' ? M.ringB : pr.kind === 'tesla' ? M.ringT : M.ringN, 2);
      if (pr.kind === 'barrel') { add(g.barrel, M.barrel, 12); add(g.band, M.gold, 13); }
      else if (pr.kind === 'tesla') { add(g.pole, M.pole, 18); grp._orb = add(g.orb, M.orb, 38); }
      else { add(g.sign, M.sign, 18); add(g.frame, M.frame, 18); }
      grp.position.set(pr.x, pr.y, 0); R3.root.add(grp); return grp;
    },
    clearMeshes() { for (const m of this.meshes.values()) if (m.parent) m.parent.remove(m); this.meshes.clear(); },
    render(t) {
      if (!R3.ok || !R3.root) return;
      const live = new Set();
      for (const pr of this.props) { if (!pr.alive) continue; live.add(pr.id); let m = this.meshes.get(pr.id); if (!m) { m = this.build(pr); this.meshes.set(pr.id, m); } if (m._orb) m._orb.rotation.z = t * 4.5; }
      for (const [id, m] of this.meshes) if (!live.has(id)) { if (m.parent) m.parent.remove(m); this.meshes.delete(id); }
    }
  };

  /* ---------------- TrackEvents96 — rail events ---------------- */
  const TrackEvents96 = {
    cd: null, cur: null, left: 0, strikeT: 0, bannerEl: null, shown: null, tunnelMix: 0, stormFlash: 0, strikes: 0, seenStrikes: 0,
    reset() { this.cd = null; this.cur = null; this.left = 0; this.shown = null; this.tunnelMix = 0; this.stormFlash = 0; this.strikes = this.seenStrikes = 0; },
    simStep(dt) {
      if (!Sim98.on('events96') || G.state !== 'PLAY' || G.mode === 'dojo' || G.mode === 'puzzle') return;
      if (this.cd == null) this.cd = 24 + R.f() * 6;
      if (!this.cur) {
        this.cd -= dt;
        if (this.cd <= 0 && !(typeof SetPieces91 !== 'undefined' && SetPieces91.cur)) { // (one rail event at a time)
          this.cur = ['tunnel', 'storm', 'ambush'][(R.f() * 3) | 0];
          this.left = this.cur === 'ambush' ? 6 : 11; this.strikeT = 1.5;
        }
        return;
      }
      this.left -= dt;
      if (this.cur === 'storm') {
        this.strikeT -= dt;
        if (this.strikeT <= 0) {
          this.strikeT = 2.2; this.strikes++;
          const sx = V.L + 26 + R.f() * Math.max(20, V.R - V.L - 52), sy = 100 + R.f() * Math.max(40, V.VH - 210);
          if (!REPLAY.fast) { FX.ring(sx, sy, 92, '#9fd8ff', 6); FX.spark(sx, sy, '#ffffff', 16); if (typeof Cinema3D89 !== 'undefined') Cinema3D89.flash(sx, sy, '#9fd8ff', 950, 0.3); }
          for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (e.alive && e.al <= 0 && Math.hypot(e.x - sx, e.y - sy) <= 95) damageEnemy(e, 2 * (G.dmgMod || 1), Math.atan2(e.y - sy, e.x - sx), 1); }
        }
      }
      if (this.left <= 0) { this.cur = null; this.cd = 34; }
    },
    /* the picture: banner, and the light through the renderer's exposure (R3 sets its own lights every frame) */
    render(rd) {
      const dt = Math.min(0.05, rd || 0.016), c = G.state === 'PLAY' ? this.cur : null;
      if (c !== this.shown) {
        this.shown = c;
        if (c && !CALM) {
          if (!this.bannerEl) { const d = document.createElement('div'); d.id = 'event96-banner'; document.body.appendChild(d); this.bannerEl = d; }
          this.bannerEl.textContent = '⚠ ' + S96.L(c === 'tunnel' ? 'DARK TUNNEL AHEAD' : c === 'storm' ? 'LIGHTNING STORM' : 'PARALLEL TRAIN AMBUSH');
          this.bannerEl.classList.add('on'); clearTimeout(this.bT); this.bT = setTimeout(() => this.bannerEl && this.bannerEl.classList.remove('on'), 3200);
        }
      }
      if (this.strikes !== this.seenStrikes) { this.seenStrikes = this.strikes; this.stormFlash = 1; }
      this.tunnelMix += ((c === 'tunnel' ? 1 : 0) - this.tunnelMix) * Math.min(1, dt * 3.2);
      this.stormFlash = Math.max(0, this.stormFlash - dt * 4.5);
    },
    exposure() { // (applied right before R3 draws)
      let k = 1 - 0.6 * this.tunnelMix + 0.8 * this.stormFlash;
      const s91 = typeof SetPieces91 !== 'undefined' && SetPieces91.cur;
      if (s91 && s91.type === 'tunnel') k *= 1 - 0.55 * Math.sin(Math.min(1, s91.t / s91.d) * Math.PI);
      return CALM ? Math.max(k, 0.7) : k;
    }
  };

  /* ---------------- ArmorBreak96 ---------------- */
  const ArmorBreak96 = {
    flying: [], G3: null,
    simStep(dt) {
      if (!Sim98.on('armor96')) return;
      const b = Boss.cur; if (!b || b.dying > 0 || !(b.mhp > 0)) return;
      if (!b._arm98 && b.hp / b.mhp <= 0.72) {
        b._arm98 = { t: 10 }; b.stag = Math.max(b.stag || 0, 1.4);
        if (!REPLAY.fast) { FX.call('💥 ' + S96.L('ARMOR BREAK!') + ' 1.6x DMG', '#ffd700', 3, 26); FX.ring(b.x, b.y, (b.r || 40) * 3.5, '#ffd700', 7); shake(0.8); }
        VoiceBarks96.say('Armor Break!', 0.9, 1.2);
      } else if (b._arm98 && b._arm98.t > 0) b._arm98.t -= dt;
    },
    exposed(b) { return !!(b && b._arm98 && b._arm98.t > 0 && Sim98.on('armor96')); },
    get breakTimer() { const b = Boss.cur; return b && b._arm98 && b.dying <= 0 ? Math.max(0, b._arm98.t) : 0; }, // (read by the v101 boss bar)
    geo() { if (this.G3) return this.G3; const T = THREE; return (this.G3 = { plate: new T.BoxGeometry(0.45, 0.55, 0.65), core: new T.OctahedronGeometry(0.42, 0), pm: new T.MeshStandardMaterial({ color: 0x262f48, metalness: 0.82, roughness: 0.24, emissive: 0x00f2fe, emissiveIntensity: 0.25 }), cm: new T.MeshBasicMaterial({ color: 0xffd700 }) }); },
    render(rd, t) {
      if (!S96.on('armor96', true) || !R3.ok) return;
      const dt = Math.min(0.05, rd || 0.016);
      for (const fl of this.flying) { fl.life -= dt; fl.m.position.x += fl.vx * dt; fl.m.position.y += fl.vy * dt; fl.m.position.z = Math.max(2, fl.m.position.z + fl.vz * dt); fl.vz -= 420 * dt; fl.m.rotation.x += 6 * dt; fl.m.rotation.y += 8 * dt; if (fl.life <= 0 && fl.m.parent) fl.m.parent.remove(fl.m); }
      this.flying = this.flying.filter(f => f.life > 0);
      const b = Boss.cur; if (!b || !(b.mhp > 0)) return;
      const ent = R3.ents && R3.ents.get('boss' + b.id + (b.lvl || '')), bg = ent && ent.g; if (!bg) return;
      if (!bg._arm96) { const g = this.geo(), grp = new THREE.Group(), plates = []; for (const s of [-1, 1]) { const pl = new THREE.Mesh(g.plate, g.pm); pl.position.set(0, s * 0.95, 1.25); grp.add(pl); plates.push(pl); } const core = new THREE.Mesh(g.core, g.cm); core.position.set(0.55, 0, 1.15); core.visible = false; grp.add(core); bg.add(grp); bg._arm96 = { plates, core, broken: false }; }
      const ar = bg._arm96, broken = !!b._arm98;
      if (broken && !ar.broken) {
        ar.broken = true; ar.core.visible = true;
        for (const pl of ar.plates) { pl.visible = false; const m = new THREE.Mesh(this.G3.plate, this.G3.pm); m.scale.setScalar((b.r || 42) * 0.85); m.position.set(b.x, b.y, 40); R3.root.add(m); const a = Math.random() * Math.PI * 2; this.flying.push({ m, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, vz: 220, life: 1.5 }); }
      }
      if (ar.broken) { ar.core.rotation.z = t * 6; ar.core.scale.setScalar(this.exposed(b) ? 0.9 + Math.sin(t * 14) * 0.22 : 0.6); }
    }
  };

  /* ---------------- GhostRun96 (display only) ---------------- */
  const GhostRun96 = {
    rec: [], pb: null, runT: 0, sampleT: 0, mode: '', mesh: null,
    key(m) { return 'overdrive_ghost96_' + (m || 'arcade'); },
    begin(mode) {
      this.mode = mode || ''; this.rec = []; this.runT = 0; this.sampleT = 0; this.pb = null;
      if (this.mesh) this.mesh.visible = false;
      if (REPLAY.on || !S96.on('ghost96', true) || !['arcade', 'bossrush', 'endless'].includes(this.mode)) return;
      try { const raw = localStorage.getItem(this.key(this.mode)); if (raw) this.pb = JSON.parse(raw); } catch (e) {}
    },
    saveIfBest() {
      if (REPLAY.on || !this.rec.length || !['arcade', 'bossrush', 'endless'].includes(this.mode)) return;
      const score = G.score | 0;
      if (!this.pb || score > (this.pb.score || 0)) { try { localStorage.setItem(this.key(this.mode), JSON.stringify({ score, frames: this.rec.slice(0, 1200) })); } catch (e) {} }
    },
    tick(rd) {
      if (REPLAY.on || G.state !== 'PLAY' || !S96.on('ghost96', true)) { if (this.mesh) this.mesh.visible = false; return; }
      const dt = Math.min(0.05, rd || 0.016); this.runT += dt; this.sampleT += dt;
      if (this.sampleT >= 0.1 && this.rec.length < 1200) { this.sampleT = 0; this.rec.push([+(this.runT.toFixed(1)), Math.round(P.x), Math.round(P.y)]); }
      if (!(this.pb && this.pb.frames && this.pb.frames.length) || !R3.ok || !R3.root) return;
      if (!this.mesh) {
        const T = THREE, g = new T.Group();
        const body = new T.Mesh(new T.CapsuleGeometry(8, 22, 4, 8).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.38, wireframe: true })); body.position.z = 20; g.add(body);
        const ring = new T.Mesh(new T.TorusGeometry(16, 1.2, 6, 20), new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.55 })); ring.position.z = 2; g.add(ring);
        this.mesh = g; // (made once and kept: a run only moves it)
      }
      if (this.mesh.parent !== R3.root) R3.root.add(this.mesh);
      const fr = this.pb.frames[Math.min(this.pb.frames.length - 1, Math.floor(this.runT * 10))];
      this.mesh.visible = true; this.mesh.position.set(fr[1], fr[2], 0); this.mesh.rotation.z = this.runT * 3;
    }
  };

  /* ---------------- FinisherCam96 (display only) ---------------- */
  const FinisherCam96 = {
    t: 0, x: 0, y: 0,
    trigger(x, y, dur) { if (!S96.on('fcam96', true) || REPLAY.fast) return; this.x = x || 0; this.y = y || 0; this.t = dur || 0.85; },
    tick(rd) {
      if (this.t <= 0 || !R3.ok || !R3.cam) return;
      this.t -= Math.min(0.05, rd || 0.016);
      const k = Math.sin(Math.min(1, Math.max(0, this.t / 0.85)) * Math.PI);
      R3.cam.position.z = Math.max(120, R3.cam.position.z - 95 * k);
      R3.cam.lookAt(this.x, this.y, 18);
    }
  };

  /* ========================================================================
     WIRING
     ======================================================================== */
  AirCombat96.init();

  const db96 = Director.begin.bind(Director);
  Director.begin = function (mode) {
    TrainProps96.reset(); TrackEvents96.reset(); AirCombat96.reset(); WeaponChips96.killCnt = 0;
    GhostRun96.begin(mode || G.mode);
    return db96.apply(this, arguments);
  };

  const he96 = hitEnemy;
  hitEnemy = function (e) {
    const r = he96.apply(this, arguments);
    try { if (e) { AirCombat96.onEnemyHit(e); WeaponChips96.onHit(e); } } catch (err) { errLog(err); }
    return r;
  };

  const ke96 = killEnemy;
  killEnemy = function (e) {
    const r = ke96.apply(this, arguments);
    try { WeaponChips96.onKill(e); if (e && e.elite) FinisherCam96.trigger(e.x, e.y, 0.55); } catch (err) { errLog(err); }
    return r;
  };

  const hb96 = Boss.hitBody.bind(Boss);
  Boss.hitBody = function (b, d) { // the exposed core takes 1.6x
    if (ArmorBreak96.exposed(b)) { const a = [].slice.call(arguments); a[1] = d * 1.6; return hb96.apply(this, a); }
    return hb96.apply(this, arguments);
  };

  const bk96 = Boss.kill.bind(Boss);
  Boss.kill = function (b) {
    const r = bk96(b);
    try { FinisherCam96.trigger(b.x, b.y, 1.15); WeaponChips96.grantRandom(); GhostRun96.saveIfBest(); VoiceBarks96.say('Target eliminated!', 0.85, 1.15); } catch (err) { errLog(err); }
    return r;
  };

  const od96 = overdrive; // (there is no useOD: overdrive() starts it)
  overdrive = function () {
    const prev = G.odT, r = od96.apply(this, arguments);
    try { if (G.odT > prev) VoiceBarks96.say('Overdrive!', 0.82, 1.2); } catch (err) {}
    return r;
  };

  const ae96 = R3.animEnemy.bind(R3);
  R3.animEnemy = function (eg, e, t) { const r = ae96(eg, e, t); if (e && e._z96 > 0 && eg) eg.position.z = (eg.position.z || 0) + e._z96; return r; };

  const rr96 = R3.render.bind(R3); // (the 3D frame: R3 has no sync())
  R3.render = function (rd) {
    try { if (R3.rn) R3.rn.toneMappingExposure = TrackEvents96.exposure(); } catch (err) {}
    const r = rr96(rd);
    try {
      const now = performance.now() * 0.001;
      TrainProps96.render(now); TrackEvents96.render(rd); ArmorBreak96.render(rd, now); GhostRun96.tick(rd); FinisherCam96.tick(rd);
    } catch (err) { errLog(err); }
    return r;
  };

  const hd96 = HUD.draw.bind(HUD);
  HUD.draw = function (rd) {
    try { PerfGov96.tick(rd); QuickUX96.tick(); AirCombat96.tick(); } catch (err) { errLog(err); }
    return hd96(rd);
  };

  Sim98.steps.push(dt => { AirCombat96.simStep(dt); TrainProps96.simStep(dt); TrackEvents96.simStep(dt); ArmorBreak96.simStep(dt); });
  Sim98.menu.push(() => WeaponChips96.tickUI());

  if (PC.settings) {
    const ps96 = PC.settings.bind(PC);
    PC.settings = function (head, cycle, box, s) {
      ps96(head, cycle, box, s);
      try {
        head('AAA SYSTEMS (v96)');
        cycle('Show FPS Counter', 'fps96', [0, 1], ['OFF', 'ON']);
        cycle('HUD Chaos Declutter', 'declutter96', [1, 0], ['ON', 'OFF']);
        cycle('Air Juggle & Launcher [F]', 'air96', [1, 0], ['ON', 'OFF']);
        cycle('Destructible Train Props', 'props96', [1, 0], ['ON', 'OFF']);
        cycle('Dynamic Track Events', 'events96', [1, 0], ['ON', 'OFF']);
        cycle('3D Boss Armor Break', 'armor96', [1, 0], ['ON', 'OFF']);
        cycle('Combat Voice Announcer', 'voice96', [1, 0], ['ON', 'OFF']);
        cycle('3D Ghost Racing', 'ghost96', [1, 0], ['ON', 'OFF']);
        cycle('Cinematic Finisher Cam', 'fcam96', [1, 0], ['ON', 'OFF']);
      } catch (err) {}
    };
  }
  window.__V96 = { S96, PerfGov96, QuickUX96, VoiceBarks96, WeaponChips96, AirCombat96, TrainProps96, TrackEvents96, ArmorBreak96, GhostRun96, FinisherCam96 };
})();

/* --- MODULE 2: v97 (reworked in v98/v103) --- */
/* ==========================================================================
   OVERDRIVE: CYBER SLASH — VERSION 97.0 (7-TOPIC AAA MASTER POLISH)
   Loaded cleanly from js/v97-polish.js

   Topic #1: CombatFeel97  — Perfect Parry reward (on the real parry)
   Topic #2: RosterPerks97 — WeaponForge95 cleanup/dispose, 31-body Archetypes, Pet Mastery
   Topic #3: EnemyBossAI97 — 0.65s cover when a boss enters a new phase (armor: ArmorBreak96)
   Topic #4: WorldCam97    — Roof-bound TrainProps, Real R3 Tunnel/Storm Lighting, Pixel-aligned Finisher Cam
   Topic #5: StoryMeta97   — Safe Dual-Ending Pause, Title Ending Badge, Dialogue Skip, Daily Supply & Boss First-Clear
   Topic #6: AudioMix97    — Full 10-Track OST, Tab-Hidden Auto-Pause, ObjectURL Revoke, Voice Auto-Ducking
   Topic #7: TechUX97      — Responsive Title Dock (zero overlap), 3D Memory/GC Hygiene, Quick Controls [H]
   ========================================================================== */
(function () {
  'use strict';

  try {
    if (typeof HE !== 'undefined') Object.assign(HE, {
      "v97.0 — 7-TOPIC AAA MASTER POLISH": "v97.0 — ליטוש AAA מקיף לכל 7 תחומי המשחק",
      "Full 7-domain overhaul: Archetype Passives for all 70+ Heroes (Titan, Phantom, Astral, Sword Saint), Pet Level Mastery across all 17 Pets, real 1.6x Boss Armor Break DMG + Stagger, roof-aligned Destructible Props & Tunnel/Storm lighting, Daily Supply Streaks, Dialogue Quick-Skip, 10-track OST Auto-Pause & Voice Ducking, responsive Title Dock and Quick Controls [H].": "שדרוג וליטוש מלא ב־7 תחומים: יכולות ארכיטיפ פסיביות לכל 70+ הדמויות (טיטאן, פנטום, אסטרל, קדוש החרב), סינרגיית רמות ל־17 החיות, נזק 1.6x אמיתי ו־Stagger בשבירת שריון לבוסים, יישור אובייקטים הריסים ותאורת מנהרה/סופה, אספקה יומית עם רצף, דילוג מהיר בדיאלוגים, 10 משבצות פסקול עם עצירה ביציאה מהטאב ו־Voice Ducking, סרגל פתיחה רספונסיבי ומדריך מקשים [H].",
      "v96.0 — AIR JUGGLE, DESTRUCTIBLE TRAIN & CHIPS": "v96.0 — קומבו אווירי, סביבה הריסה וצ׳יפים לנשק",
      "Launch enemies into 3D Air Juggle combos and slam them with Helm Breaker [F], slash exploding Plasma Barrels, Tesla Pylons & Neon Signs on the train roof, survive Dynamic Track Events (Dark Tunnel, Lightning Storm, Ambush), socket Boss-Drop Weapon Chips, track Live DPS & Parry ms in the Dojo, race 3D Ghosts, and lock 60 FPS with Instant Restart [R].": "שגר אויבים לקומבו אווירי ב־3D והנחת אותם ב־Helm Breaker [F], חתוך חביות פלזמה, עמודי טסלה ושלטי ניאון על הגג, שרוד אירועי מסילה דינמיים (מנהרה חשוכה, סופת ברקים ומארב), שבץ צ׳יפים טקטיים מבוסים, עקוב אחרי Live DPS ותזמון פארי בדוג׳ו, התחרה ברוחות רפאים 3D ותיהנה מייצוב 60 FPS ו־Instant Restart [R].",
      "v95.0 — STUDIO VOCAL OST, BOSS ENRAGE & DUAL ENDING": "v95.0 — פסקול אולפן עם שירה, זעם בוסים וסוף כפול",
      "Real Studio Soundtrack Engine (StudioAudio95) with vocal tracks, crossfading & in-game MP3 picker, bespoke 3D Hero Gear & Living Auras for 70+ skins, 26 bespoke 3D weapons, 17 bespoke 3D pets, Boss Phase 2/3 3D Enrage Auras, mid-fight Boss Banter, and a choice-based Dual Ending (Liberator vs. Cyber Sovereign).": "מנוע פסקול אולפן אמיתי (StudioAudio95) עם שירה, Crossfade וטעינת MP3 ישירה במשחק, ציוד והילות 3D ל־70+ דמויות, עיצוב אישי ל־26 נשקים ו־17 חיות, הילות זעם 3D לבוסים בשלב 2/3, משפטי קרב בזמן אמת וסוף כפול לבחירתך (משחרר ניאו־אדו או שליט הרשת).",
      "v94.0 — CINEMATIC 3D CRATE OVERHAUL": "v94.0 — פתיחת תיבות קולנועית ב־3D",
      "Interactive 3D Crate Stage with shatterable seals, rarity-specific light beams, camera orbits and dramatic unveil animations.": "במת תיבות תלת־ממדית אינטראקטיבית עם חותמות נשברות, קרני אור לפי נדירות, תנועות מצלמה ואנימציית חשיפה דרמטית.",
      "v92.0–v93.0 — SYNERGIES, HEAT & CLOUD PROFILE": "v92.0–v93.0 — סינרגיות, חוזי חום ופרופיל ענן",
      "Hades-style Roguelike Set Synergies, Heat Contracts for high-stakes runs, and Social Login / Cloud Profile sync.": "סינרגיות סטים בסגנון Roguelike, חוזי חום לריצות אתגר, והתחברות/שמירת פרופיל בענן.",
      "v89.0–v91.0 — ANIME TOON 3D, BLADE CLASH & PC EDITION": "v89.0–v91.0 — אנימה 3D, התנגשות להבים וגרסת PC",
      "2D-to-3D Anime Toon shading with ink outlines, dramatic mid-boss Blade Clashes, 16-bone Sakuga combat choreography, and full PC WASD + mouse controls.": "הצללת אנימה 3D עם קווי מתאר שחורים, התנגשויות להבים (Blade Clash) מול בוסים, כוריאוגרפיית קרב Sakuga ושליטת PC מלאה עם WASD ועכבר."
    });
  } catch (e) {}

  const V96 = window.__V96 || {};
  const S96 = V96.S96 || {
    on(k, d) { try { const s = Store && Store.data && Store.data.settings; return (!s || s[k] == null) ? (d == null ? true : !!d) : !!s[k]; } catch (e) { return true; } },
    isHe() { return typeof LANG !== 'undefined' && LANG.id === 'he'; },
    L(s) { return typeof lt === 'function' ? lt(s) : s; }
  };

  const setTxt = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const setShow = (el, on, disp) => { const v = on ? (disp || 'block') : 'none'; if (el && el.style.display !== v) el.style.display = v; };

  /* ---------------- TOPIC #1: CombatFeel97 — a perfect parry (parryBullet) gives charge and a breath of cover ---------------- */
  const CombatFeel97 = {
    onParry() { if (!simV(98)) return; P.ch = Math.min(P.maxCh, P.ch + 0.5); P.inv = Math.max(P.inv || 0, 0.22); }
  };

  /* ---------------- TOPIC #2: RosterPerks97 ---------------- */
  const RosterPerks97 = {
    ARCH: {
      heavy:  { bodies: ['oni','exo','mecha','knight','viking','yeti','shogun','ashura','dragon'],
                name: 'TITAN FRAME', he: 'שלדת טיטאן', col: '#ff6a00', desc: '+1 Max HP · +10% DMG', heDesc: '+1 חיים מקסימליים · +10% נזק' },
      agile:  { bodies: ['ninja','shinobi2','neko','kitsune','wolf','netrunner','idol','rider'],
                name: 'PHANTOM EDGE', he: 'להב פנטום', col: '#00f2fe', desc: '+12% Crit · -12% Dash CD', heDesc: '+12% קריט · -12% קולדאון דאש' },
      arcane: { bodies: ['seraph','lich','sovereign','yurei','raijin','tengu','witch'],
                name: 'ASTRAL CORE', he: 'ליבה אסטרלית', col: '#c45bff', desc: '+25% Overdrive · +18% Magnet', heDesc: '+25% טעינת אוברדרייב · +18% מגנט' },
      master: { bodies: ['ronin','chromesam','skull','blaze','pixel','goo','pumpkin'],
                name: 'SWORD SAINT', he: 'קדוש החרב', col: '#ffd700', desc: '+15% DMG · +30ms Crit Window', heDesc: '+15% נזק · +30ms חלון קריט' }
    },
    getArch(body) {
      const b = body || 'ninja';
      for (const k of Object.keys(this.ARCH)) if (this.ARCH[k].bodies.includes(b)) return { key: k, ...this.ARCH[k] };
      return { key: 'agile', ...this.ARCH.agile };
    },
    applyToPlayer() { // (inside applyLoadout: a rule since 98, so older replays keep their numbers)
      P._arch97 = null;
      if (!simV(98) || !P.skin) return;
      const arch = this.getArch(P.skin.body); P._arch97 = arch;
      const glass = G.mods.glass || (G.ctr && G.ctr.glass); // (a glass body stays at one shield)
      if (arch.key === 'heavy') { if (!glass) P.maxHp += 1; P.dmgMul = +(P.dmgMul * 1.10).toFixed(3); }
      else if (arch.key === 'agile') { P.critAdd = +(P.critAdd + 0.12).toFixed(3); P.rc = Math.max(0.24, +(P.rc * 0.88).toFixed(3)); }
      else if (arch.key === 'arcane') { P.odMul = +(P.odMul * 1.25).toFixed(3); P.magR = Math.round(P.magR * 1.18); }
      else if (arch.key === 'master') { P.dmgMul = +(P.dmgMul * 1.15).toFixed(3); if (P.pwMax > 0) P.pwMax = +(P.pwMax + 0.03).toFixed(3); } // (no window under a no-parry contract)
      if (G.pet && G.pet !== 'none') { const lv = Math.max(1, G.petLv | 0); P.odMul = +(P.odMul * (1 + 0.04 * (lv - 1))).toFixed(3); P.magR += 12 * lv; }
      if (Sim98.chip('aegis') && P.pwMax > 0) P.pwMax = +(P.pwMax * 1.35).toFixed(3);
    },
    patchWeaponForgeCleanup() {
      if (typeof WeaponForge95 === 'undefined' || !WeaponForge95.decorate || WeaponForge95._clean97) return;
      WeaponForge95._clean97 = true;
      const origDec = WeaponForge95.decorate.bind(WeaponForge95);
      const purge = grp => { if (!grp || !grp.children) return; for (const c of [...grp.children]) if (c && c.userData && c.userData.wdec95) { c.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); grp.remove(c); } };
      WeaponForge95.decorate = function (g, id) {
        if (g) { purge(g.blade); purge(g.blade2); }
        const r = origDec(g, id);
        for (const bl of [g && g.blade, g && g.blade2]) if (bl && bl.children.length) { const last = bl.children[bl.children.length - 1]; if (last && last.isGroup) last.userData.wdec95 = 1; }
        return r;
      };
    },
    badgeEl: null,
    tickUI() {
      if (!this.badgeEl) {
        const d = document.createElement('div'); d.id = 'arch97-badge';
        d.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:41;pointer-events:none;display:none;padding:5px 11px;border-radius:999px;background:rgba(6,10,24,.82);border:1px solid rgba(0,242,254,.45);font-family:Orbitron,Rajdhani,sans-serif;font-size:10px;font-weight:800;';
        document.body.appendChild(d); this.badgeEl = d;
      }
      const a = P._arch97, show = G.state === 'PLAY' && !G.photo && !!a;
      setShow(this.badgeEl, show);
      if (show && this.badgeKey !== a.key + LANG.id) { this.badgeKey = a.key + LANG.id; const he = S96.isHe(); this.badgeEl.style.borderColor = a.col; this.badgeEl.style.color = a.col; this.badgeEl.textContent = '★ ' + (he ? a.he + ' · ' + a.heDesc : a.name + ' · ' + a.desc); }
    }
  };

  /* ---------------- TOPIC #3: EnemyBossAI97 — a breath of cover when a boss enters a new phase ---------------- */
  const EnemyBossAI97 = {
    simStep() { // (the 1.6x armor damage lives in Boss.hitBody, v96; the stagger in ArmorBreak96)
      const b = Boss.cur; if (!b || b.dying > 0 || !(b.mhp > 0)) return;
      const f = b.hp / b.mhp, ph = Math.max(b.ph || 1, f <= 0.32 ? 3 : f <= 0.62 ? 2 : 1);
      if (b._ph98 == null) b._ph98 = ph;
      else if (ph > b._ph98) { b._ph98 = ph; P.inv = Math.max(P.inv || 0, 0.65); }
    }
  };

  /* ---------------- TOPIC #4: WorldCam97 — the finisher camera leans the game's own camera ---------------- */
  const WorldCam97 = {
    applyFixes() {
      if (!V96.FinisherCam96) return;
      V96.FinisherCam96.trigger = function (x, y, dur) {
        if (!S96.on('fcam96', true) || REPLAY.fast) return;
        this.x = x || P.x; this.y = y || P.y; this.t = dur || 0.75;
        CAM.fx = this.x * 0.65 + P.x * 0.35; CAM.fy = this.y * 0.65 + P.y * 0.35; CAM.zoom = Math.max(CAM.zoom || 0, 0.16);
      };
      V96.FinisherCam96.tick = function (rd) {
        if (this.t <= 0) return;
        this.t = Math.max(0, this.t - Math.min(0.05, rd || 0.016));
        if (R3.bloom) R3.bloom.strength = 0.45 + 0.38 * Math.sin(Math.min(1, this.t / 0.75) * Math.PI);
      };
    }
  };

  /* ---------------- TOPIC #5: StoryMeta97 ---------------- */
  const StoryMeta97 = {
    titleBadge: null, skipBtn: null,
    applyFixes() {
      if (typeof StoryOverhaul95 !== 'undefined' && !StoryOverhaul95._safe97) {
        StoryOverhaul95._safe97 = true;
        const origOpen = StoryOverhaul95.openChoiceModal.bind(StoryOverhaul95);
        StoryOverhaul95.openChoiceModal = function (b) { // the world holds while the choice is open (the pause menu cannot resume it: Sim98)
          const held = G.state === 'PLAY';
          if (held) { G.state = 'PAUSE'; In.cancel(); }
          origOpen(b);
          const watch = setInterval(() => {
            if (StoryOverhaul95.choiceOpen && G.state === 'PAUSE') return;
            clearInterval(watch);
            if (held && G.state === 'PAUSE' && !StoryOverhaul95.choiceOpen) G.state = 'PLAY';
          }, 180);
        };
        const origStart = StoryOverhaul95.onStoryStart.bind(StoryOverhaul95);
        StoryOverhaul95.onStoryStart = function (mode) { this.syncCount = 0; this.twistShown = false; return origStart(mode); };
      }
      try { // daily supply: by the player's own calendar day; the streak resets after a missed day
        const s = Store.data.settings, today = todayKey();
        if (s.lastDaily97 !== today) {
          const d = new Date(); d.setDate(d.getDate() - 1); const y = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
          s.streak97 = s.lastDaily97 === y ? (s.streak97 | 0) + 1 : 1; s.lastDaily97 = today;
          const bonusCr = 600 + Math.min(900, (s.streak97 - 1) * 150);
          Store.data.credits = (Store.data.credits || 0) + bonusCr;
          if (typeof Crates !== 'undefined' && Crates.give) Crates.give(1);
          Store.touch();
          setTimeout(() => { const he = S96.isHe(); if (typeof toast === 'function') toast(he ? ('🎁 אספקה יומית (יום ' + s.streak97 + '): +' + bonusCr + ' CR + תיבת ניאון!') : ('🎁 DAILY SUPPLY (DAY ' + s.streak97 + '): +' + bonusCr + ' CR + 1 CRATE!'), '#ffd700'); }, 1400);
        }
      } catch (e) {}
    },
    onBossDefeatReward(b) { // (rewards are for playing, not for watching a replay)
      if (!b || REPLAY.on) return;
      try {
        const s = Store.data.settings || (Store.data.settings = {});
        s.firstClear97 = s.firstClear97 || {};
        if (!s.firstClear97[b.id]) {
          s.firstClear97[b.id] = 1; Store.data.credits = (Store.data.credits || 0) + 1000;
          if (typeof Crates !== 'undefined' && Crates.give) Crates.give(1);
          Store.touch();
          FX.call(S96.isHe() ? '🏆 ניצחון ראשון! +1,000 CR + תיבה' : '🏆 FIRST CLEAR! +1,000 CR + 1 CRATE', '#ffd700', 3, 22);
        }
        const heatCount = G.ctr ? Object.values(G.ctr).filter(Boolean).length : 0;
        if (heatCount > 0) { const hb = heatCount * 350; Store.data.credits = (Store.data.credits || 0) + hb; Store.touch(); FX.text(b.x, b.y - 45, '+' + hb + ' HEAT CR', '#ff6a00', 15); }
      } catch (e) {}
    },
    tickUI() { // (the menu loop: title screen and dialogues)
      if (!this.titleBadge) {
        const d = document.createElement('div'); d.id = 'ending-badge97';
        d.style.cssText = 'position:fixed;top:52px;left:50%;transform:translateX(-50%);z-index:43;pointer-events:none;display:none;padding:4px 14px;border-radius:999px;background:rgba(8,12,28,.86);border:1.5px solid #ffd700;font-family:Orbitron,Rajdhani,sans-serif;font-size:10px;font-weight:900;letter-spacing:1.2px;color:#ffd700;';
        document.body.appendChild(d); this.titleBadge = d;
      }
      const onTitle = UI.cur === 'title' && G.state !== 'PLAY', titleVal = (Store.data && Store.data.settings && Store.data.settings.endingTitle95) || '';
      setShow(this.titleBadge, onTitle && !!titleVal);
      if (onTitle && titleVal) {
        const isLib = titleVal.includes('LIBERATOR');
        this.titleBadge.style.borderColor = isLib ? '#00f2fe' : '#ff0844'; this.titleBadge.style.color = isLib ? '#00f2fe' : '#ff4fd8';
        setTxt(this.titleBadge, (isLib ? '✦ ' : '👑 ') + (S96.isHe() ? (isLib ? 'משחרר ניאו־אדו' : 'שליט הרשת העליון') : titleVal));
      }
      if (!this.skipBtn) {
        const b = document.createElement('button'); b.id = 'dlg-skip97';
        b.style.cssText = 'position:fixed;top:16px;right:16px;z-index:70;display:none;padding:6px 14px;border-radius:999px;cursor:pointer;background:rgba(10,14,30,.9);border:1.5px solid #00f2fe;color:#00f2fe;font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:900;';
        b.onclick = () => { try { if (Dlg.active && Dlg.lines) { Dlg.i = Dlg.lines.length - 1; Dlg.shown = 9999; Dlg.next(); } } catch (e) {} };
        document.body.appendChild(b); this.skipBtn = b;
      }
      const inDlg = G.state === 'DIALOG' && Dlg.active;
      setShow(this.skipBtn, inDlg);
      if (inDlg) setTxt(this.skipBtn, S96.isHe() ? 'דלג ⏭' : 'SKIP ⏭');
    }
  };

  /* ---------------- TOPIC #6: AudioMix97 ---------------- */
  const AudioMix97 = {
    voiceDuckT: 0, objUrls: {},
    applyFixes() {
      if (typeof StudioAudio95 === 'undefined' || StudioAudio95._mix97) return;
      StudioAudio95._mix97 = true;
      const extraSlots = [
        { id: 'combat2', file: 'audio/combat2.mp3', title: 'Track #6 · Undercity Run (Dark Cyber)',     he: 'טראק #6 · העיר התחתית (סייבר אפל)' },
        { id: 'rival',   file: 'audio/rival.mp3',   title: 'Track #7 · Rival & Blade Clash',           he: 'טראק #7 · יריב הצללים ו־Blade Clash' },
        { id: 'storm',   file: 'audio/storm.mp3',   title: 'Track #8 · Storm Front & Raijin',          he: 'טראק #8 · שלב הסערה ו־Raijin' },
        { id: 'crates',  file: 'audio/crates.mp3',  title: 'Track #9 · Crate Vault & Shop',            he: 'טראק #9 · כספת התיבות והחנות' },
        { id: 'ending',  file: 'audio/ending.mp3',  title: 'Track #10 · Story Ending & Credits',       he: 'טראק #10 · סיום הסיפור וקרדיטים' }
      ];
      for (const ex of extraSlots) if (!StudioAudio95.SLOTS.some(s => s.id === ex.id)) {
        StudioAudio95.SLOTS.push(ex); // (the folder's list, audio/tracks.json, attaches it when it is there)
        if (location.protocol === 'file:') StudioAudio95.attachTrack(ex.id, ex.file, false);
      }
      const origAttach = StudioAudio95.attachTrack.bind(StudioAudio95);
      StudioAudio95.attachTrack = function (id, src, fromUser) {
        if (AudioMix97.objUrls[id] && AudioMix97.objUrls[id] !== src) { try { URL.revokeObjectURL(AudioMix97.objUrls[id]); } catch (e) {} delete AudioMix97.objUrls[id]; }
        if (fromUser && String(src).startsWith('blob:')) AudioMix97.objUrls[id] = src;
        return origAttach(id, src, fromUser);
      };
      const origPick = StudioAudio95.pickDesiredSlot.bind(StudioAudio95);
      StudioAudio95.pickDesiredSlot = function () {
        if (document.hidden) return '';
        const has = id => !!this.loaded[id];
        if (typeof StoryOverhaul95 !== 'undefined' && StoryOverhaul95.choiceOpen && has('ending')) return 'ending';
        if (document.getElementById('crate94-ov') && has('crates')) return 'crates';
        if (G.state === 'PLAY') {
          if (typeof BladeClash91 !== 'undefined' && BladeClash91.active && has('rival')) return 'rival';
          if (V96.TrackEvents96 && V96.TrackEvents96.cur === 'storm' && has('storm')) return 'storm';
        }
        return origPick();
      };
      const origStep = StudioAudio95.step.bind(StudioAudio95); // the announcer ducks the music after the engine's own fade
      StudioAudio95.step = function (rd) {
        const r = origStep(rd);
        if (AudioMix97.voiceDuckT > 0) { AudioMix97.voiceDuckT = Math.max(0, AudioMix97.voiceDuckT - Math.min(0.25, rd || 0.016)); for (const sl of this.SLOTS) { const a = this.players[sl.id]; if (a && !a.paused && a.volume > 0.24) a.volume = 0.24; } }
        return r;
      };
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) for (const sl of StudioAudio95.SLOTS) { const a = StudioAudio95.players[sl.id]; if (a && !a.paused) { try { a.pause(); } catch (e) {} } }
      });
      if (V96.VoiceBarks96 && V96.VoiceBarks96.say && !V96.VoiceBarks96._duck97) {
        V96.VoiceBarks96._duck97 = true;
        const origSay = V96.VoiceBarks96.say.bind(V96.VoiceBarks96);
        V96.VoiceBarks96.say = function (text, pitch, rate) { AudioMix97.voiceDuckT = 1.15; return origSay(text, pitch, rate); };
      }
    }
  };

  /* ---------------- TOPIC #7: TechUX97 — the title dock and the controls guide [H] ---------------- */
  const TechUX97 = {
    dock: null, helpBtn: null, helpModal: null,
    ensureUI() { // (v103: the title's command bar, HomeRedesign98's cmdbar98, gathers the title buttons; this only makes the help button)
      if (!this.helpBtn) {
        const b = document.createElement('button'); b.id = 'help97-btn';
        b.style.cssText = 'padding:6px 11px;border-radius:999px;cursor:pointer;background:rgba(8,12,26,.86);border:1.5px solid #00f2fe;color:#00f2fe;font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:900;';
        b.onclick = () => this.openHelp(); document.body.appendChild(b); this.helpBtn = b;
      }
    },
    openHelp() {
      if (!this.helpModal) {
        const m = document.createElement('div'); m.className = 'modal92-bg';
        m.onclick = e => { if (e.target === m) m.classList.remove('on'); };
        document.body.appendChild(m); this.helpModal = m;
      }
      const he = S96.isHe();
      this.helpModal.innerHTML =
        '<div class="modal92-box" style="max-width:520px;border-color:#00f2fe">' +
          '<div class="modal92-head"><h3>⌨ ' + (he ? 'מדריך מקשים ופיצ׳רים' : 'QUICK CONTROLS & FEATURES') + '</h3><button class="modal92-close" id="h97-x">✕</button></div>' +
          '<div style="font-size:13px;line-height:1.6">' +
            '<div><b>[F]</b> — ' + (he ? 'שיגור אויבים לאוויר / הנחתת Helm Breaker (עולה מטען דאש אחד)' : 'Rising Launcher / Helm Breaker Slam (spends one dash charge)') + '</div>' +
            '<div><b>[R]</b> — ' + (he ? 'בתפריט ההשהיה ובמסך התוצאות: התחלה מחדש. בריצה: Time Echo' : 'In the pause menu and results: restart. In a run: Time Echo') + '</div>' +
            '<div><b>[H]</b> — ' + (he ? 'פתיחת/סגירת מדריך מקשים זה' : 'Toggle this Quick Controls overlay') + '</div>' +
            '<div><b>💎 ' + (he ? 'צ׳יפים' : 'CHIPS') + '</b> — ' + (he ? 'שבץ עד 2 צ׳יפים טקטיים בנשק' : 'Socket up to 2 tactical Weapon Chips') + '</div>' +
            '<div><b>🎵 ' + (he ? 'פסקול' : 'SOUNDTRACK') + '</b> — ' + (he ? 'טען עד 10 טראקים אמיתיים (MP3/WAV)' : 'Load up to 10 Studio Vocal/OST tracks (MP3/WAV)') + '</div>' +
          '</div></div>';
      this.helpModal.querySelector('#h97-x').onclick = () => this.helpModal.classList.remove('on');
      this.helpModal.classList.add('on');
    },
    tick() { // (the menu loop)
      this.ensureUI();
      const onTitle = UI.cur === 'title' && G.state !== 'PLAY';
      setShow(this.helpBtn, onTitle, 'inline-block');
      setTxt(this.helpBtn, S96.isHe() ? '⌨ מקשים [H]' : '⌨ KEYS [H]');
    }
  };

  /* ---------------- WIRING ---------------- */
  RosterPerks97.patchWeaponForgeCleanup();
  WorldCam97.applyFixes();
  StoryMeta97.applyFixes();
  AudioMix97.applyFixes();

  window.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.code !== 'KeyH') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (TechUX97.helpModal && TechUX97.helpModal.classList.contains('on')) TechUX97.helpModal.classList.remove('on'); else TechUX97.openHelp();
  });

  const origAL = applyLoadout;
  applyLoadout = function () { const r = origAL.apply(this, arguments); try { RosterPerks97.applyToPlayer(); } catch (e) { errLog(e); } return r; };

  const origPB = parryBullet; // (the real parry; a dash hit is not one)
  parryBullet = function () { const r = origPB.apply(this, arguments); try { CombatFeel97.onParry(); } catch (e) { errLog(e); } return r; };

  const origBK = Boss.kill.bind(Boss);
  Boss.kill = function (b) { const r = origBK(b); try { StoryMeta97.onBossDefeatReward(b); } catch (e) {} return r; };

  const origHD = HUD.draw.bind(HUD);
  HUD.draw = function (rd) { try { RosterPerks97.tickUI(); StoryMeta97.tickUI(); } catch (e) {} return origHD(rd); };

  Sim98.steps.push(() => { EnemyBossAI97.simStep(); });
  Sim98.menu.push(() => StoryMeta97.tickUI(), () => TechUX97.tick());
})();

/* --- MODULE 3: v98 --- */
/* ==========================================================================
   OVERDRIVE: CYBER SLASH — VERSION 98.0 (AAA MASTERWORK OVERHAUL)
   1. BodyRework98   — Replaces old xbot/soldier mannequin with a brand-new
                       sculpted 3D Cyber-Anime Exo-Armor Body rigged to every
                       Mixamo bone (70+ skins, 4 archetypes, energy scarf)
   2. BossPure3D98   — Eliminates the Half-3D/Half-2D boss bug completely
                       (pure tactical telegraphs only in 3D + upgraded 3D
                       boss hulls, wings, cannons, cores & turret parts)
   3. HomeRedesign98 — Unifies all scattered floating title buttons into one
                       sleek in-flow Command Bar inside #s-title
   4. SmartHud98     — Strictly hides #dock outside active PLAY + adds Smart
                       Auto-Hide / Compact / Hidden modes ([B] to toggle),
                       hides PC hotkey bar by default, auto-fades run badge
   5. CrateCinema98  — Next-gen 3D/2D hybrid crate opening: orbital drop,
                       3-seal interactive cyber-slashes, Overclock Fake-Out,
                       85ms Anime Manga Impact Frame & 28-shard 3D shatter!
   ========================================================================== */
(function () {
  'use strict';

  try {
    if (typeof HE !== 'undefined') Object.assign(HE, {
      "v98.0 — CYBER-NINJA 3D BODY, PURE 3D BOSSES, CLEAN HOME & AAA CRATES": "v98.0 — גוף סייבר־נינג׳ה 3D חדש, בוסים 100% תלת־ממד, מסך בית נקי ותיבות AAA",
      "Brand-new sculpted 3D Cyber-Anime Exo-Body replaces the old mannequin across all 70+ skins (layered armor, visor helms, glowing sternum cores & energy scarves); Bosses are now 100% pure 3D with zero 2D body bleed-through and upgraded 3D models; Home Screen redesigned with a unified Command Bar; Ability Bar upgraded to Smart Auto-Hide [B]; and Crate Opening completely rebuilt with orbital drop, multi-slash seals, anime impact frame and 28-shard 3D shatter explosion.": "גוף סייבר־אנימה 3D חדש ומפוסל מחליף את הבובה הישנה בכל 70+ הדמויות (שריון שכבות, קסדות משקף, ליבת חזה זוהרת וצעיף אנרגיה); כל הבוסים תוקנו ל־100% תלת־ממד נקי בלי שום שאריות 2D ועם מודלים משודרגים; מסך הבית סודר מחדש עם סרגל פיקוד מאוחד; סרגל היכולות שודרג להסתרה חכמה [B]; ופתיחת התיבות נבנתה מחדש עם נפילת מסלול, 3 חותמות חיתוך, Impact Frame אנימה והתפוצצות ל־28 שברים תלת־ממדיים.",
      "VISUALS & HUD (v98)": "ויזואל, תיבות ו־HUD נקי (v98)",
      "New 3D Cyber-Anime Body": "גוף סייבר־אנימה 3D חדש",
      "Pure 3D Bosses (No 2D)": "בוסים 100% תלת־ממד (ללא 2D)",
      "Ability Bar Display": "תצוגת סרגל יכולות",
      "AAA Crate Cinema (v98)": "אנימציית תיבות AAA (v98)",
      "AUTO": "אוטומטי",
      "COMPACT": "קומפקטי",
      "HIDDEN": "מוסתר",
      "ALWAYS": "תמיד",
      "SLASH THE SEALS!": "חתוך את החותמות!",
      "SWIPE OR PRESS SPACE · 3 CUTS TO SHATTER": "החלק על המסך או לחץ רווח · 3 חיתוכים לשבירה",
      "OVERCLOCK BREAK!": "פריצת אוברקלוק!",
      "COLLECT REWARD": "אסוף פרס",
      "GRAPHICS": "גרפיקה",
      "GENERAL": "כללי",
      "RESET KEYS": "איפוס מקשים",
      "Calm / Reduced Flashes": "הפחתת הבזקים ואפקטים" 
    });
  } catch (e) {}

  const S98 = {
    val(k, defVal) {
      try {
        const s = Store && Store.data && Store.data.settings;
        if (!s || s[k] == null) return defVal;
        return s[k];
      } catch (e) { return defVal; }
    },
    on(k, defVal) { return !!this.val(k, defVal == null ? 1 : defVal); },
    isHe() { return typeof LANG !== 'undefined' && LANG.id === 'he'; },
    L(s) { return typeof lt === 'function' ? lt(s) : s; }
  };

  function mkMat98(hex, emHex, emInt, metal, rough, opacity) {
    const T = THREE;
    const isAnim = typeof S91 !== 'undefined' && S91.isAnime();
    if (emInt && emInt >= 1.5) {
      return new T.MeshBasicMaterial({
        color: new T.Color(emHex || hex),
        transparent: opacity != null && opacity < 1,
        opacity: opacity != null ? opacity : 1,
        side: T.DoubleSide
      });
    }
    if (isAnim && typeof AnimeToon91 !== 'undefined') {
      AnimeToon91.ensureAssets();
      return new T.MeshToonMaterial({
        color: new T.Color(hex),
        gradientMap: AnimeToon91.gradTex,
        emissive: new T.Color(emHex || '#000000'),
        emissiveIntensity: emInt || 0.2,
        transparent: opacity != null && opacity < 1,
        opacity: opacity != null ? opacity : 1
      });
    }
    return new T.MeshStandardMaterial({
      color: new T.Color(hex),
      emissive: new T.Color(emHex || '#000000'),
      emissiveIntensity: emInt || 0.18,
      metalness: metal != null ? metal : 0.72,
      roughness: rough != null ? rough : 0.28,
      transparent: opacity != null && opacity < 1,
      opacity: opacity != null ? opacity : 1
    });
  }

  function addInk98(mesh, thick) {
    try {
      if (typeof AnimeToon91 !== 'undefined' && typeof S91 !== 'undefined' && S91.isAnime() && mesh && mesh.isMesh && !(mesh.material && mesh.material.isMeshBasicMaterial)) {
        AnimeToon91.addOutline(mesh, thick || 1.075, AnimeToon91.inkBlack);
      }
    } catch (e) {}
  }

  /* ========================================================================
     1. BodyRework98 — BRAND-NEW SCULPTED 3D CYBER-ANIME EXO-BODY (ALL 70+ SKINS)
        Hides the generic xbot/soldier mannequin meshes while preserving 100%
        of the Mixamo/KayKit skeletal animation, and mounts a sculpted,
        layered cyber-ninja / anime armor rig directly onto every bone!
     ======================================================================== */
  const BodyRework98 = {
    ARCH_MAP: {
      heavy:  ['oni', 'exo', 'mecha', 'knight', 'viking', 'yeti', 'shogun', 'ashura', 'dragon'],
      arcane: ['seraph', 'lich', 'sovereign', 'yurei', 'raijin', 'tengu', 'witch'],
      master: ['ronin', 'chromesam', 'skull', 'blaze', 'pixel', 'goo', 'pumpkin']
    },
    getArch(body) {
      for (const k of Object.keys(this.ARCH_MAP)) if (this.ARCH_MAP[k].includes(body)) return k;
      return 'agile';
    },

    findBone(root, name) {
      let found = null;
      root.traverse(o => {
        if (!found && o.isBone && o.name.replace(/[:]/g, '').endsWith(name)) found = o;
      });
      return found;
    },

    // Mounts a sculpted armor limb cleanly along the exact bone->childBone vector!
    buildLimb(parentBone, childBone, rTop, rBot, mats, style) {
      if (!parentBone || !childBone) return null;
      const T = THREE;
      const dir = childBone.position.clone();
      const len = dir.length();
      if (len < 1e-3) return null;

      const grp = new T.Group();
      grp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
      parentBone.add(grp);

      // Sleek carbon undersuit core
      const under = new T.Mesh(new T.CylinderGeometry(rBot * 0.84, rTop * 0.84, len * 0.96, 8), mats.under);
      under.position.y = len * 0.5;
      under.castShadow = true;
      grp.add(under);

      // Faceted outer armor shell (6-sided cyber bevel)
      const shell = new T.Mesh(new T.CylinderGeometry(rBot * 1.06, rTop * 1.12, len * 0.68, 6), mats.armor);
      shell.position.y = len * 0.52;
      shell.castShadow = true;
      grp.add(shell);
      addInk98(shell, 1.07);

      // Glowing cyber energy seam ring at joint
      const ring = new T.Mesh(new T.TorusGeometry(rTop * 0.98, Math.max(0.45, rTop * 0.14), 6, 12), mats.glowA);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = len * 0.16;
      grp.add(ring);

      if (style === 'forearm') {
        // Flared cyber gauntlet cuff + neon blade fin
        const cuff = new T.Mesh(new T.BoxGeometry(rBot * 2.25, len * 0.42, rBot * 2.25), mats.trim);
        cuff.position.y = len * 0.72;
        grp.add(cuff);
        addInk98(cuff, 1.06);
        const strip = new T.Mesh(new T.BoxGeometry(rBot * 0.45, len * 0.58, rBot * 2.55), mats.glowA);
        strip.position.y = len * 0.6;
        grp.add(strip);
      } else if (style === 'shin') {
        // Sharp polygonal kneepad + armored cyber greave + fin
        const knee = new T.Mesh(new T.OctahedronGeometry(rTop * 1.12, 0), mats.trim);
        knee.scale.set(0.95, 1.25, 1.1);
        knee.position.set(0, len * 0.08, rTop * 0.68);
        grp.add(knee);
        addInk98(knee, 1.07);
        const vent = new T.Mesh(new T.BoxGeometry(rBot * 0.4, len * 0.55, rBot * 2.45), mats.glowB);
        vent.position.y = len * 0.54;
        grp.add(vent);
      } else if (style === 'thigh') {
        const plate = new T.Mesh(new T.BoxGeometry(rTop * 2.1, len * 0.45, rTop * 1.7), mats.trim);
        plate.position.set(0, len * 0.42, rTop * 0.25);
        grp.add(plate);
        addInk98(plate, 1.06);
      }
      return grp;
    },

    dressHuman(g, L) {
      if (!S98.on('body98', true) || !g || !g.human || !g.human.r || !g.human.r.o || typeof THREE === 'undefined' || g._body98Done) return g;
      g._body98Done = 1;
      try {
        const T = THREE;
        const root = g.human.r.o;
        const body = (L && L.body) || 'ninja';
        const arch = this.getArch(body);
        const ca = (L && L.a) || '#00f2fe';
        const cb = (L && L.b) || '#ff0844';
        const hasFace = typeof FACE !== 'undefined' && !!FACE[body];

        // 1. Hide ugly xbot / soldier mannequin SkinnedMeshes (skeleton keeps animating 100%!)
        root.traverse(o => {
          if (o.isSkinnedMesh || (o.isMesh && !o.userData._v98 && o.parent === root)) {
            o.visible = false;
          }
        });

        // 2. Sculpted Cyber-Anime Material Palette tailored to skin colors
        const baseCol = new T.Color('#13192c').lerp(new T.Color(ca), 0.24);
        const trimCol = new T.Color('#1c2440').lerp(new T.Color(cb), 0.48);
        const mats = {
          under: mkMat98('#0a0d1a', ca, 0.08, 0.45, 0.62),
          armor: mkMat98(baseCol, ca, 0.22, 0.78, 0.26),
          trim:  mkMat98(trimCol, cb, 0.32, 0.72, 0.28),
          glowA: mkMat98(ca, ca, 2.3, 0.1, 0.2),
          glowB: mkMat98(cb, cb, 2.0, 0.1, 0.2),
          gold:  mkMat98('#ffd700', '#ffb020', 0.55, 0.85, 0.22)
        };
        // Connect g.plate & g.visor to real armor materials so Overdrive / hit-flash light up the suit!
        g.plate = mats.armor;
        g.visor = { material: mats.glowA };

        const bulk = arch === 'heavy' ? 1.24 : arch === 'master' ? 1.1 : arch === 'arcane' ? 0.98 : 0.94;
        const bHips   = this.findBone(root, 'Hips');
        const bSpine  = this.findBone(root, 'Spine');
        const bSpine1 = this.findBone(root, 'Spine1');
        const bSpine2 = this.findBone(root, 'Spine2');
        const bNeck   = this.findBone(root, 'Neck');
        const bHead   = this.findBone(root, 'Head');
        const bTop    = this.findBone(root, 'HeadTop_End');
        const bLArm   = this.findBone(root, 'LeftArm');
        const bLFore  = this.findBone(root, 'LeftForeArm');
        const bLHand  = this.findBone(root, 'LeftHand');
        const bRArm   = this.findBone(root, 'RightArm');
        const bRFore  = this.findBone(root, 'RightForeArm');
        const bRHand  = this.findBone(root, 'RightHand');
        const bLUp    = this.findBone(root, 'LeftUpLeg');
        const bLLeg   = this.findBone(root, 'LeftLeg');
        const bLFoot  = this.findBone(root, 'LeftFoot');
        const bRUp    = this.findBone(root, 'RightUpLeg');
        const bRLeg   = this.findBone(root, 'RightLeg');
        const bRFoot  = this.findBone(root, 'RightFoot');

        // Derive exact skeleton scale unit from spine-to-neck length (works for BOTH xbot & soldier!)
        const refLen = (bNeck && bNeck.position.length() > 1) ? bNeck.position.length() : 15;
        const U = refLen / 15.0; // ~1.0 in Mixamo cm coordinates

        // 3. PELVIS, BELT & ARMORED TASSETS (Hips)
        if (bHips) {
          const hipG = new T.Group(); bHips.add(hipG);
          const pelvis = new T.Mesh(new T.CylinderGeometry(11.5 * U * bulk, 10.2 * U * bulk, 11.5 * U, 6), mats.under);
          pelvis.position.y = 1.5 * U; pelvis.castShadow = true; hipG.add(pelvis);

          const belt = new T.Mesh(new T.BoxGeometry(24.5 * U * bulk, 4.6 * U, 15.5 * U * bulk), mats.trim);
          belt.position.y = 5.5 * U; hipG.add(belt); addInk98(belt, 1.06);

          const buckle = new T.Mesh(new T.OctahedronGeometry(3.4 * U, 0), mats.glowA);
          buckle.position.set(0, 5.5 * U, 8.2 * U * bulk); hipG.add(buckle);

          // Left & Right armored hip tassets (cyber-samurai plates)
          for (const s of [-1, 1]) {
            const tas = new T.Mesh(new T.BoxGeometry(4.2 * U * bulk, 15.5 * U, 12.5 * U), mats.armor);
            tas.position.set(s * 12.6 * U * bulk, -3.5 * U, 0);
            tas.rotation.z = s * 0.16;
            hipG.add(tas); addInk98(tas, 1.06);
            const cell = new T.Mesh(new T.BoxGeometry(1.4 * U, 10 * U, 2.2 * U), mats.glowB);
            cell.position.set(s * 14.5 * U * bulk, -2.5 * U, 2.5 * U);
            hipG.add(cell);
          }
          // Arcane coat tail / rear armored flap
          const flap = new T.Mesh(new T.BoxGeometry(15 * U * bulk, arch === 'arcane' ? 28 * U : 16 * U, 2.6 * U), mats.trim);
          flap.position.set(0, arch === 'arcane' ? -12 * U : -5 * U, -8.8 * U * bulk);
          flap.rotation.x = 0.18;
          hipG.add(flap); addInk98(flap, 1.06);
        }

        // 4. SEGMENTED ABDOMEN (Spine / Spine1)
        const midSpine = bSpine1 || bSpine;
        if (midSpine) {
          const abG = new T.Group(); midSpine.add(abG);
          const waist = new T.Mesh(new T.CylinderGeometry(12.2 * U * bulk, 9.8 * U * bulk, 14 * U, 6), mats.under);
          waist.position.y = 4 * U; abG.add(waist);
          for (let i = 0; i < 2; i++) {
            const ab = new T.Mesh(new T.BoxGeometry((15 - i * 1.5) * U * bulk, 4.2 * U, 13.5 * U * bulk), mats.armor);
            ab.position.set(0, (1.5 + i * 5.2) * U, 1.2 * U);
            abG.add(ab); addInk98(ab, 1.06);
          }
        }

        // 5. V-TAPERED SCULPTED CHESTPLATE, COLLAR & ENERGY SCARF (Spine2)
        const scarfSegs = [];
        if (bSpine2) {
          const chG = new T.Group(); bSpine2.add(chG);
          // Heroic V-taper chest chassis
          const chest = new T.Mesh(new T.CylinderGeometry(17.2 * U * bulk, 11.4 * U * bulk, 18.5 * U, 6), mats.armor);
          chest.position.set(0, 8.5 * U, 0.5 * U); chest.scale.set(1.08, 1, 0.78);
          chest.castShadow = true; chG.add(chest); addInk98(chest, 1.07);

          // Left & Right sculpted angular pectoral plates
          for (const s of [-1, 1]) {
            const pec = new T.Mesh(new T.BoxGeometry(10.5 * U * bulk, 10.2 * U, 6.2 * U * bulk), mats.trim);
            pec.position.set(s * 6.8 * U * bulk, 10.5 * U, 7.6 * U * bulk);
            pec.rotation.y = s * -0.24; pec.rotation.z = s * 0.1;
            chG.add(pec); addInk98(pec, 1.06);
          }
          // Glowing Overdrive Sternum Reactor Core
          const core = new T.Mesh(new T.OctahedronGeometry(4.4 * U, 0), mats.glowA);
          core.scale.set(1, 1.35, 0.65);
          core.position.set(0, 10.5 * U, 11.2 * U * bulk);
          chG.add(core);
          // High cyber-ninja collar guard
          const collar = new T.Mesh(new T.CylinderGeometry(9.6 * U, 11.5 * U, 6.5 * U, 6, 1, true), mats.trim);
          collar.position.set(0, 18.5 * U, -0.8 * U);
          chG.add(collar);
          const colRim = new T.Mesh(new T.TorusGeometry(9.6 * U, 0.85 * U, 6, 16), mats.glowA);
          colRim.rotation.x = Math.PI / 2; colRim.position.set(0, 21.2 * U, -0.8 * U);
          chG.add(colRim);

          // Back spine power-pack + glowing spine nodes
          const pack = new T.Mesh(new T.BoxGeometry(13 * U * bulk, 14 * U, 6.5 * U), mats.under);
          pack.position.set(0, 9.5 * U, -9.2 * U * bulk);
          chG.add(pack); addInk98(pack, 1.06);
          for (let k = 0; k < 3; k++) {
            const node = new T.Mesh(new T.BoxGeometry(4.2 * U, 2.2 * U, 2.2 * U), k === 1 ? mats.glowB : mats.glowA);
            node.position.set(0, (4.5 + k * 4.5) * U, -12.6 * U * bulk);
            chG.add(node);
          }

          // Flowing dual cyber-energy scarf anchored to upper back!
          for (const s of [-1, 1]) {
            let prev = chG;
            for (let k = 0; k < 4; k++) {
              const piv = new T.Group();
              if (k === 0) piv.position.set(s * 5.2 * U, 17.5 * U, -8.5 * U * bulk);
              else piv.position.set(0, -10.5 * U, -4.2 * U);
              prev.add(piv);
              const rib = new T.Mesh(new T.BoxGeometry((4.2 - k * 0.65) * U, 11.5 * U, 1.1 * U), k % 2 === 0 ? mats.glowB : mats.glowA);
              rib.position.set(0, -5.2 * U, -2.0 * U);
              rib.rotation.x = 0.35;
              piv.add(rib);
              scarfSegs.push({ piv, s, k });
              prev = piv;
            }
          }
        }

        // 6. SCULPTED ARMS, PAULDRONS & GAUNTLETS (bone-vector aligned for both xbot & soldier)
        for (const [arm, fore, hand, s] of [[bLArm, bLFore, bLHand, 1], [bRArm, bRFore, bRHand, -1]]) {
          const armGrp = this.buildLimb(arm, fore, 5.6 * U * bulk, 4.7 * U * bulk, mats, 'arm');
          this.buildLimb(fore, hand, 4.9 * U * bulk, 4.2 * U * bulk, mats, 'forearm');
          if (armGrp) {
            // Angular beveled shoulder pauldron seated cleanly on the upper arm axis
            const pauld = new T.Mesh(new T.BoxGeometry(11.2 * U * bulk, 9.6 * U * bulk, 11.8 * U * bulk), mats.armor);
            pauld.position.set(0, 3.8 * U, 0);
            armGrp.add(pauld); addInk98(pauld, 1.07);
            const trim = new T.Mesh(new T.BoxGeometry(11.8 * U * bulk, 2.0 * U, 12.4 * U * bulk), mats.glowA);
            trim.position.set(0, 1.2 * U, 0);
            armGrp.add(trim);
            if (arch === 'heavy' || arch === 'master') {
              const fin = new T.Mesh(new T.ConeGeometry(2.8 * U, 9.5 * U, 4), mats.trim);
              fin.position.set(0, -1.8 * U, 0);
              fin.rotation.x = Math.PI;
              armGrp.add(fin); addInk98(fin, 1.06);
            }
          }
          if (hand) {
            const fist = new T.Mesh(new T.BoxGeometry(5.6 * U, 6.8 * U, 5.2 * U), mats.under);
            hand.add(fist);
          }
        }

        // 7. SCULPTED THIGHS, KNEEPADS, GREAVES & CYBER BOOTS (aligned to ToeBase)
        const bLToe = this.findBone(root, 'LeftToeBase'), bRToe = this.findBone(root, 'RightToeBase');
        for (const [up, leg, foot, toe] of [[bLUp, bLLeg, bLFoot, bLToe], [bRUp, bRLeg, bRFoot, bRToe]]) {
          this.buildLimb(up, leg, 7.6 * U * bulk, 5.8 * U * bulk, mats, 'thigh');
          this.buildLimb(leg, foot, 6.2 * U * bulk, 4.5 * U * bulk, mats, 'shin');
          if (foot) {
            const fg = new T.Group();
            if (toe && toe.position.length() > 1) {
              fg.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), toe.position.clone().normalize());
            }
            foot.add(fg);
            const boot = new T.Mesh(new T.BoxGeometry(8.2 * U * bulk, 6.4 * U, 17.0 * U), mats.armor);
            boot.position.set(0, 0, 6.5 * U);
            fg.add(boot); addInk98(boot, 1.06);
            const sole = new T.Mesh(new T.BoxGeometry(8.6 * U * bulk, 1.8 * U, 17.6 * U), mats.glowA);
            sole.position.set(0, -2.8 * U, 6.5 * U);
            fg.add(sole);
          }
        }

        // 8. SCULPTED CYBER-SHINOBI HELM & GLOWING VISOR (when not using painted anime face)
        if (bHead) {
          const hr = bTop ? bTop.position.length() * 0.5 : 10 * U;
          if (!hasFace) {
            const hG = new T.Group();
            hG.position.set(0, hr * 0.78, 0.5 * U);
            bHead.add(hG);
            // Faceted cyber helmet dome
            const dome = new T.Mesh(new T.OctahedronGeometry(hr * 0.96, 1), mats.armor);
            dome.scale.set(0.92, 1.06, 1.04);
            hG.add(dome); addInk98(dome, 1.07);
            // Sharp ninja respirator jawline mask
            const jaw = new T.Mesh(new T.BoxGeometry(hr * 1.18, hr * 0.68, hr * 0.95), mats.under);
            jaw.position.set(0, -hr * 0.42, hr * 0.36);
            hG.add(jaw); addInk98(jaw, 1.06);
            // Blazing angular V-visor slit
            const visor = new T.Mesh(new T.BoxGeometry(hr * 1.55, hr * 0.28, hr * 0.52), mats.glowA);
            visor.position.set(0, hr * 0.04, hr * 0.78);
            hG.add(visor);
            // Forehead crest / oni-mecha V-fin
            for (const s of [-1, 1]) {
              const ear = new T.Mesh(new T.ConeGeometry(hr * 0.22, hr * 1.25, 4), mats.trim);
              ear.position.set(s * hr * 0.78, hr * 0.48, -hr * 0.15);
              ear.rotation.z = s * -0.42; ear.rotation.x = -0.35;
              hG.add(ear); addInk98(ear, 1.06);
            }
            if (arch === 'heavy' || arch === 'master') {
              const crest = new T.Mesh(new T.ConeGeometry(hr * 0.24, hr * 1.35, 4), mats.gold);
              crest.position.set(0, hr * 0.85, hr * 0.55);
              crest.rotation.x = 0.45;
              hG.add(crest);
            }
          }
        }

        g._body98 = { scarfSegs, mats };
      } catch (e) { if (typeof errLog === 'function') errLog(e); }
      return g;
    },

    tickAnim(g, o, rd, t) {
      const b = g && g._body98;
      if (!b || !b.scarfSegs.length) return;
      const spd = (o && o.spd) || 0, dash = !!(o && o.dashing);
      const lift = dash ? 1.15 : Math.min(0.85, spd / 420);
      for (const seg of b.scarfSegs) {
        seg.piv.rotation.x = 0.22 + lift * 0.55 + Math.sin(t * (dash ? 22 : 9) - seg.k * 0.85 + seg.s) * (dash ? 0.22 : 0.12);
        seg.piv.rotation.z = seg.s * 0.1 + Math.cos(t * 7 - seg.k * 0.6) * 0.08;
      }
    }
  };

  /* ========================================================================
     2. BossPure3D98 — 100% PURE 3D BOSSES (ZERO 2D BODY BLEED-THROUGH!)
        Replaces Boss.draw in 3D mode with clean tactical telegraphs ONLY,
        and upgrades R3.bossModel & boss weapon parts to full AAA 3D!
     ======================================================================== */
  const BossPure3D98 = {
    drawTelegraphsOnly(b) {
      if (!b || typeof cx === 'undefined') return;
      const col = (b.info && b.info.col) || '#ff0844';
      const T2 = typeof TAU !== 'undefined' ? TAU : Math.PI * 2;
      const D8 = typeof DASH8 !== 'undefined' ? DASH8 : [8, 6];
      const D6 = typeof DASH6 !== 'undefined' ? DASH6 : [6, 5];
      const ND = typeof NODASH !== 'undefined' ? NODASH : [];
      const tm = (typeof CAM !== 'undefined' && CAM.t) || 0;

      cx.save();
      // 1. Stomp / Slam target circles (warden, prime)
      if (b.st === 'stomp' && b.stT > 0.4) {
        cx.strokeStyle = '#ff3b3b'; cx.lineWidth = 3; cx.setLineDash(D8);
        cx.beginPath(); cx.arc(b.tx, b.ty, 120, 0, T2); cx.stroke(); cx.setLineDash(ND);
        cx.globalAlpha = 0.14; cx.fillStyle = '#ff0844'; cx.fill(); cx.globalAlpha = 1;
      }
      // 2. Aim / Dash telegraph lines (kage, leviathan, genesis, raijin)
      if (b.st === 'tele' && b.da != null) {
        const k = Math.max(0, Math.min(1, 1 - (b.stT || 0) / (b.teleD || 0.75)));
        cx.globalAlpha = 0.35 + k * 0.55; cx.strokeStyle = '#ff0844'; cx.lineWidth = 2 + k * 4;
        cx.setLineDash(D8); cx.beginPath(); cx.moveTo(b.x, b.y);
        cx.lineTo(b.x + Math.cos(b.da) * 520, b.y + Math.sin(b.da) * 520); cx.stroke();
        cx.setLineDash(ND); cx.globalAlpha = 1;
      }
      // 3. Warden plasma aim
      if (b.st === 'plasma' && b.parts && b.parts[1] && b.parts[1].alive) {
        const can = b.parts[1];
        cx.globalAlpha = 0.65; cx.strokeStyle = '#00f2fe'; cx.lineWidth = 3;
        cx.beginPath(); cx.moveTo(can.x, can.y); cx.lineTo(can.x + Math.cos(b.ang) * 900, can.y + Math.sin(b.ang) * 900); cx.stroke();
        cx.globalAlpha = 1;
      }
      // 4. Hydra sweeping beam
      if (b.beam && (b.beam.tele > 0 || b.beam.on > 0) && b.parts && b.parts[1] && b.parts[1].alive) {
        const C = b.parts[1], bm = b.beam;
        const ex = C.x + Math.cos(bm.a) * bm.len, ey = C.y + Math.sin(bm.a) * bm.len;
        if (bm.tele > 0) {
          cx.globalAlpha = 0.55; cx.strokeStyle = '#ff0844'; cx.lineWidth = 2; cx.setLineDash(D8);
          cx.beginPath(); cx.moveTo(C.x, C.y); cx.lineTo(ex, ey); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
        } else {
          cx.strokeStyle = '#ff2bd6'; cx.lineWidth = 12; cx.beginPath(); cx.moveTo(C.x, C.y); cx.lineTo(ex, ey); cx.stroke();
          cx.strokeStyle = '#ffffff'; cx.lineWidth = 4; cx.stroke();
        }
      }
      // 5. Shogun spinning laser spokes
      if (b.sp && (b.sp.tele > 0 || b.sp.on > 0)) {
        for (let k = 0; k < b.sp.n; k++) {
          const a = b.sp.a + k * T2 / b.sp.n, ex = b.x + Math.cos(a) * 900, ey = b.y + Math.sin(a) * 900;
          if (b.sp.tele > 0) {
            cx.globalAlpha = 0.45; cx.strokeStyle = '#ff0844'; cx.lineWidth = 2; cx.setLineDash(D8);
            cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(ex, ey); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
          } else {
            cx.strokeStyle = '#ff0844'; cx.lineWidth = 11; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(ex, ey); cx.stroke();
            cx.strokeStyle = '#ffd0da'; cx.lineWidth = 3; cx.stroke();
          }
        }
      }
      // 6. Raijin electric curtain
      if (b.cur && typeof V !== 'undefined') {
        const c = b.cur, live = c.tele <= 0, L = V.L, Rr = V.R;
        cx.globalAlpha = live ? 1 : 0.45 + 0.3 * Math.sin(tm * 20);
        cx.strokeStyle = live ? '#e8f6ff' : '#9fd8ff'; cx.lineWidth = live ? 4 : 2;
        if (!live) cx.setLineDash(D8);
        cx.beginPath();
        for (let seg = 0; seg < 2; seg++) {
          const x0 = seg ? c.gx + c.gw : L, x1 = seg ? Rr : c.gx; if (x1 - x0 < 4) continue;
          cx.moveTo(x0, c.y); for (let x = x0 + 14; x < x1; x += 14) cx.lineTo(x, c.y + (live ? Math.sin(x * 0.7 + tm * 50) * 5 : 0)); cx.lineTo(x1, c.y);
        }
        cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
        cx.strokeStyle = '#00ff88'; cx.lineWidth = 2; cx.strokeRect(c.gx, c.y - 12, c.gw, 24);
      }
      // 7. Renull echo cut lines
      if (Array.isArray(b.echoes)) {
        for (const e of b.echoes) {
          if (e.t > 0) {
            cx.globalAlpha = 0.35 + (1 - e.t / e.d) * 0.5; cx.strokeStyle = '#ff0844'; cx.lineWidth = 2; cx.setLineDash(D6);
            cx.beginPath(); cx.moveTo(e.x1, e.y1); cx.lineTo(e.x2, e.y2); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
          }
        }
      }
      // 8. Benkei sweep sector
      if (b.sw) {
        const s = b.sw;
        for (const off of s.two ? [0, Math.PI] : [0]) {
          const a = s.a + off;
          cx.beginPath(); cx.moveTo(b.x, b.y); cx.arc(b.x, b.y, 270, a - s.w, a + s.w); cx.closePath();
          cx.fillStyle = s.cut ? 'rgba(255,8,68,.35)' : 'rgba(255,176,32,.16)'; cx.fill();
          cx.strokeStyle = s.cut ? '#ff0844' : '#ffb020'; cx.lineWidth = 2.5; cx.stroke();
        }
      }
      // 9. Valkyrie orbital strike columns
      if (Array.isArray(b.cols) && typeof V !== 'undefined') {
        for (const c of b.cols) {
          if (c.t > 0) {
            const k = 1 - c.t / c.d;
            cx.globalAlpha = 0.14 + k * 0.25; cx.fillStyle = '#00f2fe'; cx.fillRect(c.x - c.w / 2, 0, c.w, V.VH);
            cx.globalAlpha = 0.65; cx.strokeStyle = '#00f2fe'; cx.lineWidth = 2; cx.strokeRect(c.x - c.w / 2, 0, c.w, V.VH); cx.globalAlpha = 1;
          }
        }
      }
      // 10. Chimera decay zones, Oryu ring, Izanami slam, Hyakki lane, Tenkai lances, Otakemaru rocks
      if (Array.isArray(b.zones)) {
        for (const z of b.zones) if (z.t > 0) {
          cx.globalAlpha = 0.45; cx.strokeStyle = '#c45bff'; cx.lineWidth = 2; cx.setLineDash(D6);
          cx.beginPath(); cx.arc(z.x, z.y, z.r, 0, T2); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
        }
      }
      if (b.ring) {
        const g = b.ring, k = 1 - g.t / g.d;
        cx.globalAlpha = 0.4 + 0.5 * k; cx.strokeStyle = '#ff0844'; cx.lineWidth = 3; cx.setLineDash(D8);
        cx.beginPath(); cx.arc(g.x, g.y, 48, 0, T2); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
      }
      if (b.slam) {
        const s = b.slam, k = 1 - s.t / s.d;
        cx.globalAlpha = 0.35 + 0.5 * k; cx.strokeStyle = '#ff0844'; cx.lineWidth = 3; cx.setLineDash(D8);
        cx.beginPath(); cx.arc(s.x, s.y, 72, 0, T2); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
      }
      if (b.lane && (b.st === 'aim' || b.st === 'charge') && typeof V !== 'undefined') {
        cx.fillStyle = 'rgba(255,8,68,.2)'; cx.fillRect(b.lane.x - b.r - 6, 0, (b.r + 6) * 2, V.VH);
      }
      if (Array.isArray(b.lances)) {
        for (const L of b.lances) {
          const ex = L.x + Math.cos(L.a) * 1400, ey = L.y + Math.sin(L.a) * 1400;
          cx.strokeStyle = L.t > 0 ? '#ff6a00' : '#ffffff'; cx.lineWidth = L.t > 0 ? 2 : 9;
          cx.beginPath(); cx.moveTo(L.x, L.y); cx.lineTo(ex, ey); cx.stroke();
        }
      }
      if (Array.isArray(b.rocks)) {
        for (const r of b.rocks) if (r.t > 0) {
          const k = 1 - r.t / r.d;
          cx.globalAlpha = 0.35 + k * 0.5; cx.strokeStyle = '#ffd23f'; cx.lineWidth = 2; cx.setLineDash(D6);
          cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, T2); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
        }
      }

      // 11. Core tactical HUD overlays (stagger ring, weak-point arc, shield, part HP bars)
      if (b.stag > 0) {
        cx.globalAlpha = 0.65; cx.strokeStyle = '#ffd700'; cx.lineWidth = 2; cx.setLineDash(D8);
        cx.beginPath(); cx.arc(b.x, b.y, b.r + 56, tm * 2, tm * 2 + T2); cx.stroke(); cx.setLineDash(ND); cx.globalAlpha = 1;
      }
      if (b.wpOn && b.stag <= 0 && b.dying <= 0) {
        cx.globalAlpha = b.wpCd > 0 ? 0.25 : 1; cx.strokeStyle = '#ffd700'; cx.lineWidth = 6;
        cx.beginPath(); cx.arc(b.x, b.y, b.r + 9, b.wp - 0.65, b.wp + 0.65); cx.stroke(); cx.globalAlpha = 1;
      }
      if (b.shield && b.dying <= 0) {
        cx.strokeStyle = 'rgba(125,249,255,.78)'; cx.lineWidth = 3;
        cx.beginPath(); cx.arc(b.x, b.y, b.r + 16 + Math.sin(tm * 5) * 2, 0, T2); cx.stroke();
      }
      for (const p of (b.parts || [])) if (p.alive) {
        const w = (p.r || 16) * 2;
        cx.fillStyle = 'rgba(0,0,0,.65)'; cx.fillRect(p.x - w / 2, p.y + (p.r || 16) + 5, w, 4);
        cx.fillStyle = '#00ff88'; cx.fillRect(p.x - w / 2, p.y + (p.r || 16) + 5, w * Math.max(0, p.hp / p.mhp), 4);
      }
      cx.restore();
    },

    upgradeBoss3D(bg, b) {
      if (!bg || bg._boss3d98 || typeof THREE === 'undefined') return bg;
      bg._boss3d98 = 1;
      try {
        const T = THREE;
        const col = (typeof BOSS_INFO !== 'undefined' && BOSS_INFO[b.id] && BOSS_INFO[b.id].col) || '#ff0844';
        const glowM = mkMat98(col, col, 2.4, 0.2, 0.2);
        const darkM = mkMat98('#12182d', col, 0.28, 0.82, 0.24);
        const goldM = mkMat98('#ffd700', '#ffb020', 0.7, 0.85, 0.2);
        const kind = bg.kind || 'mech';

        // Add crisp 3D tactical wings / shoulder cannons / energy halo so bosses look 100% AAA 3D!
        if (kind === 'ship') {
          for (const s of [-1, 1]) {
            const wing = new T.Mesh(new T.BoxGeometry(0.95, 1.45, 0.16), darkM);
            wing.position.set(-0.25, s * 1.35, 1.35);
            wing.rotation.z = s * 0.28;
            bg.add(wing); addInk98(wing, 1.06);
            const thr = new T.Mesh(new T.ConeGeometry(0.24, 0.95, 8).rotateZ(Math.PI / 2), glowM);
            thr.position.set(-1.15, s * 0.85, 1.25);
            bg.add(thr);
          }
        } else if (kind === 'core') {
          const rOuter = new T.Mesh(new T.TorusGeometry(1.45, 0.08, 8, 28), glowM);
          rOuter.position.z = 1.6; rOuter.rotation.x = 0.75;
          bg.add(rOuter);
          if (bg.anim) bg.anim.push(['ring', rOuter, 2.2]);
        } else if (kind === 'mech') {
          for (const s of [-1, 1]) {
            const fin = new T.Mesh(new T.ConeGeometry(0.28, 1.15, 4), darkM);
            fin.position.set(-0.2, s * 1.15, 2.35); fin.rotation.x = s * 0.45;
            bg.add(fin); addInk98(fin, 1.06);
            const rail = new T.Mesh(new T.BoxGeometry(0.85, 0.16, 0.16), glowM);
            rail.position.set(0.35, s * 1.08, 2.15);
            bg.add(rail);
          }
          const crown = new T.Mesh(new T.TorusGeometry(0.55, 0.07, 6, 16), goldM);
          crown.position.set(0.15, 0, 2.62);
          bg.add(crown);
        }
      } catch (e) {}
      return bg;
    }
  };

  /* ========================================================================
     3. HomeRedesign98 — CLEAN, UNIFIED HOME SCREEN COMMAND BAR (#cmdbar98)
     ======================================================================== */
  const HomeRedesign98 = {
    bar: null,
    organize() {
      if (typeof UI !== 'undefined' && UI.cur !== 'title') return;
      const col = document.querySelector('#s-title > .col');
      if (!col) return;
      if (!this.bar) {
        const bar = document.createElement('div');
        bar.id = 'cmdbar98';
        // Place cleanly right after the topbar (profile + credits), before the logo!
        const topbar = col.querySelector('.topbar');
        if (topbar && topbar.nextSibling) col.insertBefore(bar, topbar.nextSibling);
        else col.prepend(bar);
        this.bar = bar;
      }

      // Absorb ALL floating title buttons cleanly into #cmdbar98 (zero position:fixed clutter!)
      const ids = ['auth93-btn', 'heat92-btn', 'lb92-btn', 'ost95-btn', 'chips96-btn', 'help97-btn'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.parentNode !== this.bar) {
          this.bar.appendChild(el);
        }
      }

      // Move Dual Ending title badge cleanly into the flow right beneath the logo!
      const eb = document.getElementById('ending-badge97');
      const logo = col.querySelector('.logo');
      if (eb && logo && eb.parentNode !== col) {
        eb.classList.add('inflow98');
        if (logo.nextSibling) col.insertBefore(eb, logo.nextSibling);
        else col.appendChild(eb);
      }
    }
  };

  /* ========================================================================
     4. SmartHud98 — NON-INTRUSIVE ABILITY BAR & CLEAN COMBAT HUD
        - Strictly hides #dock outside active PLAY
        - Default AUTO mode: auto-hides on PC (slides up on bottom-edge hover
          or brief peek when skill/OD activates), compact semi-transparent on touch
        - Press [B] anytime to cycle AUTO / COMPACT / HIDDEN / ALWAYS
        - Turns off #pc90-bar hotkey strip by default; auto-fades #arch97-badge
     ======================================================================== */
  const SmartHud98 = {
    peekT: 0,
    zoneEl: null,
    archTimer: 0,
    lastODReady: false,

    init() {
      // Turn off bottom PC hotkey clutter bar by default on first v98 launch
      try {
        if (typeof Store !== 'undefined' && Store.data && Store.data.settings) {
          const s = Store.data.settings;
          if (s._v98HudInit == null) {
            s._v98HudInit = 1;
            s.bar90 = 0;
            if (s.dockMode98 == null) s.dockMode98 = 'auto';
            Store.touch();
          }
        }
      } catch (e) {}

      // Bottom-edge hover sensor for desktop AUTO mode
      if (!this.zoneEl) {
        const z = document.createElement('div');
        z.id = 'dock98-zone';
        z.addEventListener('pointerenter', () => this.peek(2.2));
        document.body.appendChild(z);
        this.zoneEl = z;
      }

      // Press [B] to cycle ability bar display mode; pressing Q/W/E/R/Space peeks briefly
      window.addEventListener('keydown', e => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (typeof G !== 'undefined' && G.state === 'PLAY') {
          if (['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
            this.peek(1.6);
          }
          if (e.code === 'KeyB') {
            const modes = ['auto', 'compact', 'hidden', 'always'];
            const cur = S98.val('dockMode98', 'auto');
            const next = modes[(modes.indexOf(cur) + 1) % modes.length];
            try { Store.data.settings.dockMode98 = next; Store.touch(); } catch (err) {}
            if (typeof toast === 'function') toast((S98.isHe() ? 'סרגל יכולות: ' : 'ABILITY BAR: ') + S98.L(next.toUpperCase()), '#00f2fe');
            this.peek(1.8);
          }
        }
      });
    },

    peek(sec) {
      this.peekT = Math.max(this.peekT, sec || 1.6);
    },

    onRunStart() {
      this.archTimer = 4.2;
      this.lastODReady = false;
    },

    tick(rd) {
      const dt = Math.min(0.05, rd || 0.016);
      const mode = S98.val('dockMode98', 'auto');
      const play = typeof G !== 'undefined' && G.state === 'PLAY' && !G.photo;

      document.body.classList.toggle('dock98-auto', mode === 'auto');
      document.body.classList.toggle('dock98-compact', mode === 'compact');
      document.body.classList.toggle('dock98-hidden', mode === 'hidden');

      const dock = document.getElementById('dock');
      if (dock) {
        // Strictly hide #dock whenever NOT in active PLAY!
        if (!play) dock.classList.add('hidden');
        // Brief peek when Overdrive hits 100%
        const odReady = play && typeof G !== 'undefined' && (G.od >= 100);
        if (odReady && !this.lastODReady) this.peek(2.2);
        this.lastODReady = odReady;

        if (this.peekT > 0) this.peekT = Math.max(0, this.peekT - dt);
        dock.classList.toggle('peek98', this.peekT > 0);
      }
      if (this.zoneEl) this.zoneEl.classList.toggle('on', play && mode === 'auto');

      // Auto-fade the Archetype badge after 4.2 seconds at run start so bottom-left stays clean!
      const archEl = document.getElementById('arch97-badge');
      if (archEl && play) {
        window.__archFade98 = this.archTimer;
        if (this.archTimer > 0) {
          this.archTimer -= dt;
          archEl.style.opacity = Math.min(1, this.archTimer * 1.4).toFixed(2);
        } else {
          archEl.style.display = 'none';
        }
      }
    }
  };

  /* ========================================================================
     5. CrateCinema98 — NEXT-GEN AAA 3D/2D CRATE OPENING OVERHAUL
        Orbital Drop -> Armored Cyber-Vault -> 3 Interactive Katana Seal Cuts
        -> Epic+ Overclock Glitch Fake-Out -> 85ms Anime Impact Frame
        -> 28-Shard 3D Explosion + Volumetric Sky Beam + Hero Camera Orbit!
     ======================================================================== */
  const CrateCinema98 = {
    run(res, done, multiCount) {
      const L = s => S98.L(s);
      const r = Math.max(0, Math.min(4, res.r | 0));
      const R0 = (typeof RAR !== 'undefined' && RAR[r]) || { n: 'RARE', c: '#00f2fe' };
      const trueCol = R0.c || '#00f2fe';
      const canFake = (typeof S94 === 'undefined' || S94.on('fakeout94', true)) && r >= 2 && (r >= 3 || Math.random() < 0.7);
      const fakeR = canFake ? (r >= 4 ? 2 : r === 3 ? 1 : 0) : r;
      const fakeCol = ((typeof RAR !== 'undefined' && RAR[fakeR]) ? RAR[fakeR].c : '#00b4ff');

      const ov = document.createElement('div');
      ov.id = 'crate98-ov';
      ov.innerHTML =
        '<canvas id="crate98-3d"></canvas>' +
        '<canvas id="crate98-2d"></canvas>' +
        '<div id="crate98-hud">' +
          '<div>' +
            '<div id="crate98-top">' +
              '<div id="crate98-badge">⚡ ' + L(res.t === 'basic' ? 'CYBER-POD' : res.t === 'lim' ? 'ONI RELIQUARY' : 'WEAPON VAULT') + (multiCount > 1 ? ' · ×' + multiCount : '') + (function () { try { const b = Crates.bag(); return res.t === 'basic' ? '' : ' · ' + ltf('LEGENDARY+ in {0}', Math.max(1, PITY_LEG - (b.sl | 0))); } catch (e) { return ''; } })() + '</div>' +
              '<button id="crate98-skip">' + L('SKIP') + ' ⏭</button>' +
            '</div>' +
            '<div id="crate98-seals"><span class="c98-seal-pip"></span><span class="c98-seal-pip"></span><span class="c98-seal-pip"></span></div>' +
          '</div>' +
          '<div id="crate98-prompt">' +
            '<div class="c98-main">' + L('SLASH THE SEALS!') + '</div>' +
            '<div class="c98-sub">' + L('SWIPE OR PRESS SPACE · 3 CUTS TO SHATTER') + '</div>' +
          '</div>' +
        '</div>' +
        '<div id="crate98-alert">⚡ ' + L('OVERCLOCK BREAK!') + '</div>' +
        '<div id="crate98-reveal">' +
          '<div class="c98-rar" id="c98-rar"></div>' +
          '<div class="c98-nm" id="c98-nm"></div>' +
          '<div class="c98-sub2" id="c98-sub2"></div>' +
          '<button class="c98-btn" id="c98-ok">' + L('COLLECT REWARD') + '</button>' +
        '</div>';
      document.body.appendChild(ov);

      const cv3 = ov.querySelector('#crate98-3d');
      const cv2 = ov.querySelector('#crate98-2d');
      const pips = [...ov.querySelectorAll('.c98-seal-pip')];
      const promptEl = ov.querySelector('#crate98-prompt');
      const alertEl = ov.querySelector('#crate98-alert');
      const revEl = ov.querySelector('#crate98-reveal');
      const skipBtn = ov.querySelector('#crate98-skip');

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      let W = window.innerWidth, H = window.innerHeight;
      cv2.width = W * dpr; cv2.height = H * dpr;
      const g2 = cv2.getContext('2d');

      const rewardImg = (typeof CrateCinema94 !== 'undefined' && CrateCinema94.buildRewardCanvas)
        ? CrateCinema94.buildRewardCanvas(res, trueCol) : null;

      // Setup reward text
      const itemNm = res.item ? L(res.item.name) : (res.cr ? '+' + fmtNum(res.cr) + ' CR' : '+' + fmtNum(res.cores) + ' ◆ ' + L('CORES'));
      ov.querySelector('#c98-rar').textContent = '✦ ' + L(R0.n) + (multiCount > 1 ? ' · BEST OF ×' + multiCount : '');
      ov.querySelector('#c98-rar').style.color = trueCol;
      ov.querySelector('#c98-nm').textContent = itemNm;
      ov.querySelector('#c98-sub2').textContent = res.dup ? (S98.isHe() ? 'כפול — הומר לחלקיקי שדרוג!' : 'DUPLICATE — CONVERTED TO UPGRADE SHARDS!') : (S98.isHe() ? 'נוסף לארסנל שלך!' : 'ADDED TO YOUR ARSENAL!');
      revEl.style.borderColor = trueCol;
      revEl.style.boxShadow = '0 18px 60px rgba(0,0,0,.78), 0 0 42px ' + trueCol + '66';

      // --- THREE.JS 3D STAGE ---
      let rn = null, sc = null, cam = null, crateGrp = null, coreMesh = null;
      let beamOuter = null, beamInner = null, ring1 = null, ring2 = null, sealBands = [];
      let shards = [], neonMats = [], mainLight = null, rimLight = null;
      const use3D = typeof THREE !== 'undefined';

      if (use3D) {
        try {
          const T = THREE;
          rn = new T.WebGLRenderer({ canvas: cv3, antialias: true, alpha: true });
          rn.setPixelRatio(dpr); rn.setSize(W, H, false);
          rn.outputColorSpace = T.SRGBColorSpace;
          rn.toneMapping = T.ACESFilmicToneMapping; rn.toneMappingExposure = 1.25;

          sc = new T.Scene();
          cam = new T.PerspectiveCamera(42, W / Math.max(1, H), 0.1, 120);
          cam.position.set(0, 2.9, 8.8);
          cam.lookAt(0, 1.15, 0);

          sc.add(new T.HemisphereLight(0x88b4ff, 0x090c1a, 0.85));
          const key = new T.DirectionalLight(0xffffff, 1.4); key.position.set(5, 10, 7); sc.add(key);
          // v126: metal with nothing to reflect rendered black; a soft fill and a front light show the crate's shape
          sc.add(new T.AmbientLight(0xffffff, 0.5)); const front126 = new T.DirectionalLight(0xc8dcff, 1.8); front126.position.set(-2, 4, 10); sc.add(front126);
          mainLight = new T.PointLight(new T.Color(fakeCol), 18, 22, 1.5); mainLight.position.set(0, 2.6, 2.8); sc.add(mainLight);
          rimLight  = new T.PointLight(new T.Color(fakeCol), 14, 18, 1.5); rimLight.position.set(-4, 3.2, -3.5); sc.add(rimLight);

          // Hexagonal reflective cyber-pedestal + neon grid ring
          const ped = new T.Mesh(new T.CylinderGeometry(3.4, 3.9, 0.45, 6), new T.MeshStandardMaterial({ color: 0x0d1328, metalness: 0.85, roughness: 0.22 }));
          ped.position.y = -0.25; sc.add(ped);
          const pedRimMat = new T.MeshBasicMaterial({ color: new T.Color(fakeCol) });
          neonMats.push(pedRimMat);
          const pedRim = new T.Mesh(new T.TorusGeometry(3.48, 0.06, 8, 48), pedRimMat);
          pedRim.rotation.x = Math.PI / 2; pedRim.position.y = 0.0; sc.add(pedRim);

          // Armored Cyber-Vault Crate
          crateGrp = new T.Group();
          crateGrp.position.y = 14; // Starts high in orbit for dramatic drop!
          sc.add(crateGrp);

          const bodyMat = new T.MeshStandardMaterial({ color: 0x2a3658, metalness: 0.5, roughness: 0.32 });
          const trimMat = new T.MeshStandardMaterial({ color: 0x3c4c7c, metalness: 0.55, roughness: 0.25 });
          const glowMat = new T.MeshBasicMaterial({ color: new T.Color(fakeCol) });
          neonMats.push(glowMat);

          // v126: every crate type has its own body. basic: a CYBER-POD capsule; neon: the armored WEAPON VAULT;
          // limited: an ONI RELIQUARY, a gold-trimmed shrine with a pagoda roof and horns
          const kind126 = res.t || 'neon';
          if (kind126 === 'basic') {
            const podMat = new T.MeshStandardMaterial({ color: 0x2e4660, metalness: 0.4, roughness: 0.3 });
            crateGrp.add(new T.Mesh(new T.CylinderGeometry(1.0, 1.0, 1.5, 28), podMat));
            for (const sy of [-1, 1]) { const cap = new T.Mesh(new T.SphereGeometry(1.0, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), podMat); cap.position.y = sy * 0.75; if (sy < 0) cap.rotation.x = Math.PI; crateGrp.add(cap); }
            const win = new T.Mesh(new T.BoxGeometry(0.5, 1.1, 0.12), glowMat); win.position.z = 1.0; crateGrp.add(win);
          } else if (kind126 === 'lim') {
            const gold = new T.MeshStandardMaterial({ color: 0xd8a62e, metalness: 0.6, roughness: 0.3, emissive: 0x4a2c00, emissiveIntensity: 0.5 });
            const lac = new T.MeshStandardMaterial({ color: 0x7a1424, metalness: 0.25, roughness: 0.35 });
            crateGrp.add(new T.Mesh(new T.BoxGeometry(2.1, 1.7, 2.1), lac));
            for (const sy of [-1, 1]) { const band = new T.Mesh(new T.BoxGeometry(2.3, 0.18, 2.3), gold); band.position.y = sy * 0.85; crateGrp.add(band); }
            const roof = new T.Mesh(new T.ConeGeometry(2.0, 1.1, 4), gold); roof.position.y = 1.45; roof.rotation.y = Math.PI / 4; crateGrp.add(roof);
            for (const sx of [-1, 1]) { const horn = new T.Mesh(new T.ConeGeometry(0.16, 0.9, 10), gold); horn.position.set(sx * 0.55, 2.05, 0); horn.rotation.z = -sx * 0.45; crateGrp.add(horn); }
            const mask = new T.Mesh(new T.CircleGeometry(0.45, 24), glowMat); mask.position.z = 1.06; crateGrp.add(mask);
          } else {
            // Main beveled vault chassis
            crateGrp.add(new T.Mesh(new T.BoxGeometry(2.35, 2.05, 2.35), bodyMat));
            // Corner heavy armor bumpers
            for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
              const c = new T.Mesh(new T.BoxGeometry(0.55, 0.55, 0.55), trimMat);
              c.position.set(sx * 1.02, sy * 0.88, sz * 1.02);
              crateGrp.add(c);
            }
          }
          // Glowing energy fissures along the vault faces
          for (let i = 0; i < 3; i++) {
            const band = new T.Mesh(new T.TorusGeometry(1.75 + i * 0.08, 0.055, 6, 4), glowMat);
            band.rotation.set(i === 0 ? Math.PI / 2 : 0.65 * i, i * 0.78, i * 0.5);
            crateGrp.add(band);
            sealBands.push(band);
          }
          // Inner pulsing core revealed as seals break
          coreMesh = new T.Mesh(new T.OctahedronGeometry(0.82, 0), new T.MeshBasicMaterial({ color: 0xffffff }));
          crateGrp.add(coreMesh);

          // Orbiting runic halo rings
          ring1 = new T.Mesh(new T.TorusGeometry(2.65, 0.045, 8, 48), glowMat);
          ring1.position.y = 1.25; ring1.rotation.x = Math.PI / 2.2; sc.add(ring1);
          ring2 = new T.Mesh(new T.TorusGeometry(3.15, 0.035, 8, 48), glowMat);
          ring2.position.y = 1.25; ring2.rotation.x = -Math.PI / 2.4; sc.add(ring2);

          // Volumetric Sky Beam (hidden until explosion)
          const bMat1 = new T.MeshBasicMaterial({ color: new T.Color(trueCol), transparent: true, opacity: 0, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
          const bMat2 = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
          beamOuter = new T.Mesh(new T.CylinderGeometry(1.4, 2.2, 24, 24, 1, true), bMat1);
          beamOuter.position.y = 11.5; sc.add(beamOuter);
          beamInner = new T.Mesh(new T.CylinderGeometry(0.45, 0.95, 24, 16, 1, true), bMat2);
          beamInner.position.y = 11.5; sc.add(beamInner);
        } catch (e) {}
      }

      // --- STATE MACHINE ---
      let state = 'drop'; // drop -> ready -> fakeout -> impact -> burst -> reveal
      let t = 0, stateT = 0, cuts = 0, shakeA = 0, activeCol = fakeCol;
      let slashes2D = [], sparks2D = [], rings2D = [], ended = false, raf = 0;

      const setThemeCol = (hex) => {
        activeCol = hex;
        if (typeof THREE !== 'undefined') {
          const c = new THREE.Color(hex);
          for (const m of neonMats) m.color.copy(c);
          if (mainLight) mainLight.color.copy(c);
          if (rimLight) rimLight.color.copy(c);
        }
      };

      const spawnSparks = (cx0, cy0, n, col, spd) => {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, s = (spd || 260) * (0.35 + Math.random() * 0.95);
          sparks2D.push({ x: cx0, y: cy0, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.45 + Math.random() * 0.55, maxL: 1, col, sz: 2 + Math.random() * 4 });
        }
      };

      const explode3D = () => {
        if (!use3D || !sc || !crateGrp) return;
        const T = THREE;
        crateGrp.visible = false;
        const sMat1 = new T.MeshStandardMaterial({ color: 0x1a2442, metalness: 0.85, roughness: 0.25, emissive: new T.Color(trueCol), emissiveIntensity: 0.45 });
        const sMat2 = new T.MeshBasicMaterial({ color: new T.Color(trueCol) });
        for (let i = 0; i < 28; i++) {
          const geo = i % 3 === 0 ? new T.OctahedronGeometry(0.28 + Math.random() * 0.22, 0) : new T.BoxGeometry(0.45 + Math.random() * 0.35, 0.22 + Math.random() * 0.2, 0.4 + Math.random() * 0.3);
          const m = new T.Mesh(geo, i % 4 === 0 ? sMat2 : sMat1);
          m.position.set((Math.random() - 0.5) * 1.4, 1.2 + (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.4);
          sc.add(m);
          const ang = Math.random() * Math.PI * 2, spd = 5 + Math.random() * 10;
          shards.push({ m, vx: Math.cos(ang) * spd, vy: 4 + Math.random() * 9, vz: Math.sin(ang) * spd, rx: (Math.random() - 0.5) * 14, ry: (Math.random() - 0.5) * 14 });
        }
      };

      const doSlash = (x1, y1, x2, y2) => {
        if (state !== 'ready') return;
        cuts++;
        const p = pips[cuts - 1];
        if (p) { p.classList.add('cut'); p.style.background = activeCol; p.style.boxShadow = '0 0 14px ' + activeCol; }

        // Blazing katana ribbon across the crate
        const ang = (x1 != null) ? Math.atan2(y2 - y1, x2 - x1) : (-0.55 + cuts * 0.48);
        slashes2D.push({ cx: W * 0.5, cy: H * 0.48, ang, life: 0.42, maxL: 0.42, col: cuts >= 3 ? trueCol : activeCol, w: cuts >= 3 ? 22 : 12 });
        spawnSparks(W * 0.5, H * 0.48, cuts >= 3 ? 42 : 22, activeCol, cuts >= 3 ? 520 : 340);
        rings2D.push({ x: W * 0.5, y: H * 0.48, r: 20, maxR: cuts >= 3 ? 440 : 240, life: 0.36, col: activeCol });
        shakeA = Math.max(shakeA, cuts >= 3 ? 22 : 11);

        // Shatter one 3D seal band per slash
        if (sealBands[cuts - 1]) sealBands[cuts - 1].visible = false;
        if (typeof CrateCinema94 !== 'undefined' && CrateCinema94.sfxSlash) CrateCinema94.sfxSlash(cuts >= 3);

        if (cuts >= 3) {
          promptEl.classList.add('hide');
          if (canFake) {
            state = 'fakeout'; stateT = 0;
            if (typeof CrateCinema94 !== 'undefined' && CrateCinema94.sfxGlitchFakeout) CrateCinema94.sfxGlitchFakeout();
          } else {
            setThemeCol(trueCol);
            state = 'impact'; stateT = 0;
          }
        }
      };

      const finishReveal = () => {
        if (state === 'reveal') return;
        setThemeCol(trueCol);
        promptEl.classList.add('hide');
        alertEl.classList.remove('on');
        if (crateGrp && crateGrp.visible) explode3D();
        state = 'reveal'; stateT = 0;
        revEl.classList.add('on');
        if (typeof CrateCinema94 !== 'undefined' && CrateCinema94.sfxFanfare) CrateCinema94.sfxFanfare(r);
        spawnSparks(W * 0.5, H * 0.4, 65, trueCol, 560);
        rings2D.push({ x: W * 0.5, y: H * 0.42, r: 30, maxR: Math.max(W, H) * 0.65, life: 0.65, col: trueCol });
        rings2D.push({ x: W * 0.5, y: H * 0.42, r: 10, maxR: Math.max(W, H) * 0.42, life: 0.5, col: '#ffffff' });
      };

      const cleanup = () => {
        if (ended) return;
        ended = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', onResize);
        try { if (rn) rn.dispose(); } catch (e) {}
        ov.remove();
        if (window.__crate98Close === closeQuiet) window.__crate98Close = null;
        if (typeof done === 'function') done();
      };
      const closeQuiet = () => { done = null; cleanup(); }; // (no summary window over the next screen)
      window.__crate98Close = closeQuiet; // (v105: leaving the screen or starting a run closes the film, which used to stay on top of everything)

      let dragStart = null;
      ov.addEventListener('pointerdown', e => {
        if (e.target === skipBtn || e.target.id === 'c98-ok') return;
        dragStart = { x: e.clientX, y: e.clientY };
      });
      ov.addEventListener('pointerup', e => {
        if (!dragStart) return;
        const ds = dragStart; dragStart = null;
        if (state === 'ready') doSlash(ds.x, ds.y, e.clientX, e.clientY);
      });
      const onKey = e => {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          if (state === 'ready') doSlash();
          else if (state === 'reveal' && stateT > 0.35) cleanup();
        } else if (e.code === 'Escape') {
          finishReveal();
        }
      };
      const onResize = () => {
        W = window.innerWidth; H = window.innerHeight;
        cv2.width = W * dpr; cv2.height = H * dpr;
        if (rn && cam) { cam.aspect = W / Math.max(1, H); cam.updateProjectionMatrix(); rn.setSize(W, H, false); }
      };
      window.addEventListener('keydown', onKey);
      window.addEventListener('resize', onResize);
      skipBtn.onclick = () => { if (state === 'reveal') cleanup(); else finishReveal(); };
      ov.querySelector('#c98-ok').onclick = cleanup;

      if (typeof CrateCinema94 !== 'undefined' && CrateCinema94.duckAudio) CrateCinema94.duckAudio(0.14, 4.0);

      let last = performance.now();
      const loop = (now) => {
        if (ended) return;
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) * 0.001);
        last = now; t += dt; stateT += dt;
        shakeA = Math.max(0, shakeA - dt * 36);

        // --- STATE PROGRESSION ---
        if (state === 'drop') {
          const p = Math.min(1, stateT / 0.55);
          const ease = p * p * p;
          if (crateGrp) {
            crateGrp.position.y = 14 * (1 - ease) + 1.25 * ease;
            crateGrp.rotation.y = (1 - ease) * 3.5;
          }
          if (p >= 1) {
            state = 'ready'; stateT = 0; shakeA = 20;
            if (typeof CrateCinema94 !== 'undefined' && CrateCinema94.sfxDrop) CrateCinema94.sfxDrop();
            spawnSparks(W * 0.5, H * 0.58, 36, activeCol, 420);
            rings2D.push({ x: W * 0.5, y: H * 0.56, r: 24, maxR: 360, life: 0.48, col: activeCol });
          }
        } else if (state === 'ready') {
          if (crateGrp) {
            crateGrp.position.y = 1.25 + Math.sin(t * 4.5) * 0.14;
            crateGrp.rotation.y += dt * (0.9 + cuts * 1.35);
            crateGrp.rotation.z = Math.sin(t * (10 + cuts * 12)) * (0.02 + cuts * 0.045);
          }
        } else if (state === 'fakeout') {
          shakeA = 14;
          if (crateGrp) {
            crateGrp.rotation.y += dt * 9;
            crateGrp.scale.setScalar(1 + Math.sin(stateT * 46) * 0.08);
          }
          if (stateT >= 0.42 && activeCol !== trueCol) {
            setThemeCol(trueCol);
            alertEl.classList.add('on');
            spawnSparks(W * 0.5, H * 0.48, 50, trueCol, 560);
            rings2D.push({ x: W * 0.5, y: H * 0.48, r: 20, maxR: 480, life: 0.45, col: trueCol });
          }
          if (stateT >= 1.05) {
            alertEl.classList.remove('on');
            state = 'impact'; stateT = 0;
          }
        } else if (state === 'impact') {
          // 85ms pure black & white anime manga impact frame!
          if (stateT >= 0.088) {
            explode3D();
            shakeA = 28;
            finishReveal();
          }
        }

        // --- 3D SCENE UPDATE ---
        if (use3D && rn && sc && cam) {
          if (ring1) ring1.rotation.z = t * (1.2 + cuts * 1.4);
          if (ring2) ring2.rotation.z = -t * (1.5 + cuts * 1.2);
          if (coreMesh) { coreMesh.rotation.y = t * 5; coreMesh.scale.setScalar(0.85 + cuts * 0.18 + Math.sin(t * 14) * 0.1); }
          for (const sh of shards) {
            sh.m.position.x += sh.vx * dt; sh.m.position.y += sh.vy * dt; sh.m.position.z += sh.vz * dt;
            sh.vy -= 18 * dt;
            if (sh.m.position.y < 0.15) { sh.m.position.y = 0.15; sh.vy *= -0.42; sh.vx *= 0.8; sh.vz *= 0.8; }
            sh.m.rotation.x += sh.rx * dt; sh.m.rotation.y += sh.ry * dt;
          }
          if (beamOuter && beamInner) {
            const targetOp = state === 'reveal' ? 0.34 : 0;
            beamOuter.material.opacity += (targetOp - beamOuter.material.opacity) * Math.min(1, dt * 8);
            beamInner.material.opacity += ((targetOp * 1.6) - beamInner.material.opacity) * Math.min(1, dt * 8);
            beamOuter.rotation.y = t * 1.4;
          }
          // Dynamic camera choreography
          // v126: on a narrow (portrait) screen the camera steps back so the whole crate and its rings fit the width
          const camRad = (state === 'reveal' ? 7.6 : (8.8 - cuts * 0.55)) * Math.max(1, Math.min(2.4, 1.05 / Math.max(.3, W / Math.max(1, H))));
          const camAng = state === 'reveal' ? t * 0.45 : Math.sin(t * 0.6) * 0.22;
          cam.position.set(
            Math.sin(camAng) * camRad + (Math.random() - 0.5) * shakeA * 0.02,
            (state === 'reveal' ? 3.5 : 2.9) + (Math.random() - 0.5) * shakeA * 0.02,
            Math.cos(camAng) * camRad
          );
          cam.lookAt(0, state === 'reveal' ? 1.85 : 1.15, 0);
          rn.render(sc, cam);
        }

        // --- 2D VFX & HOLOGRAPHIC REWARD RENDER ---
        g2.save();
        g2.scale(dpr, dpr);
        g2.clearRect(0, 0, W, H);

        if (state === 'impact') {
          // Crisp Black & White Manga/Anime Impact Frame!
          g2.fillStyle = '#05050a';
          g2.fillRect(0, 0, W, H);
          g2.strokeStyle = '#ffffff';
          for (let i = 0; i < 42; i++) {
            const a = (i / 42) * Math.PI * 2;
            g2.lineWidth = 2 + (i % 4) * 2.5;
            g2.beginPath();
            g2.moveTo(W * 0.5 + Math.cos(a) * 90, H * 0.46 + Math.sin(a) * 90);
            g2.lineTo(W * 0.5 + Math.cos(a) * Math.max(W, H), H * 0.46 + Math.sin(a) * Math.max(W, H));
            g2.stroke();
          }
          g2.save();
          g2.translate(W * 0.5, H * 0.46); g2.rotate(-0.42);
          g2.fillStyle = '#ffffff'; g2.fillRect(-W, -18, W * 2, 36);
          g2.restore();
          g2.restore();
          return;
        }

        // Expanding shockwave rings
        for (const rg of rings2D) {
          rg.life -= dt;
          const p = Math.min(1, Math.max(0, 1 - rg.life / 0.55)); // (v105: a ring born with more life than 0.55 s gave a negative radius)
          const rad = Math.max(0, rg.r + (rg.maxR - rg.r) * p);
          g2.globalAlpha = Math.max(0, rg.life * 2);
          g2.strokeStyle = rg.col; g2.lineWidth = Math.max(1.5, 9 * (1 - p));
          g2.beginPath(); g2.arc(rg.x, rg.y, rad, 0, Math.PI * 2); g2.stroke();
        }
        rings2D = rings2D.filter(rg => rg.life > 0);

        // Glowing Katana Slash Ribbons
        for (const sl of slashes2D) {
          sl.life -= dt;
          const k = Math.max(0, sl.life / sl.maxL);
          g2.save();
          g2.translate(sl.cx, sl.cy); g2.rotate(sl.ang);
          g2.globalAlpha = k;
          g2.shadowColor = sl.col; g2.shadowBlur = 28;
          g2.fillStyle = sl.col;
          g2.fillRect(-W * 0.75, -sl.w * k * 0.5, W * 1.5, sl.w * k);
          g2.fillStyle = '#ffffff';
          g2.fillRect(-W * 0.75, -sl.w * k * 0.2, W * 1.5, sl.w * k * 0.4);
          g2.restore();
        }
        slashes2D = slashes2D.filter(sl => sl.life > 0);

        // Sparks
        for (const sp of sparks2D) {
          sp.life -= dt;
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 460 * dt;
          g2.globalAlpha = Math.max(0, sp.life);
          g2.fillStyle = sp.col;
          g2.fillRect(sp.x, sp.y, sp.sz, sp.sz);
        }
        sparks2D = sparks2D.filter(sp => sp.life > 0);

        // Floating Holographic Reward Preview in the Sky Beam!
        if (state === 'reveal' && rewardImg) {
          const rise = Math.min(1, stateT / 0.42);
          const ease = 1 - Math.pow(1 - rise, 3);
          const sz = Math.min(250, W * 0.52, H * 0.34);
          const rx = W * 0.5, ry = H * 0.36 + (1 - ease) * 90 + Math.sin(t * 3.4) * 8;
          g2.save();
          g2.globalAlpha = ease;
          // Rotating rarity aura halo behind item
          const grad = g2.createRadialGradient(rx, ry, sz * 0.1, rx, ry, sz * 0.78);
          grad.addColorStop(0, trueCol + 'cc'); grad.addColorStop(0.55, trueCol + '33'); grad.addColorStop(1, 'transparent');
          g2.fillStyle = grad;
          g2.beginPath(); g2.arc(rx, ry, sz * 0.78, 0, Math.PI * 2); g2.fill();
          g2.shadowColor = trueCol; g2.shadowBlur = 28;
          g2.drawImage(rewardImg, rx - sz / 2, ry - sz / 2, sz, sz);
          g2.restore();
        }

        g2.restore();
      };
      raf = requestAnimationFrame(loop);
    }
  };


  /* ========================================================================
     6. CleanSettings98 — SLIM AAA 5-TAB SETTINGS OVERHAUL
        Replaces 20 bloated version-debug tabs & 70+ toggles (including 4
        separate FPS toggles!) with 5 crisp, logical player-facing tabs:
        SOUND · GRAPHICS · CONTROLS · KEYS · GENERAL
     ======================================================================== */
  const CleanSettings98 = {
    open() {
      if (typeof UI === 'undefined' || typeof Store === 'undefined') return;
      UI.show('settings');
      const s = Store.data.settings, box = $('setList');
      if (!box) return;
      box.textContent = '';

      // Sync unified settings defaults cleanly
      if (s.fps != null) { s.fps90 = s.fps ? 1 : 0; s.fps96 = s.fps ? 1 : 0; }

      const groups = [];
      let cur = null;
      const head = (txt) => {
        const g = { name: S98.L(txt), items: [] };
        groups.push(g);
        cur = g;
      };
      const addItem = (node) => { if (cur) cur.items.push(node); };

      const slider = (label, key) => {
        const r = el('label', 'set');
        r.appendChild(el('span', '', S98.L(label)));
        const i = document.createElement('input');
        i.type = 'range'; i.min = 0; i.max = 100;
        i.value = Math.round((s[key] == null ? 1 : s[key]) * 100);
        i.id = 'set-' + key;
        i.oninput = () => { s[key] = i.value / 100; if (typeof Aud !== 'undefined' && Aud.setVol) Aud.setVol(); Store.touch(); };
        r.appendChild(i);
        addItem(r);
      };

      const cycle = (label, key, opts, names, after) => {
        const r = el('div', 'set');
        r.appendChild(el('span', '', S98.L(label)));
        const b = el('button', 'tog on');
        const idx = () => {
          const val = s[key] == null ? opts[0] : s[key];
          const k = opts.indexOf(val);
          return k >= 0 ? k : 0;
        };
        b.textContent = S98.L(names[idx()]);
        b.id = 'set-' + key;
        b.onclick = () => {
          s[key] = opts[(idx() + 1) % opts.length];
          b.textContent = S98.L(names[idx()]);
          if (typeof Aud !== 'undefined' && Aud.sfx) Aud.sfx('ui');
          Store.touch();
          if (key === 'fx' && typeof setQuality === 'function') { Q.applied = 0; setQuality(s.fx === 'low' ? 0 : 2); }
          if (typeof applyUiSettings === 'function') applyUiSettings();
          if (after) after(s[key]);
        };
        r.appendChild(b);
        addItem(r);
      };

      // --- TAB 1: SOUND ---
      head('SOUND');
      slider('Sound effects', 'sfx');
      slider('Music', 'music');
      cycle('Studio Vocal Soundtrack', 'ost95', [1, 0], ['ON', 'OFF']);
      cycle('Sound FX Style', 'sfx102', [1, 0], ['STUDIO', 'CLASSIC']);
      cycle('Voice callouts', 'voice', [1, 0], ['ON', 'OFF'], v => { s.voice96 = v; });
      cycle('Vibration', 'haptics', [1, 0], ['ON', 'OFF']);

      // --- TAB 2: GRAPHICS ---
      head('GRAPHICS');
      cycle('Graphics', 'd3', [1, 2, 0], ['3D', 'CLASSIC 3D', '2D']);
      cycle('3D Visual Style', 'style3d91', ['anime', 'metallic'], ['ANIME 2D-STYLE', 'CYBER METALLIC']);
      cycle('Action 3D Camera', 'actionCam101', [1, 0], ['ACTION 3D', 'CLASSIC 3D']);
      cycle('Resolution', 'res', ['auto', 'max', 'high', 'med', 'low'], ['AUTO', 'MAX', 'HIGH', 'MEDIUM', 'LOW'], () => {
        if (typeof setQuality === 'function') { Q.applied = 0; setQuality(Q.lvl); }
        if (typeof GL3D !== 'undefined' && GL3D.cv && GL3D.size) GL3D.size();
      });
      cycle('Effects quality', 'fx', ['auto', 'ultra', 'high', 'low'], ['AUTO', 'ULTRA', 'HIGH', 'LOW']);
      cycle('Frame rate limit', 'fpsCap', [0, 240, 165, 144, 120, 60], ['MAX', '240', '165', '144', '120', '60']);
      cycle('Screen shake', 'shake', [1, 0.5, 0], ['FULL', 'LOW', 'OFF']);
      cycle('Show FPS', 'fps', [0, 1], ['OFF', 'ON'], v => { s.fps90 = v ? 1 : 0; s.fps96 = v ? 1 : 0; });
      cycle('Calm / Reduced Flashes', 'calm', [0, 1], ['OFF', 'ON'], v => { s.flashes = v ? 'off' : 'full'; });

      // --- TAB 3: CONTROLS ---
      head('CONTROLS');
      cycle('Ability Bar Display', 'dockMode98', ['auto', 'compact', 'hidden', 'always'], ['AUTO', 'COMPACT', 'HIDDEN', 'ALWAYS']);
      cycle('HUD', 'hud', ['clean', 'full'], ['CLEAN', 'FULL'], () => { if (typeof CleanHud !== 'undefined' && CleanHud.sync) CleanHud.sync(); });
      cycle('WASD Free Movement', 'wasd90', [1, 0], ['ON', 'OFF']);
      cycle('Instant Left-Click Slash', 'instSlash90', [1, 0], ['ON', 'OFF']);
      cycle('Mouse aim', 'maim', ['cursor', 'drag'], ['AT THE CURSOR', 'DRAG']);
      cycle('Crosshair', 'xh', [1, 0], ['ON', 'OFF']);
      cycle('Tap to dash', 'tap', [1, 0], ['ON', 'OFF']);
      cycle('Aim assist', 'assist', [1, 0], ['ON', 'OFF']);
      cycle('Swipe sensitivity', 'sens', [1, 2, 0], ['NORMAL', 'HIGH', 'LOW']);
      cycle('Left-handed dock', 'lefty', [0, 1], ['OFF', 'ON']);
      if (typeof HudEdit !== 'undefined' && HudEdit.open) {
        const r = el('div', 'set');
        r.appendChild(el('span', '', S98.L('Move the skill buttons')));
        const b = el('button', 'tog', S98.L('EDIT'));
        b.onclick = () => { if (typeof Aud !== 'undefined') Aud.sfx('ui'); HudEdit.open(); };
        r.appendChild(b);
        addItem(r);
      }
      if (typeof Pad !== 'undefined') {
        const r = el('div', 'set');
        r.appendChild(el('span', '', S98.L('Controller')));
        r.appendChild(el('span', Pad.on ? 'gold' : 'mute', Pad.on ? (Pad.name || S98.L('CONNECTED')).slice(0, 26) : S98.L('NOT CONNECTED')));
        addItem(r);
      }

      // --- TAB 4: KEYS ---
      head('KEYS');
      if (typeof KEY_ACTS !== 'undefined' && typeof Keys !== 'undefined') {
        const m = Keys.map();
        for (const [id, name] of KEY_ACTS) {
          const r = el('div', 'set');
          r.appendChild(el('span', '', S98.L(name)));
          const b = el('button', 'tog kb', Keys.label(m[id]));
          b.id = 'key-' + id;
          b.onclick = () => {
            if (typeof Aud !== 'undefined') Aud.sfx('ui');
            b.classList.add('wait');
            b.textContent = S98.L('PRESS A KEY');
            Keys.capture = code => {
              b.classList.remove('wait');
              const keys = Store.data.settings.keys || (Store.data.settings.keys = {});
              if (code && code !== 'Escape' && code !== 'KeyP') {
                const curM = Keys.map();
                for (const k in curM) if (k !== id && Keys.norm(curM[k]) === Keys.norm(code)) keys[k] = curM[id];
                keys[id] = code; Store.touch(); if (typeof Aud !== 'undefined') Aud.sfx('buy');
              }
              UI.openSettings();
              if (typeof PC !== 'undefined' && PC.sync) PC.sync();
            };
          };
          r.appendChild(b);
          addItem(r);
        }
        const rr = el('div', 'set');
        rr.appendChild(el('span', '', S98.L('RESET KEYS')));
        const rb = el('button', 'tog', S98.L('RESET'));
        rb.onclick = () => {
          Store.data.settings.keys = {}; Store.touch();
          if (typeof Aud !== 'undefined') Aud.sfx('ui');
          UI.openSettings();
          if (typeof PC !== 'undefined' && PC.sync) PC.sync();
        };
        rr.appendChild(rb);
        addItem(rr);
      }

      // --- v103: the systems' own switches (dropped with the old 20 tabs); rules apply from the next run ---
      head('GAMEPLAY');
      cycle('Air Juggle & Launcher [F]', 'air96', [1, 0], ['ON', 'OFF']);
      cycle('Destructible Train Props', 'props96', [1, 0], ['ON', 'OFF']);
      cycle('Dynamic Track Events', 'events96', [1, 0], ['ON', 'OFF']);
      cycle('Roof Set-Pieces', 'events91', [1, 0], ['ON', 'OFF']);
      cycle('3D Boss Armor Break', 'armor96', [1, 0], ['ON', 'OFF']);
      cycle('Blade Clash', 'clash91', [1, 0], ['ON', 'OFF']);
      cycle('Shadow Rival', 'rival91', [1, 0], ['ON', 'OFF']);
      cycle('Awakened Blade', 'awaken91', [1, 0], ['ON', 'OFF']);
      cycle('Synergies', 'syn92', [1, 0], ['ON', 'OFF']);
      cycle('Enemy Squads', 'squad92', [1, 0], ['ON', 'OFF']);
      cycle('Combat Voice Announcer', 'voice96', [1, 0], ['ON', 'OFF']);
      cycle('3D Ghost Racing', 'ghost96', [1, 0], ['ON', 'OFF']);
      cycle('Cinematic Finisher Cam', 'fcam96', [1, 0], ['ON', 'OFF']);
      // --- TAB 5: GENERAL ---
      head('GENERAL');
      if (typeof LANGS !== 'undefined') {
        cycle('Language', 'lang', ['auto'].concat(LANGS.map(l => l.id)), ['AUTO'].concat(LANGS.map(l => l.n)), () => {
          if (typeof applyLang === 'function') applyLang();
          UI.openSettings();
        });
      }
      cycle('Text size', 'tsz', [0, 1, 2], ['100%', '115%', '130%']);
      cycle('Colorblind colors', 'cb', [0, 1], ['OFF', 'ON']);
      cycle('Damage numbers', 'nums', ['all', 'crit', 'off'], ['ALL', 'CRITS', 'OFF']);
      cycle('Game speed', 'speed', [1, 0.9, 0.8], ['100%', '90%', '80%']);
      cycle('Extra shields', 'ahp', [0, 1, 2], ['NONE', '+1', '+2']);
      cycle('Pause when the window loses focus', 'blurPause', [1, 0], ['ON', 'OFF']);
      cycle('Tutorial tips', 'tips', [1, 0], ['ON', 'OFF']);

      const more = el('div', 'grid2');
      more.style.marginTop = '12px';
      [
        ["WHAT'S NEW", () => UI.openNews(() => UI.openSettings())],
        ['MUSIC ROOM', () => UI.openMusic()],
        ['SAVE CODE', () => UI.openSave()],
        ['DEVICE CHECK', () => UI.openDevice()],
        ['SEND FEEDBACK', () => UI.openReport(() => UI.openSettings())]
      ].forEach(([n, fn]) => {
        const b = el('button', 'btn', S98.L(n));
        b.onclick = () => { if (typeof Aud !== 'undefined') Aud.sfx('ui'); fn(); };
        more.appendChild(b);
      });
      addItem(more);

      // Build clean 5-tab bar (#setTabs)
      let bar = $('setTabs');
      if (!bar) { bar = el('div', 'settabs'); bar.id = 'setTabs'; box.parentElement.insertBefore(bar, box); }
      bar.textContent = '';
      const pick = (UI.setTabN && groups.some(g => g.name === UI.setTabN)) ? UI.setTabN : groups[0].name;

      groups.forEach((g, i) => {
        const wrap = el('div', 'set-grp');
        for (const it of g.items) wrap.appendChild(it);
        wrap.classList.toggle('hidden', g.name !== pick);
        box.appendChild(wrap);

        const b = el('button', g.name === pick ? 'on' : '', g.name);
        b.type = 'button';
        b.onclick = () => {
          if (typeof Aud !== 'undefined') Aud.sfx('ui');
          UI.setTabN = g.name; UI.setTabI = i;
          [...bar.children].forEach(x => x.classList.toggle('on', x === b));
          [...box.children].forEach((w, j) => w.classList.toggle('hidden', j !== i));
        };
        bar.appendChild(b);
      });

      // Keep Achievements summary populated
      const ach = $('setAch');
      if (ach && typeof ACHS !== 'undefined') {
        ach.textContent = '';
        for (const a of ACHS) {
          const got = !!(Store.data.ach && Store.data.ach[a.id]);
          const r = el('div', 'bty');
          r.appendChild(el('span', got ? '' : 'mute', (got ? '✓ ' : '· ') + S98.L(a.name) + ' — ' + S98.L(a.d)));
          r.appendChild(el('span', 'gold small', '+' + a.r));
          ach.appendChild(r);
        }
      }
    }
  };

  /* ========================================================================
     HOOK WIRING — Clean v98 Integration
     ======================================================================== */
  SmartHud98.init();

  // 1. BodyRework98 hooks into Human.build & Human.anim
  if (typeof Human !== 'undefined') {
    if (Human.build) {
      const hb98 = Human.build.bind(Human);
      Human.build = function (L, wid) {
        const g = hb98(L, wid);
        BodyRework98.dressHuman(g, L);
        return g;
      };
    }
    if (Human.anim) {
      const ha98 = Human.anim.bind(Human);
      Human.anim = function (g, o, rd, t) {
        ha98(g, o, rd, t);
        try { BodyRework98.tickAnim(g, o, rd, t); } catch (e) {}
      };
    }
  }

  // 2. BossPure3D98 hooks into Boss.draw & R3.bossModel
  if (typeof Boss !== 'undefined' && Boss.draw) {
    const bd98 = Boss.draw.bind(Boss);
    Boss.draw = function () {
      const b = this.cur;
      const pure3D = S98.on('boss3d98', true) && typeof W3D !== 'undefined' && W3D.live && W3D.models() && typeof R3 !== 'undefined' && R3.on && typeof cx !== 'undefined' && cx === W3D.cx0;
      if (pure3D && b) {
        BossPure3D98.drawTelegraphsOnly(b);
        return;
      }
      return bd98();
    };
  }
  if (typeof R3 !== 'undefined' && R3.bossModel) {
    const bm98 = R3.bossModel.bind(R3);
    R3.bossModel = function (b) {
      return BossPure3D98.upgradeBoss3D(bm98(b), b);
    };
  }

  // 3. CrateCinema98 overrides CrateCinema94.run
  if (typeof CrateCinema94 !== 'undefined' && CrateCinema94.run) {
    const cc94 = CrateCinema94.run.bind(CrateCinema94);
    CrateCinema94.run = function (res, done, multiCount) {
      if (S98.on('crate98', true)) {
        try { CrateCinema98.run(res, done, multiCount || 1); return; } catch (e) { if (typeof errLog === 'function') errLog(e); }
      }
      return cc94(res, done, multiCount);
    };
  }

  // 4. SmartHud98 strict UI.syncHud hook & Director.begin hook
  if (typeof UI !== 'undefined' && UI.syncHud) {
    const sh98 = UI.syncHud.bind(UI);
    UI.syncHud = function () {
      const r = sh98();
      const dock = document.getElementById('dock');
      if (dock && (typeof G === 'undefined' || G.state !== 'PLAY' || G.photo)) {
        dock.classList.add('hidden');
      }
      return r;
    };
  }
  if (typeof Director !== 'undefined' && Director.begin) {
    const db98 = Director.begin.bind(Director);
    Director.begin = function () {
      SmartHud98.onRunStart();
      return db98.apply(this, arguments);
    };
  }

  // 5. Continuous HUD/Home tick + Settings tab
  if (typeof HUD !== 'undefined' && HUD.draw) {
    const hd98 = HUD.draw.bind(HUD);
    HUD.draw = function (rd) {
      try {
        HomeRedesign98.organize();
        SmartHud98.tick(rd);
      } catch (e) {}
      return hd98(rd);
    };
  }

  // 6. Replace bloated 20-tab settings with CleanSettings98 (5 crisp AAA tabs)
  if (typeof UI !== 'undefined' && UI.openSettings) {
    UI.openSettings = function () {
      try { CleanSettings98.open(); } catch (e) { if (typeof errLog === 'function') errLog(e); }
    };
  }

  // Organize home screen immediately on load as well
  setTimeout(() => { try { HomeRedesign98.organize(); } catch (e) {} }, 250);
  if (typeof Sim98 !== 'undefined') Sim98.menu.push(() => { if (UI.cur === 'title') HomeRedesign98.organize(); }); // (v103: on the title too: HUD.draw runs only in a run)
})();

/* --- MODULE 4: v100 --- */
/* ==========================================================================
   OVERDRIVE: CYBER SLASH — VERSION 100.0 (DEFINITIVE EDITION)
   The Final AAA Animation, Kinesthetics & Polish Masterwork:

   1. BladeRibbon100 — True 3D dynamic weapon-tip Ribbon Trail mesh in Three.js
                       that follows the actual blade world-space arc during
                       every dash, slash, and Overdrive!
   2. Stance100      — Distinct 3D Idle Stances per Weapon Family & Archetype
                       (Iaido blade crouch, Heavy shoulder-rest, Fist boxer
                       guard, Polearm ready, Astral zero-G hover)
   3. AnimFlow100    — Kinetic Braking Slide with boot sparks at dash end,
                       Pre-Dash wind-up squash, and Combo-End Sheathe Flick!
   4. HeroAir100     — Full 3D Hero vertical leap on Air-Launch [F] and
                       360° Front-Flip Somersault on Helm Breaker Slam!
   5. HitReact100    — Directional 3D Enemy Hit-Recoil, Squash-Stretch on
                       impact, and Spinning 3D Ragdoll Launch on overkill!
   6. BossCinema100  — Cinematic Boss Superhero-Landing shockwave intro &
                       multi-stage 3D Chain-Explosion Death sequence!
   ========================================================================== */
(function () {
  'use strict';

  try {
    if (typeof HE !== 'undefined') Object.assign(HE, {
      "v100.0 — DEFINITIVE EDITION: AAA ANIMATION & GAME-FEEL MASTERWORK": "v100.0 — המהדורה הסופית: שדרוג אנימציות ותחושת קרב AAA",
      "The complete, final evolution of Overdrive: Cyber Slash — featuring True 3D Blade Ribbon Trails attached directly to your weapon tip, Weapon-Family & Archetype Idle Stances (Iaido crouch, Heavy shoulder-rest, Boxer guard, Astral hover), Dash Braking Slides with boot sparks & Combo-End Sheathe Flicks, full 3D Hero Air-Launch & 360° Helm Breaker Somersault [F], directional Enemy Hit-Recoil & Ragdoll Spin-Kills, and Cinematic Boss Superhero-Landing Intros with Chain-Explosion Deaths.": "הגרסה השלמה והסופית של Overdrive: Cyber Slash — כוללת שובל חיתוך 3D אמיתי המחובר ישירות ללהב, עמידות קרב ייחודיות לפי סוג נשק וארכיטיפ (איאיידו, נשק כבד על הכתף, אגרוף, ריחוף אסטרלי), גלישת בלימה עם ניצוצות מגפיים והחזרת חרב לנדן בסוף קומבו, זינוק אווירי מלא וסלטת 360° ב־Helm Breaker [F], הדף כיווני ו־Ragdoll מסתובב לאויבים, ונחיתת־על קולנועית עם פיצוצי שרשרת בחיסול בוסים."
    });
  } catch (e) {}

  /* ========================================================================
     1. BladeRibbon100 — TRUE 3D DYNAMIC WEAPON-TIP RIBBON TRAIL
     ======================================================================== */
  const BladeRibbon100 = {
    MAX: 16,
    pts: [],
    mesh: null,
    geo: null,
    mat: null,
    vBase: null,
    vTip: null,

    ensure() {
      if (this.mesh || typeof THREE === 'undefined' || typeof R3 === 'undefined' || !R3.ok || !R3.root) return;
      const T = THREE;
      this.vBase = new T.Vector3();
      this.vTip = new T.Vector3();
      const pos = new Float32Array(this.MAX * 2 * 3);
      const uvs = new Float32Array(this.MAX * 2 * 2);
      const idx = [];
      for (let i = 0; i < this.MAX; i++) {
        const u = i / (this.MAX - 1);
        uvs[i * 4 + 0] = u; uvs[i * 4 + 1] = 0;
        uvs[i * 4 + 2] = u; uvs[i * 4 + 3] = 1;
        if (i < this.MAX - 1) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          idx.push(a, b, c, b, d, c);
        }
      }
      this.geo = new T.BufferGeometry();
      this.geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      this.geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
      this.geo.setIndex(idx);
      this.mat = new T.MeshBasicMaterial({
        color: 0x00f2fe, transparent: true, opacity: 0.72,
        side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false
      });
      this.mesh = new T.Mesh(this.geo, this.mat);
      this.mesh.frustumCulled = false;
      R3.root.add(this.mesh);
    },

    reset() {
      this.pts.length = 0;
      if (this.mesh) this.mesh.visible = false;
    },

    tick(heroG) {
      if (typeof G === 'undefined' || G.state !== 'PLAY' || typeof R3 === 'undefined' || !R3.ok || !R3.root) {
        this.reset();
        return;
      }
      this.ensure();
      if (!this.mesh || !heroG || !heroG.blade) return;

      const active = (typeof P !== 'undefined' && (P.dashT > 0 || G.odT > 0 || HeroAir100.airZ > 4));
      if (active) {
        // Sample real world-space hilt & blade tip, converted into R3.root local coordinates
        this.vBase.set(2, 0, 0);
        this.vTip.set(34, 0, 0);
        heroG.blade.localToWorld(this.vBase);
        heroG.blade.localToWorld(this.vTip);
        R3.root.worldToLocal(this.vBase);
        R3.root.worldToLocal(this.vTip);
        this.pts.unshift([this.vBase.x, this.vBase.y, this.vBase.z, this.vTip.x, this.vTip.y, this.vTip.z]);
        if (this.pts.length > this.MAX) this.pts.pop();
      } else if (this.pts.length > 0) {
        this.pts.pop();
        if (this.pts.length > 0) this.pts.pop();
      }

      if (this.pts.length < 2) {
        this.mesh.visible = false;
        return;
      }

      this.mesh.visible = true;
      const colHex = (G.odT > 0) ? '#ffd700' : ((typeof P !== 'undefined' && P.ca) || '#00f2fe');
      this.mat.color.set(colHex);
      this.mat.opacity = active ? 0.78 : 0.42;

      const arr = this.geo.attributes.position.array;
      const last = this.pts[this.pts.length - 1];
      for (let i = 0; i < this.MAX; i++) {
        const p = this.pts[i] || last;
        const off = i * 6;
        arr[off + 0] = p[0]; arr[off + 1] = p[1]; arr[off + 2] = p[2];
        arr[off + 3] = p[3]; arr[off + 4] = p[4]; arr[off + 5] = p[5];
      }
      this.geo.attributes.position.needsUpdate = true;
    }
  };

  /* ========================================================================
     2. Stance100 — DISTINCT IDLE STANCES BY WEAPON FAMILY & ARCHETYPE
     ======================================================================== */
  const Stance100 = {
    apply(g, o, t) {
      const B = g && g.human && g.human.B;
      if (!B || !o) return;
      const spd = o.spd || 0, dash = !!o.dashing;
      if (dash || spd > 85) return; // Only blend stance when idle or slow-walking

      const fam = g.wfam || 'blade';
      const br = Math.sin(t * 2.8);
      if (fam === 'blade' || fam === 'long' || fam === 'saber') {
        // Low focused Iaido ready stance
        if (B.spine) B.spine.rotation.x += 0.14 + br * 0.025;
        if (B.spine2) B.spine2.rotation.y -= 0.22;
        if (B.rArm) { B.rArm.rotation.x += 0.28; B.rArm.rotation.z -= 0.18; }
      } else if (fam === 'heavy' || fam === 'scythe' || fam === 'glaive') {
        // Confident heavy weapon shoulder-rest stance
        if (B.spine2) B.spine2.rotation.x -= 0.1 + br * 0.02;
        if (B.rArm) { B.rArm.rotation.x -= 0.55; B.rArm.rotation.z += 0.25; }
      } else if (fam === 'fists' || fam === 'claws') {
        // Bouncy cyber-boxer guard
        const hop = Math.abs(Math.sin(t * 6.2));
        if (B.hips) B.hips.position.y += hop * 1.4;
        if (B.rArm) B.rArm.rotation.x -= 0.55 + hop * 0.12;
        if (B.lArm) B.lArm.rotation.x -= 0.62 - hop * 0.12;
      } else if (fam === 'dual' || fam === 'ring') {
        // Wide twin-blade assassin poise
        if (B.spine) B.spine.rotation.x += 0.18;
        if (B.rArm) B.rArm.rotation.z -= 0.35;
        if (B.lArm) B.lArm.rotation.z += 0.35;
      }
    }
  };

  /* ========================================================================
     3. AnimFlow100 — BRAKING SLIDE, BOOT SPARKS & COMBO-END SHEATHE FLICK
     ======================================================================== */
  const AnimFlow100 = {
    wasDashing: false,
    slideT: 0,
    lastCombo: 0,
    sheatheT: 0,

    tick(g, o, rd, t) {
      if (!g || !o) return;
      const dt = Math.min(0.05, rd || 0.016);
      const dash = !!o.dashing;

      // Detect end of dash -> trigger stylish braking slide + boot sparks!
      if (this.wasDashing && !dash && (o.spd || 0) > 60) {
        this.slideT = 0.24;
        if (typeof FX !== 'undefined' && typeof P !== 'undefined') {
          FX.spark(P.x, P.y, P.ca || '#00f2fe', 6);
        }
      }
      this.wasDashing = dash;

      const B = g.human && g.human.B;
      if (this.slideT > 0) {
        this.slideT = Math.max(0, this.slideT - dt);
        const k = this.slideT / 0.24;
        if (B && B.spine) B.spine.rotation.x -= 0.32 * k;
        if (B && B.hips) B.hips.position.y -= 2.4 * k;
      }

      // Detect Combo End (had 5+ combo, dropped to 0) -> cool Katana Sheathe Flick!
      const curCombo = (typeof G !== 'undefined' && G.combo) | 0;
      if (this.lastCombo >= 5 && curCombo === 0 && typeof G !== 'undefined' && G.state === 'PLAY') {
        this.sheatheT = 0.42;
        if (typeof Aud !== 'undefined' && Aud.sfx) Aud.sfx('ui');
      }
      this.lastCombo = curCombo;

      if (this.sheatheT > 0 && B) {
        this.sheatheT = Math.max(0, this.sheatheT - dt);
        const k = Math.sin((this.sheatheT / 0.42) * Math.PI);
        if (B.rArm) B.rArm.rotation.y += 0.85 * k;
        if (B.rFore) B.rFore.rotation.z += 0.9 * k;
      }
    }
  };

  /* ========================================================================
     4. HeroAir100 — FULL 3D HERO AIR-LAUNCH & 360° HELM BREAKER SOMERSAULT
     ======================================================================== */
  const HeroAir100 = {
    airZ: 0,
    airVz: 0,
    flipT: 0,
    flipDur: 0.42,

    onLaunch() {
      this.airZ = Math.max(this.airZ, 12);
      this.airVz = 330;
    },
    onHelmBreaker() {
      this.airZ = Math.max(this.airZ, 48);
      this.airVz = -520;
      this.flipT = this.flipDur;
    },
    tick(g, rd) {
      const dt = Math.min(0.05, rd || 0.016);
      if (this.airZ > 0 || this.airVz !== 0) {
        this.airVz -= 840 * dt;
        this.airZ += this.airVz * dt;
        if (this.airZ <= 0) {
          this.airZ = 0;
          this.airVz = 0;
        }
      }
      if (this.flipT > 0) {
        this.flipT = Math.max(0, this.flipT - dt);
      }
      if (g) {
        if (this.airZ > 0) g.position.z = (g.position.z || 0) + this.airZ;
        if (this.flipT > 0) {
          const p = 1 - (this.flipT / this.flipDur);
          g.rotation.y = p * Math.PI * 2;
        } else {
          g.rotation.y = 0;
        }
      }
    }
  };

  /* ========================================================================
     5. HitReact100 — DIRECTIONAL HIT-RECOIL, SQUASH-STRETCH & RAGDOLL KILLS
     ======================================================================== */
  const HitReact100 = {
    ragdolls: [],
    onHit(e) {
      if (!e || typeof P === 'undefined') return;
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      e._recT100 = 0.22;
      e._recA100 = ang;
    },
    onKill(e) {
      if (!e || typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined' || this.ragdolls.length >= 6) return;
      // Spawn a stylized spinning 3D cyber-ragdoll core flying away from the slash!
      const T = THREE;
      const ang = (typeof P !== 'undefined') ? Math.atan2(e.y - P.y, e.x - P.x) : Math.random() * Math.PI * 2;
      const m = new T.Mesh(
        new T.OctahedronGeometry((e.r || 16) * 0.65, 0),
        new T.MeshBasicMaterial({ color: e.elite ? 0xffd700 : 0xff2b5e, wireframe: true, transparent: true, opacity: 0.9 })
      );
      m.position.set(e.x, e.y, 18);
      R3.root.add(m);
      this.ragdolls.push({
        m, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340, vz: 260,
        rx: (Math.random() - 0.5) * 18, ry: (Math.random() - 0.5) * 18, life: 0.7
      });
    },
    applyEnemy(eg, e, rd) {
      if (!eg || !e) return;
      if (e._recT100 > 0) {
        e._recT100 = Math.max(0, e._recT100 - Math.min(0.05, rd || 0.016));
        const k = e._recT100 / 0.22;
        eg.rotation.x = Math.sin(e._recA100 || 0) * 0.42 * k;
        eg.rotation.y = Math.cos(e._recA100 || 0) * 0.42 * k;
        const s = 1 + 0.18 * k;
        eg.scale.set(s, s, 1 - 0.16 * k);
        e._recDirty100 = 1;
      } else if (e._recDirty100) {
        e._recDirty100 = 0;
        eg.rotation.x = 0; eg.rotation.y = 0;
        eg.scale.set(1, 1, 1);
      }
    },
    tick(rd) {
      const dt = Math.min(0.05, rd || 0.016);
      for (const r of this.ragdolls) {
        r.life -= dt;
        r.m.position.x += r.vx * dt; r.m.position.y += r.vy * dt;
        r.m.position.z = Math.max(2, r.m.position.z + r.vz * dt);
        r.vz -= 680 * dt;
        r.m.rotation.x += r.rx * dt; r.m.rotation.y += r.ry * dt;
        r.m.material.opacity = Math.max(0, r.life / 0.7);
        if (r.life <= 0) {
          if (r.m.parent) r.m.parent.remove(r.m);
          r.m.geometry.dispose(); r.m.material.dispose();
        }
      }
      this.ragdolls = this.ragdolls.filter(r => r.life > 0);
    }
  };

  /* ========================================================================
     6. BossCinema100 — SUPERHERO LANDING INTRO & CHAIN-EXPLOSION DEATH
     ======================================================================== */
  const BossCinema100 = {
    landedKey: '',
    dyingBoomT: 0,
    tick(rd) {
      if (typeof Boss === 'undefined' || !Boss.cur) {
        this.landedKey = '';
        return;
      }
      const b = Boss.cur, dt = Math.min(0.05, rd || 0.016);
      const key = 'boss' + b.id + (b.lvl || '');

      // 1. Superhero Landing Impact right when boss finishes descending (enter >= 0.96)
      if ((b.enter == null || b.enter >= 0.96) && this.landedKey !== key && !(b.dying > 0)) {
        this.landedKey = key;
        const col = (typeof BOSS_INFO !== 'undefined' && BOSS_INFO[b.id] && BOSS_INFO[b.id].col) || '#ff0844';
        if (typeof shake === 'function') shake(0.9);
        if (typeof FX !== 'undefined') {
          FX.ring(b.x, b.y, (b.r || 42) * 4.2, col, 9);
          FX.ring(b.x, b.y, (b.r || 42) * 2.4, '#ffffff', 5);
          FX.spark(b.x, b.y, col, 32);
        }
        if (typeof Cinema3D89 !== 'undefined') Cinema3D89.flash(b.x, b.y, col, 1100, 0.42);
        if (typeof Aud !== 'undefined' && Aud.sfx) Aud.sfx('boom');
      }

      // 2. Rapid Chain-Explosions across the boss hull during death sequence
      if (b.dying > 0 && b.dying < 1.55) {
        this.dyingBoomT -= dt;
        if (this.dyingBoomT <= 0) {
          this.dyingBoomT = 0.18;
          const ox = (Math.random() - 0.5) * (b.r || 42) * 1.6;
          const oy = (Math.random() - 0.5) * (b.r || 42) * 1.6;
          if (typeof FX !== 'undefined') {
            FX.ring(b.x + ox, b.y + oy, 58, '#ffd700', 5);
            FX.spark(b.x + ox, b.y + oy, '#ff6a00', 14);
          }
          if (typeof shake === 'function') shake(0.45);
          if (typeof Aud !== 'undefined' && Aud.sfx) Aud.sfx('boom');
        }
      }
    }
  };

  /* ========================================================================
     HOOK WIRING — Clean v100.0 Definitive Edition Integration
     ======================================================================== */
  // 1. Human.anim: Stance100 + AnimFlow100 + HeroAir100 + BladeRibbon100
  if (typeof Human !== 'undefined' && Human.anim) {
    const ha100 = Human.anim.bind(Human);
    Human.anim = function (g, o, rd, t) {
      ha100(g, o, rd, t);
      try {
        Stance100.apply(g, o, t);
        if (o && typeof P !== 'undefined' && Math.abs((o.x || 0) - P.x) < 2 && Math.abs((o.y || 0) - P.y) < 2) {
          AnimFlow100.tick(g, o, rd, t);
          HeroAir100.tick(g, rd);
          BladeRibbon100.tick(g);
        }
      } catch (e) {}
    };
  }

  // 2. Hook AirCombat96.trigger so HeroAir100 leaps & somersaults with [F]!
  if (window.__V96 && window.__V96.AirCombat96 && window.__V96.AirCombat96.act) { // (v103: act() is the launcher itself, recorded or replayed)
    const ac100 = window.__V96.AirCombat96.act.bind(window.__V96.AirCombat96);
    window.__V96.AirCombat96.act = function () {
      const wasAir = this.hasAirborne();
      const cdBefore = this.cd;
      const r = ac100();
      if (cdBefore <= 0 && this.cd > 0) {
        if (wasAir) HeroAir100.onHelmBreaker();
        else HeroAir100.onLaunch();
      }
      return r;
    };
  }

  // 3. Hook hitEnemy & killEnemy for HitReact100
  if (typeof hitEnemy === 'function') {
    const he100 = hitEnemy;
    hitEnemy = function (e) {
      const r = he100.apply(this, arguments);
      try { HitReact100.onHit(e); } catch (err) {}
      return r;
    };
  }
  if (typeof killEnemy === 'function') {
    const ke100 = killEnemy;
    killEnemy = function (e) {
      const r = ke100.apply(this, arguments);
      try { HitReact100.onKill(e); } catch (err) {}
      return r;
    };
  }

  // 4. Hook R3.animEnemy & R3.sync for HitReact100 & BossCinema100
  if (typeof R3 !== 'undefined') {
    if (R3.animEnemy) {
      const ae100 = R3.animEnemy.bind(R3);
      R3.animEnemy = function (eg, e, t) {
        const r = ae100(eg, e, t);
        try { HitReact100.applyEnemy(eg, e, 0.016); } catch (err) {}
        return r;
      };
    }
    if (R3.render) {
      const sy100 = R3.render.bind(R3);
      R3.render = function (rd) {
        const r = sy100(rd);
        try {
          HitReact100.tick(rd);
          BossCinema100.tick(rd);
        } catch (err) {}
        return r;
      };
    }
  }

  // 5. Reset BladeRibbon100 cleanly on new run
  if (typeof Director !== 'undefined' && Director.begin) {
    const db100 = Director.begin.bind(Director);
    Director.begin = function () {
      BladeRibbon100.reset();
      HeroAir100.airZ = 0; HeroAir100.airVz = 0; HeroAir100.flipT = 0;
      return db100.apply(this, arguments);
    };
  }
})();



/* --- MODULE 5: v101.0 ACTION MASTERWORK (26+ GAMEPLAY, ANIMATION & DESIGN UPGRADES) --- */
(function () {
  'use strict';

  try {
    if (typeof HE !== 'undefined') Object.assign(HE, {
      "v101.0 — ACTION MASTERWORK: LIVING HERO MOVEMENT, 3D ACTION CAM & 26+ UPGRADES": "v101.0 — מהדורת האקשן: תנועת דמות חיה, מצלמת 3D דינמית ו־26+ שדרוגים",
      "Complete gameplay & animation leap: Fixed R3.render 3D sync awakening all 3D Boss Enrage, Armor Break, Destructible Props & Track Events; New 50° Action 3D Camera with smooth hero tracking, turn banking & slash zoom-punch; Living Hero Locomotion (unthrottled 360° WASD inertia, velocity-synced stride speed, dynamic pitch/roll leaning, independent legs vs. torso/head aim tracking, alive breathing/weight-shift, 4-hit alternating slash combo, Sandevistan 3D ghost silhouettes & landing crouch); Overhead Neon Maglev Gantry Arches, Holographic Sky Billboards, High-Speed Wind Streaks, Flying 3D Crescent Slash Waves, Smart 3D Lock-On Reticle, 3D Ground Aim Ring, Enemy Drop-Pod Spawn Beams, Cinematic Top Boss HP+Armor Bar, Live Blade Rank Glow, Hero Ground Charge Ring & Damage/Parry Vignette.": "קפיצת מדרגה מלאה במשחקיות ובאנימציות: תוקן חיבור R3.render שהעיר לחיים את כל אפקטי התלת־ממד (זעם בוסים, שבירת שריון, אובייקטים הריסים ואירועי מסילה); מצלמת אקשן 3D חדשה ב־50° עם מעקב חלק, הטיית פנייה וזום־פאנץ׳; תנועת גיבור חיה ולא סטטית (WASD חלק ב־360° עם אינרציה, קצב צעדים מסונכרן מהירות, הטיית גוף בפניות, הפרדת רגליים מול פלג גוף עליון/ראש לכיוון המטרה, נשימה והעברת משקל בעמידה, קומבו 4 מכות מתחלפות, צלליות Sandevistan תלת־ממדיות וכפיפת נחיתה); קשתות מגלב זוהרות, שלטי הולוגרמה ענקיים, פסי רוח ומהירות, גלי חיתוך 3D מעופפים, נעילת מטרה חכמה, כוונת קרקע 3D, אלומות נחיתה לאויבים, מד בוס קולנועי משולב שריון, הילת להב לפי דירוג וטבעת אנרגיה מתחת לגיבור.",
      "Action 3D Camera": "מצלמת אקשן 3D",
      "ACTION 3D": "אקשן 3D",
      "CLASSIC 3D": "קלאסית 3D",
      "ARMOR": "שריון",
      "EXPOSED 1.6x!": "ליבה חשופה 1.6x!",
      "PHASE": "שלב"
    });
  } catch (e) {}

  const S101 = {
    on(k, d) {
      try {
        const s = Store && Store.data && Store.data.settings;
        return (!s || s[k] == null) ? (d == null ? true : !!d) : !!s[k];
      } catch (e) { return true; }
    },
    isHe() { return typeof LANG !== 'undefined' && LANG.id === 'he'; },
    L(s) { return typeof lt === 'function' ? lt(s) : s; }
  };

  function angWrap(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  /* ========================================================================
     A. LivingHero101 — TRUE NON-STATIC, PHYSICALLY ALIVE CHARACTER MOVEMENT
        (Upgrades #1–#8: 360° WASD Inertia, Velocity-Synced Stride, Pitch/Roll
         Turn Banking, Independent Torso/Head Aim Tracking, Alive Breathing &
         Weight-Shift, 4-Hit Alternating Slash Combo, 3D Sandevistan Ghosts,
         Footstep Neon Sparks & Landing Crouch Compression)
     ======================================================================== */
  const LivingHero101 = {
    locVx: 0, locVy: 0,
    smoothYaw: -Math.PI / 2,
    leanPitch: 0, leanRoll: 0,
    torsoTwist: 0, headTwist: 0,
    comboStep: 0, comboTimer: 0, slashAnimT: 0,
    landSquash: 0, wasAir: false,
    stepDist: 0, stepFoot: 1,
    ghostTimer: 0, ghosts: [],

    reset() {
      this.locVx = 0; this.locVy = 0;
      this.leanPitch = 0; this.leanRoll = 0;
      this.torsoTwist = 0; this.headTwist = 0;
      this.comboStep = 0; this.comboTimer = 0; this.slashAnimT = 0;
      this.landSquash = 0; this.wasAir = false;
      this.stepDist = 0;
      for (const gh of this.ghosts) {
        if (gh.m && gh.m.parent) gh.m.parent.remove(gh.m);
        if (gh.m) { gh.m.geometry.dispose(); gh.m.material.dispose(); }
      }
      this.ghosts.length = 0;
    },

    // Upgrade #1: Unthrottled 360° WASD Locomotion with crisp acceleration & counter-strafe
    stepLocomotion(dt) {
      if (typeof G === 'undefined' || G.state !== 'PLAY' || !simV(103) || G.freeze > 0 || typeof P === 'undefined') return;
      if (typeof PCMaster90 === 'undefined') return;
      const k = PCMaster90.mask98; // (v103: the recorded WASD mask, not the live keys, so a replay walks the same way)
      const mx = (k & 8 ? 1 : 0) - (k & 2 ? 1 : 0);
      const my = (k & 4 ? 1 : 0) - (k & 1 ? 1 : 0);
      const dashing = P.dashT > 0.03;

      if (!dashing && (mx || my)) {
        const len = Math.hypot(mx, my) || 1;
        const nx = mx / len, ny = my / len;
        const topSpd = (G.odT > 0 ? 470 : 375) * (typeof In !== 'undefined' && In.on ? 0.58 : 1);
        const accel = 16;
        const k = 1 - Math.exp(-accel * dt);
        this.locVx += (nx * topSpd - this.locVx) * k;
        this.locVy += (ny * topSpd - this.locVy) * k;

        P.x = clamp(P.x + this.locVx * dt, (V.L || 40) + 16, (V.R || 380) - 16);
        P.y = clamp(P.y + this.locVy * dt, 40, (V.VH || 760) - 44);
        const spd = Math.hypot(this.locVx, this.locVy);
        P.spd = Math.max(P.spd || 0, spd);
        P.mvA = Math.atan2(this.locVy, this.locVx);
        P.walkPh = (P.walkPh || 0) + spd * dt * 0.085;

        // Upgrade #8: Rhythmic boot sparks on maglev steel roof
        this.stepDist += spd * dt;
        if (this.stepDist > 52) {
          this.stepDist = 0;
          this.stepFoot *= -1;
          if (typeof FX !== 'undefined') {
            const perp = P.mvA + Math.PI * 0.5 * this.stepFoot;
            FX.spark(P.x + Math.cos(perp) * 7, P.y + Math.sin(perp) * 7, G.odT > 0 ? '#ffd700' : (P.ca || '#00f2fe'), 2, 0.28);
          }
        }
      } else {
        const decel = Math.exp(-14 * dt);
        this.locVx *= decel;
        this.locVy *= decel;
      }
    },

    onSlash(a) {
      this.comboStep = (this.comboStep + 1) % 4;
      this.comboTimer = 1.15;
      this.slashAnimT = 0.28;
      this.smoothYaw = a;
    },

    // Upgrade #7: 3D Sandevistan translucent afterimage silhouettes during dash & Overdrive
    spawnGhost(heroG) {
      if (typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined' || !heroG || this.ghosts.length >= 6) return;
      const T = THREE;
      const col = (typeof G !== 'undefined' && G.odT > 0) ? 0xffd700 : new T.Color((typeof P !== 'undefined' && P.ca) || '#00f2fe');
      const geo = new T.ConeGeometry(10, 42, 6);
      geo.rotateX(Math.PI / 2);
      const mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42, wireframe: false, blending: T.AdditiveBlending, depthWrite: false });
      const m = new T.Mesh(geo, mat);
      m.position.set(heroG.position.x, heroG.position.y, (heroG.position.z || 0) + 22);
      m.rotation.z = heroG.rotation.z;
      m.scale.set(0.95, 0.65, 1);
      R3.root.add(m);
      this.ghosts.push({ m, life: 0.28, maxL: 0.28 });
    },

    tickGhosts(rd) {
      const dt = Math.min(0.05, rd || 0.016);
      for (const gh of this.ghosts) {
        gh.life -= dt;
        const k = Math.max(0, gh.life / gh.maxL);
        gh.m.material.opacity = 0.44 * k;
        gh.m.scale.setScalar(0.85 + (1 - k) * 0.22);
        if (gh.life <= 0) {
          if (gh.m.parent) gh.m.parent.remove(gh.m);
          gh.m.geometry.dispose(); gh.m.material.dispose();
        }
      }
      this.ghosts = this.ghosts.filter(gh => gh.life > 0);
    },

    applyToHero(g, o, rd, t) {
      if (!g || !g.human || !g.human.r || !o) return;
      const dt = Math.min(0.05, rd || 0.016);
      const B = g.human.B || {};
      const r = g.human.r;
      const dash = !!o.dashing;
      const vx = dash ? (P.vx || 0) : (Math.abs(this.locVx) > 8 ? this.locVx : (P.vx || 0));
      const vy = dash ? (P.vy || 0) : (Math.abs(this.locVy) > 8 ? this.locVy : (P.vy || 0));
      const realSpd = Math.hypot(vx, vy);
      const moving = realSpd > 24;

      // Upgrade #2: Velocity-Synced Stride Playback (zero sliding or frozen walk!)
      const clipName = dash || realSpd > 195 ? 'run' : moving ? 'walk' : 'idle';
      if (typeof Models !== 'undefined' && typeof Human !== 'undefined') {
        Models.play(r, Human.clip(r, clipName), 0.14);
        const speedMult = dash ? 1.85 : moving ? clamp(realSpd / 240, 0.85, 1.75) : 1.0;
        r.mixer.update(dt * Math.max(0, speedMult - 1.0)); // top-up beyond base Human.anim update
      }

      // Compute desired leg yaw (movement direction when running, aim direction when idle/dashing)
      let aimAng = o.face || 0;
      if (typeof PC !== 'undefined' && PC.mouseOn() && typeof P !== 'undefined') {
        aimAng = Math.atan2(PC.wy() - P.y, PC.wx() - P.x);
      } else if (LockOn101.target && typeof P !== 'undefined') {
        aimAng = Math.atan2(LockOn101.target.y - P.y, LockOn101.target.x - P.x);
      }
      const legTarget = dash ? (P.ang || aimAng) : moving ? Math.atan2(vy, vx) : aimAng;
      const yawDiff = angWrap(legTarget - this.smoothYaw);
      this.smoothYaw = angWrap(this.smoothYaw + yawDiff * (1 - Math.exp(-(dash ? 26 : 15) * dt)));
      g.rotation.z = this.smoothYaw;

      // Upgrade #3: Dynamic Sprint Pitch Lean + Sharp-Turn Roll Banking!
      const wantPitch = dash ? 0.42 : moving ? clamp(realSpd / 400, 0, 1) * 0.26 : 0;
      const wantRoll = clamp(yawDiff * (moving ? 0.55 : 0.18), -0.32, 0.32);
      const kL = 1 - Math.exp(-12 * dt);
      this.leanPitch += (wantPitch - this.leanPitch) * kL;
      this.leanRoll += (wantRoll - this.leanRoll) * kL;

      // Upgrade #4: Independent Upper-Body Aim Tracking (Torso & Head track target while legs run!)
      const relAim = clamp(angWrap(aimAng - this.smoothYaw), -1.05, 1.05);
      this.torsoTwist += (relAim * 0.52 - this.torsoTwist) * kL;
      this.headTwist += (relAim * 0.42 - this.headTwist) * kL;

      if (B.spine) {
        B.spine.rotation.x += this.leanPitch;
        B.spine.rotation.z += this.leanRoll;
      }
      if (B.spine2) B.spine2.rotation.y += this.torsoTwist;
      if (B.head) B.head.rotation.y += this.headTwist;

      // Upgrade #5: Alive Idle Breathing, Hip Weight-Shift & Alert Head Scan
      if (!moving && !dash) {
        const breath = Math.sin(t * 2.9);
        const shift = Math.sin(t * 1.35);
        if (B.hips) {
          B.hips.position.y += breath * 0.85;
          B.hips.rotation.z += shift * 0.045;
        }
        if (B.spine2) B.spine2.rotation.x += breath * 0.045;
        if (B.head) B.head.rotation.y += Math.sin(t * 0.95) * 0.11;
      }

      // Upgrade #6: 4-Hit Alternating 3D Slash Combo Choreography!
      if (this.comboTimer > 0) this.comboTimer -= dt; else this.comboStep = 0;
      if (this.slashAnimT > 0) {
        this.slashAnimT = Math.max(0, this.slashAnimT - dt);
        const p = 1 - (this.slashAnimT / 0.28);
        const s = Math.sin(p * Math.PI);
        if (this.comboStep === 1 && B.spine2 && B.rArm) {
          // Forehand diagonal cut
          B.spine2.rotation.y += 0.72 * s;
          B.rArm.rotation.x -= 0.85 * s;
        } else if (this.comboStep === 2 && B.spine2 && B.rArm) {
          // Reverse backhand sweep
          B.spine2.rotation.y -= 0.88 * s;
          B.rArm.rotation.z += 0.95 * s;
        } else if (this.comboStep === 3 && B.spine2 && B.rArm) {
          // Low rising dragon fang
          B.spine2.rotation.x -= 0.35 * s;
          B.rArm.rotation.x += 1.05 * s;
        } else if (this.comboStep === 0) {
          // 360° Cyclone Finisher Spin!
          g.rotation.z = this.smoothYaw + p * Math.PI * 2;
        }
      }

      // Upgrade #8b: Landing Crouch Squash after Air Juggle / Helm Breaker!
      const inAir = (g.position.z || 0) > 4;
      if (this.wasAir && !inAir) {
        this.landSquash = 0.24;
        if (typeof FX !== 'undefined' && typeof P !== 'undefined') FX.ring(P.x, P.y, 46, P.ca || '#00f2fe', 4);
      }
      this.wasAir = inAir;
      if (this.landSquash > 0) {
        this.landSquash = Math.max(0, this.landSquash - dt);
        const sq = Math.sin((this.landSquash / 0.24) * Math.PI);
        g.scale.set(1 + 0.14 * sq, 1 + 0.14 * sq, 1 - 0.22 * sq);
      } else {
        g.scale.set(1, 1, 1);
      }

      // Upgrade #7b: Periodic Sandevistan 3D Ghost during Dash or Overdrive
      if (dash || (typeof G !== 'undefined' && G.odT > 0 && realSpd > 140)) {
        this.ghostTimer -= dt;
        if (this.ghostTimer <= 0) {
          this.ghostTimer = dash ? 0.045 : 0.095;
          this.spawnGhost(g);
        }
      }

      // Upgrade #21: Live Weapon Rank Energy Glow & Overdrive Blaze
      if (g.bladeMat && g.bladeMat.emissiveIntensity != null) {
        const rk = (typeof G !== 'undefined' && G.styleRk) | 0;
        const od = typeof G !== 'undefined' && G.odT > 0;
        g.bladeMat.emissiveIntensity = od ? (4.0 + Math.sin(t * 22) * 0.8) : (1.8 + rk * 0.35);
      }
    }
  };

  /* ========================================================================
     B. ActionCam101 — PREVIEW-STYLE 50° ACTION 3D CAMERA (100% ALIGNED!)
        Drives native GL3D.cam + GL3D.setView so 2D/3D/mouse stay pixel-locked!
     ======================================================================== */
  const ActionCam101 = {
    curX: 210, curY: 380, curZ: 1.0, curTh: 0.698, curYaw: 0, punchZ: 0,
    onSlash() { this.punchZ = Math.min(0.11, this.punchZ + 0.06); },
    apply() {
      if (!S101.on('actionCam101', true) || typeof GL3D === 'undefined' || typeof G === 'undefined' || G.state !== 'PLAY' || typeof P === 'undefined' || (typeof CALM !== 'undefined' && CALM)) return;
      if (G.mode === 'puzzle') return;

      const dt = 0.016;
      const k = 1 - Math.exp(-7.5 * dt);
      this.punchZ = Math.max(0, this.punchZ - dt * 0.42);

      // Dynamic 50° perspective tilt + subtle side-banking when strafing/dashing
      const wantTh = 50 * Math.PI / 180;
      const latV = clamp((P.vx || LivingHero101.locVx || 0) / 800, -1, 1);
      const wantYaw = -latV * 0.036;
      this.curTh += (wantTh - this.curTh) * k;
      this.curYaw += (wantYaw - this.curYaw) * k;
      GL3D.setView(this.curTh, this.curYaw);

      // Smooth hero-following zoom (1.20x base, 1.12x during boss for tactical overview, +slash punch!)
      const hasBoss = typeof Boss !== 'undefined' && !!Boss.cur;
      const wantZ = (hasBoss ? 1.11 : 1.20) + (G.odT > 0 ? 0.05 : 0) + this.punchZ;
      const C = GL3D.cam;
      this.curZ += (wantZ - this.curZ) * k;
      const finalZ = Math.max(C.z || 1, this.curZ);

      // Track hero + gentle mouse lookahead, safely clamped inside the roof arena
      let lx = 0, ly = 0;
      if (typeof PC !== 'undefined' && PC.mouseOn()) {
        lx = clamp((PC.wx() - P.x) * 0.12, -36, 36);
        ly = clamp((PC.wy() - P.y) * 0.12, -40, 40);
      }
      const tx = P.x * 0.72 + (V.CX || 210) * 0.28 + lx;
      const ty = P.y * 0.68 + ((V.VH || 760) * 0.5) * 0.32 + ly;
      this.curX += (tx - this.curX) * k;
      this.curY += (ty - this.curY) * k;

      const hw = (V.VW || 420) / (2 * finalZ);
      const hh = (V.VH || 760) / (2 * finalZ);
      const ox = (typeof CAM !== 'undefined' ? CAM.ox : 0) || 0;
      const oy = (typeof CAM !== 'undefined' ? CAM.oy : 0) || 0;
      C.x = clamp(this.curX, hw * 0.55, (V.VW || 420) - hw * 0.55) - ox;
      C.y = clamp(this.curY, hh * 0.55, (V.VH || 760) - hh * 0.55) - oy;
      C.z = finalZ;
    }
  };

  /* ========================================================================
     C. WorldDesign101 — OVERHEAD NEON MAGLEV ARCHES, SPEED STREAKS,
        HOLOGRAPHIC SKY BILLBOARDS, ROOF ENERGY RAILS & OVERDRIVE EMBERS
        (Upgrades #9–#14)
     ======================================================================== */
  const WorldDesign101 = {
    built: false,
    arches: [], streaks: [], billboards: [], rails: [], embers: [],
    railMat: null, archGlowMat: null,

    ensure() {
      if (this.built || typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined') return;
      this.built = true;
      const T = THREE;
      const g = new T.Group();
      R3.root.add(g);

      const steelMat = new T.MeshStandardMaterial({ color: 0x10172c, metalness: 0.85, roughness: 0.26 });
      this.archGlowMat = new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.85 });
      this.railMat = new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.9 });

      // Upgrade #9: 6 Overhead Rushing Neon Maglev Gantry Arches
      for (let i = 0; i < 6; i++) {
        const ag = new T.Group();
        const L = (V.L || 40) - 24, Rr = (V.R || 380) + 24, CX = (L + Rr) * 0.5, span = Rr - L;
        for (const s of [-1, 1]) {
          const post = new T.Mesh(new T.BoxGeometry(10, 12, 165), steelMat);
          post.position.set(s * (span * 0.5), 0, 82);
          ag.add(post);
          const strip = new T.Mesh(new T.BoxGeometry(3.2, 14, 150), this.archGlowMat);
          strip.position.set(s * (span * 0.5 - 5), 0, 82);
          ag.add(strip);
        }
        const beam = new T.Mesh(new T.BoxGeometry(span + 16, 12, 10), steelMat);
        beam.position.set(0, 0, 165); ag.add(beam);
        const topGlow = new T.Mesh(new T.BoxGeometry(span - 14, 14, 4), this.archGlowMat);
        topGlow.position.set(0, 0, 159); ag.add(topGlow);
        ag.position.set(CX, -900 + i * 520, 0);
        g.add(ag);
        this.arches.push(ag);
      }

      // Upgrade #10: Luminous Dual Roof Edge Energy Rails
      for (const s of [-1, 1]) {
        const rail = new T.Mesh(new T.BoxGeometry(4.5, 1100, 4.5), this.railMat);
        rail.position.set((V.CX || 210) + s * ((V.R - V.L) * 0.5 + 4), (V.VH || 760) * 0.5, 4);
        g.add(rail);
        this.rails.push({ m: rail, s });
      }

      // Upgrade #11: 24 High-Speed 3D Maglev Wind & Neon Streaks
      const stGeo = new T.BoxGeometry(2.2, 72, 2.2);
      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const m = new T.Mesh(stGeo, new T.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xff4fd8 : 0x00f2fe,
          transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false
        }));
        m.position.set((V.CX || 210) + side * (200 + Math.random() * 140), -600 + Math.random() * 2000, 18 + Math.random() * 110);
        g.add(m);
        this.streaks.push({ m, side, off: 200 + Math.random() * 140, spd: 1.1 + Math.random() * 0.9 });
      }

      // Upgrade #12: Floating Holographic Neo-Edo Sky Billboards
      const bbCols = [0x00f2fe, 0xff2bd6, 0xffd700, 0x00ff88];
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const bg = new T.Group();
        const col = bbCols[i % bbCols.length];
        const pane = new T.Mesh(new T.BoxGeometry(6, 130, 88), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false }));
        const frame = new T.Mesh(new T.BoxGeometry(7, 134, 92), new T.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.65 }));
        bg.add(pane); bg.add(frame);
        bg.position.set((V.CX || 210) + side * 340, -1000 + i * 560, 75 + (i % 3) * 35);
        g.add(bg);
        this.billboards.push({ m: bg, side });
      }

      // Upgrade #14: 14 Rising Overdrive Golden Energy Embers
      const emGeo = new T.OctahedronGeometry(3.4, 0);
      const emMat = new T.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 14; i++) {
        const em = new T.Mesh(emGeo, emMat);
        em.visible = false;
        g.add(em);
        this.embers.push({ m: em, ang: (i / 14) * Math.PI * 2, rad: 18 + (i % 4) * 11, z: Math.random() * 60 });
      }
    },

    tick(rd, t) {
      this.ensure();
      if (!this.built) return;
      const dt = Math.min(0.05, rd || 0.016);
      const play = typeof G !== 'undefined' && G.state === 'PLAY';
      const od = play && G.odT > 0;
      const dash = play && typeof P !== 'undefined' && P.dashT > 0;
      const boss = play && typeof Boss !== 'undefined' && !!Boss.cur;
      const spdMul = play ? (od ? 2.4 : dash ? 1.85 : 1.0) : 0.35;
      const CX = typeof V !== 'undefined' ? ((V.L + V.R) * 0.5) : 210;
      const halfW = typeof V !== 'undefined' ? ((V.R - V.L) * 0.5) : 170;

      // Dynamic neon theme tinting (Gold in Overdrive, Crimson/Magenta in Boss, Cyan default)
      const targetHex = od ? 0xffd700 : boss ? 0xff2bd6 : 0x00f2fe;
      if (this.railMat) this.railMat.color.lerp(new THREE.Color(targetHex), Math.min(1, dt * 6));
      if (this.archGlowMat) this.archGlowMat.color.lerp(new THREE.Color(targetHex), Math.min(1, dt * 6));

      // Scroll overhead neon maglev gantry arches
      const archSpd = 760 * spdMul;
      for (const a of this.arches) {
        a.position.x = CX;
        a.position.y += archSpd * dt;
        if (a.position.y > 1600) a.position.y -= 3120;
      }

      // Align dual glowing roof edge rails
      for (const r of this.rails) {
        r.m.position.x = CX + r.s * (halfW + 4);
      }

      // Scroll high-speed 3D wind/neon streaks
      const stSpd = 1450 * spdMul;
      for (const s of this.streaks) {
        s.m.position.x = CX + s.side * (halfW + 24 + (s.off - 200));
        s.m.position.y += stSpd * s.spd * dt;
        s.m.scale.y = od ? 2.1 : dash ? 1.6 : 1.0;
        if (s.m.position.y > 1200) s.m.position.y -= 2000;
      }

      // Scroll holographic Neo-Edo sky billboards
      for (const bb of this.billboards) {
        bb.m.position.x = CX + bb.side * (halfW + 170);
        bb.m.position.y += 340 * spdMul * dt;
        bb.m.position.z = 80 + Math.sin(t * 2 + bb.side) * 10;
        if (bb.m.position.y > 1700) bb.m.position.y -= 3360;
      }

      // Upgrade #13: Calibrated UnrealBloom glow & rim lighting
      if (typeof R3 !== 'undefined' && R3.bloom && !(window.__V96 && window.__V96.FinisherCam96 && window.__V96.FinisherCam96.t > 0)) {
        R3.bloom.strength = od ? 0.72 : 0.56;
      }

      // Upgrade #14: Rising golden embers around hero during Overdrive
      for (const em of this.embers) {
        em.m.visible = od && typeof P !== 'undefined';
        if (em.m.visible) {
          em.ang += dt * 4.5;
          em.z = (em.z + dt * 95) % 72;
          em.m.position.set(P.x + Math.cos(em.ang) * em.rad, P.y + Math.sin(em.ang) * em.rad, em.z);
          em.m.rotation.z = t * 8;
        }
      }
    }
  };

  /* ========================================================================
     D. CombatJuice101 — 3D CRESCENT SLASH WAVES, SMART LOCK-ON DIAMOND,
        GROUND CURSOR AIM RING, ENEMY DROP-POD BEAMS & IMPACT SHOCKWAVES
        (Upgrades #15–#19, #22–#25)
     ======================================================================== */
  const LockOn101 = {
    target: null,
    mesh: null,
    aimRing: null,
    heroRing: null,
    slashWaves: [],
    beams: [],
    shocks: [],
    seenEn: new Set(),

    ensure() {
      if (this.mesh || typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined') return;
      const T = THREE;
      // Upgrade #16: Smart 3D rotating lock-on diamond
      const lg = new T.Group();
      const d1 = new T.Mesh(new T.TorusGeometry(20, 1.8, 6, 4), new T.MeshBasicMaterial({ color: 0xff0844, transparent: true, opacity: 0.9 }));
      const d2 = new T.Mesh(new T.TorusGeometry(27, 1.0, 6, 24), new T.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.55 }));
      lg.add(d1); lg.add(d2); lg.visible = false;
      R3.root.add(lg);
      this.mesh = lg;

      // Upgrade #17: Glowing 3D Ground Cursor Aim Ring
      const ag = new T.Group();
      const a1 = new T.Mesh(new T.TorusGeometry(15, 1.3, 6, 24), new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.72 }));
      const a2 = new T.Mesh(new T.TorusGeometry(6, 1.0, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
      ag.add(a1); ag.add(a2); ag.visible = false;
      R3.root.add(ag);
      this.aimRing = ag;

      // Upgrade #23: Hero Ground Energy / Dash Charge Ring
      const hg = new T.Group();
      const h1 = new T.Mesh(new T.TorusGeometry(22, 1.4, 6, 28), new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.55 }));
      hg.add(h1); hg._mat = h1.material; hg.visible = false;
      R3.root.add(hg);
      this.heroRing = hg;
    },

    // Upgrade #15: Flying 3D Crescent Slash Wave on every slash!
    spawnSlashWave(x, y, ang) {
      if (typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined' || this.slashWaves.length >= 8) return;
      const T = THREE;
      const od = typeof G !== 'undefined' && G.odT > 0;
      const col = od ? 0xffd700 : new T.Color((typeof P !== 'undefined' && P.ca) || '#00f2fe');
      const wg = new T.Group();
      const arc = new T.Mesh(
        new T.TorusGeometry(28, od ? 4.2 : 2.8, 6, 18, Math.PI * 0.88),
        new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false })
      );
      arc.rotation.z = -Math.PI * 0.44;
      const core = new T.Mesh(
        new T.TorusGeometry(28, 1.2, 6, 16, Math.PI * 0.78),
        new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false })
      );
      core.rotation.z = -Math.PI * 0.39;
      wg.add(arc); wg.add(core);
      wg.position.set(x, y, 22);
      wg.rotation.z = ang;
      R3.root.add(wg);
      this.slashWaves.push({ g: wg, vx: Math.cos(ang) * 760, vy: Math.sin(ang) * 760, life: 0.28, maxL: 0.28, m1: arc.material, m2: core.material });
    },

    // Upgrade #18: Enemy Drop-Pod Holographic Spawn Beam
    spawnDropBeam(x, y, elite) {
      if (typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined' || this.beams.length >= 10) return;
      const T = THREE;
      const m = new T.Mesh(
        new T.CylinderGeometry(elite ? 18 : 11, elite ? 24 : 15, 220, 12, 1, true),
        new T.MeshBasicMaterial({ color: elite ? 0xffd700 : 0xff2b5e, transparent: true, opacity: 0.55, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })
      );
      m.rotation.x = Math.PI / 2;
      m.position.set(x, y, 110);
      R3.root.add(m);
      this.beams.push({ m, life: 0.34, maxL: 0.34 });
    },

    // Upgrade #25: 3D Expanding Impact Shockwave Ring (Crit / Parry / Kill)
    spawnShock(x, y, col, maxR) {
      if (typeof R3 === 'undefined' || !R3.ok || !R3.root || typeof THREE === 'undefined' || this.shocks.length >= 8) return;
      const T = THREE;
      const m = new T.Mesh(
        new T.TorusGeometry(14, 2.2, 6, 24),
        new T.MeshBasicMaterial({ color: new T.Color(col || '#00f2fe'), transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false })
      );
      m.position.set(x, y, 12);
      R3.root.add(m);
      this.shocks.push({ m, life: 0.32, maxL: 0.32, maxScale: (maxR || 75) / 14 });
    },

    tick(rd, t) {
      this.ensure();
      const dt = Math.min(0.05, rd || 0.016);
      const play = typeof G !== 'undefined' && G.state === 'PLAY' && typeof P !== 'undefined';

      // Update Lock-On Target nearest to mouse cursor (or player on touch)
      this.target = null;
      if (play && typeof EN !== 'undefined') {
        const refX = (typeof PC !== 'undefined' && PC.mouseOn()) ? PC.wx() : P.x;
        const refY = (typeof PC !== 'undefined' && PC.mouseOn()) ? PC.wy() : P.y;
        let bestD = 210;
        for (let i = 0; i < EN.n; i++) {
          const e = EN.a[i];
          if (!e || !e.alive) continue;
          // Upgrade #18: Detect newly spawned enemies -> Drop-Pod Beam!
          if (!this.seenEn.has(e.uid)) {
            this.seenEn.add(e.uid);
            if (this.seenEn.size > 240) this.seenEn.clear();
            this.spawnDropBeam(e.x, e.y, !!e.elite);
          }
          const d = Math.hypot(e.x - refX, e.y - refY);
          if (d < bestD) { bestD = d; this.target = e; }
        }
        if (!this.target && typeof Boss !== 'undefined' && Boss.cur && !(Boss.cur.dying > 0)) {
          if (Math.hypot(Boss.cur.x - refX, Boss.cur.y - refY) < 250) this.target = Boss.cur;
        }
      }

      if (this.mesh) {
        this.mesh.visible = !!(play && this.target);
        if (this.target) {
          this.mesh.position.set(this.target.x, this.target.y, 4);
          this.mesh.rotation.z = t * 4.2;
          const sc = ((this.target.r || 18) / 18) * (1 + Math.sin(t * 14) * 0.08);
          this.mesh.scale.setScalar(sc);
        }
      }

      if (this.aimRing) {
        const showAim = play && typeof PC !== 'undefined' && PC.mouseOn();
        this.aimRing.visible = showAim;
        if (showAim) {
          this.aimRing.position.set(PC.wx(), PC.wy(), 3);
          this.aimRing.rotation.z = -t * 3.2;
          this.aimRing.scale.setScalar(P.ch > 0 ? 1.0 : 0.72);
        }
      }

      if (this.heroRing) {
        this.heroRing.visible = play;
        if (play) {
          this.heroRing.position.set(P.x, P.y, 2.5);
          this.heroRing.rotation.z = t * (G.odT > 0 ? 6 : 1.8);
          const col = G.odT > 0 ? 0xffd700 : P.ch <= 0 ? 0xff3b5c : (P.ca || '#00f2fe');
          this.heroRing._mat.color.set(col);
          this.heroRing.scale.setScalar(0.95 + (P.ch / Math.max(1, P.maxCh || 3)) * 0.22);
        }
      }

      // Tick flying 3D Slash Waves
      for (const sw of this.slashWaves) {
        sw.life -= dt;
        const k = Math.max(0, sw.life / sw.maxL);
        sw.g.position.x += sw.vx * dt; sw.g.position.y += sw.vy * dt;
        const sc = 1 + (1 - k) * 0.95;
        sw.g.scale.set(sc, sc, 1);
        sw.m1.opacity = 0.92 * k; sw.m2.opacity = 0.95 * k;
        if (sw.life <= 0) {
          if (sw.g.parent) sw.g.parent.remove(sw.g);
          sw.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        }
      }
      this.slashWaves = this.slashWaves.filter(sw => sw.life > 0);

      // Tick Drop-Pod Beams
      for (const b of this.beams) {
        b.life -= dt;
        const k = Math.max(0, b.life / b.maxL);
        b.m.material.opacity = 0.55 * k;
        b.m.scale.set(0.35 + k * 0.65, 1, 0.35 + k * 0.65);
        if (b.life <= 0) {
          if (b.m.parent) b.m.parent.remove(b.m);
          b.m.geometry.dispose(); b.m.material.dispose();
        }
      }
      this.beams = this.beams.filter(b => b.life > 0);

      // Tick 3D Impact Shockwaves
      for (const sh of this.shocks) {
        sh.life -= dt;
        const p = 1 - Math.max(0, sh.life / sh.maxL);
        // v109: the ring grows, its line stays thin (scaled as a whole the tube grew with it: from the chase camera a fat
        // white crescent that covered the hero)
        const R = 14 * (1 + p * (sh.maxScale - 1)), q = Math.round(R);
        if (q !== sh.q) { sh.q = q; sh.m.geometry.dispose(); sh.m.geometry = new THREE.TorusGeometry(q, 2.2 * (1 - p * .5), 4, 40); }
        sh.m.material.opacity = 0.9 * (1 - p);
        if (sh.life <= 0) {
          if (sh.m.parent) sh.m.parent.remove(sh.m);
          sh.m.geometry.dispose(); sh.m.material.dispose();
        }
      }
      this.shocks = this.shocks.filter(sh => sh.life > 0);
    }
  };

  /* ========================================================================
     E. BossHud101 & Vig101 — CINEMATIC TOP BOSS HP+ARMOR BAR & COMBAT VIGNETTE
        (Upgrades #20 & #24)
     ======================================================================== */
  const BossHud101 = {
    el: null, nmEl: null, phEl: null, hpFill: null, hpLag: null, armLbl: null, armFill: null,
    vigEl: null, vigT: 0, vigCol: 'rgba(255,8,68,.55)',
    ensure() {
      if (!this.el) {
        const d = document.createElement('div');
        d.id = 'boss-hud101';
        d.innerHTML =
          '<div class="bh101-top"><span class="bh101-nm"></span><span class="bh101-ph"></span></div>' +
          '<div class="bh101-hp-bg"><div class="bh101-hp-lag"></div><div class="bh101-hp-fill"></div></div>' +
          '<div class="bh101-arm-row"><span class="bh101-arm-lbl"></span><div class="bh101-arm-bg"><div class="bh101-arm-fill"></div></div></div>';
        document.body.appendChild(d);
        this.el = d;
        this.nmEl = d.querySelector('.bh101-nm');
        this.phEl = d.querySelector('.bh101-ph');
        this.hpFill = d.querySelector('.bh101-hp-fill');
        this.hpLag = d.querySelector('.bh101-hp-lag');
        this.armLbl = d.querySelector('.bh101-arm-lbl');
        this.armFill = d.querySelector('.bh101-arm-fill');
      }
      if (!this.vigEl) {
        const v = document.createElement('div');
        v.id = 'vig101';
        document.body.appendChild(v);
        this.vigEl = v;
      }
    },
    flashVig(col, dur) {
      this.ensure();
      this.vigCol = col;
      this.vigT = Math.max(this.vigT, dur || 0.35);
    },
    tick(rd) {
      this.ensure();
      const dt = Math.min(0.05, rd || 0.016);
      const play = typeof G !== 'undefined' && G.state === 'PLAY' && !G.photo;
      const b = play && typeof Boss !== 'undefined' ? Boss.cur : null;
      const show = !!(b && !(b.dying > 0));
      this.el.style.display = show ? 'block' : 'none';

      if (show) {
        const info = (typeof BOSS_INFO !== 'undefined' && BOSS_INFO[b.id]) || { name: b.id };
        const hpPct = clamp((b.hp / Math.max(1, b.mhp)) * 100, 0, 100);
        const ph = Math.max(b.ph || 1, hpPct <= 32 ? 3 : hpPct <= 62 ? 2 : 1);
        this.nmEl.textContent = S101.L(info.name || b.id).toUpperCase();
        this.phEl.textContent = S101.L('PHASE') + ' ' + ph + '/3';
        this.hpFill.style.width = hpPct.toFixed(1) + '%';
        this.hpLag.style.width = hpPct.toFixed(1) + '%';

        const ab = window.__V96 && window.__V96.ArmorBreak96;
        const broken = ab && ab.breakTimer > 0;
        this.el.classList.toggle('broken', !!broken);
        if (broken) {
          this.armLbl.textContent = '💥 ' + S101.L('EXPOSED 1.6x!');
          this.armFill.style.width = clamp((ab.breakTimer / 10) * 100, 0, 100).toFixed(1) + '%';
          this.armFill.style.background = 'linear-gradient(90deg, #ff0844, #ffd700)';
        } else {
          const alivePlates = ab && ab.plates ? ab.plates.filter(p => p.alive).length : 4;
          const totalPlates = ab && ab.plates && ab.plates.length ? ab.plates.length : 4;
          this.armLbl.textContent = '🛡 ' + S101.L('ARMOR') + ' ' + alivePlates + '/' + totalPlates;
          this.armFill.style.width = ((alivePlates / Math.max(1, totalPlates)) * 100).toFixed(1) + '%';
          this.armFill.style.background = 'linear-gradient(90deg, #ffb020, #ffd700)';
        }
      }

      // Upgrade #24: Damage / Parry Flash + Low-HP Heartbeat Vignette
      if (this.vigT > 0) this.vigT = Math.max(0, this.vigT - dt);
      const lowHp = play && typeof P !== 'undefined' && P.hp === 1;
      if (this.vigT > 0) {
        this.vigEl.style.background = 'radial-gradient(circle at 50% 50%, transparent 52%, ' + this.vigCol + ' 100%)';
        this.vigEl.style.opacity = Math.min(1, this.vigT * 2.5).toFixed(2);
      } else if (lowHp) {
        const beat = 0.22 + 0.18 * Math.abs(Math.sin(performance.now() * 0.0045));
        this.vigEl.style.background = 'radial-gradient(circle at 50% 50%, transparent 56%, rgba(255,8,68,.52) 100%)';
        this.vigEl.style.opacity = beat.toFixed(2);
      } else {
        this.vigEl.style.opacity = '0';
      }
    }
  };

  /* ========================================================================
     HOOK WIRING — Clean v101.0 Integration into Core + R3.render
     ======================================================================== */
  // 1. Replace sluggish PCMaster90.stepWASD with unthrottled LivingHero101.stepLocomotion
  if (typeof PCMaster90 !== 'undefined') {
    const sw98 = PCMaster90.stepWASD.bind(PCMaster90); // (v103: a replay recorded in 98 keeps 98's walk)
    PCMaster90.stepWASD = function (dt) {
      if (!simV(103)) return sw98(dt);
      LivingHero101.stepLocomotion(dt);
    };
  }

  // 2. Hook Human.anim for LivingHero101 (alive movement, leaning, aim-tracking, 4-hit combo, ghosts)
  if (typeof Human !== 'undefined' && Human.anim) {
    const ha101 = Human.anim.bind(Human);
    Human.anim = function (g, o, rd, t) {
      ha101(g, o, rd, t);
      try {
        if (o && typeof P !== 'undefined' && Math.abs((o.x || 0) - P.x) < 3 && Math.abs((o.y || 0) - P.y) < 3) {
          LivingHero101.applyToHero(g, o, rd, t);
        }
      } catch (e) {}
    };
  }

  // 3. Hook slash(a) for 4-hit combo, 3D Flying Crescent Wave, Camera Punch & Subtle Lock-On Magnetism!
  if (typeof slash === 'function') {
    const sl101 = slash;
    slash = function (a) {
      let ang = a;
      // Subtle smart lock-on magnetism (within 22°) when clicking near a locked enemy
      if (LockOn101.target && typeof P !== 'undefined' && !REPLAY.on && REC.depth === 0) { // (v103: only the player's own input; the bent angle is what gets recorded)
        const ta = Math.atan2(LockOn101.target.y - P.y, LockOn101.target.x - P.x);
        if (Math.abs(angWrap(ta - ang)) < 0.38) ang = ta;
      }
      const r = sl101.call(this, ang);
      try {
        LivingHero101.onSlash(ang);
        ActionCam101.onSlash();
        if (typeof P !== 'undefined') LockOn101.spawnSlashWave(P.x, P.y, ang);
      } catch (e) {}
      return r;
    };
  }

  // 4. Hook W3D.camera for ActionCam101 (100% pixel-aligned 50° Action 3D Camera!)
  if (typeof W3D !== 'undefined' && W3D.camera) {
    const cam101 = W3D.camera.bind(W3D);
    W3D.camera = function () {
      const r = cam101();
      try { ActionCam101.apply(); } catch (e) {}
      return r;
    };
  }

  // 5. Hook R3.render, R3.animEnemy & R3.animPet for WorldDesign101, LockOn101, Ghosts, Enemy Lean & Pet Banking!
  if (typeof R3 !== 'undefined') {
    if (R3.render) {
      const rn101 = R3.render.bind(R3);
      R3.render = function (rd) {
        const r = rn101(rd);
        try {
          const now = performance.now() * 0.001;
          LivingHero101.tickGhosts(rd);
          WorldDesign101.tick(rd, now);
          LockOn101.tick(rd, now);
        } catch (e) {}
        return r;
      };
    }
    // Upgrade #19: Enemy Attack Lunge Lean
    if (R3.animEnemy) {
      const ae101 = R3.animEnemy.bind(R3);
      R3.animEnemy = function (eg, e, t) {
        const r = ae101(eg, e, t);
        try {
          if (eg && e && (e.wind > 0 || (e.atkT > 0 && e.atkT < 0.4))) {
            eg.rotation.x = 0.28;
          }
        } catch (err) {}
        return r;
      };
    }
    // Upgrade #22: Alive Pet Banking & Swoop Animation
    if (R3.animPet) {
      const ap101 = R3.animPet.bind(R3);
      R3.animPet = function (pg, t, mv) {
        const r = ap101(pg, t, mv);
        try {
          if (pg) {
            pg.rotation.x = mv ? 0.24 : Math.sin(t * 3.5) * 0.08;
            pg.rotation.y = Math.sin(t * 4.2) * (mv ? 0.22 : 0.07);
          }
        } catch (err) {}
        return r;
      };
    }
  }

  // 6. Hook hurt(), hitEnemy(), killEnemy(), Director.begin() & HUD.draw()
  if (typeof hurt === 'function') {
    const hu101 = hurt;
    hurt = function () {
      const r = hu101.apply(this, arguments);
      if (r) BossHud101.flashVig('rgba(255,8,68,.62)', 0.42);
      return r;
    };
  }
  if (typeof hitEnemy === 'function') {
    const he101 = hitEnemy;
    hitEnemy = function (e) {
      const r = he101.apply(this, arguments);
      try {
        if (e && typeof G !== 'undefined' && G.lastCrit) {
          LockOn101.spawnShock(e.x, e.y, '#ffd700', 68);
        }
        if (typeof P !== 'undefined' && P.pw > 0) {
          BossHud101.flashVig('rgba(0,242,254,.48)', 0.26);
        }
      } catch (err) {}
      return r;
    };
  }
  if (typeof killEnemy === 'function') {
    const ke101 = killEnemy;
    killEnemy = function (e) {
      const r = ke101.apply(this, arguments);
      try {
        if (e) LockOn101.spawnShock(e.x, e.y, e.elite ? '#ffd700' : '#ff4fd8', e.elite ? 95 : 58);
      } catch (err) {}
      return r;
    };
  }
  if (typeof Director !== 'undefined' && Director.begin) {
    const db101 = Director.begin.bind(Director);
    Director.begin = function () {
      LivingHero101.reset();
      LockOn101.seenEn.clear();
      return db101.apply(this, arguments);
    };
  }
  if (typeof HUD !== 'undefined' && HUD.draw) {
    const hd101 = HUD.draw.bind(HUD);
    HUD.draw = function (rd) {
      try { BossHud101.tick(rd); } catch (e) {}
      return hd101(rd);
    };
  }
})();


/* --- MODULE 6: v102.0 STUDIO SOUND DESIGN ENGINE (StudioSFX102) --- */
(function () {
  'use strict';

  try {
    if (typeof HE !== 'undefined') Object.assign(HE, {
      "v102.0 — STUDIO SOUND FX OVERHAUL (SLASHS, CREDITS, VICTORY & MORE)": "v102.0 — שדרוג סאונד אולפן מלא (חיתוכים, כסף, סיום משימה ועוד)",
      "Brand-new multi-layered Studio Sound Design Engine (StudioSFX102) replacing retro beeps across the game: weapon-aware & combo-varied katana/heavy/fist slashes with metallic steel harmonics, crisp visceral hit & crit crunches, melodic combo-climbing kill chimes, authentic forged-steel parry & blade clashes, lush holographic credit-pickup & purchase chimes, heroic cyber-anime mission victory fanfares, escalating star chimes, bass-drop Overdrive surge, armor-shatter stagger, cinematic defeat power-down, and sleek sci-fi UI sounds — all with stereo panning and a Sound tab toggle.": "מנוע סאונד אולפן רב־שכבתי חדש (StudioSFX102) שמחליף את הצפצופים הישנים בכל המשחק: חיתוכי חרב/נשק כבד/אגרופים מותאמים לסוג הנשק ולקומבו עם צלצול פלדה, פגיעות וקריטים עוצמתיים, צלילי חיסול עולים עם הקומבו, פארי והתנגשות להבים ממתכת חישול, צלילי איסוף כסף ורכישות הולוגרפיים, תרועת ניצחון סייבר־אנימה בסיום משימה, כוכבי תוצאה מדורגים, הפעלת Overdrive עם באס־דרופ, שבירת שריון וממשק מודרני — כולל סטריאו ומתג בלשונית הסאונד.",
      "Sound FX Style": "סגנון אפקטי סאונד",
      "STUDIO": "אולפן (חדש)",
      "CLASSIC": "קלאסי"
    });
  } catch (e) {}

  const StudioSFX102 = {
    slashSeq: 0,
    coinSeq: 0,
    lastCoinT: 0,
    lastGate: {},
    shaper: null,

    enabled() {
      try {
        const s = Store && Store.data && Store.data.settings;
        return (!s || s.sfx102 == null) ? true : !!s.sfx102;
      } catch (e) { return true; }
    },

    gate(name, ms) {
      const now = performance.now();
      if (now - (this.lastGate[name] || 0) < ms) return false;
      this.lastGate[name] = now;
      return true;
    },

    getBus(c, panVal) {
      const target = (typeof Aud !== 'undefined' && Aud.sfxBus) ? Aud.sfxBus : c.destination;
      if (panVal && Math.abs(panVal) > 0.03 && c.createStereoPanner) {
        const pn = c.createStereoPanner();
        pn.pan.setValueAtTime(Math.max(-0.75, Math.min(0.75, panVal)), c.currentTime);
        pn.connect(target);
        return pn;
      }
      return target;
    },

    playerPan() {
      try {
        if (typeof P !== 'undefined' && typeof V !== 'undefined' && V.VW) {
          return ((P.x / V.VW) - 0.5) * 1.1;
        }
      } catch (e) {}
      return 0;
    },

    /* Clean enveloped oscillator (supports pitch curve & detune) */
    osc(c, bus, type, f1, f2, dur, vol, delay, detune) {
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'sine';
      if (detune) o.detune.setValueAtTime(detune, t);
      o.frequency.setValueAtTime(Math.max(24, f1), t);
      if (f2 != null && f2 !== f1) {
        o.frequency.exponentialRampToValueAtTime(Math.max(24, f2), t + dur);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.18));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus);
      o.start(t); o.stop(t + dur + 0.03);
    },

    /* Filtered noise burst using Aud.nb buffer */
    noise(c, bus, dur, vol, f1, f2, ftype, q, delay) {
      if (typeof Aud === 'undefined' || !Aud.nb) return;
      const t = c.currentTime + (delay || 0);
      const src = c.createBufferSource();
      src.buffer = Aud.nb;
      const flt = c.createBiquadFilter();
      flt.type = ftype || 'bandpass';
      flt.Q.setValueAtTime(q || 1.2, t);
      flt.frequency.setValueAtTime(Math.max(40, f1), t);
      if (f2 != null && f2 !== f1) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      }
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(bus);
      src.start(t, Math.random() * 0.5, dur + 0.04);
    },

    /* Metallic FM Bell / Steel Ring generator (2-operator FM) */
    steel(c, bus, carrierF, modRatio, modIdx, dur, vol, delay) {
      const t = c.currentTime + (delay || 0);
      const car = c.createOscillator(), mod = c.createOscillator();
      const modG = c.createGain(), outG = c.createGain();
      car.type = 'sine'; mod.type = 'sine';
      car.frequency.setValueAtTime(carrierF, t);
      mod.frequency.setValueAtTime(carrierF * modRatio, t);
      modG.gain.setValueAtTime(carrierF * modIdx, t);
      modG.gain.exponentialRampToValueAtTime(1, t + dur * 0.85);
      outG.gain.setValueAtTime(0.0001, t);
      outG.gain.linearRampToValueAtTime(vol, t + 0.004);
      outG.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      mod.connect(modG); modG.connect(car.frequency);
      car.connect(outG); outG.connect(bus);
      car.start(t); mod.start(t);
      car.stop(t + dur + 0.03); mod.stop(t + dur + 0.03);
    },

    /* Weapon family detector */
    weaponFam() {
      try {
        const id = (typeof P !== 'undefined' && P.w && P.w.id) || 'katana';
        if (/hammer|axe|odachi|greatsword|claymore|scythe|glaive/i.test(id)) return 'heavy';
        if (/fist|claw|gauntlet|knuckle/i.test(id)) return 'fist';
        if (/twin|dual|dagger|kunai|kusarigama/i.test(id)) return 'fast';
        if (/plasma|laser|rail|chrono|beam/i.test(id)) return 'plasma';
      } catch (e) {}
      return 'blade';
    },

    play(n, p) {
      if (typeof Aud === 'undefined' || !Aud.c || Aud.quiet || Aud.c.state !== 'running') return false;
      const c = Aud.c;
      const pan = this.playerPan();

      switch (n) {
        /* 1. SLASHES — Weapon-aware, 4-step combo pitch variation, metallic blade air-cut */
        case 'slash': {
          if (!this.gate('slash', 38)) return true;
          const bus = this.getBus(c, pan);
          const fam = this.weaponFam();
          const od = typeof G !== 'undefined' && G.odT > 0;
          const step = (this.slashSeq++ % 4);
          const pitch = [1.0, 1.09, 0.94, 1.18][step] * (0.97 + Math.random() * 0.06);

          if (fam === 'heavy') {
            // Deep wind cleave + forged iron weight
            this.noise(c, bus, 0.24, 0.26, 1200 * pitch, 180, 'lowpass', 1.4, 0);
            this.osc(c, bus, 'sine', 155 * pitch, 44, 0.22, 0.24, 0);
            this.steel(c, bus, 620 * pitch, 2.41, 1.3, 0.22, 0.09, 0.01);
          } else if (fam === 'fist') {
            // Pressurized sonic punch snap
            this.noise(c, bus, 0.11, 0.22, 2600 * pitch, 420, 'bandpass', 1.8, 0);
            this.osc(c, bus, 'triangle', 260 * pitch, 58, 0.13, 0.24, 0);
          } else if (fam === 'plasma') {
            // High-tech plasma saber whoosh + electric hum
            this.noise(c, bus, 0.17, 0.2, 5200 * pitch, 950, 'bandpass', 2.4, 0);
            this.osc(c, bus, 'sawtooth', 420 * pitch, 150, 0.16, 0.09, 0);
            this.steel(c, bus, 1480 * pitch, 1.5, 1.1, 0.18, 0.1, 0.008);
          } else {
            // Razor Katana / Cyber-Blade air whip + cold steel zing!
            const dur = fam === 'fast' ? 0.13 : 0.17;
            this.noise(c, bus, dur, 0.24, 6200 * pitch, 900, 'bandpass', 2.2, 0);
            this.noise(c, bus, dur * 0.75, 0.14, 9500 * pitch, 2800, 'highpass', 0.9, 0.005);
            this.osc(c, bus, 'sine', 235 * pitch, 68, 0.11, 0.17, 0);
            this.steel(c, bus, 1680 * pitch, 2.76, 0.95, 0.15, 0.085, 0.008);
          }
          if (od) {
            // Overdrive golden harmonic sheen
            this.steel(c, bus, 2240 * pitch, 2.0, 0.6, 0.2, 0.08, 0.012);
          }
          return true;
        }

        /* 2. HIT & CRIT — Visceral impact thump + armor slice + anime crit ring */
        case 'hit': {
          if (!this.gate('hit', 28)) return true;
          const bus = this.getBus(c, pan);
          const crit = !!p;
          const j = 0.94 + Math.random() * 0.12;
          // Solid punch body
          this.osc(c, bus, 'sine', (crit ? 210 : 165) * j, 46, crit ? 0.14 : 0.095, crit ? 0.26 : 0.18, 0);
          // Crispy armor/blade transient
          this.noise(c, bus, crit ? 0.11 : 0.07, crit ? 0.22 : 0.15, 3600 * j, 750, 'bandpass', 1.6, 0);
          if (crit) {
            // Razor-sharp critical steel ring!
            this.steel(c, bus, 2380 * j, 2.76, 1.15, 0.22, 0.14, 0.004);
            this.osc(c, bus, 'triangle', 1180 * j, 590, 0.12, 0.1, 0.01);
          }
          return true;
        }

        /* 3. KILL — Combo-climbing crystalline cyber confirm + vaporize pop */
        case 'kill': {
          if (!this.gate('kill', 34)) return true;
          const bus = this.getBus(c, pan);
          const combo = Math.min(20, (p | 0));
          // Pentatonic scale (C D E G A) so high combos sound genuinely musical!
          const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1567.98, 1760.0];
          const root = scale[combo % scale.length] * (combo >= 10 ? 1.189 : 1.0);
          this.osc(c, bus, 'sine', 145, 42, 0.12, 0.16, 0);
          this.noise(c, bus, 0.09, 0.11, 5400, 1600, 'highpass', 1.0, 0);
          this.osc(c, bus, 'triangle', root, root * 1.01, 0.16, 0.12, 0.01);
          this.osc(c, bus, 'sine', root * 1.5, root * 1.51, 0.2, 0.08, 0.025);
          return true;
        }

        /* 4. COIN / CREDITS — Lush holographic cyber-credit shimmer! */
        case 'coin': {
          if (!this.gate('coin', 38)) return true;
          const now = performance.now();
          if (now - this.lastCoinT > 650) this.coinSeq = 0;
          this.lastCoinT = now;
          const step = Math.min(8, this.coinSeq++);
          const mul = Math.pow(1.045, step);
          const bus = this.getBus(c, pan * 0.5);
          // Crisp twin-bell holographic credit pickup (B5 -> E6 -> B6 shimmer)
          this.osc(c, bus, 'sine', 1318.5 * mul, 1318.5 * mul, 0.09, 0.11, 0);
          this.osc(c, bus, 'triangle', 1975.5 * mul, 1985 * mul, 0.15, 0.095, 0.032);
          this.steel(c, bus, 2637 * mul, 2.0, 0.45, 0.18, 0.055, 0.042);
          return true;
        }

        /* 5. BUY / PURCHASE / UPGRADE — Rich cyber-vault confirmation chord */
        case 'buy': {
          const bus = this.getBus(c, 0);
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
          notes.forEach((f, i) => {
            this.osc(c, bus, i < 3 ? 'triangle' : 'sine', f, f * 1.003, 0.28 + i * 0.04, 0.09, i * 0.042);
          });
          this.steel(c, bus, 1567.98, 2.0, 0.5, 0.34, 0.07, 0.13);
          this.noise(c, bus, 0.12, 0.06, 4000, 9000, 'highpass', 1.0, 0.08);
          return true;
        }

        /* 6. MISSION COMPLETE / WIN — Heroic Cyber-Anime Victory Fanfare! */
        case 'win': {
          const bus = this.getBus(c, 0);
          // Deep cinematic arrival boom
          this.osc(c, bus, 'sine', 110, 42, 0.42, 0.24, 0);
          // Heroic rising synth-brass fanfare (D5 - F#5 - A5 - D6 + shimmering F#6)
          const melody = [
            [587.33, 0.00, 0.22, 0.11],
            [739.99, 0.11, 0.22, 0.11],
            [880.00, 0.22, 0.26, 0.12],
            [1174.66, 0.34, 0.62, 0.14]
          ];
          for (const [f, dl, dr, v] of melody) {
            this.osc(c, bus, 'triangle', f, f * 1.003, dr, v, dl, -6);
            this.osc(c, bus, 'sawtooth', f, f * 1.002, dr * 0.85, v * 0.35, dl, 7);
          }
          // Warm triumphant sustain chord underneath final note
          [293.66, 440.0, 587.33, 739.99, 1479.98].forEach((f, i) => {
            this.osc(c, bus, 'sine', f, f, 0.78, 0.065, 0.34 + i * 0.018);
          });
          this.steel(c, bus, 2349.3, 2.0, 0.4, 0.65, 0.075, 0.36);
          return true;
        }

        /* 7. STAR RATING CHIME (Results Screen 1/2/3 stars) */
        case 'star': {
          const bus = this.getBus(c, 0);
          const idx = Math.max(0, Math.min(3, p | 0));
          const freqs = [659.25, 880.0, 1174.66, 1567.98];
          const f = freqs[idx];
          this.osc(c, bus, 'sine', 190 + idx * 40, 75, 0.14, 0.15, 0);
          this.osc(c, bus, 'triangle', f, f * 1.006, 0.36, 0.14, 0.01);
          this.steel(c, bus, f * 2, 2.0, 0.55, 0.42, 0.095, 0.02);
          return true;
        }

        /* 8. MISSION FAILED / LOSE — Cinematic cyber system power-down */
        case 'lose': {
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'sine', 120, 34, 0.55, 0.24, 0);
          [440, 392, 329.63, 246.94].forEach((f, i) => {
            this.osc(c, bus, 'triangle', f, f * 0.94, 0.38, 0.1, i * 0.13);
            this.osc(c, bus, 'sawtooth', f * 0.5, f * 0.47, 0.42, 0.055, i * 0.13);
          });
          this.noise(c, bus, 0.45, 0.09, 1400, 180, 'lowpass', 1.2, 0.1);
          return true;
        }

        /* 9. PARRY & BLADE CLASH — Authentic Forged-Steel Ring! */
        case 'parry':
        case 'clash': {
          if (!this.gate(n, 45)) return true;
          const bus = this.getBus(c, pan);
          const perf = n === 'clash' || !!p;
          this.osc(c, bus, 'sine', 240, 62, 0.14, 0.22, 0);
          this.noise(c, bus, 0.09, 0.18, 7500, 1900, 'highpass', 1.2, 0);
          // Multi-partial forged katana clang
          this.steel(c, bus, 1240, 2.76, 1.6, perf ? 0.42 : 0.24, 0.16, 0);
          this.steel(c, bus, 1890, 1.82, 1.2, perf ? 0.48 : 0.26, 0.12, 0.006);
          if (perf) {
            this.osc(c, bus, 'sine', 2637, 2650, 0.52, 0.085, 0.015);
          }
          return true;
        }

        /* 10. OVERDRIVE SURGE — Time-warp bass drop + plasma turbine power-up */
        case 'od': {
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'sine', 135, 32, 0.55, 0.3, 0);
          this.osc(c, bus, 'sawtooth', 165, 880, 0.46, 0.12, 0, -8);
          this.osc(c, bus, 'sawtooth', 165, 885, 0.46, 0.12, 0, 8);
          this.noise(c, bus, 0.52, 0.18, 450, 7200, 'bandpass', 1.6, 0);
          [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
            this.osc(c, bus, 'triangle', f, f * 1.02, 0.48, 0.08, 0.16 + i * 0.025);
          });
          return true;
        }

        /* 11. ARMOR BREAK / STAGGER — Heavy armor shatter + sub break */
        case 'stagger': {
          const bus = this.getBus(c, pan);
          this.osc(c, bus, 'sine', 160, 36, 0.4, 0.28, 0);
          this.noise(c, bus, 0.28, 0.22, 4200, 480, 'bandpass', 1.2, 0);
          this.steel(c, bus, 920, 3.14, 2.2, 0.34, 0.14, 0.01);
          this.steel(c, bus, 2100, 2.4, 1.5, 0.26, 0.1, 0.03);
          return true;
        }

        /* 12. ZANDATSU / EXECUTION — Razor cyber sever */
        case 'zan': {
          if (!this.gate('zan', 36)) return true;
          const bus = this.getBus(c, pan);
          this.noise(c, bus, 0.14, 0.22, 9200, 2200, 'highpass', 1.0, 0);
          this.steel(c, bus, 2200, 2.76, 1.8, 0.28, 0.15, 0);
          this.osc(c, bus, 'sine', 190, 40, 0.22, 0.24, 0);
          return true;
        }

        /* 13. EXPLOSION (Barrels / Boss parts) */
        case 'boom': {
          if (!this.gate('boom', 65)) return true;
          const bus = this.getBus(c, pan);
          const big = !!p;
          this.osc(c, bus, 'sine', big ? 115 : 135, 26, big ? 0.58 : 0.34, big ? 0.3 : 0.23, 0);
          this.noise(c, bus, big ? 0.62 : 0.34, big ? 0.28 : 0.2, 1300, 75, 'lowpass', 0.9, 0);
          this.noise(c, bus, big ? 0.24 : 0.14, 0.14, 3400, 700, 'bandpass', 1.4, 0.02);
          return true;
        }

        /* 14. PLAYER HURT — Visceral shield crack + low thud */
        case 'hurt': {
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'sawtooth', 180, 44, 0.28, 0.22, 0);
          this.noise(c, bus, 0.22, 0.22, 1800, 180, 'bandpass', 1.2, 0);
          this.steel(c, bus, 460, 2.9, 2.5, 0.2, 0.11, 0.01);
          return true;
        }

        /* 15. BOSS ROAR — Detuned cyber-oni metallic growl */
        case 'roar': {
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'sawtooth', 72, 195, 0.68, 0.17, 0, -14);
          this.osc(c, bus, 'sawtooth', 75, 202, 0.68, 0.17, 0, 14);
          this.osc(c, bus, 'sine', 95, 38, 0.72, 0.24, 0);
          this.noise(c, bus, 0.72, 0.18, 320, 1400, 'bandpass', 2.0, 0.04);
          return true;
        }

        /* 16. SLEEK SCI-FI UI & TACTICAL SOUNDS (ui, back, deny, graze, lock, hack, warp) */
        case 'ui': {
          if (!this.gate('ui', 32)) return true;
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'sine', 740, 1180, 0.055, 0.085, 0);
          this.osc(c, bus, 'triangle', 1480, 1620, 0.045, 0.045, 0.012);
          return true;
        }
        case 'back': {
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'sine', 640, 380, 0.075, 0.08, 0);
          this.osc(c, bus, 'triangle', 480, 290, 0.07, 0.04, 0.01);
          return true;
        }
        case 'deny': {
          const bus = this.getBus(c, 0);
          this.osc(c, bus, 'triangle', 210, 145, 0.11, 0.11, 0);
          this.osc(c, bus, 'triangle', 175, 118, 0.13, 0.1, 0.075);
          return true;
        }
        case 'graze': {
          if (!this.gate('graze', 55)) return true;
          const bus = this.getBus(c, pan);
          this.osc(c, bus, 'sine', 960, 1680, 0.075, 0.07, 0);
          this.noise(c, bus, 0.06, 0.06, 6000, 9000, 'highpass', 1.0, 0);
          return true;
        }
        case 'lock': {
          const bus = this.getBus(c, pan);
          const f = 840 + (p | 0) * 180;
          this.osc(c, bus, 'sine', f, f * 1.28, 0.055, 0.075, 0);
          return true;
        }
        case 'hack': {
          if (!this.gate('hack', 55)) return true;
          const bus = this.getBus(c, 0);
          const f = 620 + (p | 0) * 190;
          this.osc(c, bus, 'triangle', f, f * 1.5, 0.12, 0.1, 0);
          this.steel(c, bus, f * 2, 1.5, 0.5, 0.15, 0.06, 0.02);
          return true;
        }
        case 'warp': {
          const bus = this.getBus(c, pan);
          this.osc(c, bus, 'sine', 340, 1420, 0.2, 0.12, 0);
          this.noise(c, bus, 0.18, 0.11, 900, 5200, 'bandpass', 2.0, 0);
          return true;
        }
      }
      return false;
    }
  };

  // Hook Aud.sfx cleanly — StudioSFX102 replaces retro beeps & old stock clips for handled events!
  if (typeof Aud !== 'undefined' && Aud.sfx) {
    const prevSfx = Aud.sfx.bind(Aud);
    Aud.sfx = function (n, p) {
      if (StudioSFX102.enabled()) {
        try {
          if (StudioSFX102.play(n, p)) return;
        } catch (e) {}
      }
      return prevSfx(n, p);
    };
  }
})();

/* --- MODULE 7: v104.0 PACING — the Hyper Bosses pact, and the newer systems introduced one by one --- */
(function () {
  'use strict';
  const L = s => (typeof lt === 'function' ? lt(s) : s);
  if (typeof HE !== 'undefined') Object.assign(HE, {
    "NEW IN BATTLE": "חדש בקרב",
    "Opens at stage {0}": "נפתח בשלב {0}",
    "HEAT PACT": "ברית החום",
    "Bosses act +25% faster, with +25% health": "הבוסים פועלים מהר יותר ב-25%, עם 25% יותר חיים",
    "Blade Clash: when blades lock, tap fast to win the push.": "התנגשות להבים: כשהלהבים ננעלים, הקש מהר כדי לנצח בדחיפה.",
    "Boss armor: hit the glowing plates until they shatter, then the body takes more damage.": "שריון בוס: פגע בלוחות הזוהרים עד שיתנפצו, ואז הגוף נפגע יותר.",
    "Roof props: crates and barrels on the train can be cut and kicked into enemies.": "חפצים על הגג: ארגזים וחביות על הרכבת אפשר לחתוך ולבעוט באויבים.",
    "Launcher [F]: spend a charge to throw enemies into the air and juggle them.": "מקפצה [F]: השקע מטען כדי להעיף אויבים לאוויר ולהמשיך קומבו באוויר.",
    "Rail events: tunnels, storms and ambushes change the fight as the train runs.": "אירועי מסילה: מנהרות, סופות ומארבים משנים את הקרב בזמן שהרכבת נוסעת.",
    "Enemy squads: some groups fight together, a shield bearer protects the rest.": "חוליות אויבים: חלק מהקבוצות נלחמות יחד, ונושא מגן מגן על השאר.",
    "Synergies: chain kills, parries and cuts to light up bonus effects.": "סינרגיות: שרשר הריגות, הדיפות וחיתוכים כדי להדליק בונוסים.",
    "Awakened Blade: long combos wake your weapon for a short burst of power.": "להב מתעורר: קומבו ארוך מעיר את הנשק לפרץ כוח קצר.",
    "Shadow Rival: a dark copy of you may appear to duel you.": "יריב הצל: עותק אפל שלך עלול להופיע לדו-קרב.",
    "Heat Pact: on the title screen, take on harder rules for a bigger score.": "ברית החום: במסך הפתיחה, קבל חוקים קשים יותר תמורת ניקוד גדול יותר."
  });

  /* ---- HYPER BOSSES: the boss's own clock runs 25% faster (its moves, patterns and timers). Runs recorded on 104 or later. ---- */
  try { const hb = HeatPact92.PACTS.find(q => q.id === 'hyperBoss'); if (hb) hb.desc = 'Bosses act +25% faster, with +25% health'; } catch (e) { }
  const bu104 = Boss.update.bind(Boss);
  Boss.update = function (dt, rd) {
    if (dt > 0 && Boss.cur && G.state === 'PLAY' && simV(104)) { try { if (HeatPact92.getMap().hyperBoss) dt *= 1.25; } catch (e) { } }
    return bu104(dt, rd);
  };
  // ...and they come with 25% more health, so the faster fight is not also a shorter one (the bot runs showed it ending sooner)
  const bs104 = Boss.spawn.bind(Boss);
  Boss.spawn = function () {
    const r = bs104.apply(this, arguments);
    try { const b = Boss.cur; if (b && simV(104) && HeatPact92.getMap().hyperBoss) b.mhp = b.hp = b.mhp * 1.25; } catch (e) { }
    return r;
  };

  /* ---- the newer systems open as the story goes on (players who already played keep everything) ---- */
  const SYS = [ // need = stages cleared, as on the title screen
    { k: 'clash91', need: 2, tip: 'Blade Clash: when blades lock, tap fast to win the push.' },
    { k: 'armor96', need: 3, tip: 'Boss armor: hit the glowing plates until they shatter, then the body takes more damage.' },
    { k: 'props96', need: 3, tip: 'Roof props: crates and barrels on the train can be cut and kicked into enemies.' },
    { k: 'air96', need: 4, tip: 'Launcher [F]: spend a charge to throw enemies into the air and juggle them.' },
    { k: 'events91', need: 5, tip: 'Rail events: tunnels, storms and ambushes change the fight as the train runs.' },
    { k: 'events96', need: 5, tip: null },
    { k: 'squad92', need: 6, tip: 'Enemy squads: some groups fight together, a shield bearer protects the rest.' },
    { k: 'syn92', need: 7, tip: 'Synergies: chain kills, parries and cuts to light up bonus effects.' },
    { k: 'awaken91', need: 8, tip: 'Awakened Blade: long combos wake your weapon for a short burst of power.' },
    { k: 'rival91', need: 9, tip: 'Shadow Rival: a dark copy of you may appear to duel you.' },
    { k: 'heat', need: 10, tip: 'Heat Pact: on the title screen, take on harder rules for a bigger score.' }
  ];
  const Pace104 = {
    SYS,
    open(k) {
      try { if (typeof Gate === 'undefined') return true; Gate.init(); if (Store.data.uiAll) return true; const q = SYS.find(s => s.k === k); return !q || Gate.lv() >= q.need; } catch (e) { return true; }
    },
    stageOf(k) { const q = SYS.find(s => s.k === k); return q && STAGES[q.need - 1] ? STAGES[q.need - 1].id : ''; },
    // a tip for each system that opened since the last visit to the title screen
    announce() {
      try {
        const d = Store.data; if (d.uiAll) return; if (!d.uiTold || typeof d.uiTold !== 'object') d.uiTold = {};
        const fresh = SYS.filter(s => s.tip && this.open(s.k) && !d.uiTold['sys_' + s.k]);
        if (!fresh.length) return;
        for (const s of fresh) d.uiTold['sys_' + s.k] = 1; Store.touch();
        fresh.forEach((s, i) => setTimeout(() => { if (UI.cur === 'title' && typeof toastDom === 'function') toastDom('⚔ ' + L('NEW IN BATTLE') + ' · ' + L(s.tip)); }, 1400 + i * 3800));
      } catch (e) { }
    }
  };
  window.Pace104 = Pace104;

  // a system that has not opened yet is off in the run (the run's switches are recorded in the replay, so replays are unaffected)
  const live0 = Sim98.live.bind(Sim98);
  Sim98.live = function (k) { return Pace104.open(k) && live0(k); };

  // the HEAT PACT button waits for its stage; pacts already chosen stay in force only once it is open
  const gm0 = HeatPact92.getMap.bind(HeatPact92);
  HeatPact92.getMap = function () { const m = gm0(); return REPLAY.on || Pace104.open('heat') ? m : {}; };
  const tu0 = HeatPact92.tickUI.bind(HeatPact92);
  HeatPact92.tickUI = function () { const r = tu0.apply(this, arguments); if (!Pace104.open('heat') && this.btnEl) this.btnEl.style.setProperty('display', 'none', 'important'); return r; }; // (important: the home command bar styles its buttons)

  // the GAMEPLAY switches of systems not opened yet show where they open
  const os0 = UI.openSettings.bind(UI);
  UI.openSettings = function () {
    const r = os0.apply(this, arguments);
    try { for (const s of SYS) { const b = document.getElementById('set-' + s.k); if (b && !Pace104.open(s.k)) { b.disabled = true; b.classList.remove('on'); b.textContent = '🔒 ' + (typeof ltf === 'function' ? ltf('Opens at stage {0}', Pace104.stageOf(s.k)) : Pace104.stageOf(s.k)); } } } catch (e) { }
    return r;
  };
  const ot0 = UI.openTitle.bind(UI);
  UI.openTitle = function () { const r = ot0.apply(this, arguments); Pace104.announce(); return r; };
})();

/* --- MODULE 8: v104.0 LIGHT HOME — the home screen costs less on phones --- */
(function () {
  'use strict';
  // The home screen's own night scene (TitleDeck) paints an opaque sky over the whole screen,
  // so the game canvas underneath was drawn every frame for nothing. Skip it while the scene covers it.
  const covered = () => {
    try {
      if (UI.cur !== 'title' || G.state === 'PLAY' || !TitleDeck.on || !TitleDeck.cv) return false;
      const c = TitleDeck.cv, cs = getComputedStyle(c); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 1) return false;
      const r = c.getBoundingClientRect(); return r.left <= 1 && r.top <= 1 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1;
    } catch (e) { return false; }
  };
  let hidden = false;
  const r0 = Smooth.render.bind(Smooth);
  Smooth.render = function (rd) {
    const skip = covered(), c = document.getElementById('c');
    if (skip !== hidden && c) { c.style.visibility = skip ? 'hidden' : ''; hidden = skip; }
    if (skip) return;
    return r0(rd);
  };

  // If the home screen still runs slowly (under ~40 frames a second for two seconds), its glass blur and glow
  // are turned off there: the look stays, only the frosted backgrounds and soft shadows go. Once per session.
  const st = document.createElement('style');
  st.textContent = 'body.lighthome #s-title *,body.lighthome #s-title *::before,body.lighthome #s-title *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;text-shadow:none!important}';
  document.head.appendChild(st);
  let n = 0, t0 = 0, done = false;
  const watch = ts => {
    if (done) return;
    if (UI.cur === 'title' && !document.hidden) {
      if (!t0) { t0 = ts; n = 0; } n++;
      if (ts - t0 > 2000) { const fps = n * 1000 / (ts - t0); if (fps < 40) { document.body.classList.add('lighthome'); done = true; window.__lightHome = Math.round(fps); return; } t0 = ts; n = 0; }
    } else t0 = 0;
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
})();

/* --- MODULE 9: v104.0 DAILY GHOST — race your own best attempt of today's daily (and this week's weekly), offline --- */
(function () {
  'use strict';
  if (typeof HE !== 'undefined') Object.assign(HE, {
    "YOUR BEST TODAY": "השיא שלך היום",
    "YOUR BEST THIS WEEK": "השיא שלך השבוע",
    "RACE YOUR BEST TODAY: {0}": "התחרה בשיא שלך היום: {0}",
    "RACE YOUR BEST THIS WEEK: {0}": "התחרה בשיא שלך השבוע: {0}",
    "NEW GHOST SAVED": "רוח חדשה נשמרה"
  });
  const MODES = { daily: 1, weekly: 1 };
  const L = s => (typeof lt === 'function' ? lt(s) : s);
  const slot = m => 'overdrive_ghost104_' + m;
  const period = m => m === 'daily' ? G.dayKey | 0 : G.weekKey | 0; // the same seed for everyone that day / week
  const load = m => { try { const g = JSON.parse(localStorage.getItem(slot(m)) || 'null'); return g && g.k === period(m) && typeof g.p === 'string' ? g : null; } catch (e) { return null; } };

  // at the start: no challenge or rival ghost picked -> your own best of this period runs beside you
  const b0 = Ghost.begin.bind(Ghost);
  Ghost.begin = function (mode) {
    const r = b0.apply(this, arguments);
    try {
      if (REPLAY.on || !MODES[mode] || this.playOn) return r;
      const g = load(mode); if (!g) return r;
      const pos = this.dec(g.p);
      this.play = { id: 'self104', name: L(mode === 'daily' ? 'YOUR BEST TODAY' : 'YOUR BEST THIS WEEK'), mode, pos, n: pos.length >> 1, sc: Array.isArray(g.sc) ? g.sc : [], sk: g.sk, bf: g.bf, s: g.s | 0 };
      this.playOn = true; this.wasAhead = null;
      setTimeout(() => { if (G.state === 'PLAY' && G.mode === mode && typeof toast === 'function') toast(ltf(mode === 'daily' ? 'RACE YOUR BEST TODAY: {0}' : 'RACE YOUR BEST THIS WEEK: {0}', fmtNum(g.s | 0)), '#ff4fd8'); }, 1200);
    } catch (e) { errLog(e); }
    return r;
  };

  // at the end: a better score than this period's ghost becomes the new ghost
  const o0 = Flow.over.bind(Flow);
  Flow.over = function () {
    const m = G.mode, score = G.score | 0, rec = Ghost.rec, ok = !REPLAY.on && MODES[m] && rec && rec.n >= 10 && !G.assist && G.state === 'PLAY';
    const r = o0.apply(this, arguments);
    try {
      if (ok) {
        const old = load(m);
        if (!old || score > (old.s | 0)) {
          localStorage.setItem(slot(m), JSON.stringify({ k: period(m), s: score, sk: Store.data.skin, bf: Store.data.blade, p: Ghost.enc(rec.pos.subarray(0, rec.n * 2)), sc: rec.sc.slice(0, 900) }));
          if (old && typeof toastDom === 'function') setTimeout(() => toastDom('👻 ' + L('NEW GHOST SAVED')), 900);
        }
      }
    } catch (e) { errLog(e); }
    return r;
  };
})();

/* --- MODULE 10: v105.0 VOICE DIRECTOR — one speech channel for the cast, the radio and the announcer --- */
(function () {
  'use strict';
  // Three systems used to share the device's one speech engine and each cancelled the others:
  // the v96 announcer cut story lines off mid-sentence. Now each line has a priority:
  //   3 story dialogue · 2 Mika's radio in a run · 1 the announcer
  // A line never interrupts a higher one; a story line replaces anything; the announcer waits its turn or is dropped.
  const SS = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
  const FEMALE = { M: 1, V: 1, Z: 1 };
  const FEM_RX = /female|woman|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|heera|carmit|hila|milena|katya|irina|alena|laila|mariam|salma|zeina|amira|serena|allison|ava\b|kate|nora|paulina|monica|amelie|anna\b|helena|kyoko|sara\b|elsa|google us english|google (русский|עברית)/i;
  const MALE_RX = /(^|[^e])male|\bman\b|david|mark\b|george|james|daniel|alex\b|fred\b|jorge|diego|thomas|asaf|maged|tarik|yuri|pavel|dmitri|rishi|aaron|arthur|oliver|guy\b|ryan|eric\b/i;
  const sexOf = v => { const n = (v.name || '') + ' ' + (v.voiceURI || ''); return FEM_RX.test(n) && !/(^|[^e])male/i.test(n) ? 'f' : MALE_RX.test(n) ? 'm' : '?'; };
  const wantF = cid => { const c = CHARS[cid] || {}; return !!FEMALE[cid] || (c.pitch || 200) >= 280; };
  const VD = {
    prio: 0, until: 0, cur: null,
    babUntil: 0, babPrio: 0,
    busy() { const now = performance.now(); return (!!(SS && SS.speaking) && now < this.until) || now < this.babUntil; },
    level() { return performance.now() < this.babUntil ? Math.max(this.babPrio, this.prio) : this.prio; },
    // a voice for this character: its own gender when the device has one, the same voice every time
    voiceFor(cid, list) {
      if (!list.length) return { v: null, mis: false };
      const f = wantF(cid), same = list.filter(v => sexOf(v) === (f ? 'f' : 'm')), unk = list.filter(v => sexOf(v) === '?');
      const pool = same.length ? same : unk.length ? unk : list;
      let h = 0; for (const k of cid + 'v') h = (h * 31 + k.charCodeAt(0)) | 0;
      const v = pool[Math.abs(h) % pool.length], s = sexOf(v);
      return { v, mis: s !== '?' && s !== (f ? 'f' : 'm') };
    },
    say(text, lang, voice, pitch, rate, vol, prio) {
      if (!SS || !text) return false;
      if (this.busy() && this.level() > prio) return false; // never over a more important line
      if (this.busy() && this.level() === prio && prio === 1) return false; // the announcer does not talk over itself
      try {
        SS.cancel();
        const u = new SpeechSynthesisUtterance(String(text).replace(/[*_~]/g, ''));
        if (voice) { u.voice = voice; u.lang = voice.lang; } else if (lang) u.lang = lang;
        u.pitch = clamp(pitch, .1, 2); u.rate = clamp(rate, .5, 1.6); u.volume = clamp(vol, 0, 1);
        const me = u; u.onend = u.onerror = () => { if (this.cur === me) { this.cur = null; this.prio = 0; this.until = 0; } };
        this.cur = u; this.prio = prio; this.until = performance.now() + Math.min(12000, 900 + String(text).length * 80);
        SS.speak(u);
        if (SS.paused) SS.resume(); // (Chrome can leave the engine paused after the tab was in the background)
        return true;
      } catch (e) { errLog(e); return false; }
    }
  };
  window.VoiceDirector = VD;
  const vol = () => clamp(Store.data.settings.sfx == null ? .8 : Store.data.settings.sfx, 0, 1);

  // the cast (story dialogue and the radio)
  Voices.speak = function (cid, text, english, v) {
    if (!this.on() || !text) return;
    const radio = v != null && v < 1, prio = radio ? 2 : 3, ch = CHARS[cid] || {}, p = ch.pitch || 200, ai = /\.(EXE|SYS|NULL|OS)$|HYAKKI|RAIJIN|IZANAMI|PRIME|DEUS/.test(ch.name || '');
    if (radio && VD.busy() && VD.level() > 2) return; // the radio keeps quiet while the story speaks
    if (this.mode() !== 'synth' && SS) {
      let list = this.pick(this.code()), say = text;
      if (!list.length && english && this.code() !== 'en') { list = this.pick('en'); say = english; }
      if (list.length) {
        const { v: voice, mis } = VD.voiceFor(cid, list), f = wantF(cid);
        // pitch from the character, corrected when the device only has a voice of the other gender
        const base = f ? 400 : 150; let pitch = clamp(1 + (p - base) / base * .6, .55, 1.45); if (mis) pitch += f ? .4 : -.3; if (ai) pitch = Math.min(pitch, .72); // (relative to a voice of the character's own gender: no chipmunks)
        const rate = ai ? .86 : p > 400 ? 1.08 : radio ? 1.06 : 1;
        if (VD.say(say, voice.lang, voice, pitch, rate, .85 * (v == null ? 1 : v) * vol(), prio)) { this.until = VD.until; return; }
        return;
      }
    }
    if (VD.busy() && VD.level() > prio) return;
    try { if (SS) SS.cancel(); if (this.out) { this.out.gain.setTargetAtTime(0, Aud.c.currentTime, .02); this.out = null; } } catch (e) { } // (one line at a time)
    this.babble(cid, text, v); VD.babUntil = this.until || 0; VD.babPrio = prio;
  };
  const st0 = Voices.stop.bind(Voices);
  Voices.stop = function () { st0(); VD.cur = null; VD.prio = 0; VD.until = 0; VD.babUntil = 0; };

  // the announcer: one steady English arcade voice, never over the cast
  let annV = null;
  const annVoice = () => { if (annV && SS.getVoices().indexOf(annV) >= 0) return annV; const en = (SS.getVoices() || []).filter(v => /^en/i.test(v.lang || '')); annV = en.find(v => sexOf(v) === 'm') || en[0] || null; return annV; };
  let lastAnn = 0;
  const announce = (text, pitch, rate, gap, force) => {
    if (!SS || Aud.quiet || !text) return;
    const now = performance.now(); if (!force && now - lastAnn < gap) return;
    if (VD.say(text, 'en-US', annVoice(), pitch, rate, .55 * vol(), 1)) lastAnn = now;
  };
  Aud.say = function (text, force) { if (this.quiet || !Store.data.settings.voice) return; announce(text, .6, 1.12, 3500, force); };
  try {
    const VB = window.__V96 && window.__V96.VoiceBarks96;
    if (VB) VB.say = function (text, pitch, rate) { if (!Store.data.settings.voice || Store.data.settings.voice96 === 0) return; announce(text, pitch != null ? pitch : .88, rate != null ? rate : 1.18, 1300); };
  } catch (e) { }

  // returning to the game: an engine left paused in the background speaks again
  document.addEventListener('visibilitychange', () => { try { if (!document.hidden && SS && SS.paused) SS.resume(); if (document.hidden && SS) { SS.cancel(); VD.cur = null; VD.prio = 0; VD.until = 0; } } catch (e) { } });
})();

/* track styles of the v86-v95 music, in Hebrew (Arabic and Russian are in lang/) */
if (typeof HE !== 'undefined') Object.assign(HE, {"Anime boss orchestral rock": "רוק תזמורתי לבוס אנימה", "Boss: war metal synth": "בוס: סינת' מטאל מלחמתי", "Cyber electro-rock": "סייבר אלקטרו-רוק", "Cyber taiko war drums": "תופי טאיקו מלחמה סייבריים", "Cyber zen lo-fi": "לו-פיי זן סייברי", "Darksynth war march": "מארש מלחמה דארקסינת'", "Edgerunners hyper-synth": "היפר-סינת' של רצי הקצה", "Gothic industrial synth": "סינת' תעשייתי גותי", "Hyper-arcade synth": "סינת' היפר-ארקייד", "Hyper-phonk night drive": "נסיעת לילה היפר-פונק", "Industrial drum and bass": "דראם אנד בייס תעשייתי", "Midnight cyber-phonk": "סייבר-פונק של חצות", "Neon shrine synthwave": "סינת'וויב של מקדש ניאון", "Orchestral cyber boss": "בוס סייבר תזמורתי", "Ultimate anime cyber-anthem": "המנון סייבר אנימה אולטימטיבי"});

/* --- MODULE 11: v105.0 SAFETY NET — a bad number in a drawing call no longer stops an animation --- */
(function () {
  'use strict';
  // canvas arc / ellipse throw on a negative radius, and the throw ends the requestAnimationFrame loop that made it
  // (a frozen crate film, a stuck title effect). A negative radius is drawn as nothing instead.
  try {
    const C = CanvasRenderingContext2D.prototype, a0 = C.arc, e0 = C.ellipse;
    C.arc = function (x, y, r, s, e, ccw) { return a0.call(this, x, y, r > 0 ? r : 0, s, e, ccw); };
    if (e0) C.ellipse = function (x, y, rx, ry, rot, s, e, ccw) { return e0.call(this, x, y, rx > 0 ? rx : 0, ry > 0 ? ry : 0, rot, s, e, ccw); };
    const g0 = C.createRadialGradient;
    C.createRadialGradient = function (x0, y0, r0, x1, y1, r1) { return g0.call(this, x0, y0, r0 > 0 ? r0 : 0, x1, y1, r1 > 0 ? r1 : 0); };
  } catch (e) { }

  // the crate film is a full-screen layer: going to the title screen or into a run ends it (the reward is already granted)
  const closeCrate = () => { try { if (window.__crate98Close) window.__crate98Close(); } catch (e) { errLog(e); } };
  const db105 = Director.begin.bind(Director);
  Director.begin = function () { closeCrate(); return db105.apply(this, arguments); };
  const ot105 = UI.openTitle.bind(UI);
  UI.openTitle = function () { closeCrate(); return ot105.apply(this, arguments); };

  // the in-run hero perk chip stayed on the results screen (its updater runs only during play)
  Sim98.menu.push(() => { const a = document.getElementById('arch97-badge'); if (a && a.style.display !== 'none') a.style.display = 'none'; });

  // a boss taunt / radio bubble started near the end of a fight stayed over the results, the comics and the credits
  // (its timer only ran during play): outside a run it keeps counting down, and leaving a run closes it
  Sim98.menu.push(() => { try { const S = StoryOverhaul95; if (S.el && S.el.classList.contains('on')) { S.timer = 0; S.el.classList.remove('on'); } } catch (e) { } });
  // in-run HUD pieces whose updaters run only during play stayed on the results and title screens
  // (the boss bar, the style rank, the synergy tags): outside a run they are hidden; the next run shows them again
  const RUN_HUD = ['syn92-hud', 'boss-hud101', 'style89-badge', 'vig101'];
  Sim98.menu.push(() => { for (const id of RUN_HUD) { const h = document.getElementById(id); if (h && h.style.display !== 'none') h.style.display = 'none'; } });
})();

/* --- MODULE 12: v106.0 THE GRAND FINALE — the last stage of the story ends the whole game --- */
(function () {
  'use strict';
  const LAST = '23-4';
  if (typeof HE !== 'undefined') Object.assign(HE, {
    "EPILOGUE · THE LAST LEGEND": "אפילוג · האגדה האחרונה",
    "OTAKEMARU.EXE: THE LAST LEGEND IS OVER.": "OTAKEMARU.EXE: האגדה האחרונה נגמרה.",
    "SNOW SETTLES ON THE SHRINE. FOR THE FIRST TIME IN A HUNDRED YEARS, NOTHING IN NEO-EDO IS HUNTING ANYONE.": "השלג שוקע על המקדש. לראשונה מזה מאה שנה, שום דבר בניאו-אדו לא צד אף אחד.",
    "Every machine that ran this city is asleep.": "כל מכונה שניהלה את העיר הזאת ישנה.",
    "Then the city is ours.": "אז העיר שלנו.",
    "From the Titan Express to the oni king. Same blade the whole way.": "מהטיטאן אקספרס ועד מלך האוני. אותו להב כל הדרך.",
    "THE END": "סוף",
    "THE WHOLE STORY IS COMPLETE": "כל הסיפור הושלם",
    "THE LEGENDS YOU ENDED": "האגדות שסיימת",
    "THE CAST": "הצוות",
    "REN — the blade": "רן — הלהב",
    "MIKA — the voice in your ear": "מיקה — הקול באוזן שלך",
    "KAGE — the shadow who came back": "קאגה — הצל שחזר",
    "YOUR JOURNEY": "המסע שלך",
    "{0} STAGES CLEARED": "{0} שלבים הושלמו",
    "{0} STARS": "{0} כוכבים",
    "{0} ENEMIES CUT DOWN": "{0} אויבים נחתכו",
    "BEST COMBO x{0}": "הקומבו הטוב ביותר x{0}",
    "NEW GAME+ IS WAITING ON THE STORY MAP": "משחק חדש+ מחכה במפת הסיפור",
    "LEGEND OF NEO-EDO": "אגדת ניאו-אדו",
    "Finish the whole story": "סיים את כל הסיפור",
    "Thank you for playing.": "תודה ששיחקת.",
    "You finished the whole story. Roll the credits.": "סיימת את כל הסיפור. הקרדיטים מחכים."
  });

  // the epilogue: four panels, from the fallen king to the morning after
  COMICS.end8 = { t: 'EPILOGUE · THE LAST LEGEND', p: [
    { k: 'boss', id: 'otakemaru', down: 1, cap: 'OTAKEMARU.EXE: THE LAST LEGEND IS OVER.' },
    { k: 'dawn', cap: 'SNOW SETTLES ON THE SHRINE. FOR THE FIRST TIME IN A HUNDRED YEARS, NOTHING IN NEO-EDO IS HUNTING ANYONE.' },
    { k: 'duo', who: 'M', say: 'Every machine that ran this city is asleep.', who2: 'R', say2: 'Then the city is ours.' },
    { k: 'face', who: 'K', say: 'From the Titan Express to the oni king. Same blade the whole way.' }] };

  ACHS.push({ id: 'legend', name: 'LEGEND OF NEO-EDO', d: 'Finish the whole story', r: 1000 });

  // the closing credits: the whole game, then the player's own journey
  const roll = () => {
    const d = Store.data, st = d.stats || {}, cleared = Object.keys(d.story.stars || {}).filter(k => d.story.stars[k] > 0).length;
    const L = lt, F = ltf;
    return [['OVERDRIVE: CYBER SLASH', 'big'], ['', ''], [L('THE END'), 'big gold'], [L('THE WHOLE STORY IS COMPLETE'), 'gold'], ['', ''],
      [L('THE LEGENDS YOU ENDED'), 'gold'], ...['shogun', 'prime', 'genesis', 'oryu', 'izanami', 'hyakki', 'otakemaru'].filter(id => BOSS_INFO[id]).map(id => [L(BOSS_INFO[id].name), '']), ['', ''],
      [L('THE CAST'), 'gold'], [L('REN — the blade'), ''], [L('MIKA — the voice in your ear'), ''], [L('KAGE — the shadow who came back'), ''], ['', ''],
      [L('YOUR JOURNEY'), 'gold'], [F('{0} STAGES CLEARED', cleared), ''], [F('{0} STARS', Store.stars()), ''],
      ...(st.kills ? [[F('{0} ENEMIES CUT DOWN', fmtNum(st.kills)), '']] : []), ...(st.maxCombo ? [[F('BEST COMBO x{0}', st.maxCombo), '']] : []), ['', ''],
      [L('LEGEND OF NEO-EDO'), 'gold'], [L('NEW GAME+ IS WAITING ON THE STORY MAP'), ''], ['', ''], [L('Thank you for playing.'), 'big']];
  };
  const cr0 = Flow.credits.bind(Flow);
  Flow.credits = function (act) {
    if (act !== 8) return cr0.apply(this, arguments);
    const d = Store.data;
    if (!d.seen.cmEnd8) { d.seen.cmEnd8 = 1; Store.touch(); Comic.play('end8', () => this.credits(8)); return; } // the epilogue first
    ach('legend');
    G.state = 'MENU'; UI.show('credits'); const box = $('crRoll'); box.textContent = '';
    for (const [t, c] of roll()) { const e = el('div', c, t || ' '); if (/big/.test(c)) { e.style.fontSize = '1.35em'; e.style.letterSpacing = '.12em'; e.style.margin = '.4em 0'; } box.appendChild(e); }
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; box.style.animationDuration = '58s'; // (a longer roll: it is the whole game)
    Aud.intensity = 2; Aud.music('credits'); Aud.say('Neo Edo is free', 1);
  };

  // the last stage's results lead to the finale, the first time (not in New Game+)
  const or0 = UI.openResult.bind(UI);
  UI.openResult = function (o) {
    try {
      if (o && G.mode === 'story' && G.stage && G.stage.id === LAST && G.won && !G.ngp) {
        o.main = [lt('ROLL CREDITS'), () => Flow.credits(8)];
        (o.notes = o.notes || []).unshift({ t: lt('You finished the whole story. Roll the credits.'), c: 'gold' });
      }
    } catch (e) { errLog(e); }
    return or0.apply(this, arguments);
  };

  // the story map's EPILOGUE button for the oni chapter, once it is cleared
  const rs0 = UI.renderStory.bind(UI);
  UI.renderStory = function () {
    const r = rs0.apply(this, arguments);
    try { const ch = STAGE_BY_ID[LAST].ch, b = $('stEpi'); if (b && this.storyCh === ch && Store.data.story.stars[LAST]) { b.classList.remove('hidden'); b.onclick = () => { Aud.sfx('ui'); Comic.play('end8', () => this.openStory()); }; } } catch (e) { errLog(e); }
    return r;
  };
})();

/* --- MODULE 13: v106.0 ORDER — settings that fit the device, one switch per thing, one ghost --- */
(function () {
  'use strict';
  if (typeof HE !== 'undefined') Object.assign(HE, { "ONLINE": "מקוון", "Play a run to post your first high score!": "שחק ריצה כדי לרשום את השיא הראשון שלך!", "STUDIO SOUNDTRACK": "פסקול אולפן", "Pick your own music for every moment of the game. The files stay on this device.": "בחר מוזיקה משלך לכל רגע במשחק. הקבצים נשמרים רק במכשיר הזה.", "WEAPON CHIPS": "צ'יפים לנשק", "+35% Elite spawn chance": "+35% סיכוי להופעת עילית", "Enemy bullets fly +22% faster": "יריות האויבים מהירות ב-22%", "-1 Max Shield (high stakes)": "-1 מגן מקסימלי (הימור גבוה)", "Enemies move +18% faster": "האויבים זזים מהר יותר ב-18%", "Character voices": "קולות הדמויות", "GAME VOICE": "קול המשחק", "Camera follows your aim": "המצלמה עוקבת אחרי הכיוון" });
  const isDesk = () => { try { return S90.isDesk(); } catch (e) { return false; } };
  const row = id => { const b = document.getElementById(id); return b ? b.closest('.set') || b.parentElement : null; };
  const hide = id => { const r = row(id); if (r) r.style.display = 'none'; };
  // a settings row like the others: a label and a button that cycles its values
  const cycleRow = (label, key, opts, names) => {
    const s = Store.data.settings, r = el('div', 'set'); r.appendChild(el('span', '', lt(label)));
    const b = el('button', 'tog on'); b.id = 'set-' + key; b.type = 'button';
    const idx = () => { const k = opts.indexOf(s[key] == null ? opts[0] : s[key]); return k < 0 ? 0 : k; };
    b.textContent = lt(names[idx()]);
    b.onclick = () => { s[key] = opts[(idx() + 1) % opts.length]; b.textContent = lt(names[idx()]); Aud.sfx('ui'); Store.touch(); if (key === 'cvoice' && s.cvoice) Voices.speak('M', lt('Hi, Mika. Where do you want me?'), 'Hi, Mika. Where do you want me?'); /* (a sample of the voice just chosen) */ };
    r.appendChild(b); return r;
  };
  const os0 = UI.openSettings.bind(UI);
  UI.openSettings = function () {
    const r = os0.apply(this, arguments);
    try {
      const s = Store.data.settings, desk = isDesk();
      // one announcer switch: the GAMEPLAY copy goes, "Voice callouts" (SOUND) rules both
      hide('set-voice96'); s.voice96 = null;
      // the character voices and the aim camera lost their switches in the v98 redesign
      const vr = row('set-voice');
      if (vr && !document.getElementById('set-cvoice')) vr.parentElement.insertBefore(cycleRow('Character voices', 'cvoice', [1, 2, 0], ['ON', 'GAME VOICE', 'OFF']), vr.nextSibling);
      const sr = row('set-shake');
      if (sr && !document.getElementById('set-lean')) sr.parentElement.insertBefore(cycleRow('Camera follows your aim', 'lean', [1, 0], ['ON', 'OFF']), sr.nextSibling);
      // settings for the device in hand
      if (!desk) { for (const id of ['set-wasd90', 'set-instSlash90', 'set-maim', 'set-xh']) hide(id); const kt = [...document.querySelectorAll('#setTabs button')].find(b => b.textContent === S98L('KEYS')); if (kt) kt.style.display = 'none'; const ar = row('set-air96'); if (ar && ar.firstChild) ar.firstChild.textContent = ar.firstChild.textContent.replace(/\s*\[F\]/, ''); }
      else for (const id of ['set-tap', 'set-sens', 'set-lefty', 'set-haptics']) hide(id);
      // the 3D options only matter in 3D
      if (!(s.d3 > 0)) { hide('set-style3d91'); hide('set-actionCam101'); }
      const d3b = document.getElementById('set-d3'); if (d3b && !d3b.dataset.o106) { d3b.dataset.o106 = 1; d3b.addEventListener('click', () => setTimeout(() => { if (UI.cur === 'settings') UI.openSettings(); }, 0)); }
    } catch (e) { errLog(e); }
    return r;
  };
  // v107: one choice instead of twelve switches: FULL (every newer system), CLASSIC (the game before them) or CUSTOM (the switches)
  const SYS107 = ['air96', 'props96', 'events96', 'events91', 'armor96', 'clash91', 'rival91', 'awaken91', 'syn92', 'squad92'], EXTRA107 = ['ghost96', 'fcam96'];
  const styleOf = s => { if (s.style107) return s.style107; const on = SYS107.filter(k => s[k] == null || !!s[k]).length; return on === SYS107.length ? 'full' : on === 0 ? 'classic' : 'custom'; };
  const os107 = UI.openSettings.bind(UI);
  UI.openSettings = function () {
    const r = os107.apply(this, arguments);
    try {
      const s = Store.data.settings, first = row('set-air96'); if (!first || document.getElementById('set-style107')) return r;
      const opts = ['full', 'classic', 'custom'], names = ['FULL', 'CLASSIC', 'CUSTOM'];
      const rr = el('div', 'set'); rr.appendChild(el('span', '', lt('Game style')));
      const b = el('button', 'tog on'); b.id = 'set-style107'; b.type = 'button';
      const show = () => { const st = styleOf(s); b.textContent = lt(names[opts.indexOf(st)]); for (const k of SYS107.concat(EXTRA107)) { const x = row('set-' + k); if (x) x.style.display = st === 'custom' ? '' : 'none'; }
        hint.textContent = st === 'full' ? lt('Every system in the game: blade clashes, boss armor, the launcher, rail events, squads and more.') : st === 'classic' ? lt('The pure slasher: the game without the newer systems.') : lt('Pick each system yourself.'); };
      const hint = el('div', 'small mute', ''); hint.style.margin = '-4px 0 8px';
      b.onclick = () => { const st = opts[(opts.indexOf(styleOf(s)) + 1) % 3]; s.style107 = st; if (st !== 'custom') for (const k of SYS107) s[k] = st === 'full' ? 1 : 0; Aud.sfx('ui'); Store.touch(); UI.openSettings(); };
      rr.appendChild(b); first.parentElement.insertBefore(rr, first); first.parentElement.insertBefore(hint, first); show();
    } catch (e) { errLog(e); }
    return r;
  };
  if (typeof HE !== 'undefined') Object.assign(HE, { "Game style": "סגנון משחק", "FULL": "מלא", "CLASSIC": "קלאסי", "CUSTOM": "מותאם אישית",
    "Every system in the game: blade clashes, boss armor, the launcher, rail events, squads and more.": "כל המערכות במשחק: התנגשות להבים, שריון בוסים, המקפצה, אירועי מסילה, חוליות ועוד.",
    "The pure slasher: the game without the newer systems.": "הסלאשר הטהור: המשחק בלי המערכות החדשות.", "Pick each system yourself.": "בחר כל מערכת בעצמך." });
  function S98L(t) { return typeof lt === 'function' ? lt(t) : t; }

  // one ghost: the 3D ghost also runs the challenge, rival and daily ghosts (it only knew its own best before)
  try {
    const GR = window.__V96 && window.__V96.GhostRun96;
    if (GR) {
      const t0 = GR.tick.bind(GR);
      GR.tick = function (rd) {
        if (Ghost.playOn && Ghost.play && G.state === 'PLAY' && !REPLAY.on && typeof R3 !== 'undefined' && R3.ok && R3.root) {
          const q = Ghost.posAt(G.time); const saved = this.pb;
          if (q) { this.pb = { frames: [[0, q.x, q.y]] }; this.runT = 0; } // (the next draw puts it where the race ghost is)
          const r = t0(rd); this.pb = saved; return r;
        }
        return t0(rd);
      };
    }
  } catch (e) { }
})();

/* --- MODULE 14: v106.0 THE FIRST MINUTE — a new player sees one button and is playing a second later --- */
(function () {
  'use strict';
  const fresh = () => { try { const d = Store.data; return !d.uiAll && (d.story.unlocked | 0) === 0; } catch (e) { return false; } };
  const isDesk = () => { try { return S90.isDesk(); } catch (e) { return false; } };
  // the home screen's command bar (v92-v97) opens with the story like the rest of the title screen
  const NEED = { 'auth93-btn': 1, 'lb92-btn': 2, 'ost95-btn': 3, 'chips96-btn': 4 };
  const tidy = () => {
    try {
      const d = Store.data, lv = Gate.lv();
      for (const id in NEED) { const b = document.getElementById(id); if (b) b.style.setProperty('display', d.uiAll || lv >= NEED[id] ? '' : 'none', d.uiAll || lv >= NEED[id] ? '' : 'important'); }
      const k = document.getElementById('help97-btn'); if (k && !isDesk()) k.style.setProperty('display', 'none', 'important'); // (keyboard help: only with a keyboard)
      const bar = document.getElementById('cmdbar98'); if (bar) bar.style.display = [...bar.children].some(c => getComputedStyle(c).display !== 'none') ? '' : 'none';
    } catch (e) { }
  };
  Sim98.menu.push(() => { if (UI.cur === 'title') tidy(); });

  // the very first STORY press plays the opening and stage 1-1 at once (the story map comes after the first stage)
  const hook = () => {
    const b = document.getElementById('bStory'); if (!b || b.dataset.fm106) return; b.dataset.fm106 = 1;
    b.addEventListener('click', e => { if (!fresh() || Store.data.story.stars['1-1']) return; e.stopImmediatePropagation(); e.preventDefault(); Aud.sfx('ui'); Flow.startStory(0); }, true);
  };
  const ot0 = UI.openTitle.bind(UI);
  UI.openTitle = function () { const r = ot0.apply(this, arguments); hook(); tidy(); return r; };

  // the very first run: after the prologue, only the two lines that matter before the first cut
  // (where you are, and how to aim); the full talk is there on every later visit to 1-1
  const ss0 = Flow.startStory.bind(Flow);
  Flow.startStory = function (idx) {
    const s = STAGES[idx];
    if (idx === 0 && s && !Store.data.story.prologue && !s.pre0) { s.pre0 = s.pre; s.pre = [s.pre[0], s.pre[2]].filter(Boolean); }
    return ss0.apply(this, arguments);
  };
  const ep0 = Flow.enterPlay.bind(Flow);
  Flow.enterPlay = function () { const s = STAGES[0]; if (s && s.pre0) { s.pre = s.pre0; s.pre0 = null; } return ep0.apply(this, arguments); };

  // while the tutorial shows an instruction, the tips and Mika's radio wait for it (they used to print over it)
  const waitT = [], waitC = [];
  const teaching = () => (typeof Tut !== 'undefined' && Tut.cur) || (G.mode === 'story' && G.stage && G.stage.tut === 'aim' && G.kills < 2); // (Tut prompts, and the drag-to-aim lesson of 1-1)
  const h0 = hint;
  hint = function (id, text) { if (teaching() && G.state === 'PLAY') { if (!waitT.some(q => q[0] === id)) waitT.push([id, text]); return; } return h0(id, text); };
  const cs0 = Comms.say.bind(Comms);
  Comms.say = function (key, force) { if (teaching() && G.state === 'PLAY') { if (force && !waitC.some(q => q[0] === key)) waitC.push([key, force]); return; } return cs0(key, force); };
  Pipe.on('post', 'wait106', () => {
    if (G.state !== 'PLAY') { waitT.length = 0; waitC.length = 0; return; }
    if (teaching() || G.hintT > 0) return;
    if (waitC.length) { const [k, f] = waitC.shift(); cs0(k, f); } else if (waitT.length) { const [id, t] = waitT.shift(); h0(id, t); }
  }, 60);
})();

/* --- MODULE 15: v107.0 STAGE PACING — combo stages keep a combo alive, reflect stages always have shots to send back --- */
(function () {
  'use strict';
  // Story stages only (they are never recorded as replays). Dice go through R like every simulation rule.
  // Bot runs at a human pace showed combo stages swinging from 25 s to never (enemies spawn at the edges and the
  // combo ends 3.4 s after the last kill) and reflect stages dragging past two minutes when no one was shooting.
  const near = r => { for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (e.alive && e.al <= 0 && e.type !== ET.TREASURE && Math.hypot(e.x - P.x, e.y - P.y) < r) return true; } return false; };
  const count = t => { let n = 0; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (e.alive && e.type === t) n++; } return n; };
  const incoming = () => { for (let i = 0; i < BU.n; i++) { const b = BU.a[i]; if (b.alive && !b.rf) return true; } return false; };
  let feedT = 0, quietT = 0, lastK = 0;
  Sim98.steps.push(dt => {
    if (G.mode !== 'story' || G.state !== 'PLAY' || G.freeze > 0 || !G.obj || G.won) { feedT = quietT = 0; lastK = G.kills | 0; return; }
    const o = G.obj; feedT -= dt;
    if (o.t === 'combo') {
      if ((G.kills | 0) > lastK && G.combo > 0) G.ct = Math.max(G.ct, 4.2); // a little more time between kills on the stage built around them
      lastK = G.kills | 0;
      // the combo is about to run out and nothing is in reach: one more enemy steps in close enough to reach
      if (G.combo > 0 && G.ct < 2 && feedT <= 0 && !near(320) && Director.liveHostiles() < CFG.maxEnemies - 2) {
        const a = R.f() * Math.PI * 2, d = 200 + R.f() * 80;
        const x = clamp(P.x + Math.cos(a) * d, V.L + 40, V.R - 40), y = clamp(P.y + Math.sin(a) * d, 80, V.VH - 140);
        const e = spawnEnemy(Director.pool.length ? Director.pickType() : ET.DRONE, x, y, false); if (e) e.spawnT = .35;
        feedT = 1.2;
      }
    } else if (o.t === 'reflect') {
      // no shot in the air for a while and fewer than two snipers on the roof: a sniper climbs up
      quietT = incoming() ? 0 : quietT + dt;
      if (quietT > 2.2 && feedT <= 0 && count(ET.SNIPER) < 2 && Director.liveHostiles() < CFG.maxEnemies - 2) {
        const e = spawnEnemy(ET.SNIPER, V.L + 60 + R.f() * (V.R - V.L - 120), 70 + R.f() * 60, false); if (e) e.spawnT = .5;
        feedT = 3; quietT = 0;
      }
    }
  });

  // on a combo stage every hit that lands keeps the combo alive (in later chapters an enemy can take several cuts,
  // and the combo used to run out while you were still cutting the one in front of you); kills still count it up
  const de107 = damageEnemy;
  damageEnemy = function (e, d) {
    const r = de107.apply(this, arguments);
    try { if (G.mode === 'story' && G.obj && G.obj.t === 'combo' && G.state === 'PLAY' && G.combo > 0 && e && d > 0) G.ct = Math.max(G.ct, 2.6); } catch (er) { }
    return r;
  };
})();

/* --- MODULE 16: v107.0 RESULTS AS A SEQUENCE — one beat at a time, one main way on --- */
(function () {
  'use strict';
  const or0 = UI.openResult.bind(UI);
  UI.openResult = function (o) {
    const r = or0.apply(this, arguments);
    try {
      const sc = document.getElementById('s-result'), col = sc && sc.querySelector('.col'); if (!col) return r;
      sc.classList.remove('seq107', 'seqdone'); void sc.offsetWidth;
      let t = 0; const at = (e, d) => { if (e) e.style.setProperty('--d', d.toFixed(2) + 's'); };
      for (const e of col.children) {
        if (e.classList.contains('hidden')) continue;
        switch (e.id) {
          case 'rsEyebrow': at(e, 0); break;
          case 'rsTitle': at(e, .05); t = .45; break;
          case 'rsStars': case 'rsBest': at(e, t); t += .25; break;
          case 'rsGrade': at(e, t); t += .45; break;
          case 'rsStats': at(e, t); [...e.children].forEach((c, i) => at(c, t + .08 + i * .09)); t += .2 + e.children.length * .09; break;
          case 'rsMain': t += .15; at(e, t); t += .15; break;
          default: at(e, t); t += .07;
        }
      }
      sc.classList.add('seq107');
      // one main button: SHARE & CHALLENGE was a second gold button right under it
      const sh = document.getElementById('rsShare'); if (sh) { sh.classList.remove('gold'); sh.classList.add('ghost'); }
      // achievements earned in the run join the summary as gold lines, instead of a pop-up over the title
      const notes = document.getElementById('rsNotes');
      if (notes && UI.achQ.length) {
        for (const a of UI.achQ.splice(0)) notes.insertBefore(el('div', 'gold', '🏆 ' + lt('ACHIEVEMENT UNLOCKED') + ' · ' + lt(a.name) + '  +' + a.r + ' CR'), notes.firstChild);
        notes.classList.remove('hidden'); Aud.sfx('star', 2);
      }
      // a tap shows everything at once
      if (!sc.dataset.skip107) { sc.dataset.skip107 = 1; sc.addEventListener('pointerdown', () => { if (sc.classList.contains('seq107')) sc.classList.add('seqdone'); }, true); }
    } catch (e) { errLog(e); }
    return r;
  };
})();

/* --- MODULE 17: v107.0 MOODS AND ENTRANCES — portraits that react to the line, bosses that arrive like bosses --- */
(function () {
  'use strict';
  if (typeof HE !== 'undefined') Object.assign(HE, { "Drop from stages, runs and crates. Evolve blades and heroes, tune weapons and forge legends with them.": "נופלות משלבים, מריצות ומתיבות. בעזרתן משדרגים להבים וגיבורים, מכווננים נשקים ומחשלים אגדות.", "The SECRETS chapter opens an EX boss for every act you finish.": "פרק הסודות פותח בוס EX לכל מערכה שתסיימו.", "Finish an act to open its EX stage": "סיימו מערכה כדי לפתוח את שלב ה-EX שלה", "An EX boss for every act": "בוס EX לכל מערכה", "FIRST ENCOUNTER": "מפגש ראשון", "TAP TO SKIP": "הקש כדי לדלג" });

  /* ---- dialogue moods, read from the line itself (any language): a shout, a question, a hesitation ---- */
  const moodOf = s => {
    s = String(s || ''); const lat = s.replace(/[^A-Za-z]/g, ''), caps = lat.length > 10 && lat.replace(/[^A-Z]/g, '').length / lat.length > .75;
    if (/!/.test(s) || caps) return 'shout';
    if (/(\.\.\.|…)/.test(s)) return 'sad';
    if (/\?\s*["'”]?\s*$/.test(s)) return 'q';
    return '';
  };
  const ld0 = Dlg.load.bind(Dlg);
  Dlg.load = function () {
    const r = ld0.apply(this, arguments);
    try {
      this.mood = moodOf(this.text); this.moodT = 0;
      this.cps = this.mood === 'shout' ? 60 : this.mood === 'sad' ? 34 : 48;
      const box = $('dlg').querySelector('.box'); box.classList.remove('mood-shout', 'mood-sad', 'mood-q'); void box.offsetWidth; if (this.mood) box.classList.add('mood-' + this.mood);
    } catch (e) { }
    return r;
  };
  Dlg.drawPortrait = function () {
    if (!this.ptx) { this.pc = $('dlgPort'); this.ptx = this.pc.getContext('2d'); }
    const g = this.ptx, W = 168, t = this.pt, talking = this.shown < this.text.length, mouth = talking ? Math.abs(Math.sin(t * 18)) : 0, col = this.c.col, m = this.mood || '';
    this.moodT = (this.moodT || 0) + RDT; const mt = this.moodT, calm = CALM;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05060f'; g.fillRect(0, 0, W, W);
    const bg = g.createLinearGradient(0, 0, 0, W); bg.addColorStop(0, m === 'sad' ? '#0a1026' : '#0d1433'); bg.addColorStop(1, '#05060f'); g.fillStyle = bg; g.fillRect(0, 0, W, W);
    if (m === 'shout' && !calm) { // speed lines and a flash in the speaker's color
      const f = Math.max(0, 1 - mt * 2.5); g.save(); g.translate(84, 90); g.globalAlpha = .18 + .3 * f; g.strokeStyle = col; g.lineWidth = 2;
      for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + t * .4, r0 = 52 + ((t * 120 + k * 37) % 40); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * (r0 + 40), Math.sin(a) * (r0 + 40)); g.stroke(); }
      g.restore(); if (f > 0) { g.globalAlpha = .35 * f; g.fillStyle = col; g.fillRect(0, 0, W, W); }
    }
    g.globalAlpha = .12; g.fillStyle = col; for (let y = (t * 30) % 6; y < W; y += 6) g.fillRect(0, y, W, 2); g.globalAlpha = 1;
    g.save();
    let x = 84, y = 96 + Math.sin(t * 2) * 2;
    if (m === 'shout' && talking && !calm) { x += (Math.random() - .5) * 3.5; y += (Math.random() - .5) * 2.5; }
    if (m === 'sad') y += 3 + Math.sin(t * 1.2) * 1.2; // the head a little lower
    g.translate(x, y);
    if (m === 'q') g.rotate(-.1 * Math.min(1, mt * 4)); // a tilt of the head on a question
    if (talking) g.scale(1, 1 - .022 * mouth); // small nods with the syllables
    charPortrait(g, this.cid, t, mouth, col);
    g.restore();
    if (m === 'sad') { g.globalAlpha = .22; g.fillStyle = '#1a2a6a'; g.fillRect(0, 0, W, W); g.globalAlpha = 1; }
    g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, W - 4);
  };

  /* ---- the first time the story meets a boss: a longer entrance with its name cut in and a line of its own ---- */
  const quote = id => { try { const L = StoryOverhaul95.LINES[id]; if (!L || !L.p2) return ''; return StoryOverhaul95.isHe() ? L.p2[1] : L.p2[0]; } catch (e) { return ''; } };
  const bs0 = Boss.spawn.bind(Boss);
  Boss.spawn = function (id) {
    const r = bs0.apply(this, arguments);
    try {
      const d = Store.data, k = 'bi107_' + id;
      if (G.mode === 'story' && !REPLAY.on && !d.seen[k] && G.cine && G.cine.k === 'boss' && !CALM) { // (story runs are never replays)
        d.seen[k] = 1; Store.touch();
        G.cine.d = 3.8; G.freeze = 3.8; G.cine.first = 1; G.cine.q = quote(id);
      }
    } catch (e) { errLog(e); }
    return r;
  };
  const ci0 = HUD.cine.bind(HUD);
  HUD.cine = function (rd) {
    const c = G.cine, r = ci0.apply(this, arguments);
    try {
      if (!c || !c.first || c.k !== 'boss' || G.cine !== c) return r;
      const info = BOSS_INFO[c.id] || {}, y = V.VH * .42, a = Math.min(1, c.t * 4, (c.d - c.t) * 4);
      cx.save(); cx.globalAlpha = a; cx.textAlign = 'center';
      // a blade cut across the band as the name lands
      const u = clamp((c.t - .25) / .35, 0, 1); if (u > 0 && u < 1) { cx.strokeStyle = '#ffffff'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-20 + u * (V.VW + 40) - 60, y + 60); cx.lineTo(-20 + u * (V.VW + 40), y + 40); cx.stroke(); }
      cx.font = '700 11px ' + FONT_M; cx.fillStyle = info.col || '#ff0844'; cx.fillText('— ' + lt('FIRST ENCOUNTER') + ' —', V.CX, y - 44);
      if (c.q) { const n = Math.max(0, Math.min(c.q.length, ((c.t - .9) * 38) | 0)); if (n > 0) { cx.font = 'italic 700 14px ' + FONT_D; cx.fillStyle = '#ffffff'; wrapText(c.q.slice(0, n), V.CX, y + 132, Math.min(V.VW - 40, 340), 18); } }
      cx.globalAlpha = a * .6; cx.font = '700 10px ' + FONT_M; cx.fillStyle = '#e8fbff'; cx.fillText(lt('TAP TO SKIP'), V.CX, V.VH - 78);
      cx.restore();
    } catch (e) { }
    return r;
  };
  function wrapText(s, x, y, w, lh) { const words = s.split(' '); let line = '', yy = y; for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (cx.measureText(tst).width > w && line) { cx.fillText(line, x, yy); line = wd; yy += lh; } else line = tst; } if (line) cx.fillText(line, x, yy); }
  // a tap skips the long entrance
  window.addEventListener('pointerdown', () => { const c = G.cine; if (c && c.first && c.k === 'boss' && G.freeze > .3) { G.freeze = .3; c.t = Math.max(c.t, c.d - .3); } }, true);

  // Mika's v95 'memory core' radio line came at the start of every story stage, the same eight lines each time,
  // and covered the boss entrance on boss stages: now once, on the first stage of the first chapter, and never over a boss
  const ss95 = StoryOverhaul95.onStoryStart.bind(StoryOverhaul95);
  StoryOverhaul95.onStoryStart = function (mode) {
    try { const d = Store.data; if (mode !== 'story' || d.seen.so95line || !G.stage || G.stage.idx !== 0) return; d.seen.so95line = 1; Store.touch(); } catch (e) { return; }
    return ss95.apply(this, arguments);
  };
  const say95 = StoryOverhaul95.say.bind(StoryOverhaul95);
  StoryOverhaul95.say = function () { if (G.cine && G.cine.k === 'boss') return; return say95.apply(this, arguments); };
})();

/* --- MODULE 18: v107.0 THE RAIL MAP — the chapters as stations on one line through Neo-Edo --- */
(function () {
  'use strict';
  const rs0 = UI.renderStory.bind(UI);
  UI.renderStory = function () {
    const r = rs0.apply(this, arguments);
    try {
      const tabs = $('stTabs'); if (!tabs) return r;
      tabs.classList.add('rail107'); tabs.style.gridTemplateColumns = '';
      const st = Store.data.story.stars;
      [...tabs.children].forEach((b, i) => {
        const first = chFirst(i), n = chLen(i); let all = n > 0;
        for (let k = first; k < first + n; k++) if (!STAGES[k] || !(st[STAGES[k].id] > 0)) { all = false; break; }
        b.classList.toggle('done', all && !b.classList.contains('on')); // a station you have passed is lit
      });
      // the line rolls to where you are
      const on = tabs.querySelector('button.on');
      if (on && tabs.dataset.at !== String(this.storyCh)) { tabs.dataset.at = this.storyCh; requestAnimationFrame(() => { try { on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: tabs.dataset.seen ? 'smooth' : 'auto' }); tabs.dataset.seen = 1; } catch (e) { } }); }
    } catch (e) { errLog(e); }
    return r;
  };
})();

/* --- MODULE 19: v107.0 A TIDIER HOME — the story first, the rest folded away, one window at a time --- */
(function () {
  'use strict';
  // the story button sat right under the bottom navigation bar on a phone (604-700 px under a bar at 588-701):
  // it moves up under the logo, and the screen keeps room for the bar at the bottom
  const tidy = () => {
    try {
      if (UI.cur !== 'title') return;
      const L = document.querySelector('#s-title .deckL'), logo = L && L.querySelector('.logo'), st = document.getElementById('bStory');
      if (L && logo && st && logo.nextElementSibling !== st) L.insertBefore(st, logo.nextSibling);
      const nav = document.getElementById('tNav'); if (nav) document.documentElement.style.setProperty('--tnav107', Math.round(nav.getBoundingClientRect().height || 110) + 'px');
    } catch (e) { }
  };
  const ot0 = UI.openTitle.bind(UI);
  UI.openTitle = function () { const r = ot0.apply(this, arguments); tidy(); return r; };
  Sim98.menu.push(tidy);

  // TODAY stays folded until you open it (its header already says REWARD READY); it used to open itself, 630 px tall
  const ts0 = Today.sync.bind(Today);
  Today.sync = function () {
    const r = ts0.apply(this, arguments);
    try { const box = $('tToday'), h = $('tTodayH'), s = Store.data.settings; if (box && h) { const open = !!s.today; box.classList.toggle('open', open); h.setAttribute('aria-expanded', open ? 'true' : 'false'); } } catch (e) { }
    return r;
  };

  // one window at a time: a reward card, a guide tip or a crate reveal waits for the one already on screen
  const OV = '.unlock39, .coach46';
  const waiting = [];
  const visible = except => [...document.querySelectorAll(OV)].some(e => e !== except && e.isConnected && e.style.display !== 'none' && getComputedStyle(e).display !== 'none');
  new MutationObserver(muts => {
    for (const m of muts) {
      for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches && n.matches(OV) && !n.classList.contains('cr-rev') && visible(n)) { n.style.display = 'none'; waiting.push(n); }
      if (m.removedNodes.length && waiting.length && !visible()) { const n = waiting.shift(); if (n.isConnected) n.style.display = ''; }
    }
  }).observe(document.body, { childList: true, subtree: true });
})();

/* --- MODULE 20: v108.0 CHASE CAMERA — 3D seen from behind the hero, every marking in its place --- */
(function () {
  'use strict';
  // Settings > Graphics > 3D CAMERA: TOP (the classic view) or CHASE. Only the view changes; the simulation, replays and
  // tests do not. A perspective camera behind and above the hero looks up the roof where the enemies come from. It does not
  // turn with every dash (up on the screen stays forward); it leans with sideways moves and pulls back to frame a boss.
  //  · the world layer (rings, warnings, aim lines, effects) is drawn into a roof-sized canvas laid on the roof as a texture
  //  · numbers and labels that stand up (W3D.stand) are drawn on the screen above their spot, sized by distance
  //  · an energy wall marks every edge of the play area: no invisible walls
  //  · arrows at the screen edge point at enemies out of view
  //  · a touch is cast onto the roof through the perspective camera
  if (typeof HE !== 'undefined') Object.assign(HE, { "3D camera": "מצלמת 3D", "TOP": "מלמעלה", "CHASE": "מרדף" });
  const T = () => THREE;
  const on = () => { try { return Store.data.settings.chase108 === 1 && W3D.live && R3.ok && R3.on && !CALM && inRun() && !(REPLAY.on && REPLAY.fast); } catch (e) { return false; } };
  const Rear = { v: 0 };
  let persp = null, ortho = null, ready = false, cx0 = 0, cy0 = 0, lean = 0, bk = 240, ht = 175, lk = 200, fog0 = null, fogOn = false;
  const V3 = () => new (T().Vector3)();

  /* ---------------- the camera ---------------- */
  const sc0 = R3.syncCam.bind(R3);
  R3.syncCam = function () {
    const live = on();
    Walls.show(live); Floor.show(live);
    if (!live) {
      if (ortho && this.cam !== ortho) { this.cam = ortho; try { this.comp.passes[0].camera = ortho; } catch (e) { } }
      if (fogOn) { this.scene.fog = fog0; fogOn = false; }
      roofLook(false);
      try { const sc = this.moon.shadow.camera; if (sc.top === 900) { sc.left = -520; sc.right = 520; sc.top = 620; sc.bottom = -620; sc.updateProjectionMatrix(); } } catch (e) { }
      ready = false; return sc0.apply(this, arguments);
    }
    if (!ortho) ortho = this.cam;
    if (this.cam !== ortho) this.cam = ortho;
    sc0.apply(this, arguments); // (the lights and the shadow camera follow as before)
    const W = this.rn.domElement.width, H = this.rn.domElement.height, dt = Math.min(.05, RDT || 1 / 60), k = ready ? 1 - Math.exp(-6 * dt) : 1; ready = true;
    if (!persp) persp = new (T().PerspectiveCamera)(58, W / H, 20, 3400);
    persp.aspect = W / H;
    const tx = clamp(P.x * .8 + V.CX * .2, V.L, V.R), ty = P.y;
    cx0 += (tx - cx0) * k; cy0 += (ty - cy0) * k;
    // smooth, but the hero never leaves the frame: a dash back toward the camera pulls the camera with it at once
    cx0 = clamp(cx0, tx - 70, tx + 70); cy0 = clamp(cy0, ty - 55, ty + 12); // (v109: a run toward the camera kept the hero at the bottom edge)
    lean += (clamp((P.vx || 0) / 900, -1, 1) * .09 - lean) * k;
    // a boss on the roof: back and up, so the hero and the boss are both in frame (never closer than the hero view)
    const B = Boss.cur && Boss.cur.enter >= 1 ? Boss.cur : null, sep = B ? clamp(cy0 - B.y, 0, 620) : 0;
    // the closer the boss stands, the higher the camera: a tall boss next to the hero must not fill the frame
    const nearB = B ? clamp(1 - sep / 420, 0, 1) : 0;
    // v110: a threat behind the hero (between the hero and the camera, out of view): the camera rises toward the top view
    // until it is in frame, and settles back once it is gone; one that is winding up an attack counts double
    let rear = 0;
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!e.alive || e.al > 0 || e.type === ET.DUMMY || e.y < ty + 30) continue; const d = Math.hypot(e.x - P.x, e.y - ty); if (d > 320) continue;
      let w = 0; try { w = EAnim.windup(e); } catch (er) { } rear = Math.max(rear, clamp(1 - (d - 70) / 300, 0, 1) * (1 + w * .4) + (e.st === 4 && e.type === ET.PHANTOM ? .4 : 0)); }
    rear = clamp(rear, 0, 1); Rear.v += (rear - Rear.v) * (rear > Rear.v ? k * 1.6 : k * .5); const rv = Rear.v;
    bk += ((B ? 330 + sep * .3 + nearB * 60 : 240 + rv * 40) - bk) * k; ht += ((B ? 320 + sep * .32 + nearB * 170 : 175 + rv * 330) - ht) * k; lk += ((B ? sep * .5 + 40 : 200 - rv * 210) - lk) * k;
    const sx = (typeof CAM !== 'undefined' ? CAM.ox || 0 : 0) * .6, sy = (typeof CAM !== 'undefined' ? CAM.oy || 0 : 0) * .6; // (screen shake)
    const px = clamp(cx0 - lean * 300, V.L - 20, V.R + 20) + sx;
    persp.position.set(px, -(cy0 + bk) - sy, Math.max(150, ht));
    persp.up.set(0, 0, 1);
    persp.lookAt(cx0 + lean * 120 + (B ? (B.x - cx0) * .35 : 0), -(cy0 - lk), 18);
    const fv = G.odT > 0 ? 64 : 58; persp.fov += (fv - persp.fov) * k;
    persp.updateProjectionMatrix(); persp.updateMatrixWorld();
    this.cam = persp; try { this.comp.passes[0].camera = persp; } catch (e) { }
    // fog hides the far end of the train (and spares the far draw calls)
    if (!fogOn) { fog0 = this.scene.fog; const bg = this.scene.background && this.scene.background.isColor ? this.scene.background : new (T().Color)('#070a1c'); this.scene.fog = new (T().Fog)(bg.clone(), 1100, 3000); fogOn = true; }
    // the moon's shadow covers what this camera sees: centred ahead of the hero, a wider area than the top view needs
    try { const sc = this.moon.shadow.camera, fx = cx0, fy = cy0 - 260; this.moon.position.set(fx - 420, -(fy + 620), 1100); this.moon.target.position.set(fx, -fy, 0); this.moon.target.updateMatrixWorld();
      if (sc.top !== 900) { sc.left = -640; sc.right = 640; sc.top = 900; sc.bottom = -900; sc.updateProjectionMatrix(); } } catch (e) { }
    roofLook(true); Walls.update(dt); Floor.place();
  };
  // the 3D roof past the play area: seen at a grazing angle its wet metal mirrored the sky, a white glare with black puddles
  let roof0 = null;
  function roofLook(v) {
    const m = R3.roofMat; if (!m) return;
    if (v && !roof0) { roof0 = { rm: m.roughnessMap, r: m.roughness, mt: m.metalness, e: m.envMapIntensity }; m.roughnessMap = null; m.roughness = .88; m.metalness = .2; m.envMapIntensity = .45; m.needsUpdate = true; }
    else if (!v && roof0) { m.roughnessMap = roof0.rm; m.roughness = roof0.r; m.metalness = roof0.mt; m.envMapIntensity = roof0.e; m.needsUpdate = true; roof0 = null; }
  }
  // the finisher camera of v96 moves the camera itself: not in the chase view (the chase view frames the kill already)
  try { const FC = window.__V96 && window.__V96.FinisherCam96; if (FC) { const t0 = FC.tick.bind(FC); FC.tick = function () { if (on()) { this.t = 0; return; } return t0.apply(this, arguments); }; } } catch (e) { }

  /* ---------------- the roof layer: the 2D world drawing, laid on the roof ---------------- */
  const Floor = {
    cv: null, g: null, tex: null, mesh: null, k: 1.25, x0: -80, y0: -170, w: 0, h: 0,
    ensure() {
      // v117: only the roof the fight is on (the arena and a margin), not the whole wide screen: on a 1920 px desktop the
      // layer was 2026 x 1173 pixels sent to the graphics card every frame (51 FPS on an RTX 5070). Detail follows the
      // quality level, capped at about a million pixels.
      const lv = typeof Q !== 'undefined' ? Q.lvl | 0 : 2, x0 = Math.floor(V.L - 130), w = Math.ceil(V.R - V.L) + 260, h = V.VH + 260;
      // (one detail level for the whole run: rebuilding the layer each time the quality governor moved cost a hitch)
      let k = Math.min(1.15, Math.sqrt(1.0e6 / (w * h))); k = Math.round(k * 20) / 20; void lv;
      if (this.mesh && this.w === w && this.h === h && this.k === k && this.x0 === x0) return;
      this.x0 = x0;
      this.w = w; this.h = h; this.k = k;
      if (!this.cv) { this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); }
      this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k);
      if (this.mesh) { R3.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); }
      const t = T(); this.tex = new t.CanvasTexture(this.cv); this.tex.colorSpace = t.SRGBColorSpace; this.tex.anisotropy = 4; this.tex.generateMipmaps = false; this.tex.minFilter = t.LinearFilter;
      // v109: the layer lies just above the 3D roof and is drawn first of the see-through things (the soles stand above it).
      // Before it lay at 1.5 units as a see-through sheet drawn after the models: it hid every shadow and the soles of the
      // feet, and the hero seemed to hover over the roof.
      // (its color a shade under white: the bloom pass lights only what is brighter, so the 2D slashes, already drawn with their
      // own glow, no longer flood the near half of the screen; the 3D neon still blooms)
      this.mesh = new t.Mesh(new t.PlaneGeometry(w, h), new t.MeshBasicMaterial({ map: this.tex, color: new t.Color(.86, .86, .86), transparent: true, depthWrite: false, toneMapped: false, fog: false })); // (v113: blended again: opaque, every half-clear patch the 2D layer paints became a solid slab)
      this.mesh.renderOrder = -10; this.mesh.frustumCulled = false; R3.scene.add(this.mesh);
      // the shadows of the models fall on the layer through a shadow catcher laid on top of it
      if (!this.sh) { this.sh = new t.Mesh(new t.PlaneGeometry(1, 1), new t.ShadowMaterial({ opacity: .5, transparent: true, depthWrite: false })); this.sh.receiveShadow = true; this.sh.renderOrder = -9; this.sh.frustumCulled = false; R3.scene.add(this.sh); }
      this.sh.scale.set(w, h, 1);
      this.place();
    },
    place() { if (this.mesh) { const x = this.x0 + this.w / 2, y = -(this.y0 + this.h / 2); this.mesh.position.set(x, y, .12); this.sh.position.set(x, y, .3); } },
    show(v) { if (this.mesh) this.mesh.visible = v; if (this.sh) this.sh.visible = v && R3.rn.shadowMap.enabled; Contact.show(v); }
  };
  /* ---------------- contact: where the feet meet the roof ---------------- */
  // a soft dark patch under the hero and the boss (ambient occlusion), on every quality level, shadows or not
  const Contact = {
    list: [],
    make(size) {
      const t = T();
      if (!this.tex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.5, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); this.tex = new t.CanvasTexture(c); }
      const m = new t.Mesh(new t.PlaneGeometry(1, 1), new t.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
      m.renderOrder = 3; m.frustumCulled = false; m.base = size; /* (above the neon pool under the hero, which lit it away) */ R3.scene.add(m); this.list.push(m); return m;
    },
    show(v) { for (const m of this.list) m.visible = false; if (!v) return;
      if (!this.hero) this.hero = this.make(24); if (!this.boss) this.boss = this.make(1);
      const h = this.hero; h.visible = true;
      // off the roof (a launch, a helm breaker) the patch shrinks and fades: a jump reads as a jump, not as floating
      let air = 0; try { const hg = R3.ents.get('hero'); if (hg) air = clamp((hg.g.position.z + 1.95) / 60, 0, 1); } catch (e) { }
      const k = 1 - air * .45; h.position.set(P.x, -P.y, .8); h.scale.set(h.base * 1.15 * k, h.base * k, 1); h.material.opacity = .9 * (1 - air * .55);
      const B = Boss.cur; if (B && B.enter >= 1) { const b = this.boss, r = (B.r || 40) * 2.1; b.visible = true; b.position.set(B.x, -B.y, .8); b.scale.set(r, r, 1); b.material.opacity = .5; }
    }
  };
  // the hero's model stood with its soles 2 units over the roof (no one could tell from above): on the roof in this view
  const ah0 = R3.animHero.bind(R3);
  R3.animHero = function (g) { const r = ah0.apply(this, arguments); if (active3() && g.human) g.position.z -= 1.95; return r; };
  const active3 = () => persp && R3.cam === persp;
  let main = null, stands = [], active = false, cx0Saved = null, darkNow = false;
  window.ChaseLayer = {
    get canvas() { return Floor.cv; }, // (tests look at the roof layer)
    begin() {
      if (!on() || !persp) return false;
      try { Floor.ensure(); } catch (e) { errLog(e); return false; }
      main = cx; const g = Floor.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Floor.cv.width, Floor.cv.height);
      g.setTransform(Floor.k, 0, 0, Floor.k, -Floor.x0 * Floor.k, -Floor.y0 * Floor.k); g.direction = main.direction;
      cx = g; cx0Saved = W3D.cx0; W3D.cx0 = g; /* (drawHero and friends tell the game canvas from a shop preview by this) */ stands = []; active = true; return true;
    },
    end() {
      if (!active) return; active = false; cx = main; W3D.cx0 = cx0Saved;
      // the one extra cost of this view is sending the roof layer to the GPU: every frame on high quality, every other one below
      // (v117: at most about 75 uploads a second: a 165 Hz screen sent the layer 165 times a second for no visible gain)
      const now = performance.now(), gapMs = typeof Q !== 'undefined' && Q.lvl < 2 ? 26 : 12.5;
      if (now - (Floor.up || 0) >= gapMs) { Floor.up = now; Floor.tex.needsUpdate = true; }
      cx.save(); try { drawStands(); if (darkNow) drawDarkScreen(); drawArrows(); } catch (e) { errLog(e); } cx.restore(); darkNow = false;
    }
  };
  // what stands up (numbers, labels, bars): on the screen above its spot, a size that follows the distance
  const st0 = W3D.stand.bind(W3D);
  W3D.stand = function (x, y, f, lift) {
    if (!active) return st0(x, y, f, lift);
    const g = cx; stands.push({ x, y, f, lift: lift == null ? 3 : lift, font: g.font, ta: g.textAlign, tb: g.textBaseline, ga: g.globalAlpha, fs: g.fillStyle, ss: g.strokeStyle, lw: g.lineWidth, op: g.globalCompositeOperation });
  };
  const toScreen = (x, y, z) => { const v = V3().set(x, -y, z); const d = v.distanceTo(persp.position); v.project(persp); if (v.z > 1 || v.z < -1) return null; return { x: (v.x * .5 + .5) * cv.width, y: (-v.y * .5 + .5) * cv.height, d }; };
  function drawStands() {
    const ref = Math.hypot(bk, ht), base = V.s * V.dpr;
    for (const s of stands) {
      const p = toScreen(s.x, s.y, 0); if (!p) continue;
      const k = base * clamp(ref / p.d, .5, 1.6);
      cx.setTransform(k, 0, 0, k, p.x - k * s.x, p.y - k * (s.y + s.lift));
      cx.font = s.font; cx.textAlign = s.ta; cx.textBaseline = s.tb; cx.globalAlpha = s.ga; cx.fillStyle = s.fs; cx.strokeStyle = s.ss; cx.lineWidth = s.lw; cx.globalCompositeOperation = s.op;
      try { s.f(); } catch (e) { }
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }
  // enemies out of view: an arrow at the screen edge, in the enemy's color, the nearest first
  function drawArrows() {
    const W = cv.width, H = cv.height, m = 26 * V.dpr, hero = toScreen(P.x, P.y, 0); if (!hero) return;
    const list = [];
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (e.alive && e.al <= 0 && e.type !== ET.CLONE && e.type !== ET.DUMMY) { let w = 0; try { w = EAnim.windup(e); } catch (er) { } list.push([e.x, e.y, w > .05 ? '#ff0844' : e.col || '#ff3b5c', Math.hypot(e.x - P.x, e.y - P.y) - w * 400, w]); } }
    if (Boss.cur) list.push([Boss.cur.x, Boss.cur.y, (Boss.cur.info && Boss.cur.info.col) || '#ff0844', 0]);
    list.sort((a, b) => a[3] - b[3]);
    let n = 0;
    for (const [x, y, col, , w] of list) {
      if (n >= 7) break;
      const v = V3().set(x, -y, 20); v.project(persp); const behind = v.z > 1;
      let sx = (v.x * .5 + .5) * W, sy = (-v.y * .5 + .5) * H;
      if (!behind && sx > m && sx < W - m && sy > m && sy < H - m * 3) continue; // on screen
      if (behind) { sx = W - sx; sy = H + 200; } // (behind the camera: below the screen)
      const a = Math.atan2(sy - hero.y, sx - hero.x), r = Math.min((W / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - m * 2) / Math.abs(Math.sin(a) || 1e-6));
      const ax = W / 2 + Math.cos(a) * r, ay = H / 2 + Math.sin(a) * r;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.translate(ax, ay); cx.rotate(a);
      // (v110: an enemy out of view that is about to attack: a big red arrow that beats fast, with a ring)
      const hot = w > .05; cx.globalAlpha = hot ? .75 + .25 * Math.sin(CAM.t * 22) : .55 + .35 * Math.sin(CAM.t * 8 + n); cx.fillStyle = col;
      if (hot) { cx.strokeStyle = col; cx.lineWidth = 2 * V.dpr; cx.beginPath(); cx.arc(-4 * V.dpr, 0, (14 + 8 * (1 - w)) * V.dpr, 0, TAU); cx.stroke(); }
      cx.beginPath(); const s = (hot ? 13 + 3 * w : 9) * V.dpr; cx.moveTo(s, 0); cx.lineTo(-s * .7, s * .75); cx.lineTo(-s * .35, 0); cx.lineTo(-s * .7, -s * .75); cx.closePath(); cx.fill();
      cx.globalAlpha = 1; n++;
    }
    cx.setTransform(1, 0, 0, 1, 0, 0);
  }


  // the blackout: darkness over the whole screen with a light around the hero (on the roof layer it lay there like a black rug)
  const dd0 = drawDark;
  drawDark = function () { if (active) { if (G.dark && !(G.odT > 0)) darkNow = true; return; } return dd0.apply(this, arguments); };
  function drawDarkScreen() {
    const h = toScreen(P.x, P.y, 20), e = toScreen(P.x + 185, P.y, 20); if (!h) return;
    const W = cv.width, H = cv.height, r = clamp(e ? Math.hypot(e.x - h.x, e.y - h.y) * .6 : W * .3, W * .2, W * .32); // (near the camera the 185-unit light would cover the screen)
    cx.setTransform(1, 0, 0, 1, 0, 0);
    const g = cx.createRadialGradient(h.x, h.y, r * .55, h.x, h.y, r * 1.15); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.96)');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < EN.n; i++) { const en = EN.a[i]; if (!en.alive || en.al > 0 || dist(en.x, en.y, P.x, P.y) < 150) continue; const q = toScreen(en.x, en.y, 24); if (!q) continue; const k = clamp(Math.hypot(bk, ht) / q.d, .5, 1.5) * V.dpr; cx.fillStyle = '#ff0844'; cx.fillRect(q.x - 5 * k, q.y, 3 * k, 2 * k); cx.fillRect(q.x + 2 * k, q.y, 3 * k, 2 * k); }
  }
  /* ---------------- no invisible walls: an energy wall on every edge of the play area ---------------- */
  const Walls = {
    g: null, list: [], edges: [], flash: [0, 0, 0, 0],
    build() {
      const t = T(), c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d');
      const gr = x.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 64);
      const tex = new t.CanvasTexture(c); this.g = new t.Group();
      for (let i = 0; i < 4; i++) {
        const mat = new t.MeshBasicMaterial({ map: tex, color: new t.Color('#00f2fe'), transparent: true, opacity: .1, blending: t.AdditiveBlending, depthWrite: false, side: t.DoubleSide, fog: false, toneMapped: false });
        const m = new t.Mesh(new t.PlaneGeometry(1, 1), mat); m.frustumCulled = false; this.g.add(m); this.list.push(m);
        const e = new t.Mesh(new t.PlaneGeometry(1, 1), new t.MeshBasicMaterial({ color: new t.Color('#00f2fe'), transparent: true, opacity: .6, blending: t.AdditiveBlending, depthWrite: false, side: t.DoubleSide, fog: false, toneMapped: false })); e.frustumCulled = false; this.g.add(e); this.edges.push(e); // (a bright line along the top of the wall)
      }
      R3.scene.add(this.g);
    },
    show(v) { if (this.g) this.g.visible = v; },
    update(dt) {
      if (!this.g) this.build();
      const L = V.L, R = V.R, top = 0, bot = V.VH, h = 46, sides = [[L, top, L, bot, Math.abs(P.x - L)], [R, top, R, bot, Math.abs(R - P.x)], [L, top, R, top, Math.abs(P.y - top)], [L, bot, R, bot, Math.abs(bot - P.y)]];
      sides.forEach((s, i) => {
        const m = this.list[i], [x1, y1, x2, y2, d] = s, len = Math.hypot(x2 - x1, y2 - y1);
        // the back edge is behind the hero, between them and the camera: a glowing strip on the roof instead of a wall
        const wh = i === 3 ? 5 : h;
        m.scale.set(len, wh, 1); m.position.set((x1 + x2) / 2, -(y1 + y2) / 2, wh / 2); m.rotation.set(Math.PI / 2, 0, 0); m.rotateOnWorldAxis(new (T().Vector3)(0, 0, 1), -Math.atan2(y2 - y1, x2 - x1));
        if (d < P.r + 3) this.flash[i] = 1; this.flash[i] = Math.max(0, this.flash[i] - dt * 2.5);
        const near = clamp(1 - (d - P.r) / 110, 0, 1);
        m.material.opacity = .14 + near * .46 + this.flash[i] * .5;
        const e = this.edges[i]; e.scale.set(len, 2.2, 1); e.position.set((x1 + x2) / 2, -(y1 + y2) / 2, i === 3 ? 5 : h); e.rotation.copy(m.rotation); e.material.opacity = .45 + near * .5 + this.flash[i] * .5; e.material.color.copy(m.material.color); m.material.color.set(this.flash[i] > .3 ? '#ffffff' : G.odT > 0 ? '#ffd700' : (BG.T && BG.T.rail) || '#00f2fe'); /* (v113: the stage's own neon) */
      });
    }
  };

  /* ---------------- a touch lands where it points on the roof ---------------- */
  const up0 = W3D.unproj.bind(W3D);
  W3D.unproj = function (sx, sy) {
    if (!on() || !persp) return up0(sx, sy);
    const t = T(), rc = new t.Raycaster(); rc.setFromCamera(new t.Vector2(sx / V.VW * 2 - 1, -(sy / V.VH * 2 - 1)), persp);
    const hit = new t.Vector3(); if (!rc.ray.intersectPlane(new t.Plane(new t.Vector3(0, 0, 1), 0), hit)) return up0(sx, sy);
    return [hit.x, -hit.y];
  };

  // every screen marker the game places over a world spot (tutorial spotlights, element orbs, execution marks, ripples)
  const pj0 = W3D.proj.bind(W3D);
  W3D.proj = function (x, y, h) { if (!on() || !persp) return pj0(x, y, h); const p = toScreen(x, y, h || 0); return p ? [p.x, p.y] : [-9999, -9999]; };

  // the tutorial's spotlight took a roof point as a screen point: off target in any 3D view (classic 3D included)
  const tdr0 = Tut.draw.bind(Tut);
  Tut.draw = function () {
    const c = this.cur;
    if (c && W3D.live) { if (c.wx == null) { c.wx = c.x; c.wy = c.y; } const q = W3D.proj(c.wx, c.wy, 10), k = V.s * V.dpr; c.x = q[0] / k; c.y = q[1] / k; }
    return tdr0.apply(this, arguments);
  };

  /* ---------------- the switch: Settings > Graphics > 3D CAMERA ---------------- */
  const os0 = UI.openSettings.bind(UI);
  UI.openSettings = function () {
    const r = os0.apply(this, arguments);
    try {
      const s = Store.data.settings, d3 = document.getElementById('set-d3'), row = d3 && (d3.closest('.set') || d3.parentElement);
      if (row && !document.getElementById('set-chase108')) {
        const rr = el('div', 'set'); rr.appendChild(el('span', '', lt('3D camera')));
        const b = el('button', 'tog on'); b.id = 'set-chase108'; b.type = 'button'; b.textContent = lt(s.chase108 === 1 ? 'CHASE' : 'TOP');
        b.onclick = () => { s.chase108 = s.chase108 === 1 ? 0 : 1; if (s.chase108 === 1) { s.d3 = 1; s.r3m = 1; } /* (the chase view needs the 3D models: d3 1 is the three.js view, 2 the classic one) */ Aud.sfx('ui'); Store.touch(); UI.openSettings(); };
        rr.appendChild(b); row.parentElement.insertBefore(rr, row.nextSibling); if (s.d3 !== 1) rr.style.display = 'none'; // (v111: only under the three.js 3D, which it needs)
      }
    } catch (e) { errLog(e); }
    return r;
  };
  window.ChaseCam108 = { on };
})();

/* --- MODULE 21: v110.0 THREATS IN 3D — the chase camera's warnings stand up off the roof --- */
(function () {
  'use strict';
  // From behind the hero a ring or a line painted on the roof is flat and easy to miss. In the chase view every attack that
  // is coming also stands in the air, in the same colors as the 2D warning:
  //  · an enemy winding up an attack: a column of light rising out of it, taller and brighter as the attack nears,
  //    and a ring on the roof that closes on it
  //  · an aimed attack (the sniper's shot, a charge, a lunge, a copied dash): a wall of light along its line
  //  · a bomber's lit fuse: a dome over the blast radius that beats faster to the end
  // Only the view changes; the simulation and the replays do not.
  if (typeof R3 === 'undefined' || typeof THREE === 'undefined') return;
  const on = () => { try { return window.ChaseCam108 && window.ChaseCam108.on(); } catch (e) { return false; } };
  const T = () => THREE;
  let built = false, root = null, grad = null;
  const cols = [], lanes = [], domes = [];
  const Z = () => new (T().Vector3)(0, 0, 1);
  function gradTex() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 64, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new (T().CanvasTexture)(c);
  }
  const glowMat = (map, side) => new (T().MeshBasicMaterial)({ map: map || null, color: 0xff3b5c, transparent: true, opacity: 0, blending: T().AdditiveBlending, depthWrite: false, side: side || T().FrontSide, fog: false, toneMapped: false });
  function build() {
    const t = T(); built = true; grad = gradTex(); root = new t.Group(); root.name = 'threats110'; R3.scene.add(root);
    const cylG = new t.CylinderGeometry(1, 1, 1, 20, 1, true), ringG = new t.TorusGeometry(1, .07, 4, 40), planeG = new t.PlaneGeometry(1, 1), beamG = new t.BoxGeometry(1, 1, 1);
    const domeG = new t.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    for (let i = 0; i < 14; i++) {
      const c = new t.Mesh(cylG, glowMat(grad, t.DoubleSide)); c.rotation.x = Math.PI / 2; c.frustumCulled = false;
      const r = new t.Mesh(ringG, glowMat(null)); r.frustumCulled = false;
      root.add(c); root.add(r); cols.push({ c, r });
    }
    for (let i = 0; i < 8; i++) {
      const w = new t.Mesh(planeG, glowMat(grad, t.DoubleSide)); w.frustumCulled = false;
      const b = new t.Mesh(beamG, glowMat(null)); b.frustumCulled = false;
      root.add(w); root.add(b); lanes.push({ w, b });
    }
    for (let i = 0; i < 4; i++) {
      const d = new t.Mesh(domeG, glowMat(null, t.DoubleSide)); d.rotation.x = Math.PI / 2; d.frustumCulled = false;
      const r = new t.Mesh(ringG, glowMat(null)); r.frustumCulled = false;
      root.add(d); root.add(r); domes.push({ d, r });
    }
  }
  const hideAll = () => { for (const o of cols) { o.c.visible = o.r.visible = false; } for (const o of lanes) { o.w.visible = o.b.visible = false; } for (const o of domes) { o.d.visible = o.r.visible = false; } };
  // the line an enemy is about to attack along: [angle, length, color] or null
  function laneOf(e) {
    const t = ET;
    if (e.type === t.SNIPER && e.st === 1 && !G.dark) return [e.ang, 900, '#ff9a00'];
    if (e.type === t.CLONE && e.st === 1) return [e.ang, 280, '#ff0844'];
    if (e.type === t.MIMIC && e.st === 1) return [e.da, 264, '#ff6ad5'];
    if (e.type === t.ENFORCER && e.st === 1) return [e.da, 520, '#ff0844'];
    if (e.type === t.PHANTOM && e.st === 3) return [e.ang, 170, '#7df9ff'];
    return null;
  }
  function update() {
    if (!built) build();
    hideAll(); root.visible = true;
    const t = CAM.t || 0; let nc = 0, nl = 0, nd = 0;
    for (let i = 0; i < EN.n; i++) {
      const e = EN.a[i]; if (!e.alive || e.al > 0 || (e.vis != null && e.vis < .2)) continue;
      let w = 0; try { w = EAnim.windup(e); } catch (er) { }
      const x = e.x, y = -e.y, r = Math.max(8, e.r * (e.scale || 1));
      // a column of light out of an enemy about to attack
      if (w > .05 && nc < cols.length) {
        const o = cols[nc++], col = e.type === ET.SNIPER ? '#ff9a3d' : '#ff3b5c', h = 22 + 48 * w, rr = r * (1.15 + .25 * Math.sin(t * 30) * w);
        o.c.visible = true; o.c.position.set(x, y, h / 2); o.c.scale.set(rr, h, rr); o.c.material.color.set(col); o.c.material.opacity = .14 + .42 * w;
        const rg = r * (1 + 1.6 * (1 - w)) + 4; o.r.visible = true; o.r.position.set(x, y, 1.2); o.r.scale.set(rg, rg, rg); o.r.material.color.set(col); o.r.material.opacity = .35 + .6 * w;
      }
      // a wall of light along an aimed attack
      const L = laneOf(e);
      if (L && nl < lanes.length) {
        const o = lanes[nl++], [a, len, col] = L, k = Math.max(w, .35), h = 12 + 26 * k, mx = e.x + Math.cos(a) * len / 2, my = e.y + Math.sin(a) * len / 2;
        o.w.visible = true; o.w.scale.set(len, h, 1); o.w.position.set(mx, -my, h / 2); o.w.rotation.set(Math.PI / 2, 0, 0); o.w.rotateOnWorldAxis(Z(), -a);
        o.w.material.color.set(col); o.w.material.opacity = .14 + .4 * k;
        o.b.visible = true; o.b.scale.set(len, 1.6 + 2 * k, 1.6 + 2 * k); o.b.position.set(mx, -my, 14); o.b.rotation.set(0, 0, -a);
        o.b.material.color.set(col); o.b.material.opacity = .35 + .55 * k * (.75 + .25 * Math.sin(t * 40));
      }
      // a dome over a bomber's blast radius, beating faster as the fuse burns down
      if (e.type === ET.BOMBER && e.fuse > 0 && nd < domes.length) {
        const o = domes[nd++], f = clamp(1 - e.fuse / .8, 0, 1), beat = .5 + .5 * Math.sin(t * (10 + 30 * f));
        o.d.visible = true; o.d.position.set(x, y, 0); o.d.scale.set(90, 90 * (.35 + .25 * f), 90); o.d.material.color.set('#ff5500'); o.d.material.opacity = .035 + .09 * f + .04 * beat;
        o.r.visible = true; o.r.position.set(x, y, 1.2); o.r.scale.set(90, 90, 90 * .6); o.r.material.color.set('#ff7a1a'); o.r.material.opacity = .45 + .4 * beat;
      }
    }
  }
  const sc0 = R3.syncCam.bind(R3);
  R3.syncCam = function () {
    const r = sc0.apply(this, arguments);
    try { if (on() && !CALM) update(); else if (root) root.visible = false; } catch (e) { errLog(e); if (root) root.visible = false; }
    return r;
  };
  window.Threats110 = { counts: () => [cols.filter(o => o.c.visible).length, lanes.filter(o => o.w.visible).length, domes.filter(o => o.d.visible).length] };
})();

/* --- MODULE 22: v111.0 CHASE FEEL — the chase camera answers the fight, and the finger lands true --- */
(function () {
  'use strict';
  // Control: a touch above the horizon (the sky over the far roof) had no roof under it and fell back to the top view's
  // math: the aim jumped somewhere else. It now points along the roof toward the horizon, where the finger is.
  // A swipe is measured on the screen, not on the roof: near the camera a short swipe was too short on the roof to count.
  // Feel: the view widens in a dash and rolls with a sideways one, punches in on a kill, kicks back when you are hit;
  // streaks of wind rush past the hero while dashing and in Overdrive. A camera switch in the pause menu and on the T key (V is the dodge).
  // Only the view and the reading of the finger change; replays keep the angles they recorded.
  if (typeof R3 === 'undefined' || typeof THREE === 'undefined' || !window.ChaseCam108) return;
  const on = () => { try { return window.ChaseCam108.on(); } catch (e) { return false; } };
  const persp = () => R3.cam && R3.cam.isPerspectiveCamera ? R3.cam : null;
  if (typeof HE !== 'undefined') Object.assign(HE, { "CAMERA: CHASE": "מצלמה: מרדף", "CAMERA: TOP": "מצלמה: מלמעלה" });

  /* ---------------- the finger ---------------- */
  const up0 = W3D.unproj.bind(W3D);
  W3D.unproj = function (sx, sy) {
    const c = on() && persp(); if (!c) return up0(sx, sy);
    const t = THREE, rc = this._rc111 || (this._rc111 = new t.Raycaster()), v = this._v111 || (this._v111 = new t.Vector2());
    rc.setFromCamera(v.set(sx / V.VW * 2 - 1, -(sy / V.VH * 2 - 1)), c);
    const d = rc.ray.direction; if (d.z > -.035) { d.z = -.035; d.normalize(); } // (above the horizon: along the roof, toward it)
    const s = -rc.ray.origin.z / d.z; return [rc.ray.origin.x + d.x * s, -(rc.ray.origin.y + d.y * s)];
  };
  // the swipe threshold in roof units, scaled by how much roof one screen unit covers where the swipe starts
  const sm0 = swipeMin;
  swipeMin = function () {
    const b = sm0(); if (!on() || !persp() || !In.on && In.sx == null) return b;
    try {
      const q = W3D.proj(In.sx, In.sy, 0), k = V.s * V.dpr, sx = q[0] / k, sy = q[1] / k; if (!(sx > -9000)) return b;
      const a = W3D.unproj(sx, sy), r = W3D.unproj(sx + 10, sy), u = W3D.unproj(sx, sy + 10);
      const s2 = ((r[0] - a[0]) ** 2 + (r[1] - a[1]) ** 2 + (u[0] - a[0]) ** 2 + (u[1] - a[1]) ** 2) / 200; // (squared roof units per screen unit)
      return b * clamp(s2, .25, 16);
    } catch (e) { return b; }
  };

  /* ---------------- the camera answers ---------------- */
  const F = { fov: 0, roll: 0, punch: 0, recoil: 0, kills: 0, hp: 0, last: 0, ready: false };
  const sc0 = R3.syncCam.bind(R3);
  R3.syncCam = function () {
    const c0 = persp(); if (c0 && F.last) { c0.fov -= F.last; F.last = 0; } // (the chase camera eases its own fov: hand it back clean)
    const r = sc0.apply(this, arguments);
    const c = on() && persp();
    if (!c || CALM || !(Store.data.settings.shake == null || Store.data.settings.shake)) { F.ready = false; Streaks.show(false); return r; }
    const dt = Math.min(.05, RDT || 1 / 60);
    if (!F.ready) { F.ready = true; F.kills = G.kills | 0; F.hp = P.hp; }
    if ((G.kills | 0) > F.kills) F.punch = Math.min(1, F.punch + .55 + .1 * ((G.kills | 0) - F.kills - 1)); F.kills = G.kills | 0;
    if (P.hp < F.hp) F.recoil = 1; F.hp = P.hp;
    const dash = P.dashT > 0, od = G.odT > 0;
    F.fov += ((dash ? 7 : od ? 3 : 0) - F.fov) * (1 - Math.exp(-(dash ? 18 : 5) * dt));
    F.roll += ((dash ? clamp((P.vx || 0) / 1500, -1, 1) * .03 : 0) - F.roll) * (1 - Math.exp(-8 * dt));
    F.punch = Math.max(0, F.punch - dt * 5); F.recoil = Math.max(0, F.recoil - dt * 4);
    const fw = new THREE.Vector3(); c.getWorldDirection(fw);
    c.position.addScaledVector(fw, 22 * F.punch * F.punch - 16 * F.recoil); c.position.z += 10 * F.recoil;
    c.rotateZ(F.roll + Math.sin(performance.now() * .05) * .02 * F.recoil);
    F.last = F.fov - 2 * F.punch; c.fov += F.last; c.updateProjectionMatrix(); c.updateMatrixWorld();
    Streaks.update(dt, dash || od);
    return r;
  };

  /* ---------------- streaks of wind ---------------- */
  const Streaks = {
    n: 46, m: null, a: null, s: [],
    build() {
      const t = THREE, g = new t.BufferGeometry(); this.a = new Float32Array(this.n * 6); g.setAttribute('position', new t.BufferAttribute(this.a, 3));
      this.m = new t.LineSegments(g, new t.LineBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0, blending: t.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
      this.m.frustumCulled = false; this.m.renderOrder = 6; R3.scene.add(this.m);
      for (let i = 0; i < this.n; i++) this.s.push(this.seed({}, true));
    },
    seed(o, any) { /* (ahead of the hero and beside it, never between it and the camera, where a streak filled the screen) */ o.ox = (Math.random() < .5 ? -1 : 1) * (26 + Math.random() * 130); o.oy = -20 - Math.random() * 220; o.z = 3 + Math.random() * 45; o.p = any ? Math.random() : 0; o.sp = .9 + Math.random() * .8; return o; },
    show(v) { if (this.m) this.m.visible = v; },
    update(dt, live) {
      if (!this.m) this.build();
      const target = live ? (G.odT > 0 ? .28 : .42) : 0; this.m.material.opacity += (target - this.m.material.opacity) * (1 - Math.exp(-10 * dt));
      this.show(this.m.material.opacity > .02); if (!this.m.visible) return;
      this.m.material.color.set(G.odT > 0 ? '#ffd700' : (P.ca || '#bfefff'));
      const vx = P.vx || 0, vy = P.vy || 0, sp = Math.hypot(vx, vy), ux = sp > 40 ? vx / sp : 0, uy = sp > 40 ? vy / sp : -1, L = 16 + Math.min(40, sp * .035);
      for (let i = 0; i < this.n; i++) {
        const o = this.s[i]; o.p += dt * o.sp * 2.2; if (o.p > 1) this.seed(o, false);
        // each streak slides from ahead of the hero to behind it, along the run
        const along = (1 - 2 * o.p) * 110, x = P.x + o.ox + ux * along, y = P.y + o.oy + uy * along, j = i * 6;
        this.a[j] = x; this.a[j + 1] = -y; this.a[j + 2] = o.z; this.a[j + 3] = x - ux * L; this.a[j + 4] = -(y - uy * L); this.a[j + 5] = o.z;
      }
      this.m.geometry.attributes.position.needsUpdate = true;
    }
  };

  /* ---------------- switch the camera in the pause menu and on T ---------------- */
  const can = () => { try { return R3.ok && W3D.want && W3D.want(); } catch (e) { return !!R3.ok; } };
  function toggleCam() {
    const s = Store.data.settings; s.chase108 = s.chase108 === 1 ? 0 : 1; if (s.chase108 === 1) { s.d3 = 1; s.r3m = 1; } // (d3 1 is the three.js 3D the chase view needs; 2 is the classic 3D)
    Store.touch(); try { Aud.sfx('ui'); } catch (e) { } return s.chase108 === 1;
  }
  const label = () => lt(Store.data.settings.chase108 === 1 ? 'CAMERA: CHASE' : 'CAMERA: TOP');
  const tp0 = Flow.togglePause.bind(Flow);
  Flow.togglePause = function () {
    const r = tp0.apply(this, arguments);
    try {
      if (G.state === 'PAUSE' && can()) {
        let b = document.getElementById('psCam');
        if (!b) { b = el('button', 'btn'); b.id = 'psCam'; b.type = 'button'; b.onclick = () => { toggleCam(); b.textContent = label(); }; const ref = document.getElementById('psReport'); ref.parentElement.insertBefore(b, ref); }
        b.textContent = label(); b.classList.remove('hidden');
      }
    } catch (e) { errLog(e); }
    return r;
  };
  window.addEventListener('keydown', e => {
    if (e.code !== 'KeyT' || e.repeat || G.state !== 'PLAY' || REPLAY.on || !can()) return;
    const tg = e.target && e.target.tagName; if (tg === 'TEXTAREA' || tg === 'INPUT') return;
    const c = toggleCam(); try { FX.text(P.x, P.y - 46, label(), c ? '#00f2fe' : '#ffffff', '900 12px ' + FONT_D); } catch (er) { }
  });
  // v108-v110 put a player who picked CHASE on the classic 3D (d3 2), where the chase view cannot run: once, back on the 3D
  const ld0 = Store.load.bind(Store);
  Store.load = function () { const r = ld0.apply(this, arguments); try { const s = Store.data.settings; if (!s.m111) { if (s.chase108 === 1 && s.d3 === 2) { s.d3 = 1; s.r3m = 1; } s.m111 = 1; Store.touch(); } } catch (e) { } return r; };
  window.ChaseFeel111 = { F, toggleCam };
})();

/* --- MODULE 23: v112.0 SMOOTH MOTION — every frame between two steps, every turn eased --- */
(function () {
  'use strict';
  // The game steps at a fixed 60 per second. A 60 Hz screen refreshes at about that rate, never exactly: some refreshes
  // ran two steps and some none, and the picture hitched (judder). The in-between drawing that fixes it (Smooth) was
  // only on for screens over 75 Hz. Now AUTO turns it on for every screen (OFF still turns it off).
  // The in-between drawing now covers facing too (the hero's blade and every enemy's heading), and the 3D models turn
  // through a quick ease instead of snapping to a new heading in one frame.
  // Only the drawing changes; the simulation and the replays do not.
  const want0 = Smooth.want.bind(Smooth);
  Smooth.want = function () { const m = (Store.data && Store.data.settings.smooth) || 'auto'; return m === 'auto' ? true : want0(); };

  const lerpA = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
  // angles: remembered with the positions at each step, drawn in between, put back after the drawing
  const snap0 = Smooth.snap.bind(Smooth);
  Smooth.snap = function () {
    snap0();
    if (G.state !== 'PLAY') return;
    P._pa = P.ang; P._pf = P.face;
    for (let i = 0; i < EN.n; i++) { const o = EN.a[i]; o._pa = o.ang; }
  };
  const ren0 = Smooth.render.bind(Smooth);
  Smooth.render = function (rd) {
    const act = G.state === 'PLAY' && !(REPLAY.on && (REPLAY.fast || REPLAY.paused)) && !G.photo && (this.want() || (REPLAY.on && REPLAY.speed < 1));
    if (!act) return ren0(rd);
    const a = clamp((REPLAY.on ? REPLAY.acc : acc) / CFG.step, 0, 1), keep = [];
    const one = (o, f, pf) => { const v = o[f], p = o[pf]; if (typeof v !== 'number' || typeof p !== 'number' || v === p) return; const d = Math.abs(lerpA(0, v - p, 1)); if (d > 2.6) return; keep.push(o, f, v); o[f] = lerpA(p, v, a); };
    try {
      one(P, 'ang', '_pa'); one(P, 'face', '_pf');
      for (let i = 0; i < EN.n; i++) { const o = EN.a[i]; if (o.alive && o._pg === o.gen) one(o, 'ang', '_pa'); }
      return ren0(rd);
    } finally { for (let i = keep.length - 3; i >= 0; i -= 3) keep[i][keep[i + 1]] = keep[i + 2]; }
  };

  // 3D: a heading change eases in over a few frames (a dash still turns at once to the eye: ~50 ms)
  const ease = (g, rate) => {
    const t = g.rotation.z, dt = Math.min(.05, RDT || 1 / 60);
    if (g._yz == null || g._yf !== (R3.frame | 0) - 1 && g._yf !== (R3.frame | 0)) g._yz = t; // (first seen, or not drawn for a while: no sweep)
    else g._yz = lerpA(g._yz, t, 1 - Math.exp(-rate * dt));
    g._yf = R3.frame | 0; g.rotation.z = g._yz;
  };
  if (typeof R3 !== 'undefined') {
    const ah0 = R3.animHero.bind(R3);
    R3.animHero = function (g, o) { const r = ah0.apply(this, arguments); try { if (o && (o.x || o.y)) ease(g, 30); } catch (e) { } return r; };
    const ae0 = R3.animEnemy.bind(R3);
    R3.animEnemy = function (g, e) { const r = ae0.apply(this, arguments); try { if (!e.dead && !(e.vis < .2)) ease(g, 16); } catch (er) { } return r; };
  }
  // the human hero (the recorded motion): the dash lean came on and off in one frame, and a speed near a threshold
  // flickered between the walk and run clips every few frames. The lean now eases in and out, and each clip holds
  // until the speed is clearly past the other side (hysteresis)
  if (typeof Human !== 'undefined' && Human.anim) {
    const hn0 = Human.anim.bind(Human);
    Human.anim = function (g, o, rd, t) {
      if (!g || !o) return hn0.apply(this, arguments);
      const dt = Math.min(.05, rd || 0), dash = !!o.dashing; let sp = o.spd || 0;
      g._dk = g._dk == null ? (dash ? 1 : 0) : dash ? Math.min(1, g._dk + dt * 14) : Math.max(0, g._dk - dt * 6);
      if (!dash) { if (g._run && sp > 190) sp = Math.max(sp, 270); else if (!g._run && sp < 320) sp = Math.min(sp, 250); if (g._walk && sp > 14) sp = Math.max(sp, 36); else if (!g._walk && sp < 48) sp = Math.min(sp, 24); }
      g._run = dash || sp > 260; g._walk = sp > 30;
      const r = hn0.call(this, g, sp === o.spd ? o : Object.assign({}, o, { spd: sp }), rd, t);
      try { const B = g.human && g.human.B; if (B && B.spine) B.spine.rotation.x += .45 * ((g._dk || 0) - (dash ? 1 : 0)); } catch (e) { }
      return r;
    };
  }
  window.Motion112 = { lerpA };
})();

/* --- MODULE 24: v112.0 LOOKS — enemies with weight: deep colors, an ink line, a size that reads --- */
(function () {
  'use strict';
  // The animated enemies (the orc, the demons, the robots) came out pale: their texture tinted toward the enemy color,
  // then the cel-shading pass lightened every color again, and a constant glow under the bloom washed them to mint and
  // lilac. Their skinned bodies also had no ink line (the line was only made for rigid meshes).
  //  · a deep, saturated body color and a low glow (a hit flash and an execution mark still light them up)
  //  · an ink line that follows the animated body (pushed out along the normals after the skinning, in the shader)
  //  · in the chase view the small enemies are drawn larger: next to the hero they were toys (the hit size is the same)
  if (typeof R3 === 'undefined' || typeof THREE === 'undefined') return;
  const T = () => THREE;
  function ink(th) {
    const t = T(), m = new t.MeshBasicMaterial({ color: 0x07060c, side: t.BackSide });
    m.onBeforeCompile = sh => { sh.uniforms.th112 = { value: th }; sh.vertexShader = 'uniform float th112;\n' + sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n  transformed += normalize(objectNormal) * th112;'); };
    m.customProgramCacheKey = () => 'ink112' + th.toFixed(3); m.userData.isOutline91 = 1; m.userData.noToon91 = 1; return m;
  }
  function deepen(mat) {
    if (!mat || mat.userData && mat.userData.deep112 || !mat.color || mat.isMeshBasicMaterial) return;
    const hsl = {}; mat.color.getHSL(hsl); mat.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.15 + .08), clamp(hsl.l * .68, .16, .58));
    if (mat.emissive && (mat.emissiveIntensity || 0) < .8) mat.emissiveIntensity = Math.min(mat.emissiveIntensity || 0, .07); // (parts made to glow, eyes and cores, keep their light)
    mat.userData = Object.assign({}, mat.userData, { deep112: 1 });
  }
  const ei0 = R3.enemyInst.bind(R3);
  R3.enemyInst = function (e) {
    const g = ei0(e);
    try {
      if (g && (g.mon || g.rob) && !CALM) {
        const skinned = []; g.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); else if (o.isMesh && o.material && !o.material.transparent) deepen(o.material); });
        for (const m of skinned) {
          deepen(m.material);
          if (!m.geometry || !m.skeleton || m.userData.ink112) continue;
          m.geometry.computeBoundingSphere(); const th = (m.geometry.boundingSphere ? m.geometry.boundingSphere.radius : 1) * .028;
          const o = new (T().SkinnedMesh)(m.geometry, ink(th)); o.bind(m.skeleton, m.bindMatrix); o.frustumCulled = false; o.castShadow = false; o.userData.isOutline91 = 1;
          m.parent.add(o); o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); m.userData.ink112 = 1;
        }
        g.deep112 = 1;
      }
    } catch (er) { errLog(er); }
    return g;
  };
  // models without normals (the four-legged pet: dog, fox, tiger, kaya, komainu) took no light at all: black silhouettes
  const in0 = Models.inst.bind(Models);
  Models.inst = function () { const r = in0.apply(this, arguments); try { r.o.traverse(o => { if (o.isMesh && o.geometry && !o.geometry.attributes.normal && o.geometry.attributes.position) o.geometry.computeVertexNormals(); }); } catch (e) { } return r; };
  const chase = () => { try { return window.ChaseCam108 && window.ChaseCam108.on(); } catch (e) { return false; } };
  const ae0 = R3.animEnemy.bind(R3);
  R3.animEnemy = function (g, e) {
    const r = ae0.apply(this, arguments);
    try {
      if (g.deep112 && g.bodyMat && g.bodyMat.emissive && !(e.fl > .3) && !e.exec) g.bodyMat.emissiveIntensity = Math.min(g.bodyMat.emissiveIntensity, .07);
      if (chase() && !e.mb && (e.r || 14) < 21 && e.type !== ET.DUMMY) g.scale.multiplyScalar(1.3);
    } catch (er) { }
    return r;
  };
  // pets: larger in the chase view (beside the hero they were a few pixels)
  const pm0 = R3.petModel.bind(R3);
  R3.petModel = function () { const g = pm0.apply(this, arguments); try { if (g) g.k112 = g.scale.x; } catch (e) { } return g; };
  const ap0 = R3.animPet.bind(R3);
  R3.animPet = function (g) { const r = ap0.apply(this, arguments); try { if (g && g.k112) g.scale.setScalar(g.k112 * (chase() ? 1.55 : 1)); } catch (e) { } return r; };
  // the 2D scarf, cape or tail was still painted on the roof under the 3D hero: from behind, a red worm on the floor
  const ht0 = drawHeroTrail;
  drawHeroTrail = function () { try { if (chase() && W3D.models() && cx === W3D.cx0) return; } catch (e) { } return ht0.apply(this, arguments); };
})();

/* --- MODULE 25: v113.0 STAGE LOOK — every stage its own roof in 3D --- */
(function () {
  'use strict';
  // In 3D every stage stood on the same steel-blue roof; only the sky and the rails changed. The roof now takes the
  // stage's neon (magenta in the Undercity, green on the Ghost Line, gold on the Spire, red in the Shogun Core...),
  // softly, so the plates, seams and puddles still read. The chase view's edge walls glow in the same neon.
  if (typeof R3 === 'undefined' || typeof THREE === 'undefined') return;
  const ts0 = R3.themeSet.bind(R3);
  R3.themeSet = function (T0) {
    const was = this.theme, r = ts0.apply(this, arguments);
    try {
      if (this.theme !== was && this.roofMat && T0) {
        const c = new THREE.Color(T0.rail || '#00f2fe'), hsl = {}; c.getHSL(hsl);
        this.roofMat.color.setHSL(hsl.h, Math.min(.42, hsl.s * .5), .72);
        if (this.roofMat.emissive) { this.roofMat.emissive.setHSL(hsl.h, .6, .05); this.roofMat.emissiveIntensity = 1; }
      }
    } catch (e) { errLog(e); }
    return r;
  };
})();

/* --- MODULE 26: v113.0 HERO GEAR — wings and halos that glow without blinding --- */
(function () {
  'use strict';
  // The hero's gear (wings, halos, thrusters, orbiting blades) glows at twice full strength. On a pale skin (the seraph
  // line: ASCENDANT, SERAPH, DEUS, AURORA SERAPH, STAR SERAPH...) a near-white part that bright went through the bloom as
  // a white blot bigger than the hero. Near-white glow parts are now tinted a little toward the skin's second color and
  // glow at a third of that; colored glow parts keep their light.
  if (typeof Human === 'undefined' || !Human.build || typeof THREE === 'undefined') return;
  const hb0 = Human.build.bind(Human);
  Human.build = function (L) {
    const g = hb0.apply(this, arguments);
    try {
      if (g && !g.gear113) {
        g.gear113 = 1; const tint = new THREE.Color((L && L.b) || '#7df9ff'), hsl = {}, seen = new Set();
        g.traverse(o => {
          const m = o.isMesh && o.material; if (!m || Array.isArray(m) || seen.has(m)) return;
          // unlit wing feathers, halos and thruster flames (cones and rings at full color): the brightest thing on screen
          if (m.isMeshBasicMaterial && o.geometry && /Cone|Torus/.test(o.geometry.type) && !(m.userData && m.userData.isOutline91) && m.blending !== THREE.AdditiveBlending) { seen.add(m); m.color.multiplyScalar(.62); m.transparent = true; m.opacity = Math.min(m.opacity, .78); return; }
          if (!m.emissive || !((m.emissiveIntensity || 0) >= 1)) return; seen.add(m);
          m.emissive.getHSL(hsl); if (hsl.l < .72 && hsl.s > .25) return; // (a colored glow: kept)
          m.emissive.lerp(tint, .35); if (m.color) { m.color.lerp(tint, .3); m.color.multiplyScalar(.8); } m.emissiveIntensity = Math.min(m.emissiveIntensity, .45);
        });
      }
      if (g && g.human && !g.wrap119) { g.wrap119 = 1; bigBlades(g); artDirect(g); }
    } catch (e) { errLog(e); }
    return g;
  };
  // v121: the look of the character sheets: dark, saturated armor with thin neon lines. In 3D the whole suit glowed and
  // the bloom washed most heroes to pale blots; the body now takes a deep version of its color and a faint glow, the
  // trims and lines keep a clear neon glow, and the weapon is left as it is.
  function artDirect(g) {
    const skip = new Set(); for (const b of [g.blade, g.blade2]) if (b) b.traverse(o => skip.add(o));
    const seen = new Set(), hsl = {};
    g.traverse(o => {
      const m = o.isMesh && !skip.has(o) && o.material; if (!m || Array.isArray(m) || seen.has(m) || (m.userData && m.userData.isOutline91) || o === g.pool) return; seen.add(m);
      const trim = !!m.emissive && (m.emissiveIntensity || 0) >= .9;
      if (m.color && !m.isMeshBasicMaterial) { m.color.getHSL(hsl); m.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.15 + (hsl.s > .15 ? .1 : 0)), trim ? Math.min(hsl.l, .62) : clamp(hsl.l * .72, .1, .5)); }
      if (m.emissive) m.emissiveIntensity = trim ? Math.min(m.emissiveIntensity, 1.25) : Math.min(m.emissiveIntensity || 0, .12);
      if (m.isMeshBasicMaterial && !m.transparent && m.color) { m.color.getHSL(hsl); if (hsl.l > .6) m.color.setHSL(hsl.h, hsl.s, .6); } // (unlit parts: no white)
    });
  }
  // the weapon in the hand at a size that reads next to the hero (it was drawn for the 2D proportions)
  function bigBlades(g) { for (const b of [g.blade, g.blade2]) if (b && b.scale) b.scale.multiplyScalar(1.3); }
})();

/* --- MODULE 27: v115.0 WORLD — the train reads as one train --- */
(function () {
  'use strict';
  // Between two cars the 3D train had a bare 46-unit gap: from the chase camera, the front of the next car stood up out
  // of it as a black wall across the roof. A gangway now joins every two cars: a grated steel bridge at roof level,
  // rubber bellows on both sides and a neon edge in the stage's color, the way a real train's cars are coupled.
  if (typeof R3 === 'undefined' || typeof THREE === 'undefined') return;
  let tex = null;
  function grate() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#1b2134'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#2c354f'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 8 + 1, 64, 4);
    x.fillStyle = '#0b0e18'; for (let i = 0; i < 4; i++) x.fillRect(i * 16 + 7, 0, 2, 64);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function build(car) {
    const T = THREE, g = new T.Group(); tex = tex || grate();
    const plate = new T.Mesh(new T.BoxGeometry(1, 1, 3), new T.MeshStandardMaterial({ map: tex, metalness: .6, roughness: .55, color: 0xffffff })); plate.receiveShadow = true; plate.position.z = -1.6; g.add(plate);
    const bell = new T.MeshStandardMaterial({ color: 0x10131d, roughness: .9, metalness: .1 }), edgeM = new T.MeshStandardMaterial({ color: 0x000000, emissive: new T.Color('#00f2fe'), emissiveIntensity: 2 });
    g.bells = []; g.edges = [];
    for (const s of [-1, 1]) {
      const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), bell); b.castShadow = true; g.add(b); g.bells.push([b, s]);
      const e = new T.Mesh(new T.BoxGeometry(1, 1, 1), edgeM); g.add(e); g.edges.push([e, s]);
    }
    g.plate = plate; g.edgeM = edgeM; car.add(g); car.gang115 = g; return g;
  }
  const lay0 = R3.layout.bind(R3);
  R3.layout = function () {
    const r = lay0.apply(this, arguments);
    try {
      const AW = V.R - V.L, carLen = V.VH + 120, gap = 46, w = AW * .62, rail = (BG.T && BG.T.rail) || '#00f2fe';
      for (const car of this.cars || []) {
        const g = car.gang115 || build(car); g.position.set(0, -(carLen / 2 + gap / 2), 0);
        g.plate.scale.set(w, gap + 8, 1); g.plate.material.map.repeat.set(w / 64, (gap + 8) / 64);
        for (const [b, s] of g.bells) { b.scale.set(6, gap + 4, 26); b.position.set(s * (w / 2 + 3), 0, 9); }
        for (const [e, s] of g.edges) { e.scale.set(1.6, gap + 8, 1.6); e.position.set(s * (w / 2 - 1), 0, .4); }
        g.edgeM.emissive.set(rail);
      }
    } catch (e) { errLog(e); }
    return r;
  };
})();

/* --- MODULE 28: v116.0 SELF-TEST — the game checks itself on the player's own machine and writes a report --- */
(function () {
  'use strict';
  // Open the game with ?selftest in the address (or SELF-TEST.html next to it). It plays itself for about a minute on
  // this machine's real screen and graphics card: 2D, the classic 3D, the 3D models from the top and the chase camera,
  // 15 seconds each, with an autopilot that cannot die. It measures the frame rate, the stutters (frames over 20 and
  // 33 ms), the draw calls, every error, the device and graphics card, takes one small picture per view, then downloads
  // a report file to send back. The save is put back exactly as it was afterwards (nothing earned, nothing lost).
  let on = false; try { on = /[?&]selftest\b/.test(location.search); } catch (e) { }
  if (!on || /[?&]selftest=all\b/.test(location.search)) return; // (?selftest=all is the full test: module 36)
  const QUICK = /[?&]selftest=quick\b/.test(location.search);
  const PHASES = [['2D', 0, 0], ['CLASSIC 3D', 2, 0], ['3D MODELS', 1, 0], ['CHASE CAMERA', 1, 1]], SECS = QUICK ? 15 : 12;
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99999;padding:10px 12px;border-radius:10px;background:rgba(5,8,20,.88);color:#cfefff;font:600 13px/1.45 system-ui,sans-serif;border:1px solid #00f2fe;pointer-events:none;direction:ltr;text-align:left';
  const say = t => { box.textContent = t; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const gpu = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl'); if (!g) return 'no WebGL'; const x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) + ' | ' + g.getParameter(x.UNMASKED_VENDOR_WEBGL) : g.getParameter(g.RENDERER); } catch (e) { return 'unknown'; } };
  function shot() { // a small picture of what is on screen: the 3D layer under the 2D one, taken right after the game drew
    return new Promise(res => requestAnimationFrame(() => { try {
      const W = 240, k = W / cv.width, H = Math.round(cv.height * k), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      for (const el of [typeof R3 !== 'undefined' && R3.on && R3.rn && R3.rn.domElement, typeof GL3D !== 'undefined' && GL3D.cv && GL3D.cv.style.display !== 'none' && GL3D.cv, cv]) if (el) try { g.drawImage(el, 0, 0, W, H); } catch (e) { }
      res(c.toDataURL('image/jpeg', .6)); } catch (e) { res(''); } }));
  }
  function bot() { // aim at the nearest enemy and dash; never die; pick the first perk and route; close tips
    try {
      if (Tut.cur) Tut.dismiss(); P.hp = Math.max(P.hp, 2);
      if (G.state === 'PERK') { const c = document.querySelector('#s-perk .perk'); if (c) c.click(); }
      if (UI.cur === 'route') { const c = document.querySelector('#s-route button.route'); if (c) c.click(); }
      if (G.state === 'PLAY' && In.buf <= 0) { let best = null, bd = 1e9; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!e.alive || e.al > 0) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; best = e; } } const B = Boss.cur; if (B && B.enter >= 1 && (!best || Math.hypot(B.x - P.x, B.y - P.y) < bd * 1.5)) best = B; In.buf = .3; In.ba = best ? Math.atan2(best.y - P.y, best.x - P.x) : -1.57; }
    } catch (e) { }
  }
  let BOOT_MS = 0;
  async function run() {
    document.body.appendChild(box); say('Overdrive self-test: starting…');
    for (let i = 0; i < 100 && !(document.getElementById('bootGo') && !document.getElementById('bootGo').classList.contains('hidden')); i++) await wait(200);
    BOOT_MS = performance.now(); try { document.getElementById('bootGo').click(); } catch (e) { }
    await wait(1500);
    const snap = JSON.stringify(Store.data), errs = [], onErr = e => errs.push(String(e && (e.message || e.reason && e.reason.message || e.reason) || e).slice(0, 200));
    window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onErr);
    let wl = null; try { wl = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) { } // (a phone must not sleep mid-test)
    const safe = (() => { try { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);visibility:hidden'; document.body.appendChild(d); const c = getComputedStyle(d), r = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(v => parseFloat(v) || 0); d.remove(); return r; } catch (e) { return null; } })();
    const err0 = (ERRLOG.a || []).length, userRes = Store.data.settings.res || 'auto', rep = { userRes, bootMs: Math.round(BOOT_MS), touch: navigator.maxTouchPoints || 0, phone: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent), orient: (screen.orientation && screen.orientation.type) || (innerWidth > innerHeight ? 'landscape' : 'portrait'), safe, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, v: VERSION, when: new Date().toISOString(), ua: navigator.userAgent, cores: navigator.hardwareConcurrency || 0, mem: navigator.deviceMemory || 0, screen: [screen.width, screen.height, devicePixelRatio], view: [innerWidth, innerHeight], gpu: gpu(), lang: LANG && LANG.id, phases: [] };
    for (const [name, d3, chase] of PHASES) {
      say('Self-test: ' + name + ' (' + SECS + ' s)…');
      const s = Store.data.settings; s.r3m = 1; s.d3 = d3; s.chase108 = chase; s.tips = 0; s.res = 'auto'; // (v130: measured at the default resolution; the player's own setting is in the report) Store.data.uiAll = 1; Store.data.seenVer = VERSION;
      try { if (G.state !== 'MENU') Flow.quit(true); } catch (e) { }
      try { Flow.startArcade('endless'); } catch (e) { errs.push('start: ' + e.message); continue; }
      const bt = setInterval(bot, 80); await wait(2500); // (models load, the intro card passes)
      const dts = []; let last = 0, live = true; const tick = t => { if (last) dts.push(t - last); last = t; if (live) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      let calls = 0, tris = 0, n = 0, threeD = 0, chaseOn = 0; const t0 = performance.now(); try { window.HookCost125 && window.HookCost125.start(); } catch (e) { }
      let rr0 = null; try { if (R3.rn) { R3.rn.info.autoReset = false; rr0 = R3.render; R3.render = function () { R3.rn.info.reset(); return rr0.apply(R3, arguments); }; } } catch (e) { } // (count every pass of a frame, not only the last)
      while (performance.now() - t0 < SECS * 1000) { await wait(500); try { if (R3.on && R3.rn) { calls += R3.rn.info.render.calls; tris += R3.rn.info.render.triangles; n++; } if (W3D.live) threeD++; if (window.ChaseCam108 && window.ChaseCam108.on()) chaseOn++; } catch (e) { } say('Self-test: ' + name + ' — ' + Math.ceil(SECS - (performance.now() - t0) / 1000) + ' s'); }
      live = false; let hooks = null; try { hooks = window.HookCost125 ? window.HookCost125.stop() : null; } catch (e) { } const img = await shot(); clearInterval(bt); try { if (rr0) { R3.render = rr0; R3.rn.info.autoReset = true; } } catch (e) { }
      const sorted = dts.slice().sort((a, b) => a - b), avg = dts.reduce((a, b) => a + b, 0) / Math.max(1, dts.length), p99 = sorted[Math.floor(sorted.length * .99)] || 0;
      const half = Math.floor(dts.length / 2), fpsOf = a => a.length ? +(1000 / (a.reduce((x, y) => x + y, 0) / a.length)).toFixed(1) : 0;
      rep.phases.push({ name, fpsFirst: fpsOf(dts.slice(0, half)), fpsLast: fpsOf(dts.slice(half)), frames: dts.length, fps: +(1000 / avg).toFixed(1), low1: +(1000 / Math.max(1, p99)).toFixed(1), over20ms: dts.filter(d => d > 20).length, over33ms: dts.filter(d => d > 33).length, worstMs: Math.round(sorted[sorted.length - 1] || 0),
        quality: typeof Q !== 'undefined' ? Q.lvl : null, r3: typeof R3 !== 'undefined' && R3.q, calls: n ? Math.round(calls / n) : 0, tris: n ? Math.round(tris / n) : 0, hooks, threeDOn: threeD, chaseOn, res: typeof R3 !== 'undefined' && R3.pr0, img });
    }
    try { rep.controls = await controlsCheck(); } catch (e) { errs.push('controls: ' + e.message); }
    if (!QUICK) { try { rep.checks = await fullCheck(errs); } catch (e) { errs.push('full check: ' + e.message); } }
    try { Flow.quit(true); } catch (e) { }
    window.removeEventListener('error', onErr); window.removeEventListener('unhandledrejection', onErr);
    rep.errors = errs.slice(0, 40); rep.gameErrors = (ERRLOG.a || []).slice(err0).map(e => ({ m: e.m, s: e.s, c: e.c }));
    try { Store.data = JSON.parse(snap); Store.touch(); Store.flush(true); } catch (e) { } // (the save exactly as it was)
    try { if (wl) wl.release(); } catch (e) { }
    try { rep.score = grade(rep); } catch (e) { rep.score = { err: e.message }; }
    const txt = JSON.stringify(rep), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'overdrive-selftest-' + rep.when.slice(0, 19).replace(/[:T]/g, '-') + '.json';
    document.body.appendChild(a); a.click();
    box.style.pointerEvents = 'auto'; box.style.maxHeight = '92vh'; box.style.overflowY = 'auto'; box.innerHTML = '';
    const he = LANG && LANG.id === 'he'; if (he) { box.style.direction = 'rtl'; box.style.textAlign = 'right'; }
    const add = (t, css) => { const d = document.createElement('div'); d.textContent = t; if (css) d.style.cssText = css; box.appendChild(d); return d; };
    const S = rep.score || {};
    add((he ? 'בדיקה קצרה · גרסה ' : 'Quick test · version ') + VERSION + (he ? ' · לבדיקה המלאה: ?selftest=all' : ' · full test: ?selftest=all'), 'opacity:.8');
    add((he ? 'ציון כולל: ' : 'Overall: ') + (S.overall != null ? '\u2066' + S.overall + '/100 · ' + S.grade + '\u2069' : '?'), 'font:900 20px system-ui;color:' + (S.overall >= 90 ? '#7dffb0' : S.overall >= 75 ? '#ffd23f' : '#ff8a8a'));
    for (const [k, v] of Object.entries(S.parts || {})) add((S.names && S.names[k] || k) + ': \u2066' + v + '/100\u2069');
    if (S.good && S.good.length) { add(he ? 'טוב:' : 'Good:', 'margin-top:6px;color:#7dffb0;font-weight:800'); for (const t of S.good) add('✓ ' + t); }
    if (S.bad && S.bad.length) { add(he ? 'דורש תיקון:' : 'Needs work:', 'margin-top:6px;color:#ff8a8a;font-weight:800'); for (const t of S.bad) add('✗ ' + t); }
    add(he ? 'הדוח נשמר: ' + a.download + ' — שלח אותו.' : 'Report saved: ' + a.download + ' — send it back.', 'margin-top:6px;opacity:.8');
    const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'margin:6px 6px 0 0;padding:8px 12px;border-radius:8px;border:0;background:#00f2fe;color:#000;font-weight:800'; b.onclick = f; box.appendChild(b); };
    const file = (() => { try { return new File([txt], a.download, { type: 'application/json' }); } catch (e) { return null; } })();
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) btn(he ? 'שתף את הדוח' : 'Share the report', () => navigator.share({ files: [file], title: 'Overdrive self-test' }).catch(() => { }));
    btn(he ? 'הורד שוב' : 'Download again', () => a.click());
    btn(he ? 'העתק כטקסט' : 'Copy as text', () => { try { navigator.clipboard.writeText(txt); } catch (e) { } });
    window.__SELFTEST = rep;
  }
  // ---------------- controls: real pointer events on the canvas, the way a finger does it ----------------
  async function controlsCheck() {
    const s = Store.data.settings; s.r3m = 1; s.d3 = 1; s.chase108 = 0; s.tap = 1;
    try { if (G.state !== 'MENU') Flow.quit(true); } catch (e) { } Flow.startArcade('endless'); await wait(3000);
    try { if (Tut.cur) Tut.dismiss(); } catch (e) { }
    const r = cv.getBoundingClientRect(), cx0 = r.left + r.width / 2, cy0 = r.top + r.height * .6, ev = (type, x, y, tgt) => (tgt || cv).dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    const out = [];
    const ready = async () => { for (let i = 0; i < 160; i++) { try { if (Tut.cur) Tut.dismiss(); } catch (e) { } if (G.state === 'PLAY' && !(G.freeze > 0) && !(P.dashT > 0) && !(P.lock > 0)) return; await wait(50); } }; // (the run start freezes input for a moment)
    const tryMove = async (name, fn) => { await ready(); P.hp = Math.max(P.hp, 3); P.ch = Math.max(P.ch || 0, 2); const x0 = P.x, y0 = P.y; let dashed = false; const t0 = performance.now(); await fn(); while (performance.now() - t0 < 900) { if (P.dashT > 0 || Math.hypot(P.x - x0, P.y - y0) > 30) { dashed = true; break; } await wait(16); } out.push({ what: name, ok: dashed, ms: Math.round(performance.now() - t0) }); };
    await tryMove('swipe up', async () => { ev('pointerdown', cx0, cy0); for (let k = 1; k <= 6; k++) { await wait(16); ev('pointermove', cx0, cy0 - k * 18, window); } ev('pointerup', cx0, cy0 - 108, window); });
    await wait(600);
    await tryMove('swipe right', async () => { ev('pointerdown', cx0, cy0); for (let k = 1; k <= 6; k++) { await wait(16); ev('pointermove', cx0 + k * 18, cy0, window); } ev('pointerup', cx0 + 108, cy0, window); });
    await wait(600);
    await tryMove('quick tap', async () => { const q = W3D.live ? W3D.proj(P.x + 90, P.y - 60, 0) : null, k = V.s * V.dpr, x = q ? r.left + q[0] / k : cx0 + 70, y = q ? r.top + q[1] / k : cy0 - 50; ev('pointerdown', x, y); await wait(60); ev('pointerup', x, y, window); });
    return out;
  }
  // ---------------- the grade: what a player feels, scored and said plainly ----------------
  function grade(rep) {
    const he = LANG && LANG.id === 'he', T = (a, b) => he ? b : a, good = [], bad = [], L = x => '\u2066' + x + '\u2069'; // (numbers and FPS kept left-to-right inside Hebrew lines)
    const ph = n => rep.phases.find(p => p.name === n) || {};
    const smooth = p => { if (!p.frames) return 0; const f = Math.min(1, p.fps / 58), longs = p.frames ? p.over33ms / p.frames : 1; return Math.max(0, Math.round(100 * f - longs * 400)); };
    const w = { '2D': .2, 'CLASSIC 3D': .15, '3D MODELS': .4, 'CHASE CAMERA': .25 }; let perf = 0;
    for (const [n, k] of Object.entries(w)) { const p = ph(n), sc = smooth(p); perf += sc * k; const nm = T(n, { '2D': 'דו־ממד', 'CLASSIC 3D': 'תלת־ממד קלאסי', '3D MODELS': 'מודלי תלת־ממד', 'CHASE CAMERA': 'מצלמת מרדף' }[n]);
      if (sc >= 90) good.push(nm + ': ' + L(p.fps + ' FPS') + ' ' + T('smooth', 'חלק')); else bad.push(nm + ': ' + L(p.fps + ' FPS') + ' · ' + L(p.over33ms) + T(' long frames', ' פריימים ארוכים'));
      if (p.fpsFirst && p.fpsLast && p.fpsLast < p.fpsFirst * .85) bad.push(nm + T(': slows down as it runs (heat?) ', ': מאט תוך כדי (חום?) ') + L(p.fpsFirst + ' → ' + p.fpsLast + ' FPS')); }
    perf = Math.round(perf);
    const nErr = (rep.errors || []).length + (rep.gameErrors || []).length, stab = Math.max(0, 100 - nErr * 12);
    if (!nErr) good.push(T('No errors at all', 'אפס שגיאות')); else bad.push(nErr + T(' errors (in the report)', ' שגיאות (בדוח)'));
    const ch = rep.checks || [], okc = ch.filter(c => c.ok).length, content = ch.length ? Math.round(100 * okc / ch.length) : 100;
    if (ch.length) { if (okc === ch.length) good.push(T('All ', 'כל ') + ch.length + T(' screens, modes, stages and skins work', ' המסכים, המצבים, השלבים והסקינים עובדים')); else bad.push(ch.filter(c => !c.ok).map(c => c.what).slice(0, 5).join(', ')); }
    const ct = rep.controls || [], okt = ct.filter(c => c.ok).length, controls = ct.length ? Math.round(100 * okt / ct.length) : 0;
    if (ct.length && okt === ct.length) good.push(T('Touch controls answer (swipe and tap)', 'שליטת המגע מגיבה (החלקה ונגיעה)')); else bad.push(T('Touch: ', 'מגע: ') + ct.filter(c => !c.ok).map(c => c.what).join(', '));
    const small = ch.reduce((a, c) => a + (c.small || 0), 0), tiny = ch.reduce((a, c) => a + (c.tiny || 0), 0), spill = ch.filter(c => c.spill && c.spill.length).length;
    const layout = Math.max(0, 100 - spill * 10 - Math.min(30, small * 2) - Math.min(20, tiny));
    if (spill) bad.push(spill + T(' screens with parts off the screen', ' מסכים עם חלקים מחוץ למסך')); if (small) bad.push(small + T(' buttons smaller than a fingertip (under 36 px)', ' כפתורים קטנים מאצבע (מתחת ל־36 פיקסלים)')); if (tiny) bad.push(tiny + T(' texts smaller than 10 px', ' טקסטים קטנים מ־10 פיקסלים'));
    if (!spill && !small && !tiny) good.push(T('Every screen fits and reads well', 'כל המסכים נכנסים וקריאים'));
    if (rep.bootMs) (rep.bootMs < 4000 ? good : bad).push(T('Loads in ', 'נטען תוך ') + L((rep.bootMs / 1000).toFixed(1)) + T(' s', ' שניות'));
    const overall = Math.round(perf * .35 + stab * .25 + content * .2 + controls * .1 + layout * .1);
    return { overall, grade: overall >= 95 ? 'A+' : overall >= 90 ? 'A' : overall >= 80 ? 'B' : overall >= 70 ? 'C' : 'D', parts: { perf, stability: stab, content, controls, layout },
      names: { perf: T('Smoothness', 'חלקות'), stability: T('Stability', 'יציבות'), content: T('Everything works', 'הכל עובד'), controls: T('Touch controls', 'שליטת מגע'), layout: T('Screens and layout', 'מסכים ופריסה') }, good, bad };
  }
  // ---------------- the full check: every screen, every mode, a stage of every chapter, every skin ----------------
  async function fullCheck(errs) {
    const out = [], log0 = () => (ERRLOG.a || []).length, mark = () => [errs.length, log0()];
    const since = m => errs.slice(m[0]).concat((ERRLOG.a || []).slice(m[1]).map(q => q.m)).slice(0, 4);
    const put = (what, m, extra) => { const e = since(m); out.push(Object.assign({ what, ok: !e.length && !(extra && extra.bad), errors: e }, extra || {})); };
    const s = Store.data.settings; s.r3m = 1; s.d3 = 1; s.chase108 = 0; Store.data.story.unlocked = 999;
    const bt = setInterval(() => { bot(); try { if (Dlg.active) Dlg.next(); if (UI.cur === 'comic') Comic.end(); if (UI.cur === 'intro') Intro.end(); } catch (e) { } }, 90);
    // screens: opened one by one; anything that spills off the screen is reported
    try { Flow.quit(true); } catch (e) { }
    const screens = [['home', () => UI.openTitle()], ['story map', () => UI.openStory()], ['arcade', () => UI.openArcade()], ['arsenal', () => UI.openArsenal()], ['settings', () => UI.openSettings()], ['profile', () => UI.openProfile()], ['what\'s new', () => UI.openNews()], ['music', () => UI.openMusic()], ['device', () => UI.openDevice()], ['save code', () => UI.openSave()], ['season', () => UI.openSeason()], ['puzzles', () => UI.openPuzzles()], ['play live', () => UI.openLive()], ['legend bosses', () => UI.openLegend()]];
    for (const [name, open] of screens) {
      say('Full check: screen ' + name); const m = mark();
      try { open(); } catch (e) { errs.push(name + ': ' + e.message); }
      await wait(700);
      const spill = []; try { const sec = document.querySelector('section.scr:not(.hidden)'); if (sec) for (const el of sec.querySelectorAll('button, .btn, .chip, h1, h2, .panel, input')) { const r = el.getBoundingClientRect(); if (!r.width) continue; let sc = false; for (let q = el.parentElement; q && q !== sec; q = q.parentElement) { const ox = getComputedStyle(q).overflowX; if (ox === 'auto' || ox === 'scroll') { sc = true; break; } } if (sc) continue; /* (a row that scrolls sideways holds more than fits, by design) */ if (r.right > innerWidth + 2 || r.left < -2) spill.push((el.id || el.textContent || el.tagName).trim().slice(0, 24)); } } catch (e) { }
      let small = 0, tiny = 0; try { const sec = document.querySelector('section.scr:not(.hidden)'); if (sec) { for (const el of sec.querySelectorAll('button')) { const r = el.getBoundingClientRect(); if (r.width && r.height && r.top < innerHeight && r.bottom > 0 && (r.height < 30 || r.width < 30)) small++; } for (const el of sec.querySelectorAll('div, span, p, button, label')) { if (!el.childNodes.length || el.children.length) continue; const r = el.getBoundingClientRect(); if (!r.width || r.top > innerHeight) continue; if (parseFloat(getComputedStyle(el).fontSize) < 9.5 && el.textContent.trim().length > 2) tiny++; } } } catch (e) { }
      put('screen: ' + name, m, { spill: spill.slice(0, 4), small, tiny, bad: spill.length > 0 });
    }
    // every mode, 5 seconds each with the autopilot
    for (const mode of ['endless', 'bossrush', 'arena', 'tower', 'highway', 'timeattack', 'mayhem', 'daily', 'weekly', 'dojo']) {
      say('Full check: mode ' + mode); const m = mark(); let st = '';
      try { try { if (G.state !== 'MENU') Flow.quit(true); } catch (e) { } Flow.startArcade(mode); await wait(5000); st = G.state; } catch (e) { errs.push(mode + ': ' + e.message); }
      put('mode: ' + mode, m, { state: st, bad: !/PLAY|PAUSE|PERK|DIALOG|OVER|CLEAR|ROUTE/.test(st) });
    }
    // a stage of every chapter (the first of each), 4 seconds each
    const stages = []; try { const seen = {}; STAGES.forEach((q, i) => { if (!q.secret && !seen[q.ch]) { seen[q.ch] = 1; stages.push(i); } }); } catch (e) { }
    for (const i of stages) {
      const id = STAGES[i].id; say('Full check: story ' + id); const m = mark(); let st = '';
      try { try { if (G.state !== 'MENU') Flow.quit(true); } catch (e) { } window.__OD.startStory(i); await wait(4000); st = G.state; } catch (e) { errs.push('story ' + id + ': ' + e.message); }
      put('story: ' + id, m, { state: st, bad: !/PLAY|PAUSE|PERK|DIALOG|OVER|CLEAR|ROUTE|MENU/.test(st) });
    }
    // every hero skin, on the 3D hero in a run
    try { if (G.state !== 'MENU') Flow.quit(true); } catch (e) { } Flow.startArcade('endless'); await wait(3000);
    const skins = [...new Set(SKINS.map(k => k.id))]; let badSk = [];
    for (const id of skins) { say('Full check: skin ' + id); const m = mark(); try { const sk = skinLook(id); P.skin = sk; P.ca = sk.a; P.cb = sk.b; } catch (e) { errs.push('skin ' + id + ': ' + e.message); } await wait(250); const e = since(m); if (e.length) badSk.push(id + ': ' + e[0]); }
    out.push({ what: 'skins: ' + skins.length + ' on the 3D hero', ok: !badSk.length, errors: badSk.slice(0, 6) });
    clearInterval(bt); return out;
  }
  window.addEventListener('load', () => setTimeout(() => run().catch(e => say('Self-test failed: ' + e.message)), 300));
})();

/* --- MODULE 29: v120.0 SKIN ART — every hero's own painted portrait --- */
(function () {
  'use strict';
  // Every hero now has a painted card (icons/skins/<id>.jpg), made from the player's own character sheets. Wherever the
  // game shows a hero's portrait (the Arsenal list and stage, the shop, crate rewards, the profile, the home card) it
  // shows that painting; until it has loaded (or for a hero without one) the drawn portrait stays.
  const ART = new Set(["abyssal", "apex", "ascendant", "ashura", "astral_oni", "auroraseraph", "blaze", "breather", "captain", "chromeoni", "chromesam", "cleaver", "complete", "crimson", "crowned", "cursed", "cyan", "cyber_kitsune", "deus", "emberninja", "emerald_phantom", "encore", "eva", "exframe", "exo", "firstblade", "foxsage", "glitchsam", "gold", "goo", "idol", "kitsune", "knight", "lanternoni", "legendk", "mecha", "midnightwolf", "monk", "neko", "neonmaster", "neonshogun", "netrunner", "nullren", "obsidian_shogun", "oni", "oniking", "phantomfox", "primegold", "prism_ronin", "pumpking", "raijin", "reaper", "retro", "rider", "ronin", "ryu", "sakurawitch", "season0", "season1", "season10", "season11", "season2", "season3", "season4", "season5", "season6", "season7", "season8", "season9", "seraph", "shinobi2", "skull", "skybreak", "solar", "solar_seraph", "starborn", "starframe", "starseraph", "stormdragon", "stormkid", "sung", "surge", "tengu", "tide", "twin", "veil", "venom", "viking", "void", "voidking", "voidlich", "voidoni", "wildhunter", "witch", "wolf", "worldeater_s", "yeti", "yurei"]);
  const img = {}, wait = {};
  function get(id) {
    if (!ART.has(id)) return null; const i = img[id]; if (i && i.complete && i.naturalWidth) return i;
    if (!i) { const n = new Image(); n.decoding = 'async'; n.onload = () => { try { refresh(id); } catch (e) { } }; n.onerror = () => ART.delete(id); n.src = 'icons/skins/' + id + '.jpg'; img[id] = n; }
    return null;
  }
  // a canvas that asked for a portrait before it arrived is redrawn when it lands
  function refresh(id) { clearTimeout(wait.t); wait.t = setTimeout(() => { try { document.querySelectorAll('canvas[data-art120]').forEach(cv => { const sk = SKINS.find(s => s.id === cv.dataset.art120); if (sk && img[sk.id] && img[sk.id].complete) { const g = cv.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); bust(g, sk, cv.width); g.restore(); } }); } catch (e) { } }, 80); }
  // head and shoulders, from the top of the card
  function bust(g, sk, S) {
    const i = get(sk.id); if (!i) return false; const w = i.naturalWidth, h = i.naturalHeight, s = w * .78;
    g.fillStyle = '#070a18'; g.fillRect(0, 0, S, S); g.drawImage(i, (w - s) / 2, h * .01, s, s, 0, 0, S, S);
    const gr = g.createLinearGradient(0, S * .7, 0, S); gr.addColorStop(0, 'rgba(7,10,24,0)'); gr.addColorStop(1, 'rgba(7,10,24,.55)'); g.fillStyle = gr; g.fillRect(0, S * .7, S, S * .3);
    return true;
  }
  if (typeof heroBust === 'function') {
    const hb0 = heroBust;
    heroBust = function (g, sk, S, t) { try { if (sk && ART.has(sk.id)) { if (bust(g, sk, S)) return; try { if (g.canvas) g.canvas.dataset.art120 = sk.id; } catch (e) { } get(sk.id); } } catch (e) { } return hb0.apply(this, arguments); };
  }
  // the shop and Arsenal list tiles of the heroes tab
  if (typeof drawIcon === 'function') {
    const di0 = drawIcon;
    drawIcon = function (g, it, S) { try { if (it && it.tab === 'heroes' && ART.has(it.id)) { const sk = SKINS.find(s => s.id === it.id) || { id: it.id }; if (bust(g, sk, S)) return; try { g.canvas.dataset.art120 = it.id; } catch (e) { } } } catch (e) { } return di0.apply(this, arguments); };
  }
  // (v121: the Arsenal stage shows the live, animated hero again; a flat painting pasted on the lit stage looked wrong)
  window.SkinArt120 = { has: id => ART.has(id), get };
})();

/* --- MODULE 30: v120.0 ORIGINALS — eight heroes redrawn as our own characters --- */
(function () {
  'use strict';
  // Eight heroes were close copies of famous anime characters (their names, hair, marks and outfits). They are now the
  // original characters of the player's character sheets: new names, new descriptions, and the hair, face and marks to
  // match (no whisker marks, no blindfold, no golden spikes). Unlocks, prices and ids stay the same.
  const NEW = {
    surge: ['COPPER SURGE', 'Swept copper hair with burning tips, a dark combat suit traced in orange and blue neon, and a tail that never stops moving.',
      'נחשול נחושת', 'שיער נחושת מוסט לאחור עם קצוות בוערים, חליפת קרב כהה עם קווי ניאון כתומים וכחולים, וזנב שלא מפסיק לזוז.',
      'اندفاعة النحاس', 'شعر نحاسي ممشط للخلف بأطراف مشتعلة، بدلة قتال داكنة بخطوط نيون برتقالية وزرقاء، وذيل لا يتوقف عن الحركة.',
      'МЕДНЫЙ ПОРЫВ', 'Зачёсанные медные волосы с горящими кончиками, тёмный боевой костюм с оранжевыми и синими неоновыми линиями и хвост, который не знает покоя.'],
    cleaver: ['LANTERN REAPER', 'A shaved head behind a white skull mask, a black robe with a white collar, two spirit lanterns at the hips and a blade as big as a door.',
      'קוצר הפנסים', 'ראש מגולח מאחורי מסכת גולגולת לבנה, גלימה שחורה עם צווארון לבן, שני פנסי רוחות במותניים ולהב גדול כמו דלת.',
      'حاصد الفوانيس', 'رأس حليق خلف قناع جمجمة أبيض، رداء أسود بياقة بيضاء، فانوسا أرواح على الخصر ونصل بحجم باب.',
      'ЖНЕЦ С ФОНАРЯМИ', 'Бритая голова за белой маской-черепом, чёрное одеяние с белым воротником, два фонаря духов на поясе и клинок размером с дверь.'],
    wildhunter: ['FOREST HUNTER', 'A green undercut, armor of living leaves over gold plates and the quiet aura of the deep woods.',
      'צייד היער', 'תספורת ירוקה מגולחת בצדדים, שריון של עלים חיים מעל לוחות זהב והילה שקטה של עומק היער.',
      'صياد الغابة', 'قصة شعر خضراء محلوقة الجانبين، درع من أوراق حية فوق صفائح ذهبية وهالة هادئة من عمق الغابة.',
      'ЛЕСНОЙ ОХОТНИК', 'Зелёный андеркат, доспех из живых листьев поверх золотых пластин и тихая аура лесной чащи.'],
    stormkid: ['VOLT COURIER', 'A silver buzz cut, a violet courier suit traced with lightning, and sparks that jump from the fingertips.',
      'שליח הברק', 'תספורת קצוצה בצבע כסף, חליפת שליח סגולה עם קווי ברק, וניצוצות שקופצים מקצות האצבעות.',
      'ساعي البرق', 'شعر فضي قصير جدًا، بدلة ساعٍ بنفسجية بخطوط برق، وشرارات تقفز من أطراف الأصابع.',
      'ВОЛЬТ-КУРЬЕР', 'Серебристый ёжик, фиолетовый костюм курьера с линиями молний и искры, прыгающие с кончиков пальцев.'],
    foxsage: ['FOXFIRE SAGE', 'A white fox mask, a long black ponytail, an orange robe licked with flame over violet hakama, and tails of foxfire.',
      'חכם אש השועל', 'מסכת שועל לבנה, קוקו שחור ארוך, גלימה כתומה מלוחכת בלהבות מעל מכנסי האקמה סגולים, וזנבות של אש שועלים.',
      'حكيم نار الثعلب', 'قناع ثعلب أبيض، ذيل حصان أسود طويل، رداء برتقالي تلعقه النيران فوق هاكاما بنفسجية، وذيول من نار الثعالب.',
      'МУДРЕЦ ЛИСЬЕГО ОГНЯ', 'Белая лисья маска, длинный чёрный хвост волос, оранжевое одеяние в языках пламени поверх фиолетовых хакама и хвосты из лисьего огня.'],
    veil: ['THIRD-EYE SORCERER', 'Long violet hair, a glowing third eye, a deep-blue robe full of stars and an orb that bends space.',
      'מכשף העין השלישית', 'שיער סגול ארוך, עין שלישית זוהרת, גלימה כחולה עמוקה מלאה כוכבים וכדור שמעקם את המרחב.',
      'ساحر العين الثالثة', 'شعر بنفسجي طويل، عين ثالثة متوهجة، رداء أزرق عميق مليء بالنجوم وكرة تثني الفضاء.',
      'ЧАРОДЕЙ ТРЕТЬЕГО ГЛАЗА', 'Длинные фиолетовые волосы, светящийся третий глаз, тёмно-синее одеяние, полное звёзд, и сфера, искривляющая пространство.'],
    breather: ['TIDE SWORDSMAN', 'Long sea-green braids, a teal robe printed with waves, and water that spirals along the blade.',
      'סייף הגאות', 'צמות ארוכות בירוק ים, גלימה טורקיז מודפסת בגלים, ומים שמסתלסלים לאורך הלהב.',
      'سيّاف المد', 'ضفائر طويلة بلون أخضر البحر، رداء فيروزي مطبوع بالأمواج، وماء يلتف حول النصل.',
      'МЕЧНИК ПРИЛИВА', 'Длинные косы цвета морской волны, бирюзовое одеяние с узором волн и вода, вьющаяся вдоль клинка.'],
    captain: ['NEON SKY CAPTAIN', 'A tricorn hat strung with lights, an eyepatch, a long red coat with gold trim and a grin for every storm.',
      'קפטן השמיים', 'כובע תלת־קרני עם אורות, רטייה על העין, מעיל אדום ארוך עם עיטורי זהב וחיוך לכל סערה.',
      'قبطان السماء', 'قبعة ثلاثية الزوايا مزينة بالأضواء، رقعة عين، معطف أحمر طويل بحواف ذهبية وابتسامة لكل عاصفة.',
      'НЕБЕСНЫЙ КАПИТАН', 'Треуголка с огоньками, повязка на глазу, длинный красный камзол с золотой отделкой и улыбка на любую бурю.']
  };
  try {
    const add = (D, a, b) => { try { if (D) D[a] = b; } catch (e) { } };
    for (const s of SKINS) { const n = NEW[s.id]; if (!n) continue; s.name = n[0]; s.desc = n[1];
      add(typeof HE !== 'undefined' && HE, n[0], n[2]); add(typeof HE !== 'undefined' && HE, n[1], n[3]);
      add(typeof AR !== 'undefined' && AR, n[0], n[4]); add(typeof AR !== 'undefined' && AR, n[1], n[5]);
      add(typeof RU !== 'undefined' && RU, n[0], n[6]); add(typeof RU !== 'undefined' && RU, n[1], n[7]);
      add(window.__DICT_AR, n[0], n[4]); add(window.__DICT_AR, n[1], n[5]); add(window.__DICT_RU, n[0], n[6]); add(window.__DICT_RU, n[1], n[7]); }
  } catch (e) { errLog(e); }
  // the looks of the character sheets: hair, face and marks (the 2D portrait tables and the 3D hair tables)
  try {
    const F = typeof FACE !== 'undefined' ? FACE : null, A = typeof ANIME !== 'undefined' ? ANIME : null;
    const set = (o, v) => { if (o) Object.assign(o, v); };
    if (F) {
      set(F.saiyan, { top: '#1a1f3a', under: '#ff7a1a' }); set(F.saiyan && F.saiyan.hair, { c: '#c8642a', n: 7, len: 44, up: .5, spread: 2.2, glow: '#ff9a3a' });
      set(F.reaper && F.reaper.hair, { c: '#2a2420', n: 4, len: 6, up: 0, spread: 2, bang: 0 });
      set(F.hunter && F.hunter.hair, { c: '#1e9a4a', tip: '#7dff9a', n: 6, len: 40, up: .5, spread: 1.6 });
      set(F.stormkid, { cat: 0, mouth: 'flat', top: '#5a3ad8' }); set(F.stormkid && F.stormkid.hair, { c: '#c8ccd8', n: 8, len: 12, up: 0, spread: 2, bang: 1, fluffy: 0 });
      set(F.foxsage, { whisker: 0, band: 0, top: '#ff7a1a', under: '#4a2a7a' }); set(F.foxsage && F.foxsage.hair, { c: '#141418', n: 6, len: 64, up: .1, spread: 1.6, bang: 1 });
      set(F.veil, { blind: 0, iris: '#9fd0ff', top: '#1a2a6a', under: '#1a2a6a' }); set(F.veil && F.veil.hair, { c: '#3a2a6a', n: 10, len: 72, up: .05, spread: 2.2 });
      set(F.breather, { iris: '#2fb08a', top: '#2fb0a0' }); set(F.breather && F.breather.hair, { c: '#2fb08a', tip: '#7dffd0', n: 8, len: 62, up: .1, spread: 2 });
    }
    if (A) {
      set(A.saiyan, { hair: '#c8642a', up: .6, aura: '#ff7a1a', spikes: 8 }); set(A.reaper, { hair: '#2a2420', spikes: 3, len: 1.2, up: 0 });
      set(A.hunter, { hair: '#1e9a4a', tip: '#7dff9a', up: .6 }); set(A.stormkid, { hair: '#c8ccd8', spikes: 6, up: .1, len: 1.6 });
      set(A.foxsage, { hair: '#141418', band: 0, up: .2, len: 6 }); set(A.veil, { hair: '#3a2a6a', blind: 0, up: .1, len: 6.5 });
      set(A.breather, { hair: '#2fb08a', len: 6, up: .1 });
    }
  } catch (e) { errLog(e); }
})();

/* --- MODULE 31: v122.0 FIRST STEPS — a clear goal for every minute of the first session --- */
(function () {
  'use strict';
  // A new player meets dozens of systems and, after the first stage, had no clear next thing to do. Now:
  //  · FIRST STEPS: seven short goals on the home screen, under the story, each with a reward you collect with a tap
  //    (clear 1-1, beat the first boss, a x10 combo, three stars, a new weapon, an arcade run, all of chapter 1).
  //    The card shows the next goals with progress and leaves once all seven are collected.
  //  · after every run the results screen names the closest goal ("NEXT GOAL"), or your best score to beat
  //  · in chapter 1 the letter grade is not shown: a first win is not answered with a D
  // Display and rewards only: the simulation and the replays do not change.
  const T = {
    "FIRST STEPS": ["צעדים ראשונים", "الخطوات الأولى", "ПЕРВЫЕ ШАГИ"],
    "Clear stage 1-1": ["סיים את שלב 1-1", "أنهِ المرحلة 1-1", "Пройди этап 1-1"],
    "Beat the first boss": ["נצח את הבוס הראשון", "اهزم الزعيم الأول", "Победи первого босса"],
    "Reach a x10 combo": ["הגע לקומבו x10", "حقق كومبو x10", "Сделай комбо x10"],
    "Earn 3 stars on a stage": ["השג 3 כוכבים בשלב", "احصل على 3 نجوم في مرحلة", "Получи 3 звезды на этапе"],
    "Equip a new weapon": ["צייד נשק חדש", "جهّز سلاحًا جديدًا", "Возьми новое оружие"],
    "Play an Arcade run": ["שחק ריצה בארקייד", "العب جولة أركيد", "Сыграй забег в аркаде"],
    "Clear chapter 1": ["סיים את פרק 1", "أنهِ الفصل 1", "Пройди главу 1"],
    "COLLECT": ["אסוף", "استلم", "ЗАБРАТЬ"],
    "NEXT GOAL": ["המטרה הבאה", "الهدف التالي", "СЛЕДУЮЩАЯ ЦЕЛЬ"],
    "Goal complete! Collect it on the home screen.": ["המטרה הושלמה! אסוף אותה במסך הבית.", "اكتمل الهدف! استلمه في الشاشة الرئيسية.", "Цель выполнена! Забери награду на главном экране."],
    "Beat your best: {0}": ["שבור את השיא שלך: {0}", "حطّم أفضل نتيجة لك: {0}", "Побей свой рекорд: {0}"],
    "New hero: {0}": ["גיבור חדש: {0}", "بطل جديد: {0}", "Новый герой: {0}"],
    "{0} of {1} done": ["{0} מתוך {1} הושלמו", "{0} من {1} مكتملة", "Выполнено {0} из {1}"]
  };
  try { for (const k in T) { HE[k] = T[k][0]; AR[k] = T[k][1]; RU[k] = T[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = T[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = T[k][2]; } } catch (e) { }

  const fs = () => { const d = Store.data; if (!d.fs122) d.fs122 = { claimed: {}, combo: 0, arcade: 0 }; return d.fs122; };
  const ch0 = () => STAGES.filter(s => s.ch === 0 && !s.secret && !s.ex);
  const cleared = id => { try { return Object.prototype.hasOwnProperty.call(Store.data.story.diffMax, id); } catch (e) { return false; } };
  const boss0 = () => ch0().find(s => s.obj && s.obj.t === 'boss');
  // [id, text, done?, progress 0..1, reward: credits or a hero]
  const GOALS = [
    ['c11', 'Clear stage 1-1', () => cleared(STAGES[0].id), () => cleared(STAGES[0].id) ? 1 : 0, { cr: 150 }],
    ['boss1', 'Beat the first boss', () => { const b = boss0(); return !!b && cleared(b.id); }, () => { const b = boss0(); return b && cleared(b.id) ? 1 : Math.min(.9, (Store.data.story.unlocked | 0) / Math.max(1, b ? b.idx : 3)); }, { hero: 'crimson', cr: 300 }],
    ['combo10', 'Reach a x10 combo', () => fs().combo >= 10, () => Math.min(1, fs().combo / 10), { cr: 150 }],
    ['stars3', 'Earn 3 stars on a stage', () => Object.values(Store.data.story.stars || {}).some(v => v >= 3), () => Math.min(1, Math.max(0, ...Object.values(Store.data.story.stars || {}).map(v => v | 0)) / 3), { cr: 200 }],
    ['weapon', 'Equip a new weapon', () => Store.data.weapon !== 'katana', () => Store.data.weapon !== 'katana' ? 1 : 0, { cr: 200 }],
    ['arcade', 'Play an Arcade run', () => fs().arcade >= 1, () => Math.min(1, fs().arcade), { cr: 150 }],
    ['ch1', 'Clear chapter 1', () => ch0().every(s => cleared(s.id)), () => ch0().filter(s => cleared(s.id)).length / Math.max(1, ch0().length), { cr: 500 }]
  ];
  const open = () => GOALS.filter(g => !fs().claimed[g[0]]);
  const rewardText = r => r.hero && !(Store.data.skins || {})[r.hero] ? ltf('New hero: {0}', lt((SKINS.find(s => s.id === r.hero) || {}).name || r.hero)) : '+' + (r.cr | 0) + ' CR';
  function claim(g) {
    const d = Store.data, f = fs(); if (f.claimed[g[0]] || !g[2]()) return;
    f.claimed[g[0]] = 1; const r = g[4];
    if (r.hero && !(d.skins || (d.skins = {}))[r.hero]) d.skins[r.hero] = 1; else d.credits += r.cr | 0;
    Store.touch(); Store.flush && Store.flush(); try { Aud.sfx('coin'); } catch (e) { } try { if (typeof toast === 'function') toast(rewardText(r)); } catch (e) { }
    try { if (UI.cur === 'title') UI.openTitle(); else render(); } catch (e) { render(); } // (the title redraws: credits and new hero show at once)
  }
  // ---------------- the home card ----------------
  function render() {
    try {
      if (UI.cur !== 'title') return; let box = document.getElementById('fs122');
      const left = open(), st = document.getElementById('bStory');
      if (!left.length || !st) { if (box) box.remove(); return; }
      if (!box) { box = el('div', 'panel fs122'); box.id = 'fs122'; }
      if (box.previousElementSibling !== st) st.parentElement.insertBefore(box, st.nextSibling);
      box.textContent = '';
      const hd = el('div', 'fs122-h'); hd.appendChild(el('span', 'fs122-t', lt('FIRST STEPS'))); hd.appendChild(el('span', 'fs122-n', ltf('{0} of {1} done', GOALS.length - left.length, GOALS.length))); box.appendChild(hd);
      // the goals ready to collect first, then the next two to work on
      const ready = left.filter(g => g[2]()), next = left.filter(g => !g[2]()).slice(0, Math.max(0, 3 - ready.length));
      for (const g of ready.concat(next)) {
        const done = g[2](), row = el('div', 'fs122-row' + (done ? ' ready' : ''));
        const tx = el('div', 'fs122-x'); tx.appendChild(el('div', 'fs122-g', lt(g[1]))); tx.appendChild(el('div', 'fs122-r', rewardText(g[4]))); row.appendChild(tx);
        if (done) { const b = el('button', 'btn fs122-b', lt('COLLECT')); b.type = 'button'; b.onclick = e => { e.stopPropagation(); claim(g); }; row.appendChild(b); }
        else { const bar = el('div', 'fs122-bar'), fill = el('i'); fill.style.width = Math.round(100 * Math.max(0, Math.min(1, g[3]()))) + '%'; bar.appendChild(fill); row.appendChild(bar); }
        box.appendChild(row);
      }
    } catch (e) { errLog(e); }
  }
  const ot0 = UI.openTitle.bind(UI);
  UI.openTitle = function () { const r = ot0.apply(this, arguments); render(); return r; };
  Sim98.menu.push(() => { if (UI.cur === 'title' && !document.getElementById('fs122') && open().length) render(); });
  // ---------------- the results screen ----------------
  const or0 = UI.openResult.bind(UI);
  UI.openResult = function () {
    try { const f = fs(); f.combo = Math.max(f.combo | 0, G.maxCombo | 0); if (G.mode && G.mode !== 'story' && G.mode !== 'dojo' && G.mode !== 'puzzle') f.arcade = (f.arcade | 0) + 1; Store.touch(); } catch (e) { }
    const r = or0.apply(this, arguments);
    try {
      // chapter 1: no letter grade on a first win
      if (G.mode === 'story' && G.stage && G.stage.ch === 0) { const gb = $('rsGrade'); if (gb) gb.classList.add('hidden'); }
      // the closest goal, or the best score to beat
      let box = document.getElementById('rsNext122'); if (!box) { box = el('div', 'panel rsnext122'); box.id = 'rsNext122'; const m = $('rsMain'); if (m) m.parentElement.insertBefore(box, m); }
      box.textContent = ''; const left = open(), ready = left.find(g => g[2]());
      let t = '', sub = '', p = -1;
      if (ready) { t = lt(ready[1]); sub = lt('Goal complete! Collect it on the home screen.'); }
      else if (left.length) { const g = left.slice().sort((a, b) => b[3]() - a[3]())[0]; t = lt(g[1]); sub = rewardText(g[4]); p = g[3](); }
      else { const best = G.mode === 'story' && G.stage ? (Store.data.story.best[G.stage.id] | 0) : 0; if (best > 0 && G.score < best) { t = ltf('Beat your best: {0}', fmtNum ? fmtNum(best) : best); sub = '+' + (best - (G.score | 0)); } }
      if (!t) { box.remove(); return r; }
      box.appendChild(el('div', 'rsnext122-h', lt('NEXT GOAL'))); box.appendChild(el('div', 'rsnext122-t', t)); if (sub) box.appendChild(el('div', 'rsnext122-s', sub));
      if (p >= 0) { const bar = el('div', 'fs122-bar'), fill = el('i'); fill.style.width = Math.round(100 * p) + '%'; bar.appendChild(fill); box.appendChild(bar); }
      if (ready) box.classList.add('ready');
    } catch (e) { errLog(e); }
    return r;
  };
  window.FirstSteps122 = { GOALS, open, claim, render };
})();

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

/* --- MODULE 33: v124.0 ARSENAL — alterattacks, hammers that change the blade, counters with a style, bodies that fall --- */
(function () {
  'use strict';
  // Simulation (live play and replays recorded on 124 or newer; older replays keep their rules through simV):
  //  · ALTERATTACK: swapping blades right after a hit (0.5 s) or a perfect parry (0.7 s) unleashes the incoming blade's
  //    own attack: a cut line, a quake, a flurry, a lance, a reaping arc, an uppercut, a volley or a gale (by family)
  //  · HAMMERS: upgrade cards that change how any blade behaves (at most two per run), and three new duos
  //  · COUNTERS: a perfect parry answers with the hero's archetype: titan quake, shadow cut, astral shards, iai arc
  //  · the hit-stop table: hit 25 ms, crit 50 ms, kill 70 ms, perfect parry 70 ms, alterattack 70 ms (bosses keep theirs)
  // Drawing and menus only:
  //  · enemies killed in 3D fall as bodies: thrown along the blow, tumbling, bouncing once on the roof, then gone
  //  · weapon mastery shows on the 3D blade: a plasma aura (level 2), runes (level 3), a longer, brighter blade (level 4)
  //  · a mouse release is buffered 150 ms (touch keeps 220 ms); equipping a new blade makes the old one your second blade
  const T = {
    "ALTERATTACK": ["מתקפת החלפה", "هجوم التبديل", "АЛЬТЕР-АТАКА"],
    "PARRY ALTERATTACK": ["מתקפת החלפה אחרי הדיפה", "هجوم تبديل بعد الصد", "АЛЬТЕР-АТАКА ПОСЛЕ ПАРИРОВАНИЯ"],
    "IAI FLASH": ["הבזק איאי", "وميض إياي", "ВСПЫШКА ИАЙ"], "QUAKE": ["רעידה", "زلزال", "ЗЕМЛЕТРЯСЕНИЕ"], "FLURRY": ["מטח מכות", "وابل", "ШКВАЛ"],
    "LANCE": ["דקירה", "طعنة", "КОПЬЁ"], "REAPING ARC": ["קשת הקציר", "قوس الحصاد", "ДУГА ЖНЕЦА"], "METEOR UPPERCUT": ["אפרקאט מטאור", "ضربة النيزك", "МЕТЕОР-АППЕРКОТ"],
    "VOLLEY": ["מטח", "رشقة", "ЗАЛП"], "GALE": ["סערה", "عاصفة", "ШТОРМ"],
    "TITAN COUNTER": ["נגד טיטאן", "رد التيتان", "КОНТР ТИТАНА"], "SHADOW COUNTER": ["נגד צל", "رد الظل", "КОНТР ТЕНИ"], "ASTRAL COUNTER": ["נגד אסטרלי", "رد نجمي", "АСТРАЛЬНЫЙ КОНТР"], "IAI COUNTER": ["נגד איאי", "رد إياي", "КОНТР ИАЙ"],
    "HAMMER": ["פטיש", "مطرقة", "МОЛОТ"], "DUO": ["צמד", "ثنائي", "ДУЭТ"],
    "TWIN ARC": ["קשת כפולה", "قوس مزدوج", "ДВОЙНАЯ ДУГА"], "Every dash hit also cuts the enemies behind you": ["כל פגיעת דאש חותכת גם את האויבים מאחוריך", "كل ضربة اندفاع تقطع أيضًا الأعداء خلفك", "Каждый удар рывком режет и врагов за спиной"],
    "WAKE OF STEEL": ["שובל פלדה", "أثر الفولاذ", "СТАЛЬНОЙ СЛЕД"], "Every dash leaves a blade wake that cuts a moment later": ["כל דאש משאיר שובל להב שחותך רגע אחר כך", "كل اندفاع يترك أثر نصل يقطع بعد لحظة", "Каждый рывок оставляет след клинка, который режет мгновение спустя"],
    "ORBIT BLADES": ["להבים במסלול", "نصال مدارية", "ОРБИТАЛЬНЫЕ КЛИНКИ"], "Two blades circle you and cut what they touch": ["שני להבים מקיפים אותך וחותכים את מה שהם נוגעים בו", "نصلان يدوران حولك ويقطعان ما يلمسانه", "Два клинка кружат вокруг и режут всё, чего касаются"],
    "PHASE EDGE": ["להב פאזה", "نصل الطور", "ФАЗОВЫЙ КЛИНОК"], "Your dash goes through enemies instead of bouncing off": ["הדאש עובר דרך אויבים במקום להיהדף", "اندفاعك يمر عبر الأعداء بدل الارتداد", "Рывок проходит сквозь врагов вместо отскока"],
    "CRESCENT WAVE": ["גל סהר", "موجة الهلال", "ВОЛНА ПОЛУМЕСЯЦА"], "Every third hit throws a crescent wave forward": ["כל פגיעה שלישית זורקת גל סהר קדימה", "كل ضربة ثالثة تطلق موجة هلال للأمام", "Каждый третий удар бросает вперёд волну-полумесяц"],
    "IMPACT": ["הלם", "صدمة", "УДАР"], "Every kill bursts and hurts the enemies around it": ["כל חיסול מתפוצץ ופוגע באויבים סביבו", "كل قتل ينفجر ويصيب الأعداء حوله", "Каждое убийство взрывается и ранит врагов вокруг"],
    "ALTER MASTER": ["אמן ההחלפה", "سيد التبديل", "МАСТЕР ПОДМЕНЫ"], "Alterattacks deal double damage; weapon swap cooldown halved": ["מתקפות החלפה עושות נזק כפול; זמן ההמתנה להחלפת נשק בחצי", "هجمات التبديل تضاعف الضرر؛ وتهدئة تبديل السلاح بالنصف", "Альтер-атаки наносят двойной урон; перезарядка смены оружия вдвое короче"],
    "RIPOSTE": ["ריפוסט", "رد مضاد", "РИПОСТ"], "A perfect parry fires your blade's alterattack": ["הדיפה מושלמת משגרת את מתקפת ההחלפה של הלהב שלך", "الصد المثالي يطلق هجوم التبديل لنصلك", "Идеальное парирование запускает альтер-атаку клинка"],
    "BLADE CYCLONE": ["ציקלון להבים", "إعصار النصال", "ЦИКЛОН КЛИНКОВ"], "Orbit blades fire crescent waves outward": ["הלהבים במסלול יורים גלי סהר החוצה", "النصال المدارية تطلق موجات هلال للخارج", "Орбитальные клинки пускают волны наружу"],
    "SHATTER STEP": ["צעד מנפץ", "خطوة التحطيم", "РАЗБИВАЮЩИЙ ШАГ"], "Blade wakes hit 50% harder and burst like Impact": ["שובלי הלהב פוגעים חזק יותר ב־50% ומתפוצצים כמו הלם", "آثار النصل أقوى بنسبة 50% وتنفجر كالصدمة", "След клинка бьёт на 50% сильнее и взрывается как Удар"],
    "PERFECT FORM": ["צורה מושלמת", "الهيئة المثالية", "СОВЕРШЕННАЯ ФОРМА"], "Riposte strikes twice as hard and refills every dash charge": ["הריפוסט פוגע כפליים וממלא את כל מטעני הדאש", "الرد المضاد يضرب بضعف القوة ويعيد كل شحنات الاندفاع", "Рипост бьёт вдвое сильнее и восполняет все заряды рывка"],
    "SECOND BLADE: {0} · swap with F, Tab, the mouse wheel or SWAP": ["להב שני: {0} · החלפה ב־F, ב־Tab, בגלגלת או בכפתור החלפה", "النصل الثاني: {0} · بدّل بـ F أو Tab أو عجلة الفأرة أو زر التبديل", "Второй клинок: {0} · смена: F, Tab, колесо мыши или кнопка SWAP"],
    "Swap blades right after a hit or a perfect parry: ALTERATTACK": ["החלף להבים מיד אחרי פגיעה או הדיפה מושלמת: מתקפת החלפה", "بدّل النصال مباشرة بعد ضربة أو صد مثالي: هجوم التبديل", "Меняй клинок сразу после удара или идеального парирования: АЛЬТЕР-АТАКА"]
  };
  try { for (const k in T) { HE[k] = T[k][0]; AR[k] = T[k][1]; RU[k] = T[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = T[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = T[k][2]; } } catch (e) { }

  const v = () => simV(124);
  const col = id => (typeof SW_COL !== 'undefined' && SW_COL[id]) || P.ca || '#ffffff';
  const base = k => Math.max(.05, (P.w.dmg || 1) * (P.dmgMul || 1) * (G.dmgMod || 1) * k);
  // ---------------- shapes: every enemy (and the boss body) inside takes the hit ----------------
  const live = e => e.alive && !(e.al > 0) && !(e.spawnT > 0) && !(e.vis < .3) && !(e.alt > .35);
  function inCircle(x, y, r, d, fx) {
    let n = 0;
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e)) continue; const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy > rr * rr) continue; const a = Math.atan2(dy, dx); if (fx) fx(e, a); damageEnemy(e, d, a, 3); n++; }
    const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && dist(B.x, B.y, x, y) < r + B.r) { Boss.hitBody(B, d, Math.atan2(B.y - y, B.x - x), false, x, y); n++; }
    return n;
  }
  function inLine(x, y, a, len, w, d, fx) {
    const c = Math.cos(a), s = Math.sin(a); let n = 0;
    const hit = (ox, oy, r) => { const dx = ox - x, dy = oy - y, t = dx * c + dy * s; if (t < -r || t > len + r) return false; return Math.abs(-dx * s + dy * c) < w + r; };
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || !hit(e.x, e.y, e.r)) continue; if (fx) fx(e, a); damageEnemy(e, d, a, 3); n++; }
    const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && hit(B.x, B.y, B.r)) { Boss.hitBody(B, d, a, false, B.x, B.y); n++; }
    return n;
  }
  function inArc(x, y, a, r, half, d, fx) {
    let n = 0;
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e)) continue; const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy > rr * rr) continue; const b = Math.atan2(dy, dx); if (Math.abs(angDiff(b, a)) > half) continue; if (fx) fx(e, b); damageEnemy(e, d, b, 3); n++; }
    const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && dist(B.x, B.y, x, y) < r + B.r) { Boss.hitBody(B, d, a, false, x, y); n++; }
    return n;
  }
  const nearest = (r, skip) => { let best = null, bd = r * r; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || e === skip) continue; const dx = e.x - P.x, dy = e.y - P.y, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = e; } } return best; };

  // ======================= ALTERATTACK =======================
  const FAM = {
    katana: 'arc', thunder: 'arc', cryo: 'arc', muramasa: 'arc', beamsaber: 'arc', zerocut: 'arc', phoenix: 'arc', chrono: 'arc',
    hammer: 'heavy', nodachi: 'heavy', cleaver: 'heavy', eclipse: 'heavy', worldeater: 'heavy', worldeater_s: 'heavy', plasma_odachi: 'heavy',
    daggers: 'twin', monarch: 'twin', claws: 'twin', mirrorblade: 'twin',
    spear: 'reach', glaive: 'reach', drill: 'reach', staff: 'reach', solarlance: 'reach', stormfang: 'reach', chrono_glaive: 'reach',
    scythe: 'sweep', whip: 'sweep', monowire: 'sweep', serpent: 'sweep', cyber_kusari: 'sweep',
    fists: 'fist', nova: 'fist', kunai: 'ranged', bow: 'ranged', dominator: 'ranged', chakram: 'ranged', tessen: 'fan'
  };
  const FAM_N = { arc: 'IAI FLASH', heavy: 'QUAKE', twin: 'FLURRY', reach: 'LANCE', sweep: 'REAPING ARC', fist: 'METEOR UPPERCUT', ranged: 'VOLLEY', fan: 'GALE' };
  const famOf = id => FAM[id] || 'arc';
  function alter(w, k, label) {
    const f = famOf(w.id), c = col(w.id), a = P.ang;
    let d = base(k * (P.perks.hAlter ? 2 : 1)); const crit = R.f() < (w.crit || 0) + (P.critAdd || 0); if (crit) d *= w.cm || 2;
    let n = 0;
    switch (f) {
      case 'arc': n = inLine(P.x, P.y, a, 300, 26, d * 1.5); FX.streak(P.x, P.y, a, '#ffffff', 16); FX.streak(P.x, P.y, a, c, 12); FX.ring(P.x + Math.cos(a) * 300, P.y + Math.sin(a) * 300, 40, c, 4); break;
      case 'heavy': n = inCircle(P.x, P.y, 150, d * 1.6, (e, b) => { e.sh = 0; if (!e.mb) { e.kbx = Math.cos(b) * 620; e.kby = Math.sin(b) * 620; } }); FX.ring(P.x, P.y, 150, c, 8); FX.ring(P.x, P.y, 100, '#ffffff', 4); FX.spark(P.x, P.y, c, 24, 1.3); shake(.6); break;
      case 'twin': { // the three nearest, three cuts each
        const L = []; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e)) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < 170 + e.r) L.push([q, i]); }
        L.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        for (let j = 0; j < Math.min(3, L.length); j++) { const e = EN.a[L[j][1]]; if (!e.alive) continue; const b = Math.atan2(e.y - P.y, e.x - P.x); for (let q = -1; q <= 1; q++) FX.streak(e.x, e.y, b + q * .9, c, 6); damageEnemy(e, d * 1.5, b, 3); n++; }
        const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && dist(B.x, B.y, P.x, P.y) < 170 + B.r) { Boss.hitBody(B, d * 1.5, a, false, B.x, B.y); n++; }
        break; }
      case 'reach': n = inLine(P.x, P.y, a, 380, 18, d * 1.6, e => { e.sh = 0; e.bub = 0; }); FX.streak(P.x, P.y, a, c, 20); FX.streak(P.x, P.y, a, '#ffffff', 10); break;
      case 'sweep': n = inArc(P.x, P.y, a, 175, 1.9, d * 1.25, (e, b) => { e.x -= Math.cos(b) * 45; e.y -= Math.sin(b) * 45; }); FX.ring(P.x, P.y, 175, c, 5); FX.ring(P.x, P.y, 140, '#ffffff', 2); break;
      case 'fist': { const e = nearest(130, null); if (e) { const b = Math.atan2(e.y - P.y, e.x - P.x); damageEnemy(e, d * 2.4, b, 3); if (e.alive && !e.mb) { e.kbx = Math.cos(b) * 1000; e.kby = Math.sin(b) * 1000; } FX.ring(e.x, e.y, 60, c, 6); n++; } n += inCircle(P.x, P.y, 70, d * .6); FX.ring(P.x, P.y, 70, '#ffd23f', 4); break; }
      case 'ranged': for (let q = -3; q <= 3; q++) shard(P.x, P.y, a + q * .15, 760, c, (w.dmg || 1) * 1.0 * k); n = 1; FX.ring(P.x, P.y, 40, c, 3); break;
      case 'fan': for (let i = 0; i < BU.n; i++) { const b = BU.a[i]; if (!b.alive || b.rf || dist(b.x, b.y, P.x, P.y) > 220) continue; b.rf = true; b.vx *= -1.6; b.vy *= -1.6; b.d = 1.4; n++; } n += inCircle(P.x, P.y, 110, d * .9); FX.ring(P.x, P.y, 220, '#bff3ff', 4); FX.ring(P.x, P.y, 110, c, 5); break;
    }
    G.hs = Math.max(G.hs, .07); shake(.35); try { punch(.06); } catch (e) { } styleAdd(ST_SKILL, 80); G.alters124 = (G.alters124 | 0) + 1;
    FX.call((label ? lt(label) : lt('ALTERATTACK')) + ' · ' + lt(FAM_N[f]), c, 2, 22); Aud.sfx('slash', 4); try { Aud.wslash(w.id, 2); } catch (e) { } vibe('crit');
    return n;
  }
  const sw0 = swapWeapon;
  swapWeapon = function () {
    const w0 = P.w, t = G.time, hit = t >= P._lh124 && t - P._lh124 < .5, par = t >= P._lp124 && t - P._lp124 < .7;
    const r = sw0.apply(this, arguments);
    if (P.w !== w0 && v()) {
      if (hit || par) { P.swapT = 0; alter(P.w, par ? 1.3 : 1, par ? 'PARRY ALTERATTACK' : ''); P._lh124 = P._lp124 = -9; }
      if (P.perks.hAlter) P.swCd = Math.min(P.swCd, .6);
    }
    return r;
  };
  // the run starts clean (these fields are part of the simulation)
  const wake = [];
  const al0 = armsLoadout;
  armsLoadout = function () { const r = al0.apply(this, arguments); P._lh124 = P._lp124 = P._cc124 = P._rp124 = -9; P._hw124 = 0; P._hb124 = -1; P._wd124 = false; P._wx124 = P._wy124 = 0; P._cy124 = 0; P._cnt124 = null; G.alters124 = 0; G.hamNext125 = 0; wake.length = 0; try { window.Combat123 && window.Combat123.reset(); } catch (e) { } return r; };

  // ======================= HIT-STOP TABLE + hit/kill/parry events =======================
  const ob0 = onBladeHit;
  onBladeHit = function () {
    const hs0 = G.hs, r = ob0.apply(this, arguments);
    if (v()) {
      G.hs = Math.max(hs0, G.lastCrit ? .05 : .025); P._lh124 = G.time;
      if (P.perks.hWave && ++P._hw124 >= 3) { P._hw124 = 0; shard(P.x, P.y, P.ang, 700, col(P.w.id), (P.w.dmg || 1) * .8); FX.streak(P.x, P.y, P.ang, col(P.w.id), 8); }
    }
    return r;
  };
  let quaking = 0;
  const ke0 = killEnemy;
  killEnemy = function (e) {
    const r = ke0.apply(this, arguments);
    if (v() && G.state === 'PLAY') {
      G.hs = Math.max(G.hs, .07);
      if (P.perks.hQuake && !quaking) { quaking = 1; try { inCircle(e.x, e.y, 95, base(.4)); FX.ring(e.x, e.y, 95, '#ffb347', 4); } finally { quaking = 0; } }
    }
    return r;
  };
  const he0 = hitEnemy;
  hitEnemy = function (e) {
    const vx = P.vx, vy = P.vy, hp0 = e ? e.hp : 0, al0 = e && e.alive, r = he0.apply(this, arguments);
    if (!v() || !e) return r;
    const dealt = al0 && (!e.alive || e.hp < hp0);
    if (dealt && P.perks.hPierce && P.w.id !== 'spear' && P.w.id !== 'drill') { P.vx = vx * .92; P.vy = vy * .92; }
    if (dealt && P.perks.hBack && P._hb124 !== P.seq) {
      P._hb124 = P.seq; const n = inArc(P.x, P.y, P.ang + Math.PI, 95, 1.2, base(.6));
      if (n) FX.streak(P.x, P.y, P.ang + Math.PI, col(P.w.id), 7);
    }
    return r;
  };
  // ======================= COUNTERS BY ARCHETYPE + RIPOSTE =======================
  const archOf = () => { const a = P._arch97; return a && a.key || 'agile'; };
  const pb0 = parryBullet;
  parryBullet = function (b) {
    const perfect = P.pw > 0, bx = b.x, by = b.y, r = pb0.apply(this, arguments);
    if (!v()) return r;
    if (!perfect) { G.hs = Math.max(G.hs, .04); return r; }
    G.hs = Math.max(G.hs, .07); P._lp124 = G.time;
    if (G.time - P._cc124 >= .5 && G.mode !== 'puzzle') {
      P._cc124 = G.time; const k = archOf(); P._cnt124 = { k, t: G.time };
      if (k === 'heavy') { inCircle(P.x, P.y, 120, base(1), (e, a) => { if (!e.mb) { e.kbx = Math.cos(a) * 520; e.kby = Math.sin(a) * 520; } }); FX.ring(P.x, P.y, 120, '#ff6a00', 6); FX.call(lt('TITAN COUNTER'), '#ff6a00', 1, 18); shake(.4); }
      else if (k === 'arcane') { for (let q = 0; q < 5; q++) shard(P.x, P.y, P.ang + q * TAU / 5, 520, '#c45bff', (P.w.dmg || 1) * .6); FX.ring(P.x, P.y, 60, '#c45bff', 4); FX.call(lt('ASTRAL COUNTER'), '#c45bff', 1, 18); }
      else if (k === 'master') { const a = Math.atan2(by - P.y, bx - P.x) + Math.PI; inArc(P.x, P.y, a, 150, .7, base(1.5)); for (let q = -1; q <= 1; q++) FX.streak(P.x, P.y, a + q * .35, '#ffd700', 10); FX.call(lt('IAI COUNTER'), '#ffd700', 1, 18); }
      else { const e = nearest(260, null); if (e) { const a = Math.atan2(e.y - P.y, e.x - P.x), dd = Math.hypot(e.x - P.x, e.y - P.y); inLine(P.x, P.y, a, dd, 20, base(1.4)); for (let q = 1; q <= 3; q++) FX.ghost(P.x + Math.cos(a) * dd * q / 4, P.y + Math.sin(a) * dd * q / 4, a, '#00f2fe'); } FX.call(lt('SHADOW COUNTER'), '#00f2fe', 1, 18); }
    }
    if (P.perks.hRiposte && G.time - P._rp124 >= .8) { P._rp124 = G.time; const both = P.perks.dForm && P.perks.reflex; alter(P.w, both ? 2 : 1, 'RIPOSTE'); if (both) P.ch = P.maxCh; }
    return r;
  };

  // ======================= HAMMERS + DUOS (cards) =======================
  const HAMMERS = [
    { id: 'hBack', r: 2, ham: 1, name: 'TWIN ARC', desc: 'Every dash hit also cuts the enemies behind you', max: 1 },
    { id: 'hWake', r: 2, ham: 1, name: 'WAKE OF STEEL', desc: 'Every dash leaves a blade wake that cuts a moment later', max: 1 },
    { id: 'hOrbit', r: 2, ham: 1, name: 'ORBIT BLADES', desc: 'Two blades circle you and cut what they touch', max: 1 },
    { id: 'hPierce', r: 2, ham: 1, name: 'PHASE EDGE', desc: 'Your dash goes through enemies instead of bouncing off', max: 1 },
    { id: 'hWave', r: 2, ham: 1, name: 'CRESCENT WAVE', desc: 'Every third hit throws a crescent wave forward', max: 1 },
    { id: 'hQuake', r: 2, ham: 1, name: 'IMPACT', desc: 'Every kill bursts and hurts the enemies around it', max: 1 },
    { id: 'hAlter', r: 2, ham: 1, name: 'ALTER MASTER', desc: 'Alterattacks deal double damage; weapon swap cooldown halved', max: 1 },
    { id: 'hRiposte', r: 2, ham: 1, name: 'RIPOSTE', desc: 'A perfect parry fires your blade\'s alterattack', max: 1 }
  ];
  const DUOS = [
    { id: 'dCyclone', duo: 1, name: 'BLADE CYCLONE', need: ['hOrbit', 'hWave'], desc: 'Orbit blades fire crescent waves outward' },
    { id: 'dShatter', duo: 1, name: 'SHATTER STEP', need: ['hWake', 'hQuake'], desc: 'Blade wakes hit 50% harder and burst like Impact' },
    { id: 'dForm', duo: 1, name: 'PERFECT FORM', need: ['hRiposte', 'reflex'], desc: 'Riposte strikes twice as hard and refills every dash charge' }
  ];
  const BY = {}; HAMMERS.concat(DUOS).forEach(h => { BY[h.id] = h; try { LEG_BY[h.id] = h; } catch (e) { } });
  // recorded picks: every older list first, these after them (older replays keep their numbers)
  PERK_ALL(); PERK_ALL.c = PERK_ALL.c.concat(HAMMERS.map(h => h.id), DUOS.map(h => h.id));
  const rp0 = UI.rollPerks.bind(UI);
  UI.rollPerks = function () {
    const out = rp0.apply(this, arguments);
    if (v() && out.length >= 2 && G.mode !== 'puzzle' && !G.perkRelic) {
      const duo = DUOS.find(d => !P.perks[d.id] && P.perks[d.need[0]] && P.perks[d.need[1]]);
      const slot = out[0] && !out[0].need && !out[0].leg && !out[0].el ? 0 : out[1] && !out[1].need && !out[1].leg && !out[1].el ? 1 : -1;
      if (slot >= 0) {
        if (duo) out[slot] = duo;
        else { const own = HAMMERS.filter(h => P.perks[h.id]).length, pool = HAMMERS.filter(h => !P.perks[h.id]); if (own < 2 && pool.length && R.f() < .22) out[slot] = pool[Math.floor(R.f() * pool.length) % pool.length]; }
      }
    }
    return out;
  };
  const rn0 = UI.renderPerks.bind(UI);
  UI.renderPerks = function (list) {
    rn0.apply(this, arguments);
    try { const box = $('pkList'); list.forEach((p, i) => { const b = box.children[i]; if (!b || !(p.ham || p.duo)) return; b.classList.add(p.ham ? 'ham124' : 'duo124'); const r = b.querySelector('.rar'); if (r) r.textContent = lt(p.ham ? 'HAMMER' : 'DUO'); const lv = b.querySelector('.lv'); if (lv && p.duo) lv.textContent = lt(BY[p.need[0]] ? BY[p.need[0]].name : p.need[0]) + ' + ' + lt(BY[p.need[1]] ? BY[p.need[1]].name : ((PERKS.find(q => q.id === p.need[1]) || {}).name || p.need[1])); }); } catch (e) { errLog(e); }
  };
  const ap0 = applyPerk;
  applyPerk = function (id) {
    if (!BY[id]) return ap0.apply(this, arguments);
    P.perks[id] = (P.perks[id] | 0) + 1;
    try { FX.call(lt(BY[id].name), BY[id].duo ? '#ff2bd6' : '#7df9ff', 2, 24); FX.ring(P.x, P.y, 80, BY[id].duo ? '#ff2bd6' : '#7df9ff', 4); } catch (e) { errLog(e); }
  };
  // the per-step effects: the wake and the orbit
  const up0 = updatePlayer;
  updatePlayer = function (dt, rd) {
    const was = P.dashT > 0, r = up0.apply(this, arguments);
    if (!v() || G.state !== 'PLAY') return r;
    const now = P.dashT > 0;
    if (P.perks.hWake) {
      if (now && !was) { P._wx124 = P.x; P._wy124 = P.y; }
      if (was && !now) wake.push([P._wx124, P._wy124, P.x, P.y, .25]);
      for (let i = wake.length - 1; i >= 0; i--) { const w = wake[i]; w[4] -= dt; if (w[4] > 0) continue; wake.splice(i, 1);
        const dx = w[2] - w[0], dy = w[3] - w[1], len = Math.hypot(dx, dy); if (len < 8) continue; const a = Math.atan2(dy, dx), sh = P.perks.dShatter;
        inLine(w[0], w[1], a, len, 16, base(sh ? .75 : .5), sh ? (e => { FX.ring(e.x, e.y, 60, '#ffb347', 3); }) : null); FX.streak(w[0], w[1], a, '#ffffff', 10); FX.streak(w[0], w[1], a, col(P.w.id), 7); }
    }
    if (P.perks.hOrbit) {
      const t = G.time * 6;
      for (let k = 0; k < 2; k++) {
        const a = t + k * Math.PI, ox = P.x + Math.cos(a) * 52, oy = P.y + Math.sin(a) * 52;
        for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || (e._orb124 | 0) > TICK.n) continue; const dx = e.x - ox, dy = e.y - oy, rr = e.r + 10; if (dx * dx + dy * dy > rr * rr) continue; e._orb124 = TICK.n + 21; damageEnemy(e, base(.25), a + 1.57, 3); FX.spark(e.x, e.y, col(P.w.id), 4); }
      }
      if (P.perks.dCyclone && (P._cy124 -= dt) <= 0) { P._cy124 = 1.2; for (let k = 0; k < 2; k++) { const a = t + k * Math.PI; shard(P.x + Math.cos(a) * 52, P.y + Math.sin(a) * 52, a, 620, col(P.w.id), (P.w.dmg || 1) * .6); } }
    }
    return r;
  };
  const se0 = spawnEnemy;
  spawnEnemy = function () { const e = se0.apply(this, arguments); if (e) { e._orb124 = 0; e._rl125 = 0; e._gt125 = 0; } return e; }; // (pooled enemies start clean: the rail and gate timers of v125 too)

  // ======================= DRAWING: orbit blades, counter poses, ragdolls, mastery =======================
  Pipe.on('post', 'v124', () => {
    try {
      if (G.state !== 'PLAY' || !P.perks || !P.perks.hOrbit || REPLAY.on && REPLAY.fast) return;
      const t = G.time * 6; for (let k = 0; k < 2; k++) { const a = t + k * Math.PI; FX.spark(P.x + Math.cos(a) * 52, P.y + Math.sin(a) * 52, col(P.w.id), 1, .15); }
    } catch (e) { }
  }, 62);
  if (typeof R3 !== 'undefined' && typeof THREE !== 'undefined') {
    // a perfect-parry counter shows in the 3D pose: the titan stomps, the shadow spins, the astral floats, the master lunges
    const ah0 = R3.animHero.bind(R3);
    R3.animHero = function (g, o) {
      const q = g && g._co124; if (q) { g.position.z -= q[0]; g.rotation.z -= q[1]; g.rotation.x -= q[2]; g._co124 = null; } // (last frame's pose offset comes off first)
      const r = ah0.apply(this, arguments);
      try {
        if (!g) return r; if (g.runes124) g.runes124.rotation.z += (RDT || .016) * 3;
        const c = o === P || (o && o.x === P.x && o.y === P.y) ? P._cnt124 : null; if (!c) return r;
        const u = (G.time - c.t) / .32; if (u < 0 || u > 1) return r; const s = Math.sin(u * Math.PI);
        const off = c.k === 'heavy' ? [-6 * s, 0, 0] : c.k === 'agile' ? [0, u * TAU, 0] : c.k === 'arcane' ? [14 * s, 0, 0] : [0, 0, .35 * s];
        g.position.z += off[0]; g.rotation.z += off[1]; g.rotation.x += off[2]; g._co124 = off;
      } catch (e) { }
      return r;
    };
    // bodies that fall: an enemy killed in 3D keeps its model for a moment, thrown along the blow
    const dead = new Map(), bodies = [];
    const ed0 = EAnim.death.bind(EAnim);
    EAnim.death = function (e, a) { const r = ed0.apply(this, arguments); try { if (R3.on && !CALM && !(REPLAY.on && REPLAY.fast)) dead.set(e.uid, [a || 0, R3.t || 0, !!e.mb || (e.r || 14) >= 21]); } catch (er) { } return r; };
    const drop = b => { try { R3.root.remove(b.g); b.g.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); if (b.g.bodyMat) b.g.bodyMat.dispose(); } catch (e) { } };
    const swp0 = R3.sweep.bind(R3);
    R3.sweep = function () {
      try {
        const now = this.t || 0;
        if (dead.size) for (const [k, r] of this.ents) {
          if (r.seen === this.frame || k.charCodeAt(0) !== 101) continue; const uid = parseInt(k.slice(1), 10), d = dead.get(uid); if (!d || now - d[1] > .5) continue;
          if (bodies.length >= 8) drop(bodies.shift());
          this.ents.delete(k); dead.delete(uid); const sp = d[2] ? 150 : 300;
          bodies.push({ g: r.g, vx: Math.cos(d[0]) * sp, vy: Math.sin(d[0]) * sp, vz: d[2] ? 160 : 280, z: r.g.position.z, sx: r.g.scale.x, spin: (d[2] ? 4 : 10) * (uid % 2 ? 1 : -1), t: 0, b: 0 });
        }
        for (const [u, d] of dead) if (now - d[1] > 2) dead.delete(u);
      } catch (e) { errLog(e); }
      const r = swp0.apply(this, arguments);
      try {
        const dt = Math.min(.05, RDT || 1 / 60), off = G.state !== 'PLAY' && G.state !== 'PAUSE' && G.state !== 'PERK';
        for (let i = bodies.length - 1; i >= 0; i--) {
          const b = bodies[i], g = b.g; b.t += dt; if (off || b.t > 1.15) { drop(b); bodies.splice(i, 1); continue; }
          g.position.x += b.vx * dt; g.position.y += b.vy * dt; b.vz -= 980 * dt; b.z += b.vz * dt;
          if (b.z < 0) { b.z = 0; if (b.b++ < 1) { b.vz = -b.vz * .32; b.vx *= .55; b.vy *= .55; b.spin *= .5; } else { b.vz = 0; b.vx *= .8; b.vy *= .8; } }
          g.position.z = b.z; g.rotation.x += b.spin * dt * .6; g.rotation.y += b.spin * dt; const f = b.t > .8 ? Math.max(.01, 1 - (b.t - .8) / .35) : 1; g.scale.setScalar(b.sx * f);
        }
      } catch (e) { }
      return r;
    };
    window.Bodies124 = { count: () => bodies.length };
  }
  // weapon mastery on the 3D blade
  if (typeof Human !== 'undefined' && Human.build && typeof THREE !== 'undefined') {
    const auraM = {}, runeG = { g: null };
    const hb0 = Human.build.bind(Human);
    Human.build = function (L, wid) {
      const g = hb0.apply(this, arguments);
      try {
        if (!g || g.mast124 || !wid || typeof masteryLevel !== 'function') return g; g.mast124 = 1; const ml = masteryLevel(wid); if (ml < 2) return g;
        const c = (typeof SW_COL !== 'undefined' && SW_COL[wid]) || (L && L.b) || '#7df9ff', T3 = THREE;
        const m = auraM[c + ml] || (auraM[c + ml] = new T3.MeshBasicMaterial({ color: c, transparent: true, opacity: ml >= 4 ? .38 : .26, blending: T3.AdditiveBlending, depthWrite: false }));
        m.userData.isOutline91 = 1; m.userData.noToon91 = 1;
        for (const bl of [g.blade, g.blade2]) {
          if (!bl) continue; const meshes = []; bl.traverse(o => { if (o.isMesh && o.geometry && !(o.material && o.material.userData && o.material.userData.isOutline91)) meshes.push(o); });
          for (const o of meshes.slice(0, 4)) { const a = new T3.Mesh(o.geometry, m); a.scale.setScalar(1.14); a.renderOrder = 4; a.userData.aura124 = 1; o.add(a); }
          if (ml >= 3) { const rg = runeG.g || (runeG.g = new T3.TorusGeometry(3.2, .35, 6, 18)); rg.userData.shared = 1; const rr = new T3.Group(); for (let q = 0; q < 2; q++) { const t = new T3.Mesh(rg, m); t.position.z = 2 + q * 3; t.rotation.x = Math.PI / 2; rr.add(t); } bl.add(rr); g.runes124 = rr; }
          if (ml >= 4 && bl.scale) bl.scale.multiplyScalar(1.1);
        }
      } catch (e) { errLog(e); }
      return g;
    };
  }

  // ======================= INPUT + LOADOUT =======================
  // a mouse release is buffered 150 ms (a touch keeps 220 ms: a thumb lifts slower)
  const iu0 = In.up.bind(In);
  In.up = function (e) { const r = iu0.apply(this, arguments); try { if (e && e.pointerType === 'mouse' && this.buf > .15) this.buf = .15; } catch (er) { } return r; };
  // a new blade: the old one becomes your second blade if you had none
  function second(prev) {
    try {
      const d = Store.data; if (!prev || d.weapon === prev || d.weapon2 || !d.owned || !d.owned[prev]) return;
      d.weapon2 = prev; Store.touch(); const w = WEAPONS.find(x => x.id === prev);
      toast(ltf('SECOND BLADE: {0} · swap with F, Tab, the mouse wheel or SWAP', lt(w ? w.name : prev)), '#7df9ff');
    } catch (e) { }
  }
  const sa0 = UI.shopAct.bind(UI);
  UI.shopAct = function (it) { const prev = Store.data.weapon, r = sa0.apply(this, arguments); if (it && it.tab === 'blades') second(prev); return r; };
  if (typeof Crates !== 'undefined') {
    const cr0 = Crates.reveal.bind(Crates);
    Crates.reveal = function () { const r = cr0.apply(this, arguments); try { const b = document.querySelector('.cr-rev .eq123'); if (b) { const prev = Store.data.weapon, oc = b.onclick; b.onclick = ev => { oc && oc(ev); second(prev); }; } } catch (e) { } return r; };
  }
  // the first runs with a second blade: one line on how to use it
  let told = -1;
  Pipe.on('post', 'v124tip', () => {
    try {
      if (G.state !== 'PLAY' || REPLAY.on || told === G.seed || !P.w2 || G.time < 2.5) return; told = G.seed; const s = Store.data.seen || (Store.data.seen = {});
      if ((s.alter124 | 0) >= 3) return; s.alter124 = (s.alter124 | 0) + 1; Store.touch(); toast(lt('Swap blades right after a hit or a perfect parry: ALTERATTACK'), '#7df9ff');
    } catch (e) { }
  }, 63);
  window.Arsenal124 = { alter, famOf, HAMMERS, DUOS, inCircle, inLine, inArc };
})();

/* --- MODULE 34: v125.0 WORLD — chapters with their own roof, cars worth the risk, weather, a loft that grows, skins you earn --- */
(function () {
  'use strict';
  // Simulation (live play and replays recorded on 125 or newer; older replays keep their rules through simV):
  //  · from chapter 3 every story chapter has a roof mechanic of its own, in turn:
  //      SHOCK RAILS   two bands across the roof flicker, then run live: stand off them (enemies on them burn)
  //      LASER GATES   a gate sweeps down the roof every ten seconds: dash through it (a GATE DASH scores), never walk into it
  //      SCANNERS      drones sweep a cone over the roof: stay in it and they call two more enemies; dash into one to break it
  //    (boss fights keep a clear roof). In the Maglev Run, Mayhem, the daily and the weekly the odd cars from car 3 on
  //    take one in turn.
  //  · two new route cars: CURSED CAR (all three at once and more elites; double car bonus and a HAMMER on the next
  //    upgrade) and HIGH-VALUE CARGO (three pods to crack, three hits each, each guarded, each worth a payout)
  // Drawing, sound and menus only:
  //  · weather by chapter: rain, a lightning storm, or neon fog
  //  · the hideout grows with you: a sign with your loft level, a banner for every act cleared, neon plants, a light
  //    for every skill skin you have earned
  //  · three skins you cannot buy: SSS SAINT (an SSS grade), GHOST BLADE (a boss without a hit), INFERNO ONI (a boss
  //    at heat 7 or more)
  //  · a boss's new phase lands on the screen, and the edges take the boss's color, stronger in each phase
  //  · the self-test measures how long each hook chain (hero animation, 3D render, HUD) takes per frame
  const T = {
    "SHOCK RAILS": ["פסים מחושמלים", "قضبان مكهربة", "ЭЛЕКТРОРЕЛЬСЫ"], "LASER GATES": ["שערי לייזר", "بوابات ليزر", "ЛАЗЕРНЫЕ ВОРОТА"], "SCANNERS": ["סורקים", "ماسحات", "СКАНЕРЫ"],
    "Stand off the bands when they light up": ["רדו מהפסים כשהם נדלקים", "ابتعد عن الأشرطة عندما تضيء", "Уходи с полос, когда они загораются"],
    "Dash through the gate, never walk into it": ["עברו את השער בדאש, אל תיכנסו בו בהליכה", "اندفع عبر البوابة ولا تمشِ إليها", "Проходи ворота рывком, не шагом"],
    "Stay out of the cones or break the scanner": ["הישארו מחוץ לקונוסים או שברו את הסורק", "ابقَ خارج المخاريط أو حطّم الماسح", "Не стой в конусах или разбей сканер"],
    "GATE DASH": ["דאש בשער", "اندفاع البوابة", "РЫВОК СКВОЗЬ ВОРОТА"], "ALARM!": ["אזעקה!", "إنذار!", "ТРЕВОГА!"], "SCANNER DOWN": ["הסורק הושמד", "تم تدمير الماسح", "СКАНЕР УНИЧТОЖЕН"],
    "CARGO CRACKED": ["המטען נפרץ", "تم كسر الشحنة", "ГРУЗ ВСКРЫТ"],
    "CURSED CAR": ["קרון מקולל", "عربة ملعونة", "ПРОКЛЯТЫЙ ВАГОН"], "HIGH-VALUE CARGO": ["מטען יקר ערך", "شحنة ثمينة", "ЦЕННЫЙ ГРУЗ"],
    "Shock rails, laser gates and scanners at once, more elites. Double car bonus and a HAMMER on the next upgrade.": ["פסים מחושמלים, שערי לייזר וסורקים בבת אחת, יותר עילית. בונוס קרון כפול ופטיש בשדרוג הבא.", "قضبان مكهربة وبوابات ليزر وماسحات معًا، ونخبة أكثر. مكافأة عربة مضاعفة ومطرقة في الترقية التالية.", "Электрорельсы, лазерные ворота и сканеры разом, больше элиты. Двойной бонус и МОЛОТ в следующем улучшении."],
    "Crack three cargo pods (three hits each) for a big payout. Each pod is guarded.": ["פרצו שלוש תיבות מטען (שלוש פגיעות כל אחת) לתשלום גדול. כל תיבה שמורה.", "اكسر ثلاث حاويات شحن (ثلاث ضربات لكل منها) لمكافأة كبيرة. كل حاوية محروسة.", "Вскрой три грузовых контейнера (по три удара) ради крупной награды. Каждый охраняют."],
    "CURSED CAR — EVERY HAZARD AT ONCE": ["קרון מקולל — כל הסכנות בבת אחת", "عربة ملعونة — كل المخاطر معًا", "ПРОКЛЯТЫЙ ВАГОН — ВСЕ ОПАСНОСТИ СРАЗУ"],
    "HIGH-VALUE CARGO — CRACK THE PODS": ["מטען יקר ערך — פרצו את התיבות", "شحنة ثمينة — اكسر الحاويات", "ЦЕННЫЙ ГРУЗ — ВСКРОЙ КОНТЕЙНЕРЫ"],
    "Shocked by a live rail": ["התחשמלת מפס חי", "صُعقت من قضيب حي", "Удар током от рельса"], "The bands flicker before they go live. Step off, or dash across.": ["הפסים מהבהבים לפני שהם נדלקים. רדו מהם או חצו בדאש.", "تومض الأشرطة قبل أن تُفعّل. ابتعد أو اعبر باندفاع.", "Полосы мигают перед включением. Сойди или пересеки рывком."],
    "Cut by a laser gate": ["נחתכת משער לייזר", "قطعتك بوابة ليزر", "Разрезан лазерными воротами"], "The gate sweeps down the roof. Dash through it: the start of a dash is safe.": ["השער סורק את הגג מלמעלה למטה. עברו אותו בדאש: תחילת הדאש בטוחה.", "البوابة تمسح السطح نزولًا. اندفع عبرها: بداية الاندفاع آمنة.", "Ворота идут вниз по крыше. Проходи рывком: начало рывка безопасно."],
    "LOFT LV {0}": ["לופט רמה {0}", "العلية مستوى {0}", "ЛОФТ УР. {0}"],
    "SSS SAINT": ["קדוש SSS", "قديس SSS", "СВЯТОЙ SSS"], "Earn an SSS skill grade.": ["השיגו דירוג מיומנות SSS.", "احصل على تقييم مهارة SSS.", "Получи оценку мастерства SSS."],
    "GHOST BLADE": ["להב רפאים", "نصل الشبح", "ПРИЗРАЧНЫЙ КЛИНОК"], "Defeat a boss without taking a hit.": ["נצחו בוס בלי לספוג פגיעה.", "اهزم زعيمًا دون أن تتلقى ضربة.", "Победи босса, не пропустив удара."],
    "INFERNO ONI": ["אוני התופת", "أوني الجحيم", "ОНИ ПРЕИСПОДНЕЙ"], "Defeat a boss at heat 7 or more.": ["נצחו בוס בדרגת חום 7 ומעלה.", "اهزم زعيمًا بحرارة 7 أو أكثر.", "Победи босса с жаром 7 или выше."],
    "A gold-and-magenta ronin for an SSS grade. Cannot be bought.": ["רונין בזהב ומג'נטה על דירוג SSS. לא ניתן לקנייה.", "رونين ذهبي وأرجواني لتقييم SSS. لا يُشترى.", "Ронин в золоте и маджента за оценку SSS. Не продаётся."],
    "A white shinobi for a boss beaten without a hit. Cannot be bought.": ["שינובי לבן על בוס שנוצח בלי פגיעה. לא ניתן לקנייה.", "شينوبي أبيض لزعيم هُزم دون ضربة. لا يُشترى.", "Белый синоби за босса без пропущенных ударов. Не продаётся."],
    "A molten oni for a boss beaten at heat 7. Cannot be bought.": ["אוני מותך על בוס שנוצח בחום 7. לא ניתן לקנייה.", "أوني منصهر لزعيم هُزم بحرارة 7. لا يُشترى.", "Раскалённый они за босса на жаре 7. Не продаётся."]
  };
  try { for (const k in T) { HE[k] = T[k][0]; AR[k] = T[k][1]; RU[k] = T[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = T[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = T[k][2]; } } catch (e) { }
  const v = () => simV(125);

  // ======================= ROOF MECHANICS (simulation) =======================
  const HZ = { on: 0, rails: [], gate: null, scans: [], pods: [], t: 0, gid: 0, kind: '' };
  const MECH = ['rails', 'gates', 'scan'], MECH_N = { rails: 'SHOCK RAILS', gates: 'LASER GATES', scan: 'SCANNERS' };
  const MECH_TIP = { rails: 'Stand off the bands when they light up', gates: 'Dash through the gate, never walk into it', scan: 'Stay out of the cones or break the scanner' };
  const ARC_MODES = { endless: 1, mayhem: 1, daily: 1, weekly: 1 };
  function pick() { // which mechanics this stage or car has (from the stage and the car number only: no random numbers)
    if (G.mode === 'story') {
      const s = G.stage; if (!s || (s.ch | 0) < 2 || s.secret || (s.obj && (s.obj.t === 'boss' || s.obj.b)) || (s.mod && s.mod.reflectOnly)) return [];
      return [MECH[((s.ch | 0) - 2) % 3]];
    }
    if (!ARC_MODES[G.mode]) return [];
    const k = G.seqCar | 0;
    if (G.carKind === 'cursed') return MECH.slice();
    if (k < 3 || k % 2 === 0) return [];
    try { if (Director.isBossCar(k)) return []; } catch (e) { }
    return [MECH[((k - 3) / 2 | 0) % 3]];
  }
  const floorY = () => V.VH - (G.dockL || 0) - 30;
  const as0 = Arena.setup.bind(Arena);
  Arena.setup = function () {
    const r = as0.apply(this, arguments);
    HZ.on = 0; HZ.rails.length = 0; HZ.gate = null; HZ.scans.length = 0; HZ.pods.length = 0; HZ.t = 0; HZ.gid = 0; HZ.kind = '';
    if (!v()) return r;
    const H = V.VH, C = V.CX, m = pick();
    if (m.indexOf('rails') >= 0) { HZ.rails.push({ y: H * .36, ph: 0 }, { y: H * .64, ph: 2.6 }); }
    if (m.indexOf('gates') >= 0) HZ.gate = { y: 30, st: 0 };
    if (m.indexOf('scan') >= 0) HZ.scans.push({ x: V.L + 60, y: 46, dir: 1, base: Math.PI / 2, see: 0, cd: 2, alive: true, a: Math.PI / 2 }, { x: V.R - 60, y: floorY(), dir: -1, base: -Math.PI / 2, see: 0, cd: 4, alive: true, a: -Math.PI / 2 });
    if (ARC_MODES[G.mode] && G.carKind === 'cargo') [[C - 110, H * .3], [C + 110, H * .42], [C, H * .62]].forEach(q => HZ.pods.push({ x: q[0], y: q[1], hp: 3, alive: true, hid: -1, fl: 0 }));
    if (ARC_MODES[G.mode] && G.carKind === 'cursed') { try { Director.elite += .35; } catch (e) { } }
    HZ.on = m.length || HZ.pods.length ? 1 : 0; HZ.kind = m.join('+');
    if (m.length && G.mode === 'story') try { FX.call(lt(MECH_N[m[0]]) + ' · ' + lt(MECH_TIP[m[0]]), '#ffb347', 3, 16); } catch (e) { }
    return r;
  };
  const live = e => e.alive && !(e.al > 0) && !(e.spawnT > 0) && !(e.alt > .35);
  // v129 (a sim rule, from 129 on): a bot that never dodges took about half its hits from the rails and gates — too harsh
  // for a first meeting. The rail warns longer (1.0 s) and stays live shorter (1.2 s: one hit at most per cycle);
  // a gate comes every 12 s instead of 10
  const soft = () => simV(129);
  const railState = (r) => { const p = (HZ.t + r.ph) % 5.2; return soft() ? (p < 3.0 ? 0 : p < 4.0 ? 1 : 2) : (p < 2.6 ? 0 : p < 3.5 ? 1 : 2); }; // off, warn, live
  let GATE_T = 10; const GATE_W = 1, GATE_S = 3.2;
  const au0 = Arena.update.bind(Arena);
  Arena.update = function (dt, dashing) {
    const r = au0.apply(this, arguments);
    if (!HZ.on || !v() || G.state !== 'PLAY') return r;
    GATE_T = soft() ? 12 : 10; HZ.t += dt;
    // rails
    for (const rl of HZ.rails) {
      if (railState(rl) !== 2) continue;
      if (Math.abs(P.y - rl.y) < 9 + P.r * .4) hurt('rail');
      for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || e.mb || (e._rl125 | 0) > TICK.n || Math.abs(e.y - rl.y) > 9 + e.r * .5) continue; e._rl125 = TICK.n + 18; damageEnemy(e, .6, -Math.PI / 2, 2); FX.spark(e.x, e.y, '#7df9ff', 4); }
    }
    // the gate: rests, warns at the top, then sweeps down
    const g = HZ.gate;
    if (g) {
      const p = HZ.t % GATE_T, y0 = 30, y1 = floorY(), id = Math.floor(HZ.t / GATE_T) + 1, ws = GATE_T - GATE_S - GATE_W;
      const py = g.y; g.st = p < ws ? 0 : p < ws + GATE_W ? 1 : 2; g.y = g.st === 2 ? y0 + (y1 - y0) * (p - ws - GATE_W) / GATE_S : y0;
      if (g.st === 2) {
        const side0 = Math.sign(P.y - py), side1 = Math.sign(P.y - g.y);
        if (side0 !== side1 && side0 !== 0 && P.dashT > 0 && g.dash !== id) { g.dash = id; G.score += Math.round(150 * G.diff.score * (G.scoreMul || 1)); styleAdd(ST_SKILL, 40); FX.text(P.x, P.y - 34, lt('GATE DASH'), '#ff3b5c', 14); }
        else if (Math.abs(P.y - g.y) < 7 + P.r * .5) hurt('gate');
        for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || e._gt125 === id || Math.abs(e.y - g.y) > 6 + e.r * .6) continue; e._gt125 = id; damageEnemy(e, 1.2, Math.PI / 2, 2); FX.spark(e.x, e.y, '#ff3b5c', 6); }
      }
    }
    // scanners
    for (const s of HZ.scans) {
      if (!s.alive) continue;
      s.x += s.dir * 60 * dt; if (s.x < V.L + 40 || s.x > V.R - 40) { s.dir = -s.dir; s.x = clamp(s.x, V.L + 40, V.R - 40); }
      s.a = s.base + Math.sin(HZ.t * .9 + (s.base > 0 ? 0 : 2)) * .7; if (s.cd > 0) s.cd -= dt;
      if (P.dashT > 0 && dist(P.x, P.y, s.x, s.y) < 28 + P.r) { s.alive = false; G.score += Math.round(300 * G.diff.score * (G.scoreMul || 1)); FX.boom(s.x, s.y, 60, '#ff3b5c'); FX.text(s.x, s.y - 20, lt('SCANNER DOWN'), '#ffd23f', 14); continue; }
      const dx = P.x - s.x, dy = P.y - s.y, d = Math.hypot(dx, dy), inC = d < 300 && Math.abs(angDiff(Math.atan2(dy, dx), s.a)) < .3 && !(P.inv > 0);
      s.see = inC ? s.see + dt : Math.max(0, s.see - dt * .5);
      if (s.see >= .7 && s.cd <= 0) {
        s.see = 0; s.cd = 7; FX.call(lt('ALARM!'), '#ff3b5c', 2, 22); Aud.sfx('lock', 1);
        for (let k = -1; k <= 1; k += 2) { const e = spawnEnemy(ET.DRONE, clamp(s.x + k * 40, V.L + 20, V.R - 20), clamp(s.y + (s.base > 0 ? 40 : -40), 30, V.VH - 30)); if (e) e.spawnT = .4; }
      }
    }
    // cargo pods
    for (const o of HZ.pods) {
      if (!o.alive) continue; if (o.fl > 0) o.fl -= dt;
      if (P.dashT > 0 && o.hid !== P.seq && dist(P.x, P.y, o.x, o.y) < 30 + P.r) {
        o.hid = P.seq; o.hp--; o.fl = .3; G.hs = Math.max(G.hs, .05); FX.spark(o.x, o.y, '#ffb000', 10); Aud.sfx('hit', 1);
        if (o.hp <= 0) {
          o.alive = false; G.score += Math.round(600 * G.diff.score * (G.scoreMul || 1)); G.runCredits = (G.runCredits | 0) + 60; if (!REPLAY.on) { Store.data.credits += 60; Store.touch(); }
          FX.boom(o.x, o.y, 90, '#ffb000'); FX.call(lt('CARGO CRACKED') + ' +60 CR', '#ffb000', 2, 20);
          for (let k = 0; k < 2; k++) { const e = spawnEnemy(k ? ET.SNIPER : ET.BRUTE, clamp(o.x + (k ? 70 : -70), V.L + 20, V.R - 20), o.y); if (e) e.spawnT = .5; }
        }
      }
    }
    return r;
  };
  // the cursed and cargo cars on the route
  try {
    ROUTES.cursed = { n: 'CURSED CAR', d: 'Shock rails, laser gates and scanners at once, more elites. Double car bonus and a HAMMER on the next upgrade.', c: '#ff3b5c', tag: 'CURSED' };
    ROUTES.cargo = { n: 'HIGH-VALUE CARGO', d: 'Crack three cargo pods (three hits each) for a big payout. Each pod is guarded.', c: '#ffb000', tag: 'CARGO' };
  } catch (e) { }
  const rr0 = Route.roll.bind(Route);
  Route.roll = function () { const o = rr0.apply(this, arguments); if (v() && (G.seqCar | 0) >= 2) { const x = R.f(); if (x < .45 && o[2] !== 'shop') o[2] = x < .22 ? 'cursed' : 'cargo'; } return o; };
  const rt0 = Director.routeToast.bind(Director);
  Director.routeToast = function (kind) { if (kind === 'cursed') toast(lt('CURSED CAR — EVERY HAZARD AT ONCE'), '#ff3b5c'); else if (kind === 'cargo') toast(lt('HIGH-VALUE CARGO — CRACK THE PODS'), '#ffb000'); else rt0(kind); };
  const cc0 = Director.carClear.bind(Director);
  Director.carClear = function () {
    const cursed = G.state === 'PLAY' && G.carKind === 'cursed' && v();
    if (cursed) { G.score += Math.round(1000 * G.seqCar * G.diff.score * G.scoreMul); G.hamNext125 = 1; }
    return cc0.apply(this, arguments);
  };
  // after a cursed car, the next upgrade screen holds a hammer (if any are left)
  const rp0 = UI.rollPerks.bind(UI);
  UI.rollPerks = function () {
    const out = rp0.apply(this, arguments);
    if (G.hamNext125 && v() && out.length && window.Arsenal124) {
      G.hamNext125 = 0; const pool = window.Arsenal124.HAMMERS.filter(h => !P.perks[h.id]);
      if (pool.length && !out.some(c => c.ham)) { const i = out[0] && !out[0].need && !out[0].leg ? 0 : out.length - 1; out[i] = pool[Math.floor(R.f() * pool.length) % pool.length]; }
    }
    return out;
  };
  const dc0 = deathCause;
  deathCause = function () { // (66-menus: what hit you last)
    if (G.lastHit === 'rail') return [lt('Shocked by a live rail'), lt('The bands flicker before they go live. Step off, or dash across.')];
    if (G.lastHit === 'gate') return [lt('Cut by a laser gate'), lt('The gate sweeps down the roof. Dash through it: the start of a dash is safe.')];
    return dc0.apply(this, arguments);
  };
  // ---- drawing (the roof layer: also the floor of the 3D views) ----
  const df0 = Arena.drawFloor.bind(Arena);
  Arena.drawFloor = function () {
    const r = df0.apply(this, arguments);
    if (!HZ.on) return r;
    try {
      const t = performance.now() / 1000;
      for (const rl of HZ.rails) {
        const st = railState(rl); cx.save();
        if (st === 2) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = 'rgba(125,249,255,.55)'; cx.fillRect(V.L, rl.y - 7, V.R - V.L, 14); cx.fillStyle = '#ffffff'; cx.fillRect(V.L, rl.y - 1.5, V.R - V.L, 3);
          for (let x = V.L + ((t * 900) % 60); x < V.R; x += 60) { cx.fillStyle = 'rgba(255,255,255,.8)'; cx.fillRect(x, rl.y - 8 + Math.sin(x + t * 40) * 4, 3, 6); } }
        else if (st === 1) { const on = Math.sin(t * 28) > 0; cx.fillStyle = on ? 'rgba(255,210,63,.55)' : 'rgba(255,210,63,.15)'; cx.fillRect(V.L, rl.y - 7, V.R - V.L, 14); }
        else { cx.strokeStyle = 'rgba(125,249,255,.22)'; cx.lineWidth = 2; cx.setLineDash([10, 8]); cx.beginPath(); cx.moveTo(V.L, rl.y); cx.lineTo(V.R, rl.y); cx.stroke(); cx.setLineDash([]); }
        cx.restore();
      }
      const g = HZ.gate;
      if (g && g.st) {
        cx.save();
        if (g.st === 1) { cx.strokeStyle = Math.sin(t * 24) > 0 ? '#ff3b5c' : 'rgba(255,59,92,.3)'; cx.lineWidth = 3; cx.setLineDash([14, 10]); cx.beginPath(); cx.moveTo(V.L, g.y); cx.lineTo(V.R, g.y); cx.stroke(); cx.setLineDash([]); }
        else { cx.globalCompositeOperation = 'lighter'; const gr = cx.createLinearGradient(0, g.y - 26, 0, g.y + 26); gr.addColorStop(0, 'rgba(255,59,92,0)'); gr.addColorStop(.5, 'rgba(255,59,92,.6)'); gr.addColorStop(1, 'rgba(255,59,92,0)'); cx.fillStyle = gr; cx.fillRect(V.L, g.y - 26, V.R - V.L, 52); cx.fillStyle = '#ffffff'; cx.fillRect(V.L, g.y - 1.5, V.R - V.L, 3); }
        cx.restore();
      }
      for (const s of HZ.scans) {
        if (!s.alive) continue; cx.save(); cx.globalCompositeOperation = 'lighter';
        const hot = s.see > .05, c = hot ? 'rgba(255,59,92,' + (.18 + s.see * .4) + ')' : 'rgba(255,210,63,.14)';
        cx.fillStyle = c; cx.beginPath(); cx.moveTo(s.x, s.y); cx.arc(s.x, s.y, 300, s.a - .3, s.a + .3); cx.closePath(); cx.fill(); cx.restore();
      }
    } catch (e) { errLog(e); }
    return r;
  };
  const dt0 = Arena.drawTop.bind(Arena);
  Arena.drawTop = function () {
    const r = dt0.apply(this, arguments);
    if (!HZ.on) return r;
    try {
      for (const s of HZ.scans) { if (!s.alive) continue; cx.save(); cx.translate(s.x, s.y); cx.fillStyle = '#1a1f33'; cx.strokeStyle = s.see > .05 ? '#ff3b5c' : '#ffd23f'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 13, 0, TAU); cx.fill(); cx.stroke(); cx.fillStyle = s.see > .05 ? '#ff3b5c' : '#ffd23f'; cx.beginPath(); cx.arc(Math.cos(s.a) * 6, Math.sin(s.a) * 6, 4, 0, TAU); cx.fill(); cx.restore(); }
      for (const o of HZ.pods) { if (!o.alive) continue; cx.save(); cx.translate(o.x, o.y); cx.fillStyle = o.fl > 0 ? '#ffffff' : '#2a2010'; cx.strokeStyle = '#ffb000'; cx.lineWidth = 2.5; cx.fillRect(-18, -14, 36, 28); cx.strokeRect(-18, -14, 36, 28); for (let k = 0; k < 3; k++) { cx.fillStyle = k < o.hp ? '#ffb000' : 'rgba(255,176,0,.2)'; cx.fillRect(-12 + k * 9, 18, 6, 4); } glow(0, 0, 40, '#ffb000', .12); cx.restore(); }
    } catch (e) { errLog(e); }
    return r;
  };

  // ======================= WEATHER (drawing and sound) =======================
  let fogEl = null, nextBolt = 0;
  const weather = () => { if (G.mode === 'story' && G.stage) return ['rain', 'rain', 'storm', 'fog'][(G.stage.ch | 0) % 4]; try { return BG.T && BG.T.id === 'storm' || G.carKind === 'cursed' ? 'storm' : 'rain'; } catch (e) { return 'rain'; } };
  Pipe.on('post', 'v125', () => {
    try {
      const run = G.state === 'PLAY' || G.state === 'PAUSE', w = run && !CALM ? weather() : '';
      if (w === 'fog') { if (!fogEl) { fogEl = el('div', 'fog125'); document.body.appendChild(fogEl); } }
      else if (fogEl) { fogEl.remove(); fogEl = null; }
      if (w === 'storm' && G.state === 'PLAY' && !(REPLAY.on && REPLAY.fast)) {
        const now = performance.now(); if (!nextBolt) nextBolt = now + 4000 + Math.random() * 5000;
        if (now > nextBolt) { nextBolt = now + 7000 + Math.random() * 7000; try { flash(.22, '#cfe8ff'); } catch (e) { } try { Aud.noise(1.4, .22, 140, 50, 'lowpass'); } catch (e) { } }
      } else nextBolt = 0;
    } catch (e) { }
  }, 64);

  // ======================= SKILL SKINS =======================
  try {
    ACHS.push({ id: 'sss125', name: 'SSS SAINT', d: 'Earn an SSS skill grade.', r: 300 }, { id: 'nohit125', name: 'GHOST BLADE', d: 'Defeat a boss without taking a hit.', r: 300 }, { id: 'heat125', name: 'INFERNO ONI', d: 'Defeat a boss at heat 7 or more.', r: 400 });
    SKINS.push(
      { id: 'saint125', name: 'SSS SAINT', body: 'ronin', a: '#ffd700', b: '#ff2bd6', cost: -1, unlock: { t: 'ach', id: 'sss125' }, desc: 'A gold-and-magenta ronin for an SSS grade. Cannot be bought.' },
      { id: 'ghost125', name: 'GHOST BLADE', body: 'shinobi2', a: '#f4fbff', b: '#00f2fe', cost: -1, unlock: { t: 'ach', id: 'nohit125' }, desc: 'A white shinobi for a boss beaten without a hit. Cannot be bought.' },
      { id: 'inferno125', name: 'INFERNO ONI', body: 'oni', a: '#ff3b2f', b: '#ffb000', cost: -1, unlock: { t: 'ach', id: 'heat125' }, desc: 'A molten oni for a boss beaten at heat 7. Cannot be bought.' });
  } catch (e) { errLog(e); }
  try { const gs0 = Grade.show.bind(Grade); Grade.show = function () { const r = gs0.apply(this, arguments); try { const g = document.querySelector('#rsGrade .gl'); if (g && g.textContent === 'SSS' && !REPLAY.on) ach('sss125'); } catch (e) { } return r; }; } catch (e) { }
  let boss0 = null, hits0 = 0;
  Pipe.on('post', 'v125boss', () => { try { if (Boss.cur && Boss.cur !== boss0) { boss0 = Boss.cur; hits0 = G.hits | 0; } } catch (e) { } }, 65);
  const ob0 = Director.onBossDead.bind(Director);
  Director.onBossDead = function () {
    try { if (!REPLAY.on && G.mode !== 'dojo' && boss0) { if ((G.hits | 0) === hits0) ach('nohit125'); if (HeatPact92.totalHeat() >= 7) ach('heat125'); } boss0 = null; } catch (e) { }
    return ob0.apply(this, arguments);
  };

  // ======================= THE LOFT GROWS =======================
  if (typeof Hideout !== 'undefined' && Hideout.draw) {
    const hd0 = Hideout.draw.bind(Hideout);
    Hideout.draw = function () {
      const r = hd0.apply(this, arguments);
      try {
        const d = Store.data, sv = d.story || {}, cl = Object.keys(sv.diffMax || {}).length, acts = Math.min(6, (cl / 12) | 0), lv = 1 + Math.min(9, (cl / 8) | 0), t = this.t || 0;
        // the sign
        cx.save(); cx.textAlign = 'center'; cx.font = '900 11px system-ui, sans-serif'; cx.fillStyle = '#ff2bd6'; cx.shadowColor = '#ff2bd6'; cx.shadowBlur = 8 + Math.sin(t * 3) * 3; cx.fillText(ltf('LOFT LV {0}', lv), HD_W / 2, 12); cx.restore();
        // a pennant for every act cleared (along the top of the wall)
        const cols = ['#00f2fe', '#ff2bd6', '#ffd23f', '#00ff88', '#c45bff', '#ff6a00'];
        for (let i = 0; i < acts; i++) { const x = 20 + i * 14; cx.fillStyle = cols[i]; cx.fillRect(x, 1, 8, 11); cx.beginPath(); cx.moveTo(x, 12); cx.lineTo(x + 4, 16); cx.lineTo(x + 8, 12); cx.fill(); }
        // neon plants in the corners, more as the loft grows
        const pl = Math.min(4, lv >> 1);
        for (let i = 0; i < pl; i++) { const x = i % 2 ? HD_W - 14 : 14, y = i < 2 ? HD_WALL + 14 : HD_H - 64; cx.save(); cx.strokeStyle = i % 2 ? '#00ff88' : '#00f2fe'; cx.lineWidth = 2; cx.shadowColor = cx.strokeStyle; cx.shadowBlur = 6; for (let k = -1; k <= 1; k++) { cx.beginPath(); cx.moveTo(x, y + 18); cx.quadraticCurveTo(x + k * 8, y + 4, x + k * 6 + Math.sin(t * 1.5 + k) * 2, y - 6); cx.stroke(); } cx.fillStyle = '#1a1f33'; cx.fillRect(x - 6, y + 16, 12, 8); cx.restore(); }
        // a light for every skill skin earned
        ['sss125', 'nohit125', 'heat125'].forEach((id, i) => { const on = !!(d.ach && d.ach[id]), x = 236 + i * 14, y = 142; cx.fillStyle = on ? ['#ffd700', '#f4fbff', '#ff3b2f'][i] : 'rgba(255,255,255,.08)'; cx.beginPath(); cx.arc(x, y, 3.5, 0, TAU); cx.fill(); if (on) { cx.save(); cx.globalAlpha = .4 + Math.sin(t * 4 + i) * .2; hglow(x, y, 12, cx.fillStyle, .5); cx.restore(); } });
      } catch (e) { errLog(e); }
      return r;
    };
  }

  // ======================= BOSS PHASES: the arena turns with the fight (drawing only) =======================
  // the boss bar already counts PHASE 1/3; a new phase now lands on the screen: a banner, a flash and a roar, and the
  // edges of the screen take the boss's color, stronger in each phase, until the boss is down
  let bp = { b: null, ph: 1 }, vig = null;
  const phaseOf = b => { const h = clamp(b.hp / Math.max(1, b.mhp) * 100, 0, 100); return Math.max(b.ph || 1, h <= 32 ? 3 : h <= 62 ? 2 : 1); };
  Pipe.on('post', 'v125ph', () => {
    try {
      const b = G.state === 'PLAY' || G.state === 'PAUSE' ? Boss.cur : null, on = b && !(b.dying > 0) && b.enter >= 1 && !CALM;
      if (!on) { if (vig) { vig.remove(); vig = null; } bp.b = null; return; }
      const ph = phaseOf(b), col = (typeof BOSS_INFO !== 'undefined' && BOSS_INFO[b.id] && BOSS_INFO[b.id].col) || '#ff0844';
      if (bp.b !== b) { bp = { b, ph }; }
      else if (ph > bp.ph) {
        bp.ph = ph;
        if (!(REPLAY.on && REPLAY.fast)) {
          const o = el('div', 'phase125'); o.style.setProperty('--pc', col); o.appendChild(el('b', '', lt('PHASE') + ' ' + ph)); document.body.appendChild(o); setTimeout(() => o.remove(), 1600);
          try { flash(.28, col); } catch (e) { } try { Aud.sfx('roar'); } catch (e) { } try { vibe('crit'); } catch (e) { }
        }
      }
      if (!vig) { vig = el('div', 'bossvig125'); document.body.appendChild(vig); }
      vig.style.setProperty('--pc', col); vig.dataset.ph = String(bp.ph);
    } catch (e) { }
  }, 67);
  const us0 = UI.show.bind(UI); UI.show = function (n) { if (n && vig) { vig.remove(); vig = null; bp.b = null; } return us0.apply(this, arguments); }; // (a menu screen: the edges clear)
  try { const t = { "PHASE": ["שלב", "المرحلة", "ФАЗА"] }; for (const k in t) { if (!HE[k]) HE[k] = t[k][0]; AR[k] = t[k][1]; RU[k] = t[k][2]; } } catch (e) { }

  // ======================= HOOK COST (self-test) =======================
  const HC = { on: false, acc: {}, n: 0 };
  const wrapCost = (obj, k, name) => { try { const f = obj[k]; if (typeof f !== 'function') return; obj[k] = function () { if (!HC.on) return f.apply(this, arguments); const t0 = performance.now(); try { return f.apply(this, arguments); } finally { HC.acc[name] = (HC.acc[name] || 0) + performance.now() - t0; } }; } catch (e) { } };
  if (typeof Human !== 'undefined') wrapCost(Human, 'anim', 'heroAnim');
  if (typeof R3 !== 'undefined') wrapCost(R3, 'render', 'render3d');
  if (typeof HUD !== 'undefined') wrapCost(HUD, 'draw', 'hud');
  Pipe.on('post', 'v125hc', () => { if (HC.on) HC.n++; }, 66);
  window.HookCost125 = { start() { HC.acc = {}; HC.n = 0; HC.on = true; return true; }, stop() { HC.on = false; const o = { frames: HC.n }; for (const k in HC.acc) o[k + 'Ms'] = +(HC.acc[k] / Math.max(1, HC.n)).toFixed(3); return o; } };
  window.World125 = { HZ, pick, railState };
})();

/* --- MODULE 35: v126.0 POLISH — squads that work together, hits you can see, a boss that changes the light, sound for every new system --- */
(function () {
  'use strict';
  // Simulation (live play and replays recorded on 126 or newer, from RONIN up):
  //  · BODYGUARDS: a brute with a sniper behind it holds the line between the sniper and you (its shield toward you)
  //    until you come close; break the guard (a rail bounce, a parry, a heavy hit) to reach the sniper
  //  · FLANKERS: a phantom blinks in behind you (opposite your last dash) instead of anywhere around you
  // Drawing and sound only:
  //  · 3D enemies take a hit: pushed back along the blow and tilted away from it, more for a heavy hit
  //  · a boss in phase 2 and 3 turns the 3D sky light toward its color
  //  · sound for the new systems: the rails buzz and hum, the gate warns and sweeps, a scanner beeps faster as it locks,
  //    every weapon family's alterattack has its own sound, and WIPEOUT ducks the music for a beat
  //  · the crate film names its crate (CYBER-POD, WEAPON VAULT, ONI RELIQUARY) with its own shape, and shows the pity count
  const T = {
    "CYBER-POD": ["תרמיל סייבר", "كبسولة سايبر", "КИБЕР-КАПСУЛА"], "WEAPON VAULT": ["כספת נשקים", "خزنة الأسلحة", "ОРУЖЕЙНЫЙ СЕЙФ"], "ONI RELIQUARY": ["מקדש האוני", "ضريح الأوني", "РЕЛИКВАРИЙ ОНИ"],
    "LEGENDARY+ in {0}": ["אגדי+ תוך {0}", "أسطوري+ خلال {0}", "ЛЕГЕНДАРНЫЙ+ через {0}"]
  };
  try { for (const k in T) { HE[k] = T[k][0]; AR[k] = T[k][1]; RU[k] = T[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = T[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = T[k][2]; } } catch (e) { }
  const v = () => simV(126) && (G.di | 0) >= 1 && G.mode !== 'puzzle' && G.mode !== 'dojo';

  // ======================= SQUAD ROLES (simulation) =======================
  const ue0 = updateEnemy;
  updateEnemy = function (e, dt) {
    if (!e || e.al > 0 || (e.type !== ET.BRUTE && e.type !== ET.PHANTOM) || !v()) return ue0.apply(this, arguments);
    const x0 = e.x, y0 = e.y, st0 = e.st, r = ue0.apply(this, arguments);
    if (!e.alive || e.stun > 0 || e.kbx || e.kby) return r;
    if (e.type === ET.PHANTOM) {
      if (st0 === 1 && e.st === 2) { // the blink lands behind you
        const rr = Math.hypot(e.x - P.x, e.y - P.y), b = P.ang + Math.PI + ((e.uid & 1) ? .55 : -.55);
        e.x = clamp(P.x + Math.cos(b) * rr, V.L + 20, V.R - 20); e.y = clamp(P.y + Math.sin(b) * rr, 30, V.VH - 30);
      }
      return r;
    }
    // the brute: guard the nearest sniper while you are not close
    e._g126 = 0; if (e.mb || Math.hypot(P.x - e.x, P.y - e.y) < 160) return r;
    let s = null, bd = 420 * 420;
    for (let i = 0; i < EN.n; i++) { const o = EN.a[i]; if (!o.alive || o.al > 0 || o.type !== ET.SNIPER) continue; const q = (o.x - e.x) * (o.x - e.x) + (o.y - e.y) * (o.y - e.y); if (q < bd) { bd = q; s = o; } }
    if (!s) return r;
    const hx = P.x - s.x, hy = P.y - s.y, hd = Math.hypot(hx, hy) || 1, gx = s.x + hx / hd * 70, gy = s.y + hy / hd * 70;
    const mv = Math.hypot(e.x - x0, e.y - y0), dx = gx - x0, dy = gy - y0, d = Math.hypot(dx, dy);
    if (d < 14) { e.x = x0; e.y = y0; } else { const k = Math.min(mv, d) / d; e.x = x0 + dx * k; e.y = y0 + dy * k; }
    e._g126 = s.uid;
    return r;
  };

  // ======================= DRAWING =======================
  // the guard link on the roof: a thin line from a bodyguard to the sniper it covers
  const df0 = Arena.drawFloor.bind(Arena);
  Arena.drawFloor = function () {
    const r = df0.apply(this, arguments);
    try {
      if (G.state !== 'PLAY' && G.state !== 'PAUSE') return r;
      for (let i = 0; i < EN.n; i++) {
        const e = EN.a[i]; if (!e.alive || !e._g126 || e.type !== ET.BRUTE) continue; let s = null;
        for (let j = 0; j < EN.n; j++) { const o = EN.a[j]; if (o.alive && o.uid === e._g126) { s = o; break; } } if (!s) continue;
        cx.save(); cx.strokeStyle = 'rgba(0,255,136,.35)'; cx.lineWidth = 2; cx.setLineDash([6, 6]); cx.beginPath(); cx.moveTo(e.x, e.y); cx.lineTo(s.x, s.y); cx.stroke(); cx.setLineDash([]); cx.restore();
      }
    } catch (er) { }
    return r;
  };
  if (typeof R3 !== 'undefined' && typeof THREE !== 'undefined') {
    // 3D hit reactions: pushed along the blow and tilted away from it (the size of the hit sets how far)
    const ae0 = R3.animEnemy.bind(R3);
    R3.animEnemy = function (g, e) {
      const q = g && g._hr126; if (q) { g.rotation.x -= q[0]; g.rotation.y -= q[1]; g._hr126 = null; }
      const r = ae0.apply(this, arguments);
      try {
        if (!g || !e || CALM) return r;
        if (e._hp126 == null || e.hp > e._hp126) e._hp126 = e.hp;
        if (e.hp < e._hp126) { e._hk126 = clamp((e._hp126 - e.hp) / 1.4, .45, 1.6); e._hp126 = e.hp; }
        const f = e.fl > 0 && e.ha != null ? Math.min(1, e.fl) * (e._hk126 || .6) : 0; if (f <= .02) return r;
        const c = Math.cos(e.ha), s = Math.sin(e.ha), push = f * (e.mb ? 4 : 9);
        g.position.x += c * push; g.position.y += s * push;
        const tx = s * .32 * f, ty = -c * .32 * f; g.rotation.x += tx; g.rotation.y += ty; g._hr126 = [tx, ty];
      } catch (er) { }
      return r;
    };
    // a boss in phase 2 and 3 turns the sky light toward its color
    const ts0 = R3.themeSet.bind(R3), bc = new THREE.Color();
    R3.themeSet = function () {
      const r = ts0.apply(this, arguments);
      try {
        const b = Boss.cur; if (!b || b.dying > 0 || !this.hemi || CALM) return r;
        const h = clamp(b.hp / Math.max(1, b.mhp) * 100, 0, 100), ph = Math.max(b.ph || 1, h <= 32 ? 3 : h <= 62 ? 2 : 1); if (ph < 2) return r;
        bc.set((typeof BOSS_INFO !== 'undefined' && BOSS_INFO[b.id] && BOSS_INFO[b.id].col) || '#ff0844');
        this.hemi.color.lerp(bc, ph === 3 ? .45 : .25); this.hemi.groundColor.lerp(bc, ph === 3 ? .3 : .15);
      } catch (e) { }
      return r;
    };
  }

  // ======================= SOUND =======================
  const tone = (a, b, d, vol, ty, w) => { try { Aud.tone(a, b, d, vol, ty, w); } catch (e) { } };
  const noise = (d, vol, f1, f2, ft) => { try { Aud.noise(d, vol, f1, f2, ft); } catch (e) { } };
  const ALT_SND = {
    arc: () => { noise(.22, .16, 6000, 1500, 'bandpass'); tone(2400, 700, .18, .05, 'sawtooth'); },
    heavy: () => { tone(90, 38, .55, .16, 'sine'); noise(.45, .2, 600, 80, 'lowpass'); },
    twin: () => { const c = Aud.c; if (!c) return; const t = c.currentTime; for (let k = 0; k < 3; k++) { tone(1800 - k * 200, 900, .06, .05, 'square', t + k * .055); } },
    reach: () => { tone(500, 1900, .22, .06, 'sawtooth'); noise(.18, .1, 4000, 2000, 'highpass'); },
    sweep: () => { noise(.42, .16, 900, 2600, 'bandpass'); tone(300, 900, .35, .04, 'triangle'); },
    fist: () => { tone(140, 55, .28, .15, 'sine'); noise(.2, .18, 1200, 200, 'lowpass'); },
    ranged: () => { const c = Aud.c; if (!c) return; const t = c.currentTime; for (let k = 0; k < 4; k++) tone(1400 + k * 150, 600, .07, .04, 'square', t + k * .04); },
    fan: () => { noise(.5, .14, 300, 5000, 'bandpass'); tone(600, 1600, .4, .04, 'sine'); }
  };
  let alt0 = 0, railS = [], gateS = 0, beepT = 0, wipeSeen = 0;
  Pipe.on('post', 'v126snd', () => {
    try {
      if (!Aud.c || Aud.quiet || (REPLAY.on && REPLAY.fast) || G.state !== 'PLAY') { alt0 = G.alters124 | 0; return; }
      // alterattack: its family's sound
      const a = G.alters124 | 0; if (a > alt0 && window.Arsenal124) { const f = window.Arsenal124.famOf(P.w.id); (ALT_SND[f] || ALT_SND.arc)(); } alt0 = a;
      // the roof
      const W = window.World125; if (W && W.HZ.on) {
        const H = W.HZ;
        H.rails.forEach((rl, i) => { const s = W.railState(rl); if (s !== railS[i]) { if (s === 1) tone(110, 150, .6, .05, 'sawtooth'); else if (s === 2) { noise(.25, .1, 3000, 800, 'bandpass'); if (Math.abs(P.y - rl.y) < 160) tone(65, 65, 1.4, .035, 'square'); } railS[i] = s; } });
        const g = H.gate; if (g && g.st !== gateS) { if (g.st === 1) { tone(880, 880, .08, .05, 'square'); const c = Aud.c; tone(880, 880, .08, .05, 'square', c.currentTime + .16); } else if (g.st === 2) tone(1500, 300, 1.1, .045, 'sawtooth'); gateS = g.st; } else if (!g) gateS = 0;
        let see = 0; for (const s of H.scans) if (s.alive) see = Math.max(see, s.see); beepT -= RDT || .016;
        if (see > .05 && beepT <= 0) { beepT = .32 - see * .3; tone(1600, 1600, .05, .035, 'square'); }
      } else { railS.length = 0; gateS = 0; }
      // WIPEOUT: the music ducks for a beat
      const w = document.querySelector('.wipe123'); if (w && !wipeSeen) { wipeSeen = 1; try { const m = Aud.md, t = Aud.c.currentTime; m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value, t); m.gain.linearRampToValueAtTime(.3, t + .05); m.gain.setTargetAtTime(Aud.duckV || 1, t + .5, .35); } catch (e) { } } else if (!w) wipeSeen = 0;
    } catch (e) { }
  }, 68);
  window.Polish126 = { v };
})();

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

/* --- MODULE 37: v128.0 FULL ART — every hero's full-body illustration, where a picture is the right thing --- */
(function () {
  'use strict';
  // 98 full-body illustrations (icons/full/<id>.webp, transparent). The 3D hero stays the hero everywhere you play and
  // in the Arsenal; the illustration is used where the game shows a picture anyway:
  //  · the RUN CARD you share from the results
  //  · a hero won from a crate: the reveal card shows the whole character
  // They load on first use only (2.3 MB for all of them; a card loads one).
  const img = {}, miss = {};
  function get(id) {
    if (!id || miss[id]) return null; const i = img[id]; if (i && i.complete && i.naturalWidth) return i;
    if (!i) { const n = new Image(); n.decoding = 'async'; n.onerror = () => { miss[id] = 1; }; n.src = 'icons/full/' + id + '.webp'; img[id] = n; }
    return null;
  }
  function when(id, fn) { const i = get(id); if (i) { fn(i); return; } const n = img[id]; if (n && !miss[id]) n.addEventListener('load', () => { try { fn(n); } catch (e) { } }, { once: true }); }
  // the results: load the current hero's art so the run card has it
  const or0 = UI.openResult.bind(UI);
  UI.openResult = function () { try { get(Store.data.skin); } catch (e) { } return or0.apply(this, arguments); };
  // a hero from a crate: the whole character on the reveal card
  if (typeof Crates !== 'undefined') {
    const rv0 = Crates.reveal.bind(Crates);
    Crates.reveal = function (res) {
      const r = rv0.apply(this, arguments);
      try {
        const it = res && res.item; if (!it || it.tab !== 'heroes') return r;
        const cv = document.querySelector('.cr-rev canvas.cr-ic'); if (!cv) return r;
        when(it.id, im => {
          const g = cv.getContext('2d'), S = cv.width, R0 = (typeof RAR !== 'undefined' && RAR[res.r]) || { c: '#00f2fe' };
          g.save(); g.clearRect(0, 0, S, S); const bg = g.createRadialGradient(S / 2, S * .55, 10, S / 2, S * .55, S * .7); bg.addColorStop(0, R0.c + '44'); bg.addColorStop(1, '#070a18'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
          const k = Math.min(S * .96 / im.naturalHeight, S * .9 / im.naturalWidth), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, (S - w) / 2, S - h - S * .02, w, h); g.restore();
        });
      } catch (e) { errLog(e); }
      return r;
    };
  }
  window.FullArt128 = { get, when };
})();

/* --- MODULE 38: v129.0 PREWARM — the heavy one-time 3D work done before the fight needs it --- */
(function () {
  'use strict';
  // The hero's sword cuts in 3D are carried over onto the hero's skeleton frame by frame the first time they are
  // needed (Melee.build: 75 ms on a desktop CPU, several times that on a phone) — and the first time was the first
  // dash of a run: a visible freeze on the first cut. They are now built as soon as the models are in, while the run's
  // intro card holds the game (or at a calm moment with no enemy near), and the 3D shaders are compiled there too.
  // Drawing only: nothing the simulation reads.
  if (typeof R3 === 'undefined' || typeof Models === 'undefined') return;
  let compiled = null, since = 0;
  const calm = () => { if (G.freeze > 0 || G.cine) return true; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (e.alive && e.al <= 0 && Math.hypot(e.x - P.x, e.y - P.y) < 220) return false; } return !(P.dashT > 0); };
  Pipe.on('post', 'v129warm', () => {
    try {
      if (G.state !== 'PLAY' || !R3.ok || !W3D.live) { if (G.state !== 'PLAY') compiled = null; return; }
      if (Models.got && Models.got.xbot && !Models.got.melee && !(Models.failed && Models.failed.melee)) Models.load('melee');
      if (typeof Melee !== 'undefined' && Models.ok('melee')) {
        for (const base of ['xbot', 'soldier']) {
          if (!Models.ok(base) || (Melee.clips && Melee.clips[base])) continue;
          since += RDT || .016; if (!calm() && since < 1.2) return; // (wait for a quiet moment, at most about a second)
          since = 0; Melee.build(base); return; // (one per frame)
        }
      }
      if (compiled !== R3.scene && R3.rn && R3.scene && R3.cam && (G.freeze > 0 || G.cine)) { compiled = R3.scene; try { R3.rn.compile(R3.scene, R3.cam); } catch (e) { } }
    } catch (e) { }
  }, 69);
  // v130: RESOLUTION MAX turns off the automatic drop in resolution that keeps 3D smooth. When frames run long with it,
  // say so once a session (the setting stays the player's choice)
  try { const t = { 'Resolution MAX is too heavy to stay smooth on this device. AUTO keeps it smooth (Settings, Screen).': ['רזולוציה MAX כבדה מדי כדי להישאר חלקה במכשיר הזה. AUTO שומרת על חלקות (הגדרות, מסך).', 'دقة MAX ثقيلة جدًا لتبقى سلسة على هذا الجهاز. AUTO يحافظ على السلاسة (الإعدادات، الشاشة).', 'Разрешение MAX слишком тяжёлое для плавной игры на этом устройстве. AUTO сохраняет плавность (Настройки, Экран).'] }; for (const k in t) { HE[k] = t[k][0]; AR[k] = t[k][1]; RU[k] = t[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = t[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = t[k][2]; } } catch (e) { }
  let told = false, last = 0, n = 0, slow = 0;
  Pipe.on('post', 'v130res', () => {
    try {
      const now = performance.now(), dt = last ? now - last : 16; last = now;
      if (told || G.state !== 'PLAY' || !W3D.live || Store.data.settings.res !== 'max' || window.__SELFTEST_RUN) { n = slow = 0; return; }
      n++; if (dt > 33 && dt < 400) slow++;
      if (n >= 300) { if (slow / n > .08) { told = true; toast(lt('Resolution MAX is too heavy to stay smooth on this device. AUTO keeps it smooth (Settings, Screen).'), '#ffd23f'); } n = slow = 0; }
    } catch (e) { }
  }, 70);
  // the first animated frame after the cuts load used to build them on the spot (mid-fight): it now waits for the same
  // quiet moment (the hero uses the simple keyed cuts until then)
  if (typeof Melee !== 'undefined' && Melee.arm) {
    const arm0 = Melee.arm.bind(Melee);
    Melee.arm = function (g) {
      try { const h = g && g.human; if (h && !h.melee && h.r && !(Melee.clips && Melee.clips[h.r.base]) && G.state === 'PLAY' && !calm() && since < 1.2) return false; } catch (e) { }
      return arm0.apply(this, arguments);
    };
  }
})();
