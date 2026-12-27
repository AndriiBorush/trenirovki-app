// Фигура упражнений: человек с двух рисунков Андрея (спереди и сбоку), разрезанный на части.
// Части лежат на листе man.webp, их места — в man.js. Поле рисунка 200×160, пол на y=152.
// Углы: 0 — вправо, 90 — вниз, -90 — вверх. Снаряды — SVG под фигурой и над ней.
const FIG = (() => {
  const C = { eq: '#5d6677', eqFill: '#2c323e', w: '#a3abba' }, OUT = '#12151c', FLOOR = 152, R = Math.PI / 180;
  // суставы на рисунке сбоку и масштаб (точек рисунка в единице поля)
  const K = 10.2, HIP = [542, 790], SH = [548, 356], EL = [755, 380], GR = [1035, 370], KN = [553, 1095], AN = [515, 1430], NK = [505, 300], WA = [540, 610];
  const KF = 8.8, CX = 427.5, FS = [553, 262], FE = [590, 440], FG = [632, 645];
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / R;
  const UA = len(SH, EL) / K, FA = len(EL, GR) / K, TH = len(HIP, KN) / K, SN = len(KN, AN) / K;
  const mix = (a, b, k) => a + (b - a) * k, f1 = n => Math.round(n * 10) / 10;
  const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const dir = a => [Math.cos(a * R), Math.sin(a * R)];
  const go = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  const rot = (p, c, a) => { const s = Math.sin(a * R), o = Math.cos(a * R), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * o - y * s, c[1] + x * s + y * o]; };

  // ---------- снаряды ----------
  const u = n => `url(#fg-${n})`;
  const stops = l => l.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const DEFS = `<defs><radialGradient id="fg-pl" cx=".4" cy=".32" r=".8">${stops([[0, '#4b5261'], [0.7, '#2b303b'], [1, '#1b1f27']])}</radialGradient>` +
    `<linearGradient id="fg-pad" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#5a6375'], [0.35, '#3a4150'], [1, '#20242e']])}</linearGradient>` +
    `<linearGradient id="fg-st" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#e8ecf3'], [0.5, '#9aa3b3'], [1, '#5a6272']])}</linearGradient></defs>`;
  const ln = (a, b, col, w) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const circ = (p, r, fill, st = 'none', w = 0) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${fill}" stroke="${st}" stroke-width="${w}"/>`;
  const pad = (x1, x2, y, h = 7) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" rx="3" fill="${u('pad')}" stroke="#737d8f" stroke-width=".6"/>`;
  const G = {
    floor: ln([4, FLOOR + 1], [196, FLOOR + 1], '#2a2e37', 2),
    bench: (x1, x2, top) => ln([x1 + 10, top + 7], [x1 + 10, FLOOR], C.eq, 3) + ln([x2 - 10, top + 7], [x2 - 10, FLOOR], C.eq, 3) + pad(x1, x2, top),
    seat: (x1, x2, top) => ln([(x1 + x2) / 2, top], [(x1 + x2) / 2, FLOOR], C.eq, 4) + ln([(x1 + x2) / 2 - 14, FLOOR], [(x1 + x2) / 2 + 14, FLOOR], C.eq, 3) + pad(x1, x2, top),
    plate: (p, r = 11.5) => circ(p, r, u('pl'), '#8b94a5', 0.7) + circ(p, r * 0.8, 'none', '#6d7688', 0.6) + circ(p, r * 0.35, u('pl'), '#59616f', 0.6),
    knob: p => circ(p, 1.5, u('st'), '#2b303a', 0.4),
    // гантель вдоль оси a
    db: (p, a) => { const d = dir(a), q = s => [p[0] + d[0] * s, p[1] + d[1] * s], h = s => `<rect x="-2.6" y="-5.4" width="5.2" height="10.8" rx="1.6" transform="translate(${q(s).map(f1)}) rotate(${f1(a)})" fill="${u('pl')}" stroke="#8b94a5" stroke-width=".7"/>`; return ln(q(-8), q(8), C.w, 2) + h(-8) + h(8); },
    hex: (p, r = 6) => `<path d="M${[0, 1, 2, 3, 4, 5].map(i => go(p, i * 60, r).map(f1).join(' ')).join('L')}Z" fill="${u('pl')}" stroke="#8b94a5" stroke-width=".7" stroke-linejoin="round"/>` + circ(p, r * 0.32, '#aab2c0'),
    cable: (a, b) => ln(a, b, C.w, 0.9) + circ(a, 4, C.eqFill, C.eq, 1.5),
    post: x => ln([x, 5], [x, FLOOR], C.eq, 4) + ln([x - 12, FLOOR], [x + 12, FLOOR], C.eq, 4),
  };

  // ---------- суставы ----------
  function side(P) {
    const s = P.s || {}, hip = [P.x, P.y], tr = P.t - angOf(HIP, SH), bend = P.bend || 0, up = tr + bend;
    const torso = p => { let q = p; if (P.hd) q = rot(q, NK, P.hd * ss((315 - p[1]) / 90)); if (bend) q = rot(q, WA, bend * ss((770 - p[1]) / 330)); q = rot([(q[0] - HIP[0]) / K, (q[1] - HIP[1]) / K], [0, 0], tr); return [hip[0] + q[0], hip[1] + q[1]]; };
    const sh = torso(SH);
    // s.ua — насколько плечо видно в длину (локоть разведён к зрителю), fl — то же только вдоль тела
    const arm = (ua, fa, a, b) => { const r = (ua - up) * R, c = Math.cos(r), d = Math.sin(r) * (P.fl ?? 1), v = rot([c * a * UA, d * a * UA], [0, 0], up), el = [sh[0] + v[0], sh[1] + v[1]]; return [el, go(el, fa, FA * b)]; };
    const leg = (th, sn) => { const kn = go(hip, th, TH); return [kn, go(kn, sn, SN)]; };
    const [el, ha] = arm(P.ua, P.fa, s.ua ?? 1, s.fa ?? 1), [el2, ha2] = arm(P.ua2 ?? P.ua, P.fa2 ?? P.fa, s.ua ?? 1, s.fa ?? 1);
    const [kn, an] = leg(P.th, P.sh), [kn2, an2] = leg(P.th2 ?? P.th, P.sh2 ?? P.sh);
    return { P, hip, sh, el, ha, el2, ha2, kn, an, kn2, an2, torso, up };
  }
  function front(P) {
    const s = P.s || {}, at = p => [100 + (p[0] - CX) / KF, FLOOR + (P.dy || 0) + (p[1] - 1232) / KF], sh = at(FS);
    const el = go(sh, P.ua, len(FS, FE) / KF * (s.ua ?? 1)), ha = go(el, P.fa, len(FE, FG) / KF * (s.fa ?? 1)), m = p => [200 - p[0], p[1]];
    return { P, at, sh, el, ha, elL: m(el), haL: m(ha), m };
  }
  // часть с осью A→B кладётся на сустав P под углом a; длина умножается на s, толщина та же
  const limb = (A, B, k, P, a, s = 1, flip) => { const l = len(A, B), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, w = dir(a);
    return p => { const X = p[0] - A[0], Y = p[1] - A[1], q = (X * ux + Y * uy) * s / k, t = (Y * ux - X * uy) / k * (flip ? -1 : 1); return [P[0] + q * w[0] - t * w[1], P[1] + q * w[1] + t * w[0]]; }; };

  // Плечо и рука одним куском: у ключицы и лопатки мышца держится за тело, к локтю целиком идёт за рукой.
  // S — сустав, a0 — угол руки на рисунке, base — поворот тела, a — видимый угол руки, s — видимая длина, O — линия крепления, B — радиус «шара» плеча
  const near = (p, O) => { let m = 1e9; for (let i = 1; i < O.length; i++) { const a = O[i - 1], b = O[i], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y))); m = Math.min(m, Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t)); } return m; };
  // g (вид спереди) — рука идёт на зрителя: дельта остаётся круглой шапкой, а рука укорачивается под ней
  function shoulder({ S, a0, L, k, O, B, D }, P, base, r, s, g) {
    const w0 = Math.max(0.12, 1 - (r > 0 ? 75 : 45) / Math.max(1, Math.abs(r))), q = 1 - (1 - s) * L / (L - B), d = dir(base + a0 + r), b = B / k;
    return p => { const n = near(p, O), w = w0 + (1 - w0) * ss(n / D), o = [(p[0] - S[0]) / k, (p[1] - S[1]) / k], v = rot(o, [0, 0], base + r * w * (g ?? 1));
      if (g !== undefined) { const h = ss((n + Math.max(0, p[0] - S[0] - 8) * 0.7 * (1 - Math.max(0, s)) - mix(82, 50, ss(s / 0.18))) / 36), e = rot(o, [0, 0], base + r), t = 0.55 + 0.45 * Math.max(0, s), x = (e[0] * d[0] + e[1] * d[1]) * s, y = (e[1] * d[0] - e[0] * d[1]) * t;
        return [P[0] + mix(v[0], x * d[0] - y * d[1], h), P[1] + mix(v[1], x * d[1] + y * d[0], h)]; }
      let x = v[0] * d[0] + v[1] * d[1], y = v[1] * d[0] - v[0] * d[1];
      if (x > b) { y *= 1 - 0.6 * (1 - Math.max(0, s)) * ss((x - b * 0.4) / 6); x = b + (x - b) * q; }
      return [P[0] + x * d[0] - y * d[1], P[1] + x * d[1] + y * d[0]]; };
  }
  const SIDE = { S: SH, a0: angOf(SH, EL), L: len(SH, EL), k: K, O: [[492, 336], [505, 316], [560, 300], [596, 304]], B: 45, D: 62 };
  const FRONT = { S: FS, a0: angOf(FS, FE), L: len(FS, FE), k: KF, O: [[508, 228], [522, 218], [545, 217], [566, 226]], B: 46, D: 62 };

  // список частей в порядке рисования: [часть, куда переносить точку, яркость]
  function parts(ex, P) {
    if (ex.v === 'front') {
      const J = front(P), s = P.s || {}, a0 = angOf(FS, FE), out = [['fbody', J.at, 1]];
      const U = shoulder(FRONT, J.sh, 0, P.ua - a0, s.ua ?? 1, ss((s.ua ?? 1) / 0.85)), F = P.up ? limb(EL, GR, K * len(EL, GR) / K / (len(FE, FG) / KF), J.el, P.fa, P.up === 2 ? s.fa ?? 1 : 1, P.flip) : limb(FE, FG, KF, J.el, P.fa, s.fa ?? 1);
      for (const m of [p => p, J.m]) out.push(['farm', p => m(U(p)), 1], [P.up ? 'fore' : 'ffore', p => m(F(p)), 1]);
      return [out, J];
    }
    const J = side(P), s = P.s || {}, D = 0.42;
    const leg = (th, sn, ft) => { const a = sn - angOf(KN, AN) - (th - angOf(HIP, KN)), b = ft - (sn - angOf(KN, AN)), H = limb(HIP, KN, K, J.hip, th);
      return p => H(rot(rot(p, AN, b * ss((p[1] - 1375) / 80)), KN, a * ss((p[1] - 1030) / 130))); };
    const arm = (ua, fa, el) => { const e = [el[0] - J.sh[0], el[1] - J.sh[1]], l = Math.hypot(e[0], e[1]), a = l > 0.5 ? angOf([0, 0], e) : ua;
      const r = ((a - J.up - SIDE.a0 + 150) % 360 + 360) % 360 - 150;
      return [shoulder(SIDE, J.sh, J.up, r, l / UA), limb(EL, GR, K, el, fa, s.fa ?? 1)]; };
    const [U, F] = arm(P.ua, P.fa, J.el), [U2, F2] = arm(P.ua2 ?? P.ua, P.fa2 ?? P.fa, J.el2);
    const ft = P.ft ?? 0;
    return [[['leg', leg(P.th2 ?? P.th, P.sh2 ?? P.sh, P.ft2 ?? ft), D], ['arm', U2, D], ['fore', F2, D],
      ['torso', J.torso, 1], ['leg', leg(P.th, P.sh, ft), 1], ['arm', U, 1], ['fore', F, 1]], J];
  }

  // ---------- мышцы: области на рисунках ----------
  const AREA = {
    chest: { torso: [[561, 418], [580, 440], [606, 462], [634, 484], [652, 462], [650, 430], [636, 388], [614, 348], [590, 322], [570, 345], [556, 385]], fbody: [[432, 238], [470, 234], [512, 240], [545, 292], [528, 322], [500, 345], [460, 342], [434, 318]] },
    abs: { torso: [[616, 484], [650, 492], [652, 600], [650, 680], [640, 750], [628, 760], [618, 690], [600, 640], [606, 560]] },
    lats: { torso: [[456, 470], [500, 456], [540, 424], [562, 424], [556, 490], [540, 560], [520, 620], [502, 656], [490, 640], [468, 560], [448, 490]], fbody: [[516, 338], [548, 318], [548, 400], [538, 500], [520, 505], [512, 420]] },
    back: { torso: [[496, 235], [480, 285], [450, 312], [434, 350], [428, 420], [440, 480], [462, 466], [500, 442], [530, 414], [490, 395], [470, 360], [478, 325], [524, 304], [520, 270]], fbody: [[463, 180], [500, 208], [536, 222], [505, 226], [462, 222]] },
    delts: { arm: [[466, 290], [606, 296], [634, 326], [646, 346], [600, 377], [560, 391], [515, 396], [480, 385]], farm: [[500, 200], [585, 225], [612, 285], [600, 322], [577, 340], [560, 318], [545, 298], [526, 268], [500, 232]] },
    biceps: { arm: [[620, 322], [680, 318], [742, 330], [750, 366], [716, 372], [690, 366], [640, 372], [606, 376], [634, 346]], farm: [[556, 318], [600, 322], [618, 370], [612, 425], [585, 425], [562, 380]] },
    triceps: { arm: [[560, 400], [610, 384], [650, 392], [690, 366], [738, 392], [752, 420], [640, 436], [575, 424]] },
    glutes: { leg: [[455, 715], [500, 700], [535, 735], [532, 800], [515, 850], [480, 865], [452, 820], [446, 760]], torso: [[448, 700], [480, 680], [520, 700], [520, 780], [500, 860], [470, 850], [446, 780]] },
    hams: { leg: [[480, 875], [512, 855], [524, 930], [524, 1060], [512, 1110], [486, 1090], [474, 980]] },
    quads: { leg: [[566, 760], [600, 740], [636, 800], [634, 920], [612, 1010], [590, 1050], [568, 1000], [560, 880]] },
    forearm: { fore: [[730, 330], [800, 320], [955, 332], [962, 382], [860, 430], [735, 428]] },
  };

  // ---------- упражнения ----------
  // sets×reps — подсказка, rest — отдых в секундах
  const EX = [
    { id: 'bench', n: 'Жим штанги лёжа', m: 'Грудь', cue: 'Гриф к низу груди, лопатки сведены', sets: 3, reps: '6–10', rest: 120, v: 'side', hl: 'chest' },
    { id: 'incline', n: 'Жим гантелей на наклонной', m: 'Верх груди', cue: 'Спинка 30–45°, гантели над грудью', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'chest' },
    { id: 'pecdeck', n: 'Сведение рук в «бабочке»', m: 'Грудь', cue: 'Локти на уровне плеч, сводить медленно', sets: 3, reps: '10–12', rest: 75, v: 'front', hl: 'chest' },
    { id: 'dbpress', n: 'Жим гантелей сидя', m: 'Плечи', cue: 'Спина прямая, жми вверх без рывка', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'delts' },
    { id: 'lateral', n: 'Махи гантелями в стороны', m: 'Плечи', cue: 'До уровня плеч, локти чуть согнуты', sets: 3, reps: '12–15', rest: 60, v: 'front', hl: 'delts' },
    { id: 'pushdown', n: 'Разгибания на верхнем блоке', m: 'Трицепс', cue: 'Локти прижаты к бокам, двигается только предплечье', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'triceps' },
    { id: 'ohext', n: 'Разгибание гантели из-за головы', m: 'Трицепс', cue: 'Локти смотрят вверх, не разводи их', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'triceps' },
    { id: 'pulldown', n: 'Тяга верхнего блока к груди', m: 'Широчайшие', cue: 'Гриф перед лицом, тяни к верху груди, локти вниз', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'lats' },
    { id: 'bbrow', n: 'Тяга штанги в наклоне', m: 'Спина', cue: 'Спина прямая, тяни гриф к поясу, локти назад вдоль тела', sets: 3, reps: '8–10', rest: 120, v: 'side', hl: 'back' },
    { id: 'dbrow', n: 'Тяга гантели одной рукой', m: 'Спина', cue: 'Колено и рука на скамье, локоть вдоль тела', sets: 3, reps: '8–12', rest: 75, v: 'side', hl: 'back' },
    { id: 'pullover', n: 'Пуловер с гантелью лёжа', m: 'Широчайшие и грудь', cue: 'Локти чуть согнуты и не меняются, гантель дугой за голову и обратно', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'lats' },
    { id: 'curl', n: 'Подъём штанги на бицепс', m: 'Бицепс', cue: 'Локти на месте, без раскачки', sets: 3, reps: '8–12', rest: 75, v: 'side', hl: 'biceps' },
    { id: 'hammer', n: 'Молотки с гантелями', m: 'Бицепс и предплечье', cue: 'Ладони смотрят друг на друга', sets: 3, reps: '10–12', rest: 60, v: 'side', hl: 'biceps' },
    { id: 'crunch', n: 'Скручивания на полу', m: 'Пресс', cue: 'Поясница прижата, поднимай плечи', sets: 3, reps: '15–20', rest: 45, v: 'side', hl: 'abs' },
    { id: 'legraise', n: 'Подъём ног лёжа на скамье', m: 'Пресс', cue: 'Держись за скамью, ноги поднимай без рывка', sets: 3, reps: '12–15', rest: 45, v: 'side', hl: 'abs' },
    { id: 'closegrip', n: 'Жим лёжа узким хватом', m: 'Трицепс', cue: 'Хват на ширине плеч, локти вдоль тела', sets: 3, reps: '8–10', rest: 90, v: 'side', hl: 'triceps' },
    { id: 'skull', n: 'Французский жим лёжа', m: 'Трицепс', cue: 'Плечи неподвижны, гриф ко лбу', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'triceps' },
    { id: 'ohp', n: 'Жим штанги стоя', m: 'Плечи', cue: 'Пресс напряжён, гриф вверх над головой', sets: 3, reps: '6–10', rest: 120, v: 'side', hl: 'delts' },
    { id: 'rgpulldown', n: 'Тяга блока обратным хватом', m: 'Спина и бицепс', cue: 'Хват уже плеч, ладони к себе', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'lats' },
    // kit: bar — турник и брусья, kb — гиря (у названия стоит значок)
    { id: 'puwide', kit: 'bar', n: 'Подтягивания широким хватом', m: 'Спина', cue: 'Кисти заметно шире плеч, ладони от себя. Локти веди вниз и в стороны', sets: 3, v: 'front' },
    { id: 'pumid', kit: 'bar', n: 'Подтягивания средним хватом', m: 'Спина', cue: 'Кисти чуть шире плеч, ладони от себя. Тянись грудью к перекладине', sets: 3, v: 'front' },
    { id: 'puclose', kit: 'bar', n: 'Подтягивания узким хватом', m: 'Спина и бицепс', cue: 'Кисти рядом, ладони от себя. Локти веди вниз перед собой', sets: 3, v: 'front' },
    { id: 'purev', kit: 'bar', n: 'Подтягивания обратным хватом', m: 'Спина и бицепс', cue: 'Кисти на ширине плеч, ладони к себе. Локти ближе к телу', sets: 3, v: 'front' },
    { id: 'purevclose', kit: 'bar', n: 'Подтягивания узким обратным хватом', m: 'Бицепс и спина', cue: 'Кисти рядом, ладони к себе. Опускайся медленно, до прямых рук', sets: 3, v: 'front' },
    { id: 'dipchest', kit: 'bar', n: 'Брусья с наклоном', m: 'Грудь', cue: 'Наклони тело вперёд, локти чуть в стороны. Опускайся до прямого угла в локтях', sets: 3, v: 'side' },
    { id: 'diptri', kit: 'bar', n: 'Брусья прямо', m: 'Трицепс', cue: 'Тело прямо, локти вдоль тела. Не проваливайся ниже прямого угла в локтях', sets: 3, v: 'side' },
    { id: 'hangraise', kit: 'bar', n: 'Подъём ног в висе', m: 'Пресс', cue: 'Поднимай без раскачки, опускай медленно. Тяжело — сгибай колени', sets: 3, v: 'side' },
    { id: 'kbswing', kit: 'kb', n: 'Махи гирей', m: 'Ягодицы и спина', cue: 'Таз назад, спина прямая. Гирю выталкивают бёдра, руки только держат', sets: 3, v: 'side' },
    { id: 'kbsnatch', kit: 'kb', n: 'Рывок гири', m: 'Всё тело', cue: 'Одним движением снизу наверх, гиря идёт близко к телу. Потом другая рука', sets: 3, v: 'side' },
    { id: 'kbpress', kit: 'kb', n: 'Жим гири стоя', m: 'Плечи', cue: 'Гиря лежит на предплечье, пресс напряжён. Потом другая рука', sets: 3, v: 'side' },
    { id: 'kbrow', kit: 'kb', n: 'Тяга гири одной рукой', m: 'Спина', cue: 'Колено и рука на скамье, локоть вдоль тела', sets: 3, v: 'side' },
    { id: 'kbsquat', kit: 'kb', n: 'Приседания с гирей', m: 'Ноги', cue: 'Гиря у груди, спина прямая, пятки на полу', sets: 3, v: 'side' },
    { id: 'kbfloor', kit: 'kb', n: 'Жим гири лёжа на полу', m: 'Грудь', cue: 'Колени согнуты. Опускай, пока локоть не коснётся пола', sets: 3, v: 'side' },
    { id: 'kbcurl', kit: 'kb', n: 'Подъём гири на бицепс', m: 'Бицепс', cue: 'Держи гирю двумя руками, локти на месте', sets: 3, v: 'side' },
    { id: 'kbohext', kit: 'kb', n: 'Разгибание гири из-за головы', m: 'Трицепс', cue: 'Держи гирю двумя руками, локти смотрят вверх', sets: 3, v: 'side' },
  ];
  const lie = { t: 180, th: 7, sh: 96.5, hd: -13 }, stand = { t: -90, th: 92, sh: 99, th2: 82, sh2: 93 }, sit = { th: 3, sh: 96.5 };
  // A — начало, B — конец, M — середина, если движение не по прямой. under/over — снаряды под фигурой и над ней.
  // sc, ox, oy — крупнее и сдвиг; pic — кадр для картинки в списке
  // Кисть стоит на месте, локоть находится сам (в объёме): от плеча S до кисти H, z — насколько кисть ближе к зрителю,
  // pole — куда смотрит локоть [вправо, вниз, к зрителю], a и b — длины плеча и предплечья
  function reach(S, H, z, a, b, pole) {
    const D = [H[0] - S[0], H[1] - S[1], z], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], d0 = Math.sqrt(dot(D, D)), g = D.map(v => v / d0), d = Math.min(d0, (a + b) * 0.998);
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), c = dot(pole, g), q = pole.map((v, i) => v - g[i] * c), m = Math.sqrt(dot(q, q));
    const E = [S[0] + g[0] * x + q[0] / m * h, S[1] + g[1] * x + q[1] / m * h];
    return { ua: angOf(S, E), fa: angOf(E, H), s: { ua: len(S, E) / a, fa: len(E, H) / b } };
  }
  // Подтягивание, вид спереди: w — полширины хвата, out — насколько локти в стороны; k=0 — вис, 1 — подбородок над перекладиной
  const BAR = 24, UF = len(FS, FE) / KF, FF = len(FE, FG) / KF, S0 = [100 + (FS[0] - CX) / KF, FLOOR + (FS[1] - 1232) / KF];
  const pull = (w, out, flip) => k => { const H = [100 + w, BAR], low = BAR + Math.sqrt((UF + FF) ** 2 * 0.98 - (H[0] - S0[0]) ** 2), y = mix(low, BAR + 8.5, k);
    return { ...reach([S0[0], y], H, 14 * ss(k * 1.3), UF, FF, [out, 1, 0.25]), dy: y - S0[1], up: 2, flip }; };
  const bar = J => { const [a, b] = [J.haL[0], J.ha[0]], g = 3.1; return [[32, a - g], [a + g, b - g], [b + g, 168]].map(([p, q]) => q > p ? ln([p, BAR], [q, BAR], '#262b36', 3.8) + ln([p, BAR - 0.3], [q, BAR - 0.3], C.w, 2.4) : '').join(''); };
  const hang = (w, out, flip) => ({ P: pull(w, out, flip), sc: 1.32, ox: 0, oy: 47, pic: 0.5, under: () => '', over: bar });
  // Брусья, вид сбоку: кисть на брусе, тело опускается и поднимается; t — наклон тела
  const DIP = [100, 86], TR = len(HIP, SH) / K;
  const dip = (t0, t1, out) => ({ P: k0 => { const k = 1 - k0, t = mix(t0, t1, k), S = [DIP[0] + mix(1, 5, k), mix(DIP[1] - (UA + FA) * 0.99, DIP[1] - 23, k)], h = go(S, t + 180, TR);
      return { x: h[0], y: h[1], t, hd: (-90 - t) * 0.6, th: mix(88, 78, k), sh: 170, ft: 112, ...reach(S, DIP, 0, UA, FA, [-1, -0.1, out]) }; }, sc: 1.05, ox: 4, oy: 2, pic: 0.2,
    under: () => [48, 160].map(x => ln([x, DIP[1]], [x, FLOOR], C.eq, 3.4) + ln([x - 9, FLOOR], [x + 9, FLOOR], C.eq, 3.4)).join(''),
    over: () => [[34, DIP[0] - 4], [DIP[0] + 4, 174]].map(([p, q]) => ln([p, DIP[1]], [q, DIP[1]], '#262b36', 4) + ln([p, DIP[1] - 0.3], [q, DIP[1] - 0.3], C.w, 2.6)).join('') });
  // Гиря: ручка в кисти p, шар по направлению a
  const kbH = (p, a) => { const g = `translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(a - 90)})`, d = 'M-3.6 8.5C-6.6 3 -5.2 -1.4 -2.6 -1.4H2.6C5.2 -1.4 6.6 3 3.6 8.5'; return `<g transform="${g}"><path d="${d}" fill="none" stroke="#12151c" stroke-width="3.6"/><path d="${d}" fill="none" stroke="#8b94a5" stroke-width="2.5"/></g>`; };
  const kbB = (p, a) => { const c = go(p, a, 13.2); return circ(c, 7.6, u('pl'), '#8b94a5', 0.8) + circ(c, 3.4, 'none', '#6d7688', 0.6); };
  const KB = f => ({ under: J => kbH(J.ha, f(J.P)), over: J => kbB(J.ha, f(J.P)) }), KBF = KB(P => P.fa);
  // стопа стоит на месте: таз считается от неё по углам ног
  const plant = (ax, P) => { const h = go(go([ax, 143.6], P.sh + 180, SN), P.th + 180, TH); return { ...P, x: h[0], y: h[1] }; };
  const planted = (ax, ...L) => k => { const q = Math.min(k * (L.length - 1), L.length - 1.0001), i = Math.floor(q); return plant(ax, lerpPose(L[i], L[i + 1], q - i)); };
  const low = { t: -22, th: 74, sh: 107, ua: 112, fa: 116, hd: -14 }, tall = { t: -90, th: 91, sh: 97 };
  const POSE = {
    puwide: hang(40, 2), pumid: hang(25, 1.1), puclose: hang(8, 0.95), purev: hang(16, 0.7, 1), purevclose: hang(7, 0.8, 1),
    dipchest: dip(-80, -58, 0.7), diptri: dip(-90, -84, 0.15),
    hangraise: { A: { x: 92, y: 100, t: -90, ua: -89, fa: -90, th: 91, sh: 96, ft: 30 }, B: { x: 92, y: 100, t: -96, ua: -83, fa: -88, th: -4, sh: 3, ft: -60, hd: 6 }, pic: 0.75, sc: 0.82, ox: -8, oy: -3,
      under: J => ln([J.ha[0], -30], J.ha, C.eq, 3.4), over: J => circ(J.ha, 3, u('st'), '#2b303a', 0.7) },
    kbswing: { P: planted(84, low, { ...tall, ua: -2, fa: -3 }), pic: 0.12, ...KBF },
    kbsnatch: { P: planted(84, { ...low, ka: 116, ua2: 170, fa2: 160 }, { ...tall, t: -84, ua: 12, fa: -40, ka: -20, ua2: 110, fa2: 95 }, { ...tall, ua: -86, fa: -90, ka: -245, ua2: 98, fa2: 84 }), pic: 1, sc: 0.84, ...KB(P => P.ka) },
    kbpress: { A: { ...stand, x: 92, y: 82.7, ua: 62, fa: -78, ua2: 98, fa2: 84 }, M: { ...stand, x: 92, y: 82.7, ua: -10, fa: -86, s: { ua: 0.8 }, ua2: 98, fa2: 84 }, B: { ...stand, x: 92, y: 82.7, ua: -84, fa: -90, ua2: 98, fa2: 84 }, pic: 0.15, sc: 0.84, ...KB(() => 118) },
    kbsquat: { P: planted(88, { ...tall, ua: 74, fa: -62 }, { t: -66, th: 4, sh: 118, ua: 62, fa: -58, hd: -8 }), pic: 0.75, ...KB(() => 82) },
    kbfloor: { A: { x: 112, y: 141, t: 180, hd: -8, th: -48, sh: 55, ua: 6, fa: -90, s: { ua: 0.7 }, ua2: 8, fa2: 12 }, B: { x: 112, y: 141, t: 180, hd: -8, th: -48, sh: 55, ua: -84, fa: -90, ua2: 8, fa2: 12 }, pic: 0.6, sc: 1.4, ox: -4, ...KB(() => 128) },
    kbcurl: { A: { ...stand, x: 92, y: 82.7, ua: 90, fa: 82 }, B: { ...stand, x: 92, y: 82.7, ua: 84, fa: -52 }, pic: 0.5, ...KBF },
    kbohext: { A: { ...sit, x: 92, y: 111, t: -90, ua: -97, fa: 118 }, B: { ...sit, x: 92, y: 111, t: -90, ua: -94, fa: 268 }, pic: 0.3, sc: 0.96, under: J => G.bench(58, 122, 120.6) + kbH(J.ha, J.P.fa), over: J => kbB(J.ha, J.P.fa) },
    bench: { A: { ...lie, x: 128, y: 109, ua: 28, fa: -91, fl: 0.6, s: { fa: 0.95 } }, B: { ...lie, x: 128, y: 109, ua: -84, fa: -91, fl: 0.6 }, pic: 0,
      sc: 1.28, ox: -19, under: J => G.bench(46, 142, 119.6) + G.plate(J.ha), over: J => G.knob(J.ha) },
    incline: { A: { x: 112, y: 108, t: -130, th: 9, sh: 96.5, ua: 76, fa: -90, fl: 0.6, s: { fa: 0.95 } }, B: { x: 112, y: 108, t: -130, th: 9, sh: 96.5, ua: -72, fa: -88, fl: 0.6 }, pic: 0,
      sc: 1.15, ox: 0, under: () => { const b = go([112, 108], 140, 14), a = go(b, -130, -2), c = go(b, -130, 66); return ln([98, 125], [98, FLOOR], C.eq, 4) + ln([84, FLOOR], [128, FLOOR], C.eq, 3) + ln(a, c, '#737d8f', 8) + ln(a, c, '#343b48', 6.8) + pad(94, 134, 118); },
      over: J => G.hex(J.ha) },
    pecdeck: { A: { ua: 0, fa: -90, up: 1 }, B: { ua: 0, fa: -91, up: 1, s: { ua: -0.1 } }, sc: 2.05, oy: 141, pic: 0.25,
      under: J => ln([56, 26], [144, 26], C.eq, 2) + pad(85, 115, 30, 100), over: J => [J.ha, J.haL].map((h, i) => { const x = h[0] + (i ? 5.2 : -5.2); return ln([x, h[1] + 16], [x, h[1] + 3], '#737d8f', 3.6) + ln([x, h[1] + 16], [x, h[1] + 3], '#343b48', 2.9); }).join('') },
    dbpress: { A: { ...sit, x: 92, y: 111, t: -92, ua: 72, fa: -90, s: { ua: 0.6 } }, M: { ...sit, x: 92, y: 111, t: -92, ua: -8, fa: -89, s: { ua: 0.42 } }, B: { ...sit, x: 92, y: 111, t: -92, ua: -84, fa: -89 }, pic: 0.25,
      under: () => ln([79, 118], [77, 62], '#737d8f', 6) + ln([79, 118], [77, 62], '#343b48', 5) + G.seat(74, 116, 120.6), over: J => G.hex(J.ha) },
    lateral: { A: { ua: 78, fa: 79 }, B: { ua: -1, fa: 5 }, under: () => '', over: J => G.hex(J.ha) + G.hex(J.haL) },
    pushdown: { A: { ...stand, x: 86, y: 82.7, t: -84, ua: 92, fa: -28 }, B: { ...stand, x: 86, y: 82.7, t: -84, ua: 92, fa: 84 },
      under: J => G.post(152) + ln([152, 7], [122, 7], C.eq, 4) + G.cable([120, 9], J.ha), over: J => ln([J.ha[0] - 1.5, J.ha[1] - 5], [J.ha[0] + 1.5, J.ha[1] + 5], C.w, 2.6) },
    ohext: { A: { ...sit, x: 92, y: 111, t: -90, ua: -97, fa: 118 }, B: { ...sit, x: 92, y: 111, t: -90, ua: -94, fa: 268 }, pic: 0.3, under: () => G.bench(58, 122, 120.6), over: J => G.db(J.ha, J.P.fa) },
    pulldown: { A: { ...sit, x: 88, y: 111, t: -97, ua: -70, fa: -80 }, M: { ...sit, x: 88, y: 111, t: -100, ua: -20, fa: -78, s: { ua: 0.45 } }, B: { ...sit, x: 88, y: 111, t: -104, ua: 108, fa: -62, s: { ua: 0.8 } }, pic: 0,
      under: J => G.post(166) + ln([166, 7], [106, 7], C.eq, 4) + G.cable([104, 9], J.ha) + G.seat(66, 108, 120.6) + ln([166, 100], [114, 100], C.eq, 3), over: J => pad(98, 116, 96.5, 8) + ln([J.ha[0] - 5, J.ha[1]], [J.ha[0] + 5, J.ha[1]], C.w, 2.6) },
    bbrow: { A: { x: 72, y: 84.8, t: -20, th: 75, sh: 105, ua: 90, fa: 90, hd: -14 }, B: { x: 72, y: 84.8, t: -20, th: 75, sh: 105, ua: 200, fa: 88, hd: -14 }, pic: 0.5, sc: 1.3, ox: 8, under: J => G.plate(J.ha), over: J => G.knob(J.ha) },
    dbrow: { A: { x: 66, y: 84, t: -12, th: 74, sh: 101, ua: 90, fa: 90, ua2: 86, fa2: 84, th2: 88, sh2: 178, ft2: 125, hd: -12 }, B: { x: 66, y: 84, t: -12, th: 74, sh: 101, ua: 204, fa: 90, ua2: 86, fa2: 84, th2: 88, sh2: 178, ft2: 125, hd: -12 }, pic: 0,
      sc: 1.3, ox: 28, under: () => G.bench(26, 128, 119.5), over: J => G.hex(J.ha) },
    pullover: { A: { ...lie, x: 128, y: 109, ua: -168, fa: -182 }, B: { ...lie, x: 128, y: 109, ua: -84, fa: -96 }, pic: 0, sc: 1.18, ox: -7, under: () => G.bench(46, 142, 119.6), over: J => G.db(J.ha, J.P.fa) },
    curl: { A: { ...stand, x: 92, y: 82.7, ua: 90, fa: 82 }, B: { ...stand, x: 92, y: 82.7, ua: 84, fa: -52 }, pic: 0.5, under: J => G.plate(J.ha), over: J => G.knob(J.ha) },
    hammer: { A: { ...stand, x: 92, y: 82.7, ua: 90, fa: 82 }, B: { ...stand, x: 92, y: 82.7, ua: 84, fa: -52 }, pic: 0.5, under: () => '', over: J => G.db(J.ha, J.P.fa - 90) },
    crunch: { A: { x: 110, y: 141, t: 180, th: -48, sh: 55, ua: -55, fa: 172, s: { ua: 0.6, fa: 0.85 } }, B: { x: 110, y: 141, t: 180, th: -48, sh: 55, ua: -17, fa: 210, bend: 38, hd: 8, s: { ua: 0.6, fa: 0.85 } }, sc: 1.45, ox: 0, under: () => '', over: () => '' },
    legraise: { A: { x: 92, y: 109, t: 180, hd: -13, th: 0, sh: 8, ft: -70, ua: 10, fa: 14 }, B: { x: 92, y: 109, t: 180, hd: -13, th: -82, sh: -74, ft: -152, ua: 10, fa: 14 }, pic: 0.6, sc: 1.22, ox: 12, under: () => G.bench(12, 106, 119.6), over: () => '' },
    closegrip: { A: { ...lie, x: 128, y: 109, ua: 34, fa: -93 }, B: { ...lie, x: 128, y: 109, ua: -84, fa: -91 }, pic: 0.3, sc: 1.28, ox: -19, under: J => G.bench(46, 142, 119.6) + G.plate(J.ha), over: J => G.knob(J.ha) },
    skull: { A: { ...lie, x: 128, y: 109, ua: -98, fa: -198 }, B: { ...lie, x: 128, y: 109, ua: -98, fa: -100 }, pic: 0.2, sc: 1.28, ox: -19, under: J => G.bench(46, 142, 119.6) + G.plate(J.ha), over: J => G.knob(J.ha) },
    ohp: { A: { ...stand, x: 95, y: 82.7, ua: 52, fa: -90, s: { ua: 0.9 } }, M: { ...stand, x: 95, y: 82.7, ua: -12, fa: -90, s: { ua: 0.75 } }, B: { ...stand, x: 95, y: 82.7, ua: -84, fa: -92 }, pic: 0.1, sc: 0.8, under: J => G.plate(J.ha), over: J => G.knob(J.ha) },
    rgpulldown: { A: { ...sit, x: 88, y: 111, t: -97, ua: -70, fa: -80 }, B: { ...sit, x: 88, y: 111, t: -102, ua: 112, fa: -66 }, pic: 0.55,
      under: J => G.post(166) + ln([166, 7], [106, 7], C.eq, 4) + G.cable([104, 9], J.ha) + G.seat(66, 108, 120.6) + ln([166, 100], [114, 100], C.eq, 3), over: J => pad(98, 116, 96.5, 8) + ln([J.ha[0] - 5, J.ha[1]], [J.ha[0] + 5, J.ha[1]], C.w, 2.6) },
  };
  POSE.kbrow = { ...POSE.dbrow, under: J => G.bench(26, 128, 119.5) + kbH(J.ha, 90), over: J => kbB(J.ha, 90) };
  for (const e of EX) Object.assign(e, POSE[e.id]);

  // какие мышцы работают: ! — основная (ярко), без знака — помогает (бледнее)
  const MUS = {
    puwide: ['lats!', 'back', 'biceps'], pumid: ['lats!', 'back', 'biceps'], puclose: ['lats!', 'biceps'], purev: ['lats!', 'biceps!'], purevclose: ['biceps!', 'lats!'],
    dipchest: ['chest!', 'triceps', 'delts'], diptri: ['triceps!', 'chest', 'delts'], hangraise: ['abs!'],
    kbswing: ['glutes!', 'hams!', 'back'], kbsnatch: ['delts!', 'back!', 'glutes', 'hams'], kbpress: ['delts!', 'triceps'], kbrow: ['lats!', 'back!', 'biceps'],
    kbsquat: ['quads!', 'glutes!', 'abs'], kbfloor: ['chest!', 'triceps', 'delts'], kbcurl: ['biceps!', 'forearm'], kbohext: ['triceps!'],
    bench: ['chest!', 'delts', 'triceps'], incline: ['chest!', 'delts', 'triceps'], pecdeck: ['chest!', 'delts'],
    dbpress: ['delts!', 'triceps'], lateral: ['delts!', 'back'], ohp: ['delts!', 'triceps'],
    pushdown: ['triceps!'], ohext: ['triceps!'], closegrip: ['triceps!', 'chest'], skull: ['triceps!'],
    pulldown: ['lats!', 'biceps', 'back'], rgpulldown: ['lats!', 'biceps!'], bbrow: ['back!', 'lats!', 'biceps'],
    dbrow: ['lats!', 'back!', 'biceps'], pullover: ['lats!', 'chest', 'triceps'],
    curl: ['biceps!', 'forearm'], hammer: ['biceps!', 'forearm!'], crunch: ['abs!'], legraise: ['abs!'],
  };
  const musOf = id => (MUS[id] || []).map(q => ({ id: q.replace('!', ''), w: q.endsWith('!') }));
  function lerpPose(A, B, k) {
    const P = {};
    for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) if (key !== 's') { const d = key === 'fl' ? 1 : 0; P[key] = mix(A[key] ?? d, B[key] ?? d, k); }
    const a = A.s || {}, b = B.s || {}; P.s = {};
    for (const key of ['ua', 'fa']) P.s[key] = mix(a[key] ?? 1, b[key] ?? 1, k);
    return P;
  }
  const pose = (ex, k) => ex.P ? ex.P(k) : ex.M ? (k < 0.5 ? lerpPose(ex.A, ex.M, k * 2) : lerpPose(ex.M, ex.B, k * 2 - 1)) : lerpPose(ex.A, ex.B, k);

  // ---------- рисование ----------
  // Холст один на всё приложение: переезжает в открытое упражнение.
  let cv = null, gl = null, pr, buf, tMan, tMask, maskFor = '', img = null, loc = {};
  const N = 14, FINE = 6, mesh = {};
  function init() {
    cv = document.createElement('canvas'); cv.className = 'figcv';
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; });
    cv.addEventListener('webglcontextrestored', () => { maskFor = ''; if (img && img.complete) setup(); });
    img = new Image(); img.onload = setup; img.src = 'man.webp';
  }
  function setup() {
    gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) return;
    const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p,q;uniform vec3 v;varying vec2 t;void main(){t=q;vec2 s=vec2(100.+(p.x-100.)*v.x+v.y,152.+(p.y-152.)*v.x+v.z);gl_Position=vec4(s.x/100.-1.,1.-s.y/80.,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 t;uniform sampler2D a,m;uniform float d;void main(){vec4 c=texture2D(a,t);vec2 w=texture2D(m,t).rg;float g=c.a>0.?c.r/c.a:0.;vec3 b=vec3(g*.97+.02,g*.945+.02,g*.915+.025);vec3 o=clamp(vec3(.25+g*.8,.02+g*.6,g*.24),0.,1.);vec3 h=clamp(vec3(.12+g*.9,.03+g*.76,.02+g*.55),0.,1.);b=mix(mix(b,h,w.g),o,w.r)*d;gl_FragColor=vec4(b*c.a,c.a);}'));
    gl.linkProgram(pr); gl.useProgram(pr);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    ['p', 'q'].forEach((n, i) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, i * 8); });
    for (const n of ['v', 'd', 'a', 'm']) loc[n] = gl.getUniformLocation(pr, n);
    const tex = unit => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    tMan = tex(0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    tMask = tex(1); gl.uniform1i(loc.a, 0); gl.uniform1i(loc.m, 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0); maskFor = '';
  }
  // какие места подкрасить: маленькая картинка в раскладке листа, растягивается — края выходят мягкими
  function mask(ex) {
    const q = 0.25, c = document.createElement('canvas'), W = MAN.size[0], H = MAN.size[1]; c.width = Math.ceil(W * q); c.height = Math.ceil(H * q);
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter';
    for (const m of musOf(ex.id)) for (const [n, poly] of Object.entries(AREA[m.id] || {})) {
      const { b, a } = MAN.parts[n], sx = a[2] / (b[2] - b[0]), sy = a[3] / (b[3] - b[1]);
      for (const p of n === 'fbody' ? [poly, poly.map(v => [2 * CX - v[0], v[1]])] : [poly]) {
        x.save(); x.beginPath(); x.rect(a[0] * q, a[1] * q, a[2] * q, a[3] * q); x.clip(); x.beginPath();
        p.forEach(v => x.lineTo((a[0] + (v[0] - b[0]) * sx) * q, (a[1] + (v[1] - b[1]) * sy) * q)); x.closePath(); x.fillStyle = m.w ? '#f00' : '#0b0'; x.fill(); x.restore();
      }
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tMask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); maskFor = ex.id;
  }
  // сетка части: точки рисунка, места на листе, порядок треугольников
  function grid(n) {
    if (mesh[n]) return mesh[n];
    const { b, a } = MAN.parts[n], st = /arm/.test(n) ? FINE : N, nx = Math.ceil((b[2] - b[0]) / st), ny = Math.ceil((b[3] - b[1]) / st), P = [], T = [], I = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u1 = i / nx, v1 = j / ny; P.push([mix(b[0], b[2], u1), mix(b[1], b[3], v1)]); T.push([(a[0] + a[2] * u1) / MAN.size[0], (a[1] + a[3] * v1) / MAN.size[1]]); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = j * (nx + 1) + i; I.push(o, o + 1, o + nx + 1, o + 1, o + nx + 2, o + nx + 1); }
    // у руки верх плеча рисуется последним и лежит поверх неё
    if (st === FINE) { const O = (n === 'arm' ? SIDE : FRONT).O, t = []; for (let i = 0; i < I.length; i += 3) t.push([near(P[I[i]], O), I.slice(i, i + 3)]); I.splice(0, I.length, ...t.sort((x, y) => y[0] - x[0]).flatMap(q => q[1])); }
    return mesh[n] = { P, T, I, V: new Float32Array(I.length * 4) };
  }
  // рисует кадр; возвращает false, если рисовать нечем (тогда видна готовая картинка)
  function draw(ex, k) {
    if (!gl) return false;
    if (maskFor !== ex.id) mask(ex);
    gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(loc.v, ex.sc || 1, ex.ox || 0, ex.oy || 0);
    for (const [n, f, d] of parts(ex, pose(ex, k))[0]) {
      const g = grid(n), Q = g.P.map(f), V = g.V;
      for (let i = 0, o = 0; i < g.I.length; i++) { const j = g.I[i]; V[o++] = Q[j][0]; V[o++] = Q[j][1]; V[o++] = g.T[j][0]; V[o++] = g.T[j][1]; }
      gl.uniform1f(loc.d, d); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, g.I.length);
    }
    return true;
  }
  const wrap = (ex, s) => `<g transform="translate(${100 + (ex.ox || 0)} ${FLOOR + (ex.oy || 0)}) scale(${ex.sc || 1}) translate(-100 -${FLOOR})">${s}</g>`;
  function gear(ex, k) { const J = parts(ex, pose(ex, k))[1]; return [DEFS + (ex.oy ? '' : G.floor) + wrap(ex, ex.under(J)), DEFS + wrap(ex, ex.over(J))]; }

  // готовая картинка упражнения — для списков, отчёта и запасного показа
  const pic = id => (typeof PICS !== 'undefined' && PICS[id]) || '';
  // живой рисунок в блоке el; возвращает функцию «покажи момент k»
  function mount(el, ex) {
    if (!cv) init();
    el.innerHTML = `<img alt="" src="${pic(ex.id)}"><svg viewBox="0 0 200 160"></svg><svg viewBox="0 0 200 160"></svg>`;
    const [im, a, b] = el.children; let live = false;
    return k => {
      if (!gl || !el.isConnected) { if (live && !gl) { live = false; im.style.display = ''; a.innerHTML = b.innerHTML = ''; } return; }
      if (cv.parentNode !== el) el.insertBefore(cv, b);
      const w = Math.round(el.clientWidth * Math.min(3, devicePixelRatio || 1)), h = Math.round(w * 0.8);
      if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; }
      if (!draw(ex, k)) return;
      const [u1, o1] = gear(ex, k); a.innerHTML = u1; b.innerHTML = o1;
      if (!live) { live = true; im.style.display = 'none'; }
    };
  }
  return { EX, mount, pic, gear, draw, ready: () => !!gl };
})();
