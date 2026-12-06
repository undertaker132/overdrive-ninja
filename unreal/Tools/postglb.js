// Clean every exported GLB for Unreal: dequantize (plain float positions/normals/uvs), WebP textures -> PNG,
// and report skins/animations/odd bounds. Usage: node postglb.js <dir>
const path = require('path'), fs = require('fs');
const GT = require('path').join(__dirname, 'gltf', 'node_modules') + '/';
const { NodeIO } = require(GT + '@gltf-transform/core'); const { ALL_EXTENSIONS } = require(GT + '@gltf-transform/extensions');
const { dequantize, textureCompress, prune, dedup } = require(GT + '@gltf-transform/functions'); const sharp = require(GT + 'sharp');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.glb') ? [path.join(d, e.name)] : []);
(async () => {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const rep = [];
  for (const f of walk(process.argv[2])) {
    const doc = await io.read(f); const r = doc.getRoot();
    await doc.transform(dequantize(), dedup(), prune(), textureCompress({ encoder: sharp, targetFormat: 'png' }));
    for (const e of r.listExtensionsUsed()) if (['KHR_mesh_quantization', 'EXT_texture_webp', 'EXT_meshopt_compression'].includes(e.extensionName)) e.dispose();
    let big = 0; const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const n of r.listNodes()) { const m = n.getMesh(); if (!m) continue; const w = n.getWorldMatrix();
      for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'); if (!a) continue; const el = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, el); const x = w[0] * el[0] + w[4] * el[1] + w[8] * el[2] + w[12], y = w[1] * el[0] + w[5] * el[1] + w[9] * el[2] + w[13], z = w[2] * el[0] + w[6] * el[1] + w[10] * el[2] + w[14]; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.min(box[2], z); box[3] = Math.max(box[3], x); box[4] = Math.max(box[4], y); box[5] = Math.max(box[5], z); } } }
    await io.write(f, doc);
    rep.push([path.basename(f), 'skins=' + r.listSkins().length, 'anims=' + r.listAnimations().length, 'size=' + [box[3] - box[0], box[4] - box[1], box[5] - box[2]].map(v => v | 0).join('x'), (fs.statSync(f).size / 1024 | 0) + 'KB']);
  }
  console.log(rep.map(r => r.join(' ')).join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
