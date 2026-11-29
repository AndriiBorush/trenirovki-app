// Рисунки упражнений: одна фигурка линиями, позы задаются углами суставов.
// Поле рисунка 200×160, пол на y=152. Угол 0 — вправо, 90 — вниз, -90 — вверх.
const FIG = (() => {
  const L = { T: 46, UA: 27, FA: 25, TH: 38, SH: 36 };
  const C = { near: '#e9ebf0', far: '#6f7684', eq: '#5a616e', eqFill: '#262a33', w: '#8a909c', wFill: '#343944', hl: '#f0a35e' };
  const FLOOR = 152;
  const dir = a => { a = a * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
  const go = (p, a, len) => { const v = dir(a); return [p[0] + v[0] * len, p[1] + v[1] * len]; };
  const mix = (a, b, k) => a + (b - a) * k;
  const f1 = n => Math.round(n * 10) / 10;
  const ln = (a, b, col, w, extra = '') => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const circ = (p, r, fill, stroke = 'none', w = 0) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const lerpPt = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

  // Снаряды
  const G = {
    floor: () => ln([8, FLOOR + 1], [192, FLOOR + 1], '#2a2e37', 2),
    bench: (x1, x2, top) => `<rect x="${x1}" y="${top}" width="${x2 - x1}" height="7" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` +
      ln([x1 + 8, top + 7], [x1 + 8, FLOOR], C.eq, 3) + ln([x2 - 8, top + 7], [x2 - 8, FLOOR], C.eq, 3),
    plate: (p, r = 12) => circ(p, r, C.wFill, C.w, 2) + circ(p, 2.5, C.w),
    db: p => circ(p, 6.5, C.wFill, C.w, 2),
    dbFront: p => `<rect x="${f1(p[0] - 10)}" y="${f1(p[1] - 4)}" width="20" height="8" rx="3" fill="${C.wFill}" stroke="${C.w}" stroke-width="1.6"/>`,
    barFront: (a, b) => {
      const y = (a[1] + b[1]) / 2, x1 = Math.min(a[0], b[0]) - 16, x2 = Math.max(a[0], b[0]) + 16;
      return ln([x1, y], [x2, y], C.w, 3) +
        `<rect x="${f1(x1 - 4)}" y="${f1(y - 11)}" width="7" height="22" rx="2" fill="${C.wFill}" stroke="${C.w}" stroke-width="1.6"/>` +
        `<rect x="${f1(x2 - 3)}" y="${f1(y - 11)}" width="7" height="22" rx="2" fill="${C.wFill}" stroke="${C.w}" stroke-width="1.6"/>`;
    },
    cable: (from, to) => ln(from, to, C.w, 1.3) + circ(from, 4.5, C.eqFill, C.eq, 1.5),
    post: x => ln([x, 6], [x, FLOOR], C.eq, 4) + ln([x - 12, FLOOR], [x + 12, FLOOR], C.eq, 4),
  };

  // Фигура сбоку
  function side(P) {
    const hip = [P.x, P.y];
    const sh = go(hip, P.t, L.T);
    const head = go(sh, P.t + (P.hd || 0), 13.5);
    const S = P.s || {};
    const arm = (ua, fa, s1 = 1, s2 = 1) => { const el = go(sh, ua, L.UA * s1); return [el, go(el, fa, L.FA * s2)]; };
    const leg = (th, shn, s1 = 1, s2 = 1) => { const kn = go(hip, th, L.TH * s1); return [kn, go(kn, shn, L.SH * s2)]; };
    const [el, ha] = arm(P.ua, P.fa, S.ua, S.fa);
    const [el2, ha2] = arm(P.ua2 ?? P.ua, P.fa2 ?? P.fa, S.ua2 ?? S.ua, S.fa2 ?? S.fa);
    const [kn, an] = leg(P.th, P.sh, S.th, S.sh);
    const [kn2, an2] = leg(P.th2 ?? P.th, P.sh2 ?? P.sh, S.th2 ?? S.th, S.sh2 ?? S.sh);
    const f = P.f || 1;
    const ft = go(an, P.ft ?? (P.sh - 90 * f), 9);
    const ft2 = go(an2, P.ft2 ?? P.ft ?? ((P.sh2 ?? P.sh) - 90 * f), 9);
    return { v: 'side', P, hip, sh, head, el, ha, el2, ha2, kn, an, kn2, an2, ft, ft2, f };
  }
  function drawSide(J, hl) {
    const { P, f } = J;
    let s = '';
    // дальние рука и нога
    s += ln(J.hip, J.kn2, C.far, 11) + ln(J.kn2, J.an2, C.far, 8.5) + ln(J.an2, J.ft2, C.far, 5);
    s += ln(J.sh, J.el2, C.far, 8.5) + ln(J.el2, J.ha2, C.far, 7.5);
    // туловище и голова
    s += ln(J.hip, J.sh, C.near, 16);
    s += ln(J.sh, go(J.sh, P.t + (P.hd || 0), 6), C.near, 7);
    s += circ(J.head, 8.5, C.near);
    // подсветка мышц туловища
    const front = P.t + 90 * f, back = P.t - 90 * f;
    const band = (k1, k2, side, w = 7) => {
      const a = lerpPt(J.hip, J.sh, k1), b = lerpPt(J.hip, J.sh, k2);
      return ln(go(a, side, 3.2), go(b, side, 3.2), C.hl, w);
    };
    if (hl === 'chest') s += band(0.62, 0.9, front);
    if (hl === 'back') s += band(0.45, 0.9, back);
    if (hl === 'lats') s += band(0.35, 0.85, back);
    if (hl === 'abs') s += band(0.12, 0.55, front);
    // ближние нога и рука
    s += ln(J.hip, J.kn, C.near, 12) + ln(J.kn, J.an, C.near, 9) + ln(J.an, J.ft, C.near, 5.5);
    s += ln(J.sh, J.el, C.near, 9.5) + ln(J.el, J.ha, C.near, 8);
    if (hl === 'arm' || hl === 'biceps' || hl === 'triceps') s += ln(lerpPt(J.sh, J.el, 0.2), lerpPt(J.sh, J.el, 0.85), C.hl, 6.5);
    if (hl === 'delts') s += circ(J.sh, 6, C.hl);
    return s;
  }

  // Фигура спереди
  function front(P) {
    const x = P.x, y = P.y, S = P.s || {};
    const sy = y - L.T;
    const shR = [x + 13, sy], shL = [x - 13, sy];
    const head = [x, sy - 13];
    const arm = (sh, ua, fa, mir) => {
      const a1 = mir ? 180 - ua : ua, a2 = mir ? 180 - fa : fa;
      const el = go(sh, a1, L.UA * (S.ua ?? 1));
      return [el, go(el, a2, L.FA * (S.fa ?? 1))];
    };
    const leg = (hp, th, sh, mir) => {
      const a1 = mir ? 180 - th : th, a2 = mir ? 180 - sh : sh;
      const kn = go(hp, a1, L.TH * (S.th ?? 1));
      return [kn, go(kn, a2, L.SH * (S.sh ?? 1))];
    };
    const [elR, haR] = arm(shR, P.ua, P.fa, false);
    const [elL, haL] = arm(shL, P.ua, P.fa, true);
    const hpR = [x + 7, y], hpL = [x - 7, y];
    const [knR, anR] = leg(hpR, P.th, P.sh, false);
    const [knL, anL] = leg(hpL, P.th, P.sh, true);
    return { v: 'front', P, x, y, sy, shR, shL, head, elR, haR, elL, haL, hpR, hpL, knR, anR, knL, anL, ha: haR, ha2: haL };
  }
  function drawFront(J, hl) {
    const { x, y, sy } = J;
    let s = '';
    // ноги
    for (const [hp, kn, an, sg] of [[J.hpR, J.knR, J.anR, 1], [J.hpL, J.knL, J.anL, -1]]) {
      s += ln(hp, kn, C.near, 12) + ln(kn, an, C.near, 9) + ln(an, [an[0] + 6 * sg, an[1]], C.near, 6);
    }
    // туловище
    s += `<path d="M${x - 14} ${sy - 1} L${x + 14} ${sy - 1} L${x + 9} ${y + 4} L${x - 9} ${y + 4} Z" fill="${C.near}" stroke="${C.near}" stroke-width="7" stroke-linejoin="round"/>`;
    s += ln([x, sy], [x, sy - 7], C.near, 7) + circ(J.head, 8.5, C.near);
    if (hl === 'chest') s += `<ellipse cx="${x - 6.5}" cy="${sy + 8}" rx="6.5" ry="4.6" fill="${C.hl}"/><ellipse cx="${x + 6.5}" cy="${sy + 8}" rx="6.5" ry="4.6" fill="${C.hl}"/>`;
    if (hl === 'lats') s += `<path d="M${x - 15} ${sy + 4} L${x - 9} ${sy + 30} L${x - 8} ${sy + 8} Z M${x + 15} ${sy + 4} L${x + 9} ${sy + 30} L${x + 8} ${sy + 8} Z" fill="${C.hl}" stroke="${C.hl}" stroke-width="3" stroke-linejoin="round"/>`;
    if (hl === 'abs') s += `<rect x="${x - 5.5}" y="${sy + 18}" width="11" height="${L.T - 22}" rx="3" fill="${C.hl}"/>`;
    // руки
    for (const [sh, el, ha] of [[J.shR, J.elR, J.haR], [J.shL, J.elL, J.haL]]) {
      s += ln(sh, el, C.near, 9.5) + ln(el, ha, C.near, 8);
      if (hl === 'arm' || hl === 'biceps' || hl === 'triceps') s += ln(lerpPt(sh, el, 0.2), lerpPt(sh, el, 0.85), C.hl, 6.5);
      if (hl === 'delts') s += circ(sh, 6, C.hl);
    }
    return s;
  }

  // Упражнения. sets×reps — подсказка, rest — отдых в секундах.
  const EX = [
    { id: 'bench', n: 'Жим штанги лёжа', m: 'Грудь', cue: 'Гриф к низу груди, лопатки сведены', sets: 3, reps: '6–10', rest: 120, v: 'side', hl: 'chest',
      A: { x: 125, y: 111, t: 180, ua: 29, fa: -90, th: 10, sh: 90, f: 1, ft: 0 },
      B: { x: 125, y: 111, t: 180, ua: -80, fa: -95, th: 10, sh: 90, f: 1, ft: 0 },
      gear: J => ln([52, 46], [52, FLOOR], C.eq, 4) + ln([46, 58], [58, 58], C.eq, 3) + G.bench(48, 140, 119) + G.plate(J.ha) },
    { id: 'incline', n: 'Жим гантелей на наклонной', m: 'Верх груди', cue: 'Спинка 30–45°, гантели над грудью', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'chest',
      A: { x: 110, y: 117, t: -130, ua: 95, fa: -40, th: -5, sh: 90, f: 1, ft: 0 },
      B: { x: 110, y: 117, t: -130, ua: -40, fa: -40, th: -5, sh: 90, f: 1, ft: 0 },
      gear: J => {
        const k = dir(-130), nb = dir(140);
        const a = [110 + nb[0] * 10, 117 + nb[1] * 10 + 4], b = [a[0] + k[0] * 50, a[1] + k[1] * 50];
        return ln(a, b, C.eq, 7) + `<rect x="96" y="124" width="40" height="7" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` +
          ln([104, 131], [104, FLOOR], C.eq, 3) + ln([96, FLOOR], [136, FLOOR], C.eq, 3) + G.db(J.ha);
      } },
    { id: 'pecdeck', n: 'Сведение рук в «бабочке»', m: 'Грудь', cue: 'Локти на уровне плеч, сводить медленно', sets: 3, reps: '10–12', rest: 75, v: 'front', hl: 'chest',
      A: { x: 100, y: 108, ua: 0, fa: -90, th: 90, sh: 90, s: { th: 0.35 } },
      B: { x: 100, y: 108, ua: 165, fa: -88, th: 90, sh: 90, s: { ua: 0.5, th: 0.35 } },
      gear: J => ln([40, 12], [160, 12], C.eq, 4) + ln([40, 12], [40, FLOOR], C.eq, 4) + ln([160, 12], [160, FLOOR], C.eq, 4) +
        `<rect x="84" y="108" width="32" height="8" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` + ln([100, 116], [100, FLOOR], C.eq, 4) +
        ln([J.elR[0], J.elR[1] + 6], [J.haR[0], J.haR[1] - 4], C.w, 5) + ln([J.elL[0], J.elL[1] + 6], [J.haL[0], J.haL[1] - 4], C.w, 5) },
    { id: 'dbpress', n: 'Жим гантелей сидя', m: 'Плечи', cue: 'Спина прямая, жми вверх без рывка', sets: 3, reps: '8–12', rest: 90, v: 'front', hl: 'delts',
      A: { x: 100, y: 108, ua: 5, fa: -88, th: 90, sh: 90, s: { th: 0.35 } },
      B: { x: 100, y: 108, ua: -62, fa: -82, th: 90, sh: 90, s: { th: 0.35 } },
      gear: J => `<rect x="80" y="108" width="40" height="8" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` + ln([100, 116], [100, FLOOR], C.eq, 4) + ln([86, FLOOR], [114, FLOOR], C.eq, 3) +
        G.dbFront(J.haR) + G.dbFront(J.haL) },
    { id: 'lateral', n: 'Махи гантелями в стороны', m: 'Плечи', cue: 'До уровня плеч, локти чуть согнуты', sets: 3, reps: '12–15', rest: 60, v: 'front', hl: 'delts',
      A: { x: 100, y: 78, ua: 78, fa: 82, th: 90, sh: 90 },
      B: { x: 100, y: 78, ua: -4, fa: 4, th: 90, sh: 90 },
      gear: J => G.dbFront(J.haR) + G.dbFront(J.haL) },
    { id: 'pushdown', n: 'Разгибания на верхнем блоке', m: 'Трицепс', cue: 'Локти прижаты к бокам, двигается только предплечье', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'triceps',
      A: { x: 95, y: 78, t: -82, ua: 95, fa: -30, th: 93, sh: 90, th2: 85, sh2: 92, f: 1 },
      B: { x: 95, y: 78, t: -82, ua: 95, fa: 86, th: 93, sh: 90, th2: 85, sh2: 92, f: 1 },
      gear: J => G.post(150) + G.cable([146, 12], J.ha) + ln([J.ha[0] - 2, J.ha[1] - 6], [J.ha[0] + 2, J.ha[1] + 6], C.w, 4) },
    { id: 'ohext', n: 'Разгибание гантели из-за головы', m: 'Трицепс', cue: 'Локти смотрят вверх, не разводи их', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'triceps',
      A: { x: 92, y: 116, t: -90, ua: -98, fa: 100, th: 0, sh: 90, f: 1 },
      B: { x: 92, y: 116, t: -90, ua: -98, fa: -92, th: 0, sh: 90, f: 1 },
      gear: J => G.bench(62, 120, 122) + G.db(J.ha) },
    { id: 'pulldown', n: 'Тяга верхнего блока к груди', m: 'Широчайшие', cue: 'Тяни к верху груди, локти вниз', sets: 3, reps: '8–12', rest: 90, v: 'front', hl: 'lats',
      A: { x: 100, y: 112, ua: -68, fa: -86, th: 90, sh: 90, s: { th: 0.35 } },
      B: { x: 100, y: 112, ua: 28, fa: -100, th: 90, sh: 90, s: { th: 0.35 } },
      gear: J => {
        const y = Math.min(J.haR[1], J.haL[1]) - 2;
        return ln([100, 4], [100, y], C.w, 1.3) + ln([J.haL[0] - 14, y], [J.haR[0] + 14, y], C.w, 4) +
          `<rect x="80" y="112" width="40" height="8" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` + ln([100, 120], [100, FLOOR], C.eq, 4) + ln([86, FLOOR], [114, FLOOR], C.eq, 3);
      } },
    { id: 'bbrow', n: 'Тяга штанги в наклоне', m: 'Спина', cue: 'Спина прямая, тяни гриф к поясу', sets: 3, reps: '8–10', rest: 120, v: 'side', hl: 'back',
      A: { x: 80, y: 80, t: -20, ua: 90, fa: 90, th: 75, sh: 105, f: 1, ft: 0, hd: -15 },
      B: { x: 80, y: 80, t: -20, ua: -162, fa: 88, th: 75, sh: 105, f: 1, ft: 0, hd: -15 },
      gear: J => G.plate(J.ha) },
    { id: 'dbrow', n: 'Тяга гантели одной рукой', m: 'Спина', cue: 'Колено и рука на скамье, локоть вдоль тела', sets: 3, reps: '8–12', rest: 75, v: 'side', hl: 'back',
      A: { x: 70, y: 90, t: -12, ua: 90, fa: 90, ua2: 95, fa2: 80, th: 50, sh: 115, th2: 90, sh2: 180, f: 1, ft: 0, ft2: 180, hd: -10 },
      B: { x: 70, y: 90, t: -12, ua: -150, fa: 90, ua2: 95, fa2: 80, th: 50, sh: 115, th2: 90, sh2: 180, f: 1, ft: 0, ft2: 180, hd: -10 },
      gear: J => G.bench(22, 128, 131) + G.db(J.ha) },
    { id: 'pullover', n: 'Пуловер с гантелью лёжа', m: 'Широчайшие и грудь', cue: 'Руки почти прямые, опускай за голову плавно', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'lats',
      A: { x: 125, y: 111, t: 180, ua: 165, fa: 168, th: 10, sh: 90, f: 1, ft: 0 },
      B: { x: 125, y: 111, t: 180, ua: -88, fa: -92, th: 10, sh: 90, f: 1, ft: 0 },
      gear: J => G.bench(62, 140, 119) + G.db(J.ha) },
    { id: 'curl', n: 'Подъём штанги на бицепс', m: 'Бицепс', cue: 'Локти на месте, без раскачки', sets: 3, reps: '8–12', rest: 75, v: 'side', hl: 'biceps',
      A: { x: 95, y: 78, t: -90, ua: 92, fa: 86, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      B: { x: 95, y: 78, t: -90, ua: 92, fa: -62, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      gear: J => G.plate(J.ha, 11) },
    { id: 'hammer', n: 'Молотки с гантелями', m: 'Бицепс и предплечье', cue: 'Ладони смотрят друг на друга', sets: 3, reps: '10–12', rest: 60, v: 'side', hl: 'biceps',
      A: { x: 95, y: 78, t: -90, ua: 92, fa: 86, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      B: { x: 95, y: 78, t: -90, ua: 92, fa: -66, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      gear: J => `<rect x="${f1(J.ha[0] - 4)}" y="${f1(J.ha[1] - 10)}" width="8" height="20" rx="3" fill="${C.wFill}" stroke="${C.w}" stroke-width="1.6"/>` },
    { id: 'crunch', n: 'Скручивания на полу', m: 'Пресс', cue: 'Поясница прижата, поднимай плечи', sets: 3, reps: '15–20', rest: 45, v: 'side', hl: 'abs',
      A: { x: 112, y: 143, t: 180, ua: 0, fa: -160, th: -45, sh: 55, f: 1, ft: 0, hd: 0 },
      B: { x: 112, y: 143, t: -150, ua: 30, fa: -130, th: -45, sh: 55, f: 1, ft: 0, hd: 15 },
      gear: () => '' },
    { id: 'legraise', n: 'Подъём ног лёжа на скамье', m: 'Пресс', cue: 'Держись за скамью, ноги поднимай без рывка', sets: 3, reps: '12–15', rest: 45, v: 'side', hl: 'abs',
      A: { x: 96, y: 111, t: 180, ua: 168, fa: 100, th: 4, sh: 4, f: 1, ft: -86 },
      B: { x: 96, y: 111, t: 180, ua: 168, fa: 100, th: -78, sh: -84, f: 1, ft: 6 },
      gear: () => G.bench(22, 112, 119) },
    // Запасные — можно добавить в программу
    { id: 'closegrip', n: 'Жим лёжа узким хватом', m: 'Трицепс', cue: 'Хват на ширине плеч, локти вдоль тела', sets: 3, reps: '8–10', rest: 90, v: 'side', hl: 'triceps',
      A: { x: 125, y: 111, t: 180, ua: 22, fa: -90, th: 10, sh: 90, f: 1, ft: 0 },
      B: { x: 125, y: 111, t: 180, ua: -80, fa: -95, th: 10, sh: 90, f: 1, ft: 0 },
      gear: J => ln([52, 46], [52, FLOOR], C.eq, 4) + ln([46, 58], [58, 58], C.eq, 3) + G.bench(48, 140, 119) + G.plate(J.ha) },
    { id: 'skull', n: 'Французский жим лёжа', m: 'Трицепс', cue: 'Плечи неподвижны, гриф ко лбу', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'triceps',
      A: { x: 125, y: 111, t: 180, ua: -105, fa: 160, th: 10, sh: 90, f: 1, ft: 0 },
      B: { x: 125, y: 111, t: 180, ua: -105, fa: -100, th: 10, sh: 90, f: 1, ft: 0 },
      gear: J => G.bench(48, 140, 119) + G.plate(J.ha, 11) },
    { id: 'ohp', n: 'Жим штанги стоя', m: 'Плечи', cue: 'Пресс напряжён, гриф вверх над головой', sets: 3, reps: '6–10', rest: 120, v: 'side', hl: 'delts', sc: 0.8,
      A: { x: 95, y: 78, t: -90, ua: 70, fa: -105, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      B: { x: 95, y: 78, t: -90, ua: -84, fa: -90, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      gear: J => G.plate(J.ha, 11) },
    { id: 'rgpulldown', n: 'Тяга блока обратным хватом', m: 'Спина и бицепс', cue: 'Хват уже плеч, ладони к себе', sets: 3, reps: '8–12', rest: 90, v: 'front', hl: 'lats',
      A: { x: 100, y: 112, ua: -78, fa: -88, th: 90, sh: 90, s: { th: 0.35 } },
      B: { x: 100, y: 112, ua: 55, fa: -110, th: 90, sh: 90, s: { th: 0.35 } },
      gear: J => {
        const y = Math.min(J.haR[1], J.haL[1]) - 2;
        return ln([100, 4], [100, y], C.w, 1.3) + ln([J.haL[0] - 8, y], [J.haR[0] + 8, y], C.w, 4) +
          `<rect x="80" y="112" width="40" height="8" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` + ln([100, 120], [100, FLOOR], C.eq, 4) + ln([86, FLOOR], [114, FLOOR], C.eq, 3);
      } },
  ];

  const NUM = ['x', 'y', 't', 'ua', 'fa', 'ua2', 'fa2', 'th', 'sh', 'th2', 'sh2', 'ft', 'ft2', 'hd'];
  function lerpPose(A, B, k) {
    const P = { ...A };
    for (const key of NUM) if (A[key] !== undefined || B[key] !== undefined) {
      const a = A[key] ?? B[key], b = B[key] ?? A[key];
      P[key] = mix(a, b, k);
    }
    const sa = A.s || {}, sb = B.s || {}, s = {};
    for (const key of new Set([...Object.keys(sa), ...Object.keys(sb)])) s[key] = mix(sa[key] ?? 1, sb[key] ?? 1, k);
    P.s = s;
    return P;
  }
  function svg(ex, k = 1) {
    const P = lerpPose(ex.A, ex.B, k);
    const J = ex.v === 'front' ? front(P) : side(P);
    const body = ex.v === 'front' ? drawFront(J, ex.hl) : drawSide(J, ex.hl);
    const inner = ex.gear(J) + body;
    const g = ex.sc ? `<g transform="translate(100 ${FLOOR}) scale(${ex.sc}) translate(-100 -${FLOOR})">${inner}</g>` : inner;
    return G.floor() + g;
  }
  return { EX, svg };
})();
