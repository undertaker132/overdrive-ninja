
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
