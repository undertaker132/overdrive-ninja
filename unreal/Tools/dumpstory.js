// Dump the story text: the characters, every stage's pre/post dialogue, the prologue and the chapter comics.
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const fs = require('fs');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
(async () => {
  const s = await serve(REPO); const b = await chromium.launch(); const p = await boot(b, s.url);
  const out = await p.evaluate(() => {
    const plain = o => JSON.parse(JSON.stringify(o));
    const chars = {}; for (const k in CHARS) { const c = CHARS[k]; chars[k] = { name: c.name, role: c.role, col: c.col }; }
    const lines = []; const add = (scene, arr) => (arr || []).forEach((ln, i) => lines.push({ scene, i, who: ln[0], en: typeof ln[1] === 'string' ? ln[1] : '', he: typeof ln[2] === 'string' ? ln[2] : '' }));
    add('PROLOGUE', typeof PROLOGUE !== 'undefined' ? PROLOGUE : []);
    for (const st of STAGES) { add(st.id + '_pre', st.pre); add(st.id + '_post', st.post); }
    return { chars, lines, comics: plain(COMICS) };
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); console.log('chars', Object.keys(out.chars).length, 'lines', out.lines.length, 'comics', Object.keys(out.comics).length, p.__errs.slice(0, 3));
  await b.close(); s.close();
})();
