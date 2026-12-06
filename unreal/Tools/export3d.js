// Export the game's runtime-built 3D (bosses, boss parts, enemies, pets, blades, one hero per body type) to GLB.
// Converts the game's z-up, mirrored roof space to glTF's y-up. Run: node export3d.js <outDir> [what]
const REPO = process.env.OVERDRIVE_REPO || require('path').resolve(__dirname, '..', '..'); // the overdrive-ninja checkout (this folder is unreal/Tools inside it)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { serve, boot } = require(require('path').join(REPO, 'tests', 'lib'));
const OUT = process.argv[2], WHAT = (process.argv[3] || 'bosses,enemies,pets,weapons,heroes').split(',');
const save = (dir, name, b64) => { const d = path.join(OUT, dir); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name + '.glb'), Buffer.from(b64, 'base64')); };
(async () => {
  const s = await serve(REPO); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await boot(b, s.url, { width: 800, height: 600 }); p.setDefaultTimeout(600000);
  await p.addScriptTag({ path: require('path').join(__dirname, 'gltf', 'exporter.bundle.js') });
  await p.evaluate(() => {
    window.__TEST3D = true; try { Object.defineProperty(W3D, 'slow', { get: () => false, set() { }, configurable: true }); } catch (e) { }
    const d = Store.data; d.settings.d3 = 1; d.settings.r3m = 1; d.settings.chase108 = 0; d.story.unlocked = 999;
    // export one object: wrapped so z-up becomes y-up and the roof's mirror is kept; placed at the origin
    window.__exp = async (obj, keepPos) => {
      const T = THREE, parent = obj.parent, pos = obj.position.clone(), w = new T.Group(); w.rotation.x = -Math.PI / 2; w.scale.set(1, -1, 1);
      if (!keepPos) obj.position.set(0, 0, obj.position.z || 0); w.add(obj); w.updateMatrixWorld(true);
      try {
        const ab = await new window.GLTFExporterX().parseAsync(w, { binary: true, onlyVisible: true, embedImages: true, maxTextureSize: 1024 });
        const u8 = new Uint8Array(ab); let bin = ''; for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(bin);
      } finally { w.remove(obj); obj.position.copy(pos); if (parent) parent.add(obj); }
    };
    Flow.startArcade('endless');
  });
  const ready = async () => { for (let i = 0; i < 90; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => R3.ok && W3D.live && Models.ok('xbot') && Models.ok('robot'))) return true; } return false; };
  console.log('3D ready', await ready());
  await p.evaluate(() => { P.inv = 1e9; Director.update = () => { }; for (let i = 0; i < EN.n; i++) EN.a[i].alive = false; });
  const log = [];
  if (WHAT.includes('bosses')) {
    const ids = await p.evaluate(() => Object.keys(BOSSDEF).filter(id => id !== 'renull'));
    for (const id of ids) {
      await p.evaluate(id => { try { if (Boss.cur) Boss.cur = null; } catch (e) { } Boss.spawn(id, 1); G.freeze = 0; G.cine = null; }, id);
      await p.waitForTimeout(3500);
      const r = await p.evaluate(async id => { const out = {}; for (const [k, e] of R3.ents) { if (k.startsWith('boss' + id)) out['Boss_' + id] = await __exp(e.g); else if (k.startsWith('bp' + id) && !out['Part_' + id]) out['BossPart_' + id] = await __exp(e.g); } return out; }, id).catch(e => ({ err: String(e) }));
      for (const [k, v] of Object.entries(r)) if (k !== 'err') { save('Bosses', k, v); log.push(k); } if (r.err) log.push('ERR ' + id + ' ' + r.err);
      await p.evaluate(() => { Boss.cur = null; });
    }
  }
  if (WHAT.includes('enemies')) {
    const types = await p.evaluate(() => Object.keys(ET).filter(k => typeof ET[k] === 'number'));
    for (const t of types) {
      const r = await p.evaluate(async t => { for (let i = 0; i < EN.n; i++) EN.a[i].alive = false; EN.sweep(); const e = spawnEnemy(ET[t], P.x + 80, P.y - 120); if (!e) return null; e.spawnT = 0; e.spd = 0;
        await new Promise(r => setTimeout(r, 1800)); for (const [k, x] of R3.ents) if (k.startsWith('e' + e.uid + ':')) return __exp(x.g); return null; }, t).catch(e => 'ERR' + e);
      if (r && !String(r).startsWith('ERR')) { save('Enemies', 'Enemy_' + t.toLowerCase(), r); log.push('Enemy_' + t); } else log.push('skip enemy ' + t + ' ' + String(r).slice(0, 80));
    }
  }
  if (WHAT.includes('pets')) {
    const ids = await p.evaluate(() => PETS.map(q => q.id).filter(id => id !== 'none'));
    for (const id of ids) { const r = await p.evaluate(async id => { const g = R3.petModel(id); if (!g) return null; return __exp(g); }, id).catch(e => null); if (r) { save('Pets', 'Pet_' + id, r); log.push('Pet_' + id); } }
  }
  if (WHAT.includes('weapons') || WHAT.includes('heroes')) {
    await p.evaluate(() => Models.load('soldier')); for (let i = 0; i < 40 && !(await p.evaluate(() => Models.ok('soldier'))); i++) await p.waitForTimeout(1000);
  }
  if (WHAT.includes('weapons')) {
    const ids = await p.evaluate(() => [...new Set(WEAPONS.map(w => w.id))]);
    for (const id of ids) { const r = await p.evaluate(async id => { const g = Human.build(skinLook('cyan'), id); if (!g || !g.blade) return null; const bl = g.blade; return __exp(bl); }, id).catch(e => null); if (r) { save('Weapons', 'Weapon_' + id, r); log.push('Weapon_' + id); } else log.push('skip weapon ' + id); }
  }
  if (WHAT.includes('heroes')) {
    const bodies = await p.evaluate(() => { const m = {}; for (const s of SKINS) if (!m[s.body]) m[s.body] = s.id; return m; });
    for (const [body, sid] of Object.entries(bodies)) {
      const r = await p.evaluate(async sid => { const g = Human.build(skinLook(sid), 'katana'); if (!g) return null; try { Human.anim(g, { x: 0, y: 0, spd: 0, face: 0, ang: 0 }, .016, 1); } catch (e) { } return __exp(g); }, sid).catch(e => 'ERR' + e);
      if (r && !String(r).startsWith('ERR')) { save('Heroes', 'Hero_' + body + '__' + sid, r); log.push('Hero_' + body); } else log.push('skip hero ' + body + ' ' + String(r).slice(0, 80));
    }
  }
  console.log(log.join('\n')); console.log('errs', p.__errs.slice(0, 5)); await b.close(); s.close();
})();
