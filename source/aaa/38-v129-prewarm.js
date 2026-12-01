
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
