// Render every sound the game plays (its own audio code, offline) to 44.1 kHz stereo WAV files.
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
const OUT = process.argv[2];
(async () => {
  const s = await serve(REPO); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await boot(b, s.url);
  const names = ['slash', 'hit', 'kill', 'parry', 'graze', 'boom', 'coin', 'hurt', 'ui', 'back', 'buy', 'deny', 'warn', 'od', 'win', 'lose', 'star', 'lock', 'warp', 'laser', 'clash', 'zan', 'roar', 'stagger', 'tick', 'blip', 'hack', 'heart', 'wall', 'crit', 'glass'];
  await p.evaluate(() => { try { Aud.init(); } catch (e) { } });
  await p.waitForTimeout(2500); // (the recorded samples decode)
  const res = await p.evaluate(async names => {
    const out = {}, AC0 = window.AudioContext, enc = buf => { // AudioBuffer -> 16-bit PCM WAV, base64
      const ch = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate; let end = n; // (trim the silent tail)
      const L = buf.getChannelData(0), R = ch > 1 ? buf.getChannelData(1) : L; while (end > 1 && Math.abs(L[end - 1]) < 1e-4 && Math.abs(R[end - 1]) < 1e-4) end--; end = Math.min(n, end + Math.round(sr * .05));
      const dv = new DataView(new ArrayBuffer(44 + end * 4)); const w = (o, sx) => { for (let i = 0; i < sx.length; i++) dv.setUint8(o + i, sx.charCodeAt(i)); };
      w(0, 'RIFF'); dv.setUint32(4, 36 + end * 4, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, end * 4, true);
      let o = 44, peak = 0; for (let i = 0; i < end; i++) { for (const c of [L, R]) { const v = Math.max(-1, Math.min(1, c[i])); peak = Math.max(peak, Math.abs(v)); dv.setInt16(o, v * 32767, true); o += 2; } }
      let bin = ''; const u8 = new Uint8Array(dv.buffer); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return [btoa(bin), peak, end / sr];
    };
    for (const n of names) for (const v of [0, 1]) {
      const ctx = new OfflineAudioContext(2, 44100 * 2.5, 44100); Object.defineProperty(ctx, 'state', { get: () => 'running' }); ctx.resume = () => Promise.resolve();
      window.AudioContext = function () { return ctx; }; window.webkitAudioContext = window.AudioContext;
      const keep = Aud.c; Aud.c = null; try { Aud.init(); } catch (e) { } Aud.last = {}; try { Aud.ends.fill(0); } catch (e) { }
      try { Aud.sfx(n, v); } catch (e) { }
      const buf = await ctx.startRendering(); const [b64, peak, secs] = enc(buf);
      if (peak > .002) out[n + (v ? '_v2' : '')] = { b64, peak: +peak.toFixed(3), secs: +secs.toFixed(2) };
      window.AudioContext = AC0; Aud.c = keep;
    }
    return out;
  }, names);
  fs.mkdirSync(OUT, { recursive: true }); const list = [];
  for (const [k, v] of Object.entries(res)) { fs.writeFileSync(path.join(OUT, 'SFX_' + k + '.wav'), Buffer.from(v.b64, 'base64')); list.push(k + ' ' + v.secs + 's peak ' + v.peak); }
  console.log(list.length + ' sounds\n' + list.join('\n'), p.__errs.slice(0, 3)); await b.close(); s.close();
})();
