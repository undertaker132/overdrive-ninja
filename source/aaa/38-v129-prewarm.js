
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
