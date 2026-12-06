// Record every music track the game composes live (its own sequencer), 30 s each, then convert to WAV.
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
const OUT = process.argv[2], SECS = +(process.argv[3] || 30);
(async () => {
  const s = await serve(REPO); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await boot(b, s.url);
  const ids = await p.evaluate(() => { Aud.init(); try { Aud.c.resume(); } catch (e) { } return Object.keys(TRACKS).map(k => [k, TRACKS[k].name || k]); });
  console.log(ids.length, 'tracks');
  for (const [id, name] of ids.concat([['menu', 'MENU'], ['credits', 'CREDITS']])) {
    if (fs.existsSync(path.join(OUT, 'MUS_' + id + '.wav'))) continue; // already recorded
    const b64 = await p.evaluate(async ([id, secs]) => {
      const st = Store.data.settings; st.music = .9; st.sfx = 0; Aud.setVol();
      const dest = Aud.c.createMediaStreamDestination(); Aud.out.connect(dest);
      const rec = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 }), parts = [];
      rec.ondataavailable = e => parts.push(e.data);
      if (id === 'menu' || id === 'credits') { st.track = 'auto'; Aud.music(id); } else { st.track = id; Aud.music('run'); }
      rec.start(); await new Promise(r => setTimeout(r, secs * 1000)); rec.stop(); await new Promise(r => rec.onstop = r);
      try { Aud.out.disconnect(dest); } catch (e) { } try { Aud.music(''); } catch (e) { }
      const blob = new Blob(parts, { type: 'audio/webm' }), buf = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); return btoa(bin);
    }, [id, SECS]);
    const web = path.join(OUT, '_' + id + '.webm'), wav = path.join(OUT, 'MUS_' + id + '.wav');
    fs.writeFileSync(web, Buffer.from(b64, 'base64'));
    cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', web, '-ar', '44100', '-ac', '2', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', wav]); fs.unlinkSync(web);
    console.log('ok', id, name, Math.round(fs.statSync(wav).size / 1024) + ' KB');
  }
  console.log('errs', p.__errs.slice(0, 3)); await b.close(); s.close();
})();
