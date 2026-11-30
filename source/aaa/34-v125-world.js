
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
