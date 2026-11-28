
/* --- MODULE 33: v124.0 ARSENAL — alterattacks, hammers that change the blade, counters with a style, bodies that fall --- */
(function () {
  'use strict';
  // Simulation (live play and replays recorded on 124 or newer; older replays keep their rules through simV):
  //  · ALTERATTACK: swapping blades right after a hit (0.5 s) or a perfect parry (0.7 s) unleashes the incoming blade's
  //    own attack: a cut line, a quake, a flurry, a lance, a reaping arc, an uppercut, a volley or a gale (by family)
  //  · HAMMERS: upgrade cards that change how any blade behaves (at most two per run), and three new duos
  //  · COUNTERS: a perfect parry answers with the hero's archetype: titan quake, shadow cut, astral shards, iai arc
  //  · the hit-stop table: hit 25 ms, crit 50 ms, kill 70 ms, perfect parry 70 ms, alterattack 70 ms (bosses keep theirs)
  // Drawing and menus only:
  //  · enemies killed in 3D fall as bodies: thrown along the blow, tumbling, bouncing once on the roof, then gone
  //  · weapon mastery shows on the 3D blade: a plasma aura (level 2), runes (level 3), a longer, brighter blade (level 4)
  //  · a mouse release is buffered 150 ms (touch keeps 220 ms); equipping a new blade makes the old one your second blade
  const T = {
    "ALTERATTACK": ["מתקפת החלפה", "هجوم التبديل", "АЛЬТЕР-АТАКА"],
    "PARRY ALTERATTACK": ["מתקפת החלפה אחרי הדיפה", "هجوم تبديل بعد الصد", "АЛЬТЕР-АТАКА ПОСЛЕ ПАРИРОВАНИЯ"],
    "IAI FLASH": ["הבזק איאי", "وميض إياي", "ВСПЫШКА ИАЙ"], "QUAKE": ["רעידה", "زلزال", "ЗЕМЛЕТРЯСЕНИЕ"], "FLURRY": ["מטח מכות", "وابل", "ШКВАЛ"],
    "LANCE": ["דקירה", "طعنة", "КОПЬЁ"], "REAPING ARC": ["קשת הקציר", "قوس الحصاد", "ДУГА ЖНЕЦА"], "METEOR UPPERCUT": ["אפרקאט מטאור", "ضربة النيزك", "МЕТЕОР-АППЕРКОТ"],
    "VOLLEY": ["מטח", "رشقة", "ЗАЛП"], "GALE": ["סערה", "عاصفة", "ШТОРМ"],
    "TITAN COUNTER": ["נגד טיטאן", "رد التيتان", "КОНТР ТИТАНА"], "SHADOW COUNTER": ["נגד צל", "رد الظل", "КОНТР ТЕНИ"], "ASTRAL COUNTER": ["נגד אסטרלי", "رد نجمي", "АСТРАЛЬНЫЙ КОНТР"], "IAI COUNTER": ["נגד איאי", "رد إياي", "КОНТР ИАЙ"],
    "HAMMER": ["פטיש", "مطرقة", "МОЛОТ"], "DUO": ["צמד", "ثنائي", "ДУЭТ"],
    "TWIN ARC": ["קשת כפולה", "قوس مزدوج", "ДВОЙНАЯ ДУГА"], "Every dash hit also cuts the enemies behind you": ["כל פגיעת דאש חותכת גם את האויבים מאחוריך", "كل ضربة اندفاع تقطع أيضًا الأعداء خلفك", "Каждый удар рывком режет и врагов за спиной"],
    "WAKE OF STEEL": ["שובל פלדה", "أثر الفولاذ", "СТАЛЬНОЙ СЛЕД"], "Every dash leaves a blade wake that cuts a moment later": ["כל דאש משאיר שובל להב שחותך רגע אחר כך", "كل اندفاع يترك أثر نصل يقطع بعد لحظة", "Каждый рывок оставляет след клинка, который режет мгновение спустя"],
    "ORBIT BLADES": ["להבים במסלול", "نصال مدارية", "ОРБИТАЛЬНЫЕ КЛИНКИ"], "Two blades circle you and cut what they touch": ["שני להבים מקיפים אותך וחותכים את מה שהם נוגעים בו", "نصلان يدوران حولك ويقطعان ما يلمسانه", "Два клинка кружат вокруг и режут всё, чего касаются"],
    "PHASE EDGE": ["להב פאזה", "نصل الطور", "ФАЗОВЫЙ КЛИНОК"], "Your dash goes through enemies instead of bouncing off": ["הדאש עובר דרך אויבים במקום להיהדף", "اندفاعك يمر عبر الأعداء بدل الارتداد", "Рывок проходит сквозь врагов вместо отскока"],
    "CRESCENT WAVE": ["גל סהר", "موجة الهلال", "ВОЛНА ПОЛУМЕСЯЦА"], "Every third hit throws a crescent wave forward": ["כל פגיעה שלישית זורקת גל סהר קדימה", "كل ضربة ثالثة تطلق موجة هلال للأمام", "Каждый третий удар бросает вперёд волну-полумесяц"],
    "IMPACT": ["הלם", "صدمة", "УДАР"], "Every kill bursts and hurts the enemies around it": ["כל חיסול מתפוצץ ופוגע באויבים סביבו", "كل قتل ينفجر ويصيب الأعداء حوله", "Каждое убийство взрывается и ранит врагов вокруг"],
    "ALTER MASTER": ["אמן ההחלפה", "سيد التبديل", "МАСТЕР ПОДМЕНЫ"], "Alterattacks deal double damage; weapon swap cooldown halved": ["מתקפות החלפה עושות נזק כפול; זמן ההמתנה להחלפת נשק בחצי", "هجمات التبديل تضاعف الضرر؛ وتهدئة تبديل السلاح بالنصف", "Альтер-атаки наносят двойной урон; перезарядка смены оружия вдвое короче"],
    "RIPOSTE": ["ריפוסט", "رد مضاد", "РИПОСТ"], "A perfect parry fires your blade's alterattack": ["הדיפה מושלמת משגרת את מתקפת ההחלפה של הלהב שלך", "الصد المثالي يطلق هجوم التبديل لنصلك", "Идеальное парирование запускает альтер-атаку клинка"],
    "BLADE CYCLONE": ["ציקלון להבים", "إعصار النصال", "ЦИКЛОН КЛИНКОВ"], "Orbit blades fire crescent waves outward": ["הלהבים במסלול יורים גלי סהר החוצה", "النصال المدارية تطلق موجات هلال للخارج", "Орбитальные клинки пускают волны наружу"],
    "SHATTER STEP": ["צעד מנפץ", "خطوة التحطيم", "РАЗБИВАЮЩИЙ ШАГ"], "Blade wakes hit 50% harder and burst like Impact": ["שובלי הלהב פוגעים חזק יותר ב־50% ומתפוצצים כמו הלם", "آثار النصل أقوى بنسبة 50% وتنفجر كالصدمة", "След клинка бьёт на 50% сильнее и взрывается как Удар"],
    "PERFECT FORM": ["צורה מושלמת", "الهيئة المثالية", "СОВЕРШЕННАЯ ФОРМА"], "Riposte strikes twice as hard and refills every dash charge": ["הריפוסט פוגע כפליים וממלא את כל מטעני הדאש", "الرد المضاد يضرب بضعف القوة ويعيد كل شحنات الاندفاع", "Рипост бьёт вдвое сильнее и восполняет все заряды рывка"],
    "SECOND BLADE: {0} · swap with F, Tab, the mouse wheel or SWAP": ["להב שני: {0} · החלפה ב־F, ב־Tab, בגלגלת או בכפתור החלפה", "النصل الثاني: {0} · بدّل بـ F أو Tab أو عجلة الفأرة أو زر التبديل", "Второй клинок: {0} · смена: F, Tab, колесо мыши или кнопка SWAP"],
    "Swap blades right after a hit or a perfect parry: ALTERATTACK": ["החלף להבים מיד אחרי פגיעה או הדיפה מושלמת: מתקפת החלפה", "بدّل النصال مباشرة بعد ضربة أو صد مثالي: هجوم التبديل", "Меняй клинок сразу после удара или идеального парирования: АЛЬТЕР-АТАКА"]
  };
  try { for (const k in T) { HE[k] = T[k][0]; AR[k] = T[k][1]; RU[k] = T[k][2]; if (window.__DICT_AR) window.__DICT_AR[k] = T[k][1]; if (window.__DICT_RU) window.__DICT_RU[k] = T[k][2]; } } catch (e) { }

  const v = () => simV(124);
  const col = id => (typeof SW_COL !== 'undefined' && SW_COL[id]) || P.ca || '#ffffff';
  const base = k => Math.max(.05, (P.w.dmg || 1) * (P.dmgMul || 1) * (G.dmgMod || 1) * k);
  // ---------------- shapes: every enemy (and the boss body) inside takes the hit ----------------
  const live = e => e.alive && !(e.al > 0) && !(e.spawnT > 0) && !(e.vis < .3) && !(e.alt > .35);
  function inCircle(x, y, r, d, fx) {
    let n = 0;
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e)) continue; const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy > rr * rr) continue; const a = Math.atan2(dy, dx); if (fx) fx(e, a); damageEnemy(e, d, a, 3); n++; }
    const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && dist(B.x, B.y, x, y) < r + B.r) { Boss.hitBody(B, d, Math.atan2(B.y - y, B.x - x), false, x, y); n++; }
    return n;
  }
  function inLine(x, y, a, len, w, d, fx) {
    const c = Math.cos(a), s = Math.sin(a); let n = 0;
    const hit = (ox, oy, r) => { const dx = ox - x, dy = oy - y, t = dx * c + dy * s; if (t < -r || t > len + r) return false; return Math.abs(-dx * s + dy * c) < w + r; };
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || !hit(e.x, e.y, e.r)) continue; if (fx) fx(e, a); damageEnemy(e, d, a, 3); n++; }
    const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && hit(B.x, B.y, B.r)) { Boss.hitBody(B, d, a, false, B.x, B.y); n++; }
    return n;
  }
  function inArc(x, y, a, r, half, d, fx) {
    let n = 0;
    for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e)) continue; const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy > rr * rr) continue; const b = Math.atan2(dy, dx); if (Math.abs(angDiff(b, a)) > half) continue; if (fx) fx(e, b); damageEnemy(e, d, b, 3); n++; }
    const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && dist(B.x, B.y, x, y) < r + B.r) { Boss.hitBody(B, d, a, false, x, y); n++; }
    return n;
  }
  const nearest = (r, skip) => { let best = null, bd = r * r; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || e === skip) continue; const dx = e.x - P.x, dy = e.y - P.y, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = e; } } return best; };

  // ======================= ALTERATTACK =======================
  const FAM = {
    katana: 'arc', thunder: 'arc', cryo: 'arc', muramasa: 'arc', beamsaber: 'arc', zerocut: 'arc', phoenix: 'arc', chrono: 'arc',
    hammer: 'heavy', nodachi: 'heavy', cleaver: 'heavy', eclipse: 'heavy', worldeater: 'heavy', worldeater_s: 'heavy', plasma_odachi: 'heavy',
    daggers: 'twin', monarch: 'twin', claws: 'twin', mirrorblade: 'twin',
    spear: 'reach', glaive: 'reach', drill: 'reach', staff: 'reach', solarlance: 'reach', stormfang: 'reach', chrono_glaive: 'reach',
    scythe: 'sweep', whip: 'sweep', monowire: 'sweep', serpent: 'sweep', cyber_kusari: 'sweep',
    fists: 'fist', nova: 'fist', kunai: 'ranged', bow: 'ranged', dominator: 'ranged', chakram: 'ranged', tessen: 'fan'
  };
  const FAM_N = { arc: 'IAI FLASH', heavy: 'QUAKE', twin: 'FLURRY', reach: 'LANCE', sweep: 'REAPING ARC', fist: 'METEOR UPPERCUT', ranged: 'VOLLEY', fan: 'GALE' };
  const famOf = id => FAM[id] || 'arc';
  function alter(w, k, label) {
    const f = famOf(w.id), c = col(w.id), a = P.ang;
    let d = base(k * (P.perks.hAlter ? 2 : 1)); const crit = R.f() < (w.crit || 0) + (P.critAdd || 0); if (crit) d *= w.cm || 2;
    let n = 0;
    switch (f) {
      case 'arc': n = inLine(P.x, P.y, a, 300, 26, d * 1.5); FX.streak(P.x, P.y, a, '#ffffff', 16); FX.streak(P.x, P.y, a, c, 12); FX.ring(P.x + Math.cos(a) * 300, P.y + Math.sin(a) * 300, 40, c, 4); break;
      case 'heavy': n = inCircle(P.x, P.y, 150, d * 1.6, (e, b) => { e.sh = 0; if (!e.mb) { e.kbx = Math.cos(b) * 620; e.kby = Math.sin(b) * 620; } }); FX.ring(P.x, P.y, 150, c, 8); FX.ring(P.x, P.y, 100, '#ffffff', 4); FX.spark(P.x, P.y, c, 24, 1.3); shake(.6); break;
      case 'twin': { // the three nearest, three cuts each
        const L = []; for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e)) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < 170 + e.r) L.push([q, i]); }
        L.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        for (let j = 0; j < Math.min(3, L.length); j++) { const e = EN.a[L[j][1]]; if (!e.alive) continue; const b = Math.atan2(e.y - P.y, e.x - P.x); for (let q = -1; q <= 1; q++) FX.streak(e.x, e.y, b + q * .9, c, 6); damageEnemy(e, d * 1.5, b, 3); n++; }
        const B = Boss.cur; if (B && B.dying <= 0 && B.enter >= 1 && dist(B.x, B.y, P.x, P.y) < 170 + B.r) { Boss.hitBody(B, d * 1.5, a, false, B.x, B.y); n++; }
        break; }
      case 'reach': n = inLine(P.x, P.y, a, 380, 18, d * 1.6, e => { e.sh = 0; e.bub = 0; }); FX.streak(P.x, P.y, a, c, 20); FX.streak(P.x, P.y, a, '#ffffff', 10); break;
      case 'sweep': n = inArc(P.x, P.y, a, 175, 1.9, d * 1.25, (e, b) => { e.x -= Math.cos(b) * 45; e.y -= Math.sin(b) * 45; }); FX.ring(P.x, P.y, 175, c, 5); FX.ring(P.x, P.y, 140, '#ffffff', 2); break;
      case 'fist': { const e = nearest(130, null); if (e) { const b = Math.atan2(e.y - P.y, e.x - P.x); damageEnemy(e, d * 2.4, b, 3); if (e.alive && !e.mb) { e.kbx = Math.cos(b) * 1000; e.kby = Math.sin(b) * 1000; } FX.ring(e.x, e.y, 60, c, 6); n++; } n += inCircle(P.x, P.y, 70, d * .6); FX.ring(P.x, P.y, 70, '#ffd23f', 4); break; }
      case 'ranged': for (let q = -3; q <= 3; q++) shard(P.x, P.y, a + q * .15, 760, c, (w.dmg || 1) * 1.0 * k); n = 1; FX.ring(P.x, P.y, 40, c, 3); break;
      case 'fan': for (let i = 0; i < BU.n; i++) { const b = BU.a[i]; if (!b.alive || b.rf || dist(b.x, b.y, P.x, P.y) > 220) continue; b.rf = true; b.vx *= -1.6; b.vy *= -1.6; b.d = 1.4; n++; } n += inCircle(P.x, P.y, 110, d * .9); FX.ring(P.x, P.y, 220, '#bff3ff', 4); FX.ring(P.x, P.y, 110, c, 5); break;
    }
    G.hs = Math.max(G.hs, .07); shake(.35); try { punch(.06); } catch (e) { } styleAdd(ST_SKILL, 80); G.alters124 = (G.alters124 | 0) + 1;
    FX.call((label ? lt(label) : lt('ALTERATTACK')) + ' · ' + lt(FAM_N[f]), c, 2, 22); Aud.sfx('slash', 4); try { Aud.wslash(w.id, 2); } catch (e) { } vibe('crit');
    return n;
  }
  const sw0 = swapWeapon;
  swapWeapon = function () {
    const w0 = P.w, t = G.time, hit = t >= P._lh124 && t - P._lh124 < .5, par = t >= P._lp124 && t - P._lp124 < .7;
    const r = sw0.apply(this, arguments);
    if (P.w !== w0 && v()) {
      if (hit || par) { P.swapT = 0; alter(P.w, par ? 1.3 : 1, par ? 'PARRY ALTERATTACK' : ''); P._lh124 = P._lp124 = -9; }
      if (P.perks.hAlter) P.swCd = Math.min(P.swCd, .6);
    }
    return r;
  };
  // the run starts clean (these fields are part of the simulation)
  const wake = [];
  const al0 = armsLoadout;
  armsLoadout = function () { const r = al0.apply(this, arguments); P._lh124 = P._lp124 = P._cc124 = P._rp124 = -9; P._hw124 = 0; P._hb124 = -1; P._wd124 = false; P._wx124 = P._wy124 = 0; P._cy124 = 0; P._cnt124 = null; G.alters124 = 0; G.hamNext125 = 0; wake.length = 0; try { window.Combat123 && window.Combat123.reset(); } catch (e) { } return r; };

  // ======================= HIT-STOP TABLE + hit/kill/parry events =======================
  const ob0 = onBladeHit;
  onBladeHit = function () {
    const hs0 = G.hs, r = ob0.apply(this, arguments);
    if (v()) {
      G.hs = Math.max(hs0, G.lastCrit ? .05 : .025); P._lh124 = G.time;
      if (P.perks.hWave && ++P._hw124 >= 3) { P._hw124 = 0; shard(P.x, P.y, P.ang, 700, col(P.w.id), (P.w.dmg || 1) * .8); FX.streak(P.x, P.y, P.ang, col(P.w.id), 8); }
    }
    return r;
  };
  let quaking = 0;
  const ke0 = killEnemy;
  killEnemy = function (e) {
    const r = ke0.apply(this, arguments);
    if (v() && G.state === 'PLAY') {
      G.hs = Math.max(G.hs, .07);
      if (P.perks.hQuake && !quaking) { quaking = 1; try { inCircle(e.x, e.y, 95, base(.4)); FX.ring(e.x, e.y, 95, '#ffb347', 4); } finally { quaking = 0; } }
    }
    return r;
  };
  const he0 = hitEnemy;
  hitEnemy = function (e) {
    const vx = P.vx, vy = P.vy, hp0 = e ? e.hp : 0, al0 = e && e.alive, r = he0.apply(this, arguments);
    if (!v() || !e) return r;
    const dealt = al0 && (!e.alive || e.hp < hp0);
    if (dealt && P.perks.hPierce && P.w.id !== 'spear' && P.w.id !== 'drill') { P.vx = vx * .92; P.vy = vy * .92; }
    if (dealt && P.perks.hBack && P._hb124 !== P.seq) {
      P._hb124 = P.seq; const n = inArc(P.x, P.y, P.ang + Math.PI, 95, 1.2, base(.6));
      if (n) FX.streak(P.x, P.y, P.ang + Math.PI, col(P.w.id), 7);
    }
    return r;
  };
  // ======================= COUNTERS BY ARCHETYPE + RIPOSTE =======================
  const archOf = () => { const a = P._arch97; return a && a.key || 'agile'; };
  const pb0 = parryBullet;
  parryBullet = function (b) {
    const perfect = P.pw > 0, bx = b.x, by = b.y, r = pb0.apply(this, arguments);
    if (!v()) return r;
    if (!perfect) { G.hs = Math.max(G.hs, .04); return r; }
    G.hs = Math.max(G.hs, .07); P._lp124 = G.time;
    if (G.time - P._cc124 >= .5 && G.mode !== 'puzzle') {
      P._cc124 = G.time; const k = archOf(); P._cnt124 = { k, t: G.time };
      if (k === 'heavy') { inCircle(P.x, P.y, 120, base(1), (e, a) => { if (!e.mb) { e.kbx = Math.cos(a) * 520; e.kby = Math.sin(a) * 520; } }); FX.ring(P.x, P.y, 120, '#ff6a00', 6); FX.call(lt('TITAN COUNTER'), '#ff6a00', 1, 18); shake(.4); }
      else if (k === 'arcane') { for (let q = 0; q < 5; q++) shard(P.x, P.y, P.ang + q * TAU / 5, 520, '#c45bff', (P.w.dmg || 1) * .6); FX.ring(P.x, P.y, 60, '#c45bff', 4); FX.call(lt('ASTRAL COUNTER'), '#c45bff', 1, 18); }
      else if (k === 'master') { const a = Math.atan2(by - P.y, bx - P.x) + Math.PI; inArc(P.x, P.y, a, 150, .7, base(1.5)); for (let q = -1; q <= 1; q++) FX.streak(P.x, P.y, a + q * .35, '#ffd700', 10); FX.call(lt('IAI COUNTER'), '#ffd700', 1, 18); }
      else { const e = nearest(260, null); if (e) { const a = Math.atan2(e.y - P.y, e.x - P.x), dd = Math.hypot(e.x - P.x, e.y - P.y); inLine(P.x, P.y, a, dd, 20, base(1.4)); for (let q = 1; q <= 3; q++) FX.ghost(P.x + Math.cos(a) * dd * q / 4, P.y + Math.sin(a) * dd * q / 4, a, '#00f2fe'); } FX.call(lt('SHADOW COUNTER'), '#00f2fe', 1, 18); }
    }
    if (P.perks.hRiposte && G.time - P._rp124 >= .8) { P._rp124 = G.time; const both = P.perks.dForm && P.perks.reflex; alter(P.w, both ? 2 : 1, 'RIPOSTE'); if (both) P.ch = P.maxCh; }
    return r;
  };

  // ======================= HAMMERS + DUOS (cards) =======================
  const HAMMERS = [
    { id: 'hBack', r: 2, ham: 1, name: 'TWIN ARC', desc: 'Every dash hit also cuts the enemies behind you', max: 1 },
    { id: 'hWake', r: 2, ham: 1, name: 'WAKE OF STEEL', desc: 'Every dash leaves a blade wake that cuts a moment later', max: 1 },
    { id: 'hOrbit', r: 2, ham: 1, name: 'ORBIT BLADES', desc: 'Two blades circle you and cut what they touch', max: 1 },
    { id: 'hPierce', r: 2, ham: 1, name: 'PHASE EDGE', desc: 'Your dash goes through enemies instead of bouncing off', max: 1 },
    { id: 'hWave', r: 2, ham: 1, name: 'CRESCENT WAVE', desc: 'Every third hit throws a crescent wave forward', max: 1 },
    { id: 'hQuake', r: 2, ham: 1, name: 'IMPACT', desc: 'Every kill bursts and hurts the enemies around it', max: 1 },
    { id: 'hAlter', r: 2, ham: 1, name: 'ALTER MASTER', desc: 'Alterattacks deal double damage; weapon swap cooldown halved', max: 1 },
    { id: 'hRiposte', r: 2, ham: 1, name: 'RIPOSTE', desc: 'A perfect parry fires your blade\'s alterattack', max: 1 }
  ];
  const DUOS = [
    { id: 'dCyclone', duo: 1, name: 'BLADE CYCLONE', need: ['hOrbit', 'hWave'], desc: 'Orbit blades fire crescent waves outward' },
    { id: 'dShatter', duo: 1, name: 'SHATTER STEP', need: ['hWake', 'hQuake'], desc: 'Blade wakes hit 50% harder and burst like Impact' },
    { id: 'dForm', duo: 1, name: 'PERFECT FORM', need: ['hRiposte', 'reflex'], desc: 'Riposte strikes twice as hard and refills every dash charge' }
  ];
  const BY = {}; HAMMERS.concat(DUOS).forEach(h => { BY[h.id] = h; try { LEG_BY[h.id] = h; } catch (e) { } });
  // recorded picks: every older list first, these after them (older replays keep their numbers)
  PERK_ALL(); PERK_ALL.c = PERK_ALL.c.concat(HAMMERS.map(h => h.id), DUOS.map(h => h.id));
  const rp0 = UI.rollPerks.bind(UI);
  UI.rollPerks = function () {
    const out = rp0.apply(this, arguments);
    if (v() && out.length >= 2 && G.mode !== 'puzzle' && !G.perkRelic) {
      const duo = DUOS.find(d => !P.perks[d.id] && P.perks[d.need[0]] && P.perks[d.need[1]]);
      const slot = out[0] && !out[0].need && !out[0].leg && !out[0].el ? 0 : out[1] && !out[1].need && !out[1].leg && !out[1].el ? 1 : -1;
      if (slot >= 0) {
        if (duo) out[slot] = duo;
        else { const own = HAMMERS.filter(h => P.perks[h.id]).length, pool = HAMMERS.filter(h => !P.perks[h.id]); if (own < 2 && pool.length && R.f() < .22) out[slot] = pool[Math.floor(R.f() * pool.length) % pool.length]; }
      }
    }
    return out;
  };
  const rn0 = UI.renderPerks.bind(UI);
  UI.renderPerks = function (list) {
    rn0.apply(this, arguments);
    try { const box = $('pkList'); list.forEach((p, i) => { const b = box.children[i]; if (!b || !(p.ham || p.duo)) return; b.classList.add(p.ham ? 'ham124' : 'duo124'); const r = b.querySelector('.rar'); if (r) r.textContent = lt(p.ham ? 'HAMMER' : 'DUO'); const lv = b.querySelector('.lv'); if (lv && p.duo) lv.textContent = lt(BY[p.need[0]] ? BY[p.need[0]].name : p.need[0]) + ' + ' + lt(BY[p.need[1]] ? BY[p.need[1]].name : ((PERKS.find(q => q.id === p.need[1]) || {}).name || p.need[1])); }); } catch (e) { errLog(e); }
  };
  const ap0 = applyPerk;
  applyPerk = function (id) {
    if (!BY[id]) return ap0.apply(this, arguments);
    P.perks[id] = (P.perks[id] | 0) + 1;
    try { FX.call(lt(BY[id].name), BY[id].duo ? '#ff2bd6' : '#7df9ff', 2, 24); FX.ring(P.x, P.y, 80, BY[id].duo ? '#ff2bd6' : '#7df9ff', 4); } catch (e) { errLog(e); }
  };
  // the per-step effects: the wake and the orbit
  const up0 = updatePlayer;
  updatePlayer = function (dt, rd) {
    const was = P.dashT > 0, r = up0.apply(this, arguments);
    if (!v() || G.state !== 'PLAY') return r;
    const now = P.dashT > 0;
    if (P.perks.hWake) {
      if (now && !was) { P._wx124 = P.x; P._wy124 = P.y; }
      if (was && !now) wake.push([P._wx124, P._wy124, P.x, P.y, .25]);
      for (let i = wake.length - 1; i >= 0; i--) { const w = wake[i]; w[4] -= dt; if (w[4] > 0) continue; wake.splice(i, 1);
        const dx = w[2] - w[0], dy = w[3] - w[1], len = Math.hypot(dx, dy); if (len < 8) continue; const a = Math.atan2(dy, dx), sh = P.perks.dShatter;
        inLine(w[0], w[1], a, len, 16, base(sh ? .75 : .5), sh ? (e => { FX.ring(e.x, e.y, 60, '#ffb347', 3); }) : null); FX.streak(w[0], w[1], a, '#ffffff', 10); FX.streak(w[0], w[1], a, col(P.w.id), 7); }
    }
    if (P.perks.hOrbit) {
      const t = G.time * 6;
      for (let k = 0; k < 2; k++) {
        const a = t + k * Math.PI, ox = P.x + Math.cos(a) * 52, oy = P.y + Math.sin(a) * 52;
        for (let i = 0; i < EN.n; i++) { const e = EN.a[i]; if (!live(e) || (e._orb124 | 0) > TICK.n) continue; const dx = e.x - ox, dy = e.y - oy, rr = e.r + 10; if (dx * dx + dy * dy > rr * rr) continue; e._orb124 = TICK.n + 21; damageEnemy(e, base(.25), a + 1.57, 3); FX.spark(e.x, e.y, col(P.w.id), 4); }
      }
      if (P.perks.dCyclone && (P._cy124 -= dt) <= 0) { P._cy124 = 1.2; for (let k = 0; k < 2; k++) { const a = t + k * Math.PI; shard(P.x + Math.cos(a) * 52, P.y + Math.sin(a) * 52, a, 620, col(P.w.id), (P.w.dmg || 1) * .6); } }
    }
    return r;
  };
  const se0 = spawnEnemy;
  spawnEnemy = function () { const e = se0.apply(this, arguments); if (e) { e._orb124 = 0; e._rl125 = 0; e._gt125 = 0; } return e; }; // (pooled enemies start clean: the rail and gate timers of v125 too)

  // ======================= DRAWING: orbit blades, counter poses, ragdolls, mastery =======================
  Pipe.on('post', 'v124', () => {
    try {
      if (G.state !== 'PLAY' || !P.perks || !P.perks.hOrbit || REPLAY.on && REPLAY.fast) return;
      const t = G.time * 6; for (let k = 0; k < 2; k++) { const a = t + k * Math.PI; FX.spark(P.x + Math.cos(a) * 52, P.y + Math.sin(a) * 52, col(P.w.id), 1, .15); }
    } catch (e) { }
  }, 62);
  if (typeof R3 !== 'undefined' && typeof THREE !== 'undefined') {
    // a perfect-parry counter shows in the 3D pose: the titan stomps, the shadow spins, the astral floats, the master lunges
    const ah0 = R3.animHero.bind(R3);
    R3.animHero = function (g, o) {
      const q = g && g._co124; if (q) { g.position.z -= q[0]; g.rotation.z -= q[1]; g.rotation.x -= q[2]; g._co124 = null; } // (last frame's pose offset comes off first)
      const r = ah0.apply(this, arguments);
      try {
        if (!g) return r; if (g.runes124) g.runes124.rotation.z += (RDT || .016) * 3;
        const c = o === P || (o && o.x === P.x && o.y === P.y) ? P._cnt124 : null; if (!c) return r;
        const u = (G.time - c.t) / .32; if (u < 0 || u > 1) return r; const s = Math.sin(u * Math.PI);
        const off = c.k === 'heavy' ? [-6 * s, 0, 0] : c.k === 'agile' ? [0, u * TAU, 0] : c.k === 'arcane' ? [14 * s, 0, 0] : [0, 0, .35 * s];
        g.position.z += off[0]; g.rotation.z += off[1]; g.rotation.x += off[2]; g._co124 = off;
      } catch (e) { }
      return r;
    };
    // bodies that fall: an enemy killed in 3D keeps its model for a moment, thrown along the blow
    const dead = new Map(), bodies = [];
    const ed0 = EAnim.death.bind(EAnim);
    EAnim.death = function (e, a) { const r = ed0.apply(this, arguments); try { if (R3.on && !CALM && !(REPLAY.on && REPLAY.fast)) dead.set(e.uid, [a || 0, R3.t || 0, !!e.mb || (e.r || 14) >= 21]); } catch (er) { } return r; };
    const drop = b => { try { R3.root.remove(b.g); b.g.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); if (b.g.bodyMat) b.g.bodyMat.dispose(); } catch (e) { } };
    const swp0 = R3.sweep.bind(R3);
    R3.sweep = function () {
      try {
        const now = this.t || 0;
        if (dead.size) for (const [k, r] of this.ents) {
          if (r.seen === this.frame || k.charCodeAt(0) !== 101) continue; const uid = parseInt(k.slice(1), 10), d = dead.get(uid); if (!d || now - d[1] > .5) continue;
          if (bodies.length >= 8) drop(bodies.shift());
          this.ents.delete(k); dead.delete(uid); const sp = d[2] ? 150 : 300;
          bodies.push({ g: r.g, vx: Math.cos(d[0]) * sp, vy: Math.sin(d[0]) * sp, vz: d[2] ? 160 : 280, z: r.g.position.z, sx: r.g.scale.x, spin: (d[2] ? 4 : 10) * (uid % 2 ? 1 : -1), t: 0, b: 0 });
        }
        for (const [u, d] of dead) if (now - d[1] > 2) dead.delete(u);
      } catch (e) { errLog(e); }
      const r = swp0.apply(this, arguments);
      try {
        const dt = Math.min(.05, RDT || 1 / 60), off = G.state !== 'PLAY' && G.state !== 'PAUSE' && G.state !== 'PERK';
        for (let i = bodies.length - 1; i >= 0; i--) {
          const b = bodies[i], g = b.g; b.t += dt; if (off || b.t > 1.15) { drop(b); bodies.splice(i, 1); continue; }
          g.position.x += b.vx * dt; g.position.y += b.vy * dt; b.vz -= 980 * dt; b.z += b.vz * dt;
          if (b.z < 0) { b.z = 0; if (b.b++ < 1) { b.vz = -b.vz * .32; b.vx *= .55; b.vy *= .55; b.spin *= .5; } else { b.vz = 0; b.vx *= .8; b.vy *= .8; } }
          g.position.z = b.z; g.rotation.x += b.spin * dt * .6; g.rotation.y += b.spin * dt; const f = b.t > .8 ? Math.max(.01, 1 - (b.t - .8) / .35) : 1; g.scale.setScalar(b.sx * f);
        }
      } catch (e) { }
      return r;
    };
    window.Bodies124 = { count: () => bodies.length };
  }
  // weapon mastery on the 3D blade
  if (typeof Human !== 'undefined' && Human.build && typeof THREE !== 'undefined') {
    const auraM = {}, runeG = { g: null };
    const hb0 = Human.build.bind(Human);
    Human.build = function (L, wid) {
      const g = hb0.apply(this, arguments);
      try {
        if (!g || g.mast124 || !wid || typeof masteryLevel !== 'function') return g; g.mast124 = 1; const ml = masteryLevel(wid); if (ml < 2) return g;
        const c = (typeof SW_COL !== 'undefined' && SW_COL[wid]) || (L && L.b) || '#7df9ff', T3 = THREE;
        const m = auraM[c + ml] || (auraM[c + ml] = new T3.MeshBasicMaterial({ color: c, transparent: true, opacity: ml >= 4 ? .38 : .26, blending: T3.AdditiveBlending, depthWrite: false }));
        m.userData.isOutline91 = 1; m.userData.noToon91 = 1;
        for (const bl of [g.blade, g.blade2]) {
          if (!bl) continue; const meshes = []; bl.traverse(o => { if (o.isMesh && o.geometry && !(o.material && o.material.userData && o.material.userData.isOutline91)) meshes.push(o); });
          for (const o of meshes.slice(0, 4)) { const a = new T3.Mesh(o.geometry, m); a.scale.setScalar(1.14); a.renderOrder = 4; a.userData.aura124 = 1; o.add(a); }
          if (ml >= 3) { const rg = runeG.g || (runeG.g = new T3.TorusGeometry(3.2, .35, 6, 18)); rg.userData.shared = 1; const rr = new T3.Group(); for (let q = 0; q < 2; q++) { const t = new T3.Mesh(rg, m); t.position.z = 2 + q * 3; t.rotation.x = Math.PI / 2; rr.add(t); } bl.add(rr); g.runes124 = rr; }
          if (ml >= 4 && bl.scale) bl.scale.multiplyScalar(1.1);
        }
      } catch (e) { errLog(e); }
      return g;
    };
  }

  // ======================= INPUT + LOADOUT =======================
  // a mouse release is buffered 150 ms (a touch keeps 220 ms: a thumb lifts slower)
  const iu0 = In.up.bind(In);
  In.up = function (e) { const r = iu0.apply(this, arguments); try { if (e && e.pointerType === 'mouse' && this.buf > .15) this.buf = .15; } catch (er) { } return r; };
  // a new blade: the old one becomes your second blade if you had none
  function second(prev) {
    try {
      const d = Store.data; if (!prev || d.weapon === prev || d.weapon2 || !d.owned || !d.owned[prev]) return;
      d.weapon2 = prev; Store.touch(); const w = WEAPONS.find(x => x.id === prev);
      toast(ltf('SECOND BLADE: {0} · swap with F, Tab, the mouse wheel or SWAP', lt(w ? w.name : prev)), '#7df9ff');
    } catch (e) { }
  }
  const sa0 = UI.shopAct.bind(UI);
  UI.shopAct = function (it) { const prev = Store.data.weapon, r = sa0.apply(this, arguments); if (it && it.tab === 'blades') second(prev); return r; };
  if (typeof Crates !== 'undefined') {
    const cr0 = Crates.reveal.bind(Crates);
    Crates.reveal = function () { const r = cr0.apply(this, arguments); try { const b = document.querySelector('.cr-rev .eq123'); if (b) { const prev = Store.data.weapon, oc = b.onclick; b.onclick = ev => { oc && oc(ev); second(prev); }; } } catch (e) { } return r; };
  }
  // the first runs with a second blade: one line on how to use it
  let told = -1;
  Pipe.on('post', 'v124tip', () => {
    try {
      if (G.state !== 'PLAY' || REPLAY.on || told === G.seed || !P.w2 || G.time < 2.5) return; told = G.seed; const s = Store.data.seen || (Store.data.seen = {});
      if ((s.alter124 | 0) >= 3) return; s.alter124 = (s.alter124 | 0) + 1; Store.touch(); toast(lt('Swap blades right after a hit or a perfect parry: ALTERATTACK'), '#7df9ff');
    } catch (e) { }
  }, 63);
  window.Arsenal124 = { alter, famOf, HAMMERS, DUOS, inCircle, inLine, inArc };
})();
