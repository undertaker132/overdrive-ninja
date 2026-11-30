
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
