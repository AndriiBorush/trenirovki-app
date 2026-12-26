// Рисунки упражнений: одна фигура, позы задаются углами суставов.
// Поле рисунка 200×160, пол на y=152. Угол 0 — вправо, 90 — вниз, -90 — вверх.
const FIG = (() => {
  const L = { T: 46, UA: 27, FA: 25, TH: 38, SH: 36 };
  const C = { near: '#e9ebf0', far: '#6f7684', eq: '#5d6677', eqFill: '#2c323e', w: '#a3abba', wFill: '#343b48', hl: '#f0a35e' };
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
    bench: (x1, x2, top) => `<rect x="${x1}" y="${top}" width="${x2 - x1}" height="7" rx="3" fill="${u('pad')}" stroke="${OUT}" stroke-width="1"/>` +
      ln([x1 + 8, top + 7], [x1 + 8, FLOOR], C.eq, 3) + ln([x2 - 8, top + 7], [x2 - 8, FLOOR], C.eq, 3),
    plate: (p, r = 12) => circ(p, r + 1, u('pl'), OUT, 1) + circ(p, r - 1.6, 'none', '#6d7688', 1) + circ(p, r * 0.5, 'none', '#59616f', 0.9) + circ(p, 3, u('st'), OUT, 0.6),
    db: p => circ(p, 8, u('pl'), OUT, 1) + circ(p, 6.2, 'none', '#7b8597', 1) + circ(p, 2.4, u('st')),
    dbFront: p => `<rect x="${f1(p[0] - 9)}" y="${f1(p[1] - 1.6)}" width="18" height="3.2" fill="${u('st')}"/>` + [-12.5, 6.5].map(d => `<rect x="${f1(p[0] + d)}" y="${f1(p[1] - 6.5)}" width="6" height="13" rx="2" fill="${u('pl')}" stroke="#7b8597" stroke-width=".9"/>`).join(''),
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
  // Фигура спереди
  function front(P) {
    const x = P.x, y = P.y, S = P.s || {};
    const sy = y - L.T;
    const shR = [x + 14, sy + 3], shL = [x - 14, sy + 3];
    const head = [x, sy - 16];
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
  // ---------- фигура v13: атлет в шортах и кроссовках ----------
  // Каждая часть тела — гладкий контур по «профилю» ширины вдоль кости. Сначала тёмный контур под всей группой, потом заливки: суставы сливаются без швов.
  // Номер рисунка в именах градиентов: на экране много рисунков сразу, имена не должны совпадать.
  let uid = 0, defs = '';
  const OUT = '#12151c', LINE = '#857b7b', HAIR = '#2a2523', SHORT = '#2f4163', SHORT2 = '#1d2a44';
  const u = n => `url(#f${uid}${n})`;
  const stops = l => l.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const baseDefs = () => {
    const lin = (n, l) => `<linearGradient id="f${uid}${n}" x1="0" y1="0" x2="0" y2="1">${stops(l)}</linearGradient>`;
    const rad = (n, l) => `<radialGradient id="f${uid}${n}" cx=".4" cy=".32" r=".8">${stops(l)}</radialGradient>`;
    return rad('m1', [[0, '#ffc27a'], [0.5, '#ff8a2e'], [1, '#d4540d']]) + rad('m2', [[0, '#ffdcb8'], [1, '#eba56c']]) +
      rad('hd', [[0, '#f8f1ec'], [0.6, '#e2d8d2'], [1, '#a89e9b']]) + rad('hr', [[0, '#5b4f48'], [1, HAIR]]) + rad('pl', [[0, '#4b5261'], [0.7, '#2b303b'], [1, '#1b1f27']]) +
      lin('pad', [[0, '#5a6375'], [0.35, '#3a4150'], [1, '#20242e']]) + lin('st', [[0, '#e8ecf3'], [0.5, '#9aa3b3'], [1, '#5a6272']]);
  };
  const edge = (Ap, Bp, nA, prof, k, off) => {
    let i = 0;
    while (i < prof.length - 2 && k > prof[i + 1][0]) i++;
    const [k1, a1, b1] = prof[i], [k2, a2, b2] = prof[i + 1];
    let t = Math.max(0, Math.min(1, (k - k1) / (k2 - k1 || 1)));
    t = t * t * (3 - 2 * t);
    const n = dir(nA), ax = lerpPt(Ap, Bp, k), d = off >= 0 ? off * mix(a1, a2, t) : off * mix(b1, b2, t);
    return [ax[0] + n[0] * d, ax[1] + n[1] * d];
  };
  function smooth(pts, closed = true) {
    const n = pts.length;
    if (n < 2) return '';
    const P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  // участок части тела; pin — концы сходятся на нет, как у настоящей мышцы
  function region(T, k1, k2, o1, o2, steps = 7, pin = false) {
    const out = [], back = [], om = (o1 + o2) / 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, k = mix(k1, k2, t), w = pin ? Math.pow(Math.sin(Math.PI * mix(0.06, 0.94, t)), 0.55) : 1;
      out.push(edge(...T, k, om + (o2 - om) * w)); back.push(edge(...T, k, om + (o1 - om) * w));
    }
    return smooth(out.concat(back.reverse()));
  }
  // ткань: ровные края без завитков на углах
  const cloth = (T, k1, k2, w, steps = 6) => {
    const side = o => Array.from({ length: steps + 1 }, (_, i) => edge(...T, mix(k1, k2, i / steps), o * w));
    return smooth(side(1), false) + smooth(side(-1).reverse(), false).replace('M', 'L') + 'Z';
  };
  const seam = (T, k1, k2, off, off2 = off, steps = 4) => smooth(Array.from({ length: steps + 1 }, (_, i) => edge(...T, mix(k1, k2, i / steps), mix(off, off2, i / steps))), false);
  const fillP = (d, c, op = 1) => d ? `<path d="${d}" fill="${c}"${op < 1 ? ` fill-opacity="${op}"` : ''}/>` : '';
  const lineP = (d, c = LINE, w = 0.8, op = 0.75) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const ell = (p, rx, ry, rot, fill, stroke = 'none', w = 0) => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${rx}" ry="${ry}" transform="rotate(${f1(rot)} ${f1(p[0])} ${f1(p[1])})" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  // [доля длины, ширина спереди, ширина сзади]
  const PR = {
    torso: [[0, 8, 10], [0.14, 8.2, 9.6], [0.36, 7.4, 7], [0.6, 9.4, 8.8], [0.8, 11.4, 10.2], [0.94, 8.6, 9.6], [1, 5.5, 7]],
    uarm: [[0, 5.4, 5.8], [0.2, 5.4, 6.4], [0.48, 6, 6.6], [0.8, 4.4, 4.7], [1, 3.9, 4.1]],
    farm: [[0, 3.9, 4.1], [0.22, 5.1, 4.7], [0.5, 4.2, 3.9], [0.85, 2.7, 2.7], [1, 2.5, 2.5]],
    thigh: [[0, 8.6, 9.6], [0.25, 9.2, 8.8], [0.6, 7.8, 7], [0.9, 5.7, 5.4], [1, 5.4, 5.2]],
    short: [[0, 9.4, 9.8], [0.5, 9.8, 9.6], [1, 9.4, 9]],
    shin: [[0, 5.2, 5], [0.2, 4.6, 6.4], [0.38, 4.2, 6.8], [0.7, 3.3, 4.2], [1, 2.8, 3.1]],
    neck: [[0, 5, 5.6], [0.5, 4, 4.6], [1, 3.8, 4.4]],
  };
  // свет сверху слева: ось градиента поперёк кости, поэтому часть тела выглядит круглой
  let gi = 0;
  function shade(T, w, dark, col) {
    const [a, b, nA] = T, m = lerpPt(a, b, 0.5), n = dir(nA), lit = n[0] * -0.45 + n[1] * -0.89, c = 0.5 + 0.24 * lit;
    const id = `f${uid}g${gi++}`, s = col || (dark ? ['#3b4250', '#596273', '#333947'] : ['#a59c9a', '#f3ebe6', '#978e8d']);
    defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(m[0] - n[0] * w)}" y1="${f1(m[1] - n[1] * w)}" x2="${f1(m[0] + n[0] * w)}" y2="${f1(m[1] + n[1] * w)}">${stops([[0, s[0]], [f1(c * 10) / 10, s[1]], [1, s[2]]])}</linearGradient>`;
    return `url(#${id})`;
  }
  // группа частей: [контур, заливка]
  const group = parts => `<path d="${parts.map(p => p[0]).join('')}" fill="${OUT}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>` + parts.map(p => fillP(p[0], p[1])).join('');
  const disc = (p, r) => `M${f1(p[0] - r)} ${f1(p[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const local = (o, up, fr, pts) => { const a = dir(up), b = dir(fr); return smooth(pts.map(([x, y]) => [o[0] + b[0] * x + a[0] * y, o[1] + b[1] * x + a[1] * y])); };
  const limb = (a, b, f, pr) => [a, b, ang(a, b) - 90 * f, PR[pr]];
  // мышца с волокнами
  function muscle(T, m, k1, k2, o1, o2) {
    let s = fillP(region(T, k1, k2, o1, o2, 8, true), u(m.w ? 'm1' : 'm2'), m.w ? 1 : 0.8);
    for (const t of [0.3, 0.5, 0.7]) s += lineP(seam(T, mix(k1, k2, 0.14), mix(k1, k2, 0.86), mix(o1, o2, t)), m.w ? '#9c3a05' : '#b06a35', 0.5, 0.45);
    return s;
  }
  function shoe(an, a, f, far) {
    const up = a - 90 * f;
    const top = [[-4.6, 0.6], [-4.8, 4], [-3.4, 7.2], [2.6, 7.2], [5.4, 4.8], [9.4, 3.6], [11.4, 1.8], [10.8, 0.4]];
    const sole = [[-5, -0.8], [-5, 1.4], [3, 1.6], [11.6, 1.5], [11.2, -0.8], [3, -1]];
    return group([[local(an, up, a, top), far ? '#454c5b' : '#cfd5df'], [local(an, up, a, sole), far ? '#2f3541' : '#f0a35e']]) + (far ? '' : lineP(local(an, up, a, [[1.8, 6], [4.6, 4.2], [4.7, 4.1]]), '#6f7888', 0.7));
  }
  function legSide(hip, kn, an, ft, f, far) {
    const T = limb(hip, kn, f, 'thigh'), H = limb(kn, an, f, 'shin'), ts = shade(T, 9, far), hs = shade(H, 6.5, far);
    let s = shoe(an, ang(an, ft), f, far) + group([[region(H, 0, 0.93, -1, 1, 8), hs], [disc(kn, 5.1), ts], [region(T, 0, 1, -1, 1, 8), ts]]);
    if (!far) s += lineP(seam(H, 0.1, 0.62, -0.25, -0.55)) + lineP(seam(T, 0.52, 0.9, 0.3, 0.55)) + lineP(seam(T, 0.93, 1.04, 0.75, 0.3, 3));
    return s;
  }
  function shortsSide(hip, kn, f, far) {
    const T = [hip, lerpPt(hip, kn, 0.52), ang(hip, kn) - 90 * f, PR.short];
    const c = shade(T, 10, false, far ? ['#141d30', '#22304c', '#131b2c'] : [SHORT2, '#4a6392', SHORT2]);
    return [[disc(hip, 9.4), c], [cloth(T, 0, 1, 1), c]];
  }
  function armSide(sh, el, ha, f, far, mus) {
    const U = limb(sh, el, f, 'uarm'), F = limb(el, ha, f, 'farm'), us = shade(U, 6.5, far), fs = shade(F, 5, far), hd = ang(el, ha);
    let s = group([[region(F, 0, 1, -1, 1, 8), fs], [disc(el, 3.9), us], [disc(sh, 5.6), us], [region(U, 0, 1, -1, 1, 8), us], [local(ha, hd, hd - 90 * f, [[-3.2, -1.5], [-3.7, 2], [-2.4, 5], [1.6, 5.2], [3.8, 3], [3.4, -0.5]]), far ? '#4a5160' : u('hd')]]);
    if (far) return s;
    const g = id => mus.find(m => m.id === id);
    if (g('biceps')) s += muscle(U, g('biceps'), 0.2, 0.96, 0.02, 0.92);
    if (g('triceps')) s += muscle(U, g('triceps'), 0.12, 0.92, -0.94, -0.06);
    if (g('forearm')) s += muscle(F, g('forearm'), 0.02, 0.72, -0.85, 0.85);
    s += lineP(seam(U, 0.32, 0.9, 0)) + (g('forearm') ? '' : lineP(seam(F, 0.12, 0.6, 0.25, -0.2)));
    s += lineP(local(ha, hd, hd - 90 * f, [[0.4, 1.4], [3, 2.2], [3.1, 2.3]]), LINE, 0.7);
    // дельта — «шапка» плеча
    const d = g('delts'), cap = region([go(sh, U[2] - 90 * -f, 0), el, U[2], [[0, 6, 6.4], [0.3, 6.6, 7], [0.55, 2.2, 1.6]]], -0.2, 0.54, -1, 1, 7, true);
    s += fillP(cap, d ? u(d.w ? 'm1' : 'm2') : us) + lineP(cap, d ? '#9c3a05' : LINE, 0.7, 0.6);
    return s;
  }
  function headSide(c, up, fr) {
    const L = pts => local(c, up, fr, pts);
    return group([[L([[-5, -6.4], [-7.8, -2], [-8.2, 3], [-5.6, 7.6], [0, 9.6], [5, 8.2], [7, 4.6], [6.9, 2.4], [8.9, -0.9], [7.4, -2], [7.6, -3.6], [6.9, -4.9], [7, -7.2], [4.4, -8.7], [0, -6.6]]), u('hd')],
      [L([[-6, -3.6], [-8.6, -0.5], [-8.9, 3.6], [-6.2, 8.6], [0, 10.8], [5.6, 9.5], [7.5, 5.6], [3.6, 5.8], [1.4, 3.6], [0.7, 0.4], [-1.4, 1.6], [-3, -1.6]]), u('hr')]]) +
      fillP(L([[-1.9, 0.9], [0.1, 0.9], [0.1, -1.4], [-1.2, -2.6], [-2.2, -1]]), '#d0c5bf') + lineP(L([[4.4, 1.6], [5.9, 1.7], [5.9, 1.5]]), '#2a2e38', 1.1, 1) + lineP(L([[5.4, -4], [7, -3.8], [6.9, -4]]), LINE, 0.7, 1);
  }
  function drawSide(J, mus) {
    const { P, f } = J, tn = P.t + 90 * f, T = [J.hip, J.sh, tn, PR.torso], ts = shade(T, 11), hdA = P.t + (P.hd || 0);
    const g = id => mus.find(m => m.id === id);
    let s = armSide(J.sh, J.el2, J.ha2, f, true, mus) + legSide(J.hip, J.kn2, J.an2, J.ft2, f, true) + group(shortsSide(J.hip, J.kn2, f, true));
    // шея, голова, туловище
    const N = [go(J.sh, P.t, -3), go(J.sh, hdA, 9), hdA + 90 * f, PR.neck];
    s += group([[region(N, 0, 1, -1, 1, 5), shade(N, 5)], [region(T, 0, 1, -1, 1, 12), ts]]) + headSide(J.head, hdA, hdA + 90 * f);
    if (g('back')) s += muscle(T, g('back'), 0.56, 1, -0.95, -0.2);
    if (g('lats')) s += muscle(T, g('lats'), 0.26, 0.86, -0.95, -0.1);
    if (g('chest')) s += muscle(T, g('chest'), 0.6, 0.98, 0.12, 0.96);
    if (g('abs')) s += muscle(T, g('abs'), 0.12, 0.62, 0.22, 0.94);
    s += lineP(seam(T, 0.6, 0.68, 0.95, 0.15)) + lineP(seam(T, 0.16, 0.6, 0.4, 0.3));
    for (const k of [0.27, 0.38, 0.49]) s += lineP(seam(T, k, k + 0.02, 0.42, 0.95, 2), LINE, 0.7);
    for (const k of [0.5, 0.57, 0.64]) s += lineP(seam(T, k, k + 0.06, 0.2, -0.22, 2), LINE, 0.7, 0.55);
    s += lineP(seam(T, 0.34, 0.82, -0.3, -0.62));
    // ближняя нога, шорты поверх, рука
    s += legSide(J.hip, J.kn, J.an, J.ft, f, false);
    const W = [J.hip, J.sh, tn, PR.torso.map(([k, a, b]) => [k, a + 0.7, b + 0.7])], sf = shade(W, 11, false, [SHORT2, '#4a6392', SHORT2]);
    s += group([[cloth(W, 0, 0.17, 1, 4), sf], ...shortsSide(J.hip, J.kn, f, false)]) + lineP(seam(W, 0.13, 0.13, -0.95, 0.95), '#f0a35e', 1.3, 0.95);
    return s + armSide(J.sh, J.el, J.ha, f, false, mus);
  }
  function drawFront(J, mus) {
    const { x, y, sy } = J, g = id => mus.find(q => q.id === id), mir = p => p.map(q => [2 * x - q[0], q[1]]);
    const both = (R, m, op = 1) => m ? [R, mir(R)].map(q => fillP(smooth(q), u(m.w ? 'm1' : 'm2'), m.w ? 1 : 0.8 * op)).join('') : '';
    let s = '';
    const seat = (J.P.s || {}).th < 0.8;
    // ноги
    for (const [hp, kn, an, sg] of [[J.hpR, J.knR, J.anR, 1], [J.hpL, J.knL, J.anL, -1]]) {
      const T = limb(hp, kn, sg, 'thigh'), H = limb(kn, an, sg, 'shin');
      if (seat) T[3] = [[0, 7.4, 6.6], [1, 7, 6.4]];
      const ts = shade(T, 8.5), foot = [[an[0] - 4, an[1] - 5], [an[0] + 4, an[1] - 5], [an[0] + 5.4 + sg, an[1] - 0.5], [an[0] + 4 + sg, an[1] + 1], [an[0] - 4 + sg, an[1] + 1], [an[0] - 5.4 + sg, an[1] - 0.5]];
      s += group([[region(H, 0, 0.95, -0.85, 0.9, 8), shade(H, 5.6)], [disc(kn, seat ? 6 : 5), ts], [region(T, 0, 1, -0.9, 0.95, 8), ts], [smooth(foot), '#cfd5df']]);
      s += lineP(`M${f1(an[0] - 4.4 + sg)} ${f1(an[1] + 0.4)}H${f1(an[0] + 4.4 + sg)}`, '#f0a35e', 1.6, 1) + lineP(`M${f1(kn[0] - 3)} ${f1(kn[1] + 1.5)}q3 2.6 6 0`) + (seat ? '' : lineP(seam(T, 0.55, 0.9, -0.2, -0.5)));
    }
    // туловище
    const R = [[x + 5, sy - 6], [x + 13, sy - 2], [x + 17.5, sy + 3.5], [x + 16.4, sy + 13], [x + 13, sy + 25], [x + 10.8, y - 13], [x + 12, y - 4], [x + 11, y + 2]];
    const T = [[x, y], [x, sy], 0, PR.torso];
    s += group([[`M${x - 5.4} ${sy - 2}L${x - 4.4} ${sy - 11}H${x + 4.4}L${x + 5.4} ${sy - 2}Z`, '#bdb3ae'], [smooth(R.concat(mir(R).reverse())), shade(T, 18)]]);
    const pec = [[x + 0.8, sy + 3.4], [x + 8, sy + 0.8], [x + 14.6, sy + 3.6], [x + 15.4, sy + 10], [x + 10, sy + 16.4], [x + 3.4, sy + 16], [x + 0.8, sy + 13]];
    const lat = [[x + 16.2, sy + 11], [x + 14.4, sy + 21], [x + 11.4, sy + 30], [x + 10.4, sy + 22], [x + 12.6, sy + 15]];
    const trap = [[x + 4.4, sy - 7], [x + 14, sy - 1.4], [x + 8, sy + 0.2], [x + 2, sy + 0.8]];
    s += both(trap, g('back')) + both(lat, g('lats')) + both(pec, g('chest'));
    for (const q of [pec, mir(pec)]) s += lineP(smooth(q), g('chest') ? '#9c3a05' : LINE, 0.8, 0.7);
    if (g('chest')) for (const sg of [1, -1]) for (const k of [4, 7.5, 11]) s += lineP(`M${f1(x + 2 * sg)} ${f1(sy + k + 2)}Q${f1(x + 8 * sg)} ${f1(sy + k + 2.6)} ${f1(x + 14 * sg)} ${f1(sy + 5 + k * 0.25)}`, '#9c3a05', 0.5, 0.45);
    // пресс — кубиками
    for (const sg of [1, -1]) for (let i = 0; i < 3; i++) {
      const w = 6.4 - i * 0.4, yy = sy + 18.2 + i * 6, q = `<rect x="${f1(sg > 0 ? x + 0.6 : x - 0.6 - w)}" y="${f1(yy)}" width="${w}" height="5.7" rx="1.5" fill="${g('abs') ? u('m1') : '#fbf6f2'}" fill-opacity="${g('abs') ? 1 : 0.35}" stroke="${LINE}" stroke-width=".55" stroke-opacity=".7"/>`;
      s += q + lineP(`M${f1(x + 12.6 * sg)} ${f1(sy + 18 + i * 4)}l${-3.6 * sg} 2.4`, LINE, 0.7, 0.6);
    }
    // шорты
    const top = y - 6.5, len = seat ? y + 7 : y + 21, lx = x + (seat ? 16 : 17);
    const shp = `M${x - 11.6} ${top}L${x + 11.6} ${top}Q${x + 17} ${y + 1} ${lx} ${len}L${x + 1.4} ${len + 0.8}L${x} ${y + 5}L${x - 1.4} ${len + 0.8}L${2 * x - lx} ${len}Q${x - 17} ${y + 1} ${x - 11.6} ${top}Z`;
    s += group([[shp, shade(T, 15, false, [SHORT2, '#4a6392', SHORT2])]]) + lineP(`M${x - 11.4} ${top + 0.8}H${x + 11.4}`, '#f0a35e', 1.4, 0.95);
    // голова
    const h = J.head, at = p => smooth(p.map(q => [h[0] + q[0], h[1] - q[1]])), sym = p => at(p.concat(p.map(q => [-q[0], q[1]]).reverse()));
    s += group([[disc([h[0] - 7.3, h[1] + 0.8], 1.7) + disc([h[0] + 7.3, h[1] + 0.8], 1.7), '#d3c9c4'], [sym([[2, 9.4], [6, 7], [7.2, 2], [6.4, -4], [3.2, -8.6]]), u('hd')], [at([[-7.6, 1], [-8, 6], [-4.5, 10.4], [1, 11.2], [6, 9.2], [8, 5], [7.5, 1], [6, 4.6], [1.5, 6], [-4, 5], [-6.3, 4]]), u('hr')]]);
    s += lineP(`M${h[0] - 4.2} ${h[1] - 0.8}h2.2M${h[0] + 2} ${h[1] - 0.8}h2.2`, '#2a2e38', 1.2, 1) + lineP(`M${h[0]} ${h[1]}l-.8 2.6h1.4M${h[0] - 2} ${h[1] + 5}q2 .9 4 0`, LINE, 0.7, 1);
    // руки
    for (const [sh, el, ha, sg] of [[J.shR, J.elR, J.haR, 1], [J.shL, J.elL, J.haL, -1]]) {
      const U = limb(sh, el, sg, 'uarm'), F = limb(el, ha, sg, 'farm'), us = shade(U, 6.5), a = ang(el, ha);
      s += group([[region(F, 0, 1, -1, 1, 8), shade(F, 5)], [disc(el, 3.9), us], [disc(sh, 6), us], [region(U, 0, 1, -1, 1, 8), us], [local(ha, a, a - 90, [[-3.7, -1.2], [-4, 2.4], [-2, 5.2], [2, 5.2], [4, 2.4], [3.7, -1.2]]), u('hd')]]);
      if (g('biceps')) s += muscle(U, g('biceps'), 0.26, 0.94, -0.75, 0.4);
      if (g('triceps')) s += muscle(U, g('triceps'), 0.2, 0.94, 0.15, 0.95);
      if (g('forearm')) s += muscle(F, g('forearm'), 0.02, 0.7, -0.85, 0.85);
      s += lineP(seam(U, 0.45, 0.9, 0.2)) + lineP(seam(F, 0.12, 0.6, 0.2, -0.1));
      const d = g('delts'), cap = region([sh, el, U[2], [[0, 6.8, 6.8], [0.3, 6.8, 6.8], [0.62, 2, 2]]], -0.24, 0.6, -1, 1, 7, true);
      s += fillP(cap, d ? u(d.w ? 'm1' : 'm2') : us) + lineP(cap, d ? '#9c3a05' : LINE, 0.7, 0.6);
      if (d && d.w) for (const o of [-0.4, 0, 0.4]) s += lineP(seam([sh, el, U[2], [[0, 6, 6], [1, 6, 6]]], 0, 0.45, o, o * 0.4), '#9c3a05', 0.5, 0.45);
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
        return ln(a, b, C.eq, 7) + `<rect x="96" y="124" width="40" height="7" rx="3" fill="${u('pad')}" stroke="${OUT}" stroke-width="1"/>` +
          ln([104, 131], [104, FLOOR], C.eq, 3) + ln([96, FLOOR], [136, FLOOR], C.eq, 3) + G.db(J.ha);
      } },
    { id: 'pecdeck', n: 'Сведение рук в «бабочке»', m: 'Грудь', cue: 'Локти на уровне плеч, сводить медленно', sets: 3, reps: '10–12', rest: 75, v: 'front', hl: 'chest',
      A: { x: 100, y: 108, ua: 0, fa: -90, th: 90, sh: 90, s: { th: 0.35 } },
      B: { x: 100, y: 108, ua: 165, fa: -88, th: 90, sh: 90, s: { ua: 0.5, th: 0.35 } },
      gear: J => ln([40, 12], [160, 12], C.eq, 4) + ln([40, 12], [40, FLOOR], C.eq, 4) + ln([160, 12], [160, FLOOR], C.eq, 4) +
        `<rect x="84" y="108" width="32" height="8" rx="3" fill="${u('pad')}" stroke="${OUT}" stroke-width="1"/>` + ln([100, 116], [100, FLOOR], C.eq, 4) +
        ln([J.elR[0], J.elR[1] + 6], [J.haR[0], J.haR[1] - 4], C.w, 5) + ln([J.elL[0], J.elL[1] + 6], [J.haL[0], J.haL[1] - 4], C.w, 5) },
    { id: 'dbpress', n: 'Жим гантелей сидя', m: 'Плечи', cue: 'Спина прямая, жми вверх без рывка', sets: 3, reps: '8–12', rest: 90, v: 'front', hl: 'delts',
      A: { x: 100, y: 108, ua: 5, fa: -88, th: 90, sh: 90, s: { th: 0.35 } },
      B: { x: 100, y: 108, ua: -62, fa: -82, th: 90, sh: 90, s: { th: 0.35 } },
      gear: J => `<rect x="80" y="108" width="40" height="8" rx="3" fill="${u('pad')}" stroke="${OUT}" stroke-width="1"/>` + ln([100, 116], [100, FLOOR], C.eq, 4) + ln([86, FLOOR], [114, FLOOR], C.eq, 3) +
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
    { id: 'pulldown', n: 'Тяга верхнего блока к груди', m: 'Широчайшие', cue: 'Гриф перед лицом, тяни к верху груди, локти вниз', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'lats',
      A: { x: 95, y: 112, t: -100, ua: -68, fa: -74, th: 0, sh: 90, f: 1, ft: 0 },
      M: { x: 95, y: 112, t: -100, ua: -35, fa: -70, th: 0, sh: 90, f: 1, ft: 0, s: { ua: 0.35 } },
      B: { x: 95, y: 112, t: -100, ua: 105, fa: -54, th: 0, sh: 90, f: 1, ft: 0 },
      gear: J => G.post(168) + ln([168, 8], [110, 8], C.eq, 4) + G.cable([110, 8], J.ha) + ln([J.ha[0] - 8, J.ha[1]], [J.ha[0] + 8, J.ha[1]], C.w, 4) +
        `<rect x="74" y="113" width="44" height="8" rx="3" fill="${u('pad')}" stroke="${OUT}" stroke-width="1"/>` + ln([96, 121], [96, FLOOR], C.eq, 4) + ln([82, FLOOR], [110, FLOOR], C.eq, 3) +
        ln([152, 100], [134, 100], C.eq, 3) + ln([152, 100], [168, 100], C.eq, 3) + `<rect x="122" y="97" width="22" height="7" rx="3.5" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` },
    { id: 'bbrow', n: 'Тяга штанги в наклоне', m: 'Спина', cue: 'Спина прямая, тяни гриф к поясу, локти назад вдоль тела', sets: 3, reps: '8–10', rest: 120, v: 'side', hl: 'back',
      A: { x: 80, y: 80, t: -20, ua: 90, fa: 90, th: 75, sh: 105, f: 1, ft: 0, hd: -15 },
      B: { x: 80, y: 80, t: -20, ua: 198, fa: 88, th: 75, sh: 105, f: 1, ft: 0, hd: -15 },
      gear: J => G.plate(J.ha) },
    { id: 'dbrow', n: 'Тяга гантели одной рукой', m: 'Спина', cue: 'Колено и рука на скамье, локоть вдоль тела', sets: 3, reps: '8–12', rest: 75, v: 'side', hl: 'back',
      A: { x: 70, y: 90, t: -12, ua: 90, fa: 90, ua2: 95, fa2: 80, th: 50, sh: 115, th2: 90, sh2: 180, f: 1, ft: 0, ft2: 180, hd: -10 },
      B: { x: 70, y: 90, t: -12, ua: 210, fa: 90, ua2: 95, fa2: 80, th: 50, sh: 115, th2: 90, sh2: 180, f: 1, ft: 0, ft2: 180, hd: -10 },
      gear: J => G.bench(22, 128, 131) + G.db(J.ha) },
    { id: 'pullover', n: 'Пуловер с гантелью лёжа', m: 'Широчайшие и грудь', cue: 'Локти чуть согнуты и не меняются, гантель дугой за голову и обратно', sets: 3, reps: '10–12', rest: 75, v: 'side', hl: 'lats',
      A: { x: 125, y: 111, t: 180, ua: -192, fa: -186, th: 10, sh: 90, f: 1, ft: 0 },
      B: { x: 125, y: 111, t: 180, ua: -88, fa: -82, th: 10, sh: 90, f: 1, ft: 0 },
      gear: J => G.bench(62, 140, 119) + G.db(J.ha) },
    { id: 'curl', n: 'Подъём штанги на бицепс', m: 'Бицепс', cue: 'Локти на месте, без раскачки', sets: 3, reps: '8–12', rest: 75, v: 'side', hl: 'biceps',
      A: { x: 95, y: 78, t: -90, ua: 92, fa: 86, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      B: { x: 95, y: 78, t: -90, ua: 92, fa: -62, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      gear: J => G.plate(J.ha, 11) },
    { id: 'hammer', n: 'Молотки с гантелями', m: 'Бицепс и предплечье', cue: 'Ладони смотрят друг на друга', sets: 3, reps: '10–12', rest: 60, v: 'side', hl: 'biceps',
      A: { x: 95, y: 78, t: -90, ua: 92, fa: 86, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      B: { x: 95, y: 78, t: -90, ua: 92, fa: -66, th: 92, sh: 90, th2: 86, sh2: 90, f: 1 },
      gear: J => { const a = dir(ang(J.el, J.ha) - 90), c = go(J.ha, ang(J.el, J.ha), 2); return ln([c[0] - a[0] * 9, c[1] - a[1] * 9], [c[0] + a[0] * 9, c[1] + a[1] * 9], C.w, 3) + circ([c[0] - a[0] * 9, c[1] - a[1] * 9], 5.4, u('pl'), '#7b8597', 1) + circ([c[0] + a[0] * 9, c[1] + a[1] * 9], 5.4, u('pl'), '#7b8597', 1); } },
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
          `<rect x="80" y="112" width="40" height="8" rx="3" fill="${u('pad')}" stroke="${OUT}" stroke-width="1"/>` + ln([100, 120], [100, FLOOR], C.eq, 4) + ln([86, FLOOR], [114, FLOOR], C.eq, 3);
      } },
  ];

  // какие мышцы работают: w — основная (ярко), без w — помогает (бледнее)
  const MUS = {
    bench: ['chest!', 'delts', 'triceps'], incline: ['chest!', 'delts', 'triceps'], pecdeck: ['chest!', 'delts'],
    dbpress: ['delts!', 'triceps'], lateral: ['delts!', 'back'], ohp: ['delts!', 'triceps'],
    pushdown: ['triceps!'], ohext: ['triceps!'], closegrip: ['triceps!', 'chest'], skull: ['triceps!'],
    pulldown: ['lats!', 'biceps', 'back'], rgpulldown: ['lats!', 'biceps!'], bbrow: ['back!', 'lats!', 'biceps'],
    dbrow: ['lats!', 'back!', 'biceps'], pullover: ['lats!', 'chest', 'triceps'],
    curl: ['biceps!', 'forearm'], hammer: ['biceps!', 'forearm!'], crunch: ['abs!'], legraise: ['abs!'],
  };
  const musOf = id => (MUS[id] || []).map(q => ({ id: q.replace('!', ''), w: q.endsWith('!') }));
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
    // M — средняя поза, если движение идёт не по прямой
    const P = ex.M ? (k < 0.5 ? lerpPose(ex.A, ex.M, k * 2) : lerpPose(ex.M, ex.B, k * 2 - 1)) : lerpPose(ex.A, ex.B, k);
    uid = (uid + 1) % 1e6; gi = 0; defs = '';
    const J = ex.v === 'front' ? front(P) : side(P);
    const body = ex.v === 'front' ? drawFront(J, musOf(ex.id)) : drawSide(J, musOf(ex.id));
    const inner = ex.gear(J) + body;
    const g = ex.sc ? `<g transform="translate(100 ${FLOOR}) scale(${ex.sc}) translate(-100 -${FLOOR})">${inner}</g>` : inner;
    return '<defs>' + baseDefs() + defs + '</defs>' + G.floor() + g;
  }
  return { EX, svg };
})();
