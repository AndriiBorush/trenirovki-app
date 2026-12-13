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
  // ---------- анатомическая фигура ----------
  // Каждая часть тела — гладкий контур по «профилю» ширины вдоль кости; мышцы — участки этого контура.
  const A = { skin: 'url(#fgSk)', far: 'url(#fgFar)', line: '#7a808a', fine: '#9298a2', m1: 'url(#fgM1)', m2: 'url(#fgM2)' };
  // объём: светлее в середине мышцы, темнее к краю
  const DEFS = '<defs>' +
    '<radialGradient id="fgSk" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#f1f2f5"/><stop offset=".65" stop-color="#d4d7dd"/><stop offset="1" stop-color="#a9aeb7"/></radialGradient>' +
    '<radialGradient id="fgFar" cx=".45" cy=".4" r=".8"><stop offset="0" stop-color="#5d636e"/><stop offset="1" stop-color="#353a43"/></radialGradient>' +
    '<radialGradient id="fgM1" cx=".42" cy=".38" r=".8"><stop offset="0" stop-color="#ffc08a"/><stop offset=".6" stop-color="#ff9446"/><stop offset="1" stop-color="#d96a1e"/></radialGradient>' +
    '<radialGradient id="fgM2" cx=".42" cy=".38" r=".8"><stop offset="0" stop-color="#ffe2c9"/><stop offset="1" stop-color="#f3b27f"/></radialGradient>' +
    '</defs>';
  const unit = a => dir(a);
  // точки вдоль кости AB: k — доля длины, off — доля ширины (+ к «передней» стороне, − к задней)
  function edge(Ap, Bp, nA, prof, k, off) {
    let i = 0;
    while (i < prof.length - 2 && k > prof[i + 1][0]) i++;
    const [k1, f1, b1] = prof[i], [k2, f2, b2] = prof[i + 1];
    const u = Math.max(0, Math.min(1, (k - k1) / (k2 - k1 || 1)));
    const wf = mix(f1, f2, u), wb = mix(b1, b2, u);
    const n = unit(nA);
    const ax = lerpPt(Ap, Bp, k);
    const d = off >= 0 ? off * wf : off * wb;
    return [ax[0] + n[0] * d, ax[1] + n[1] * d];
  }
  function smooth(pts, closed = true) {
    const n = pts.length;
    if (n < 3) return '';
    const P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  function region(Ap, Bp, nA, prof, k1, k2, o1, o2, steps = 7) {
    const out = [], back = [];
    for (let i = 0; i <= steps; i++) {
      const k = mix(k1, k2, i / steps);
      out.push(edge(Ap, Bp, nA, prof, k, o2));
      back.push(edge(Ap, Bp, nA, prof, k, o1));
    }
    return smooth(out.concat(back.reverse()));
  }
  function seam(Ap, Bp, nA, prof, k1, k2, off, steps = 5) {
    const pts = [];
    for (let i = 0; i <= steps; i++) pts.push(edge(Ap, Bp, nA, prof, mix(k1, k2, i / steps), off));
    return smooth(pts, false);
  }
  // карандашные штрихи вдоль мышцы и контур
  function ol(Ap, Bp, nA, prof, offs = [-0.62, -0.25, 0.15, 0.55]) {
    let o = '';
    for (const off of offs) o += seam(Ap, Bp, nA, prof, 0.1, 0.9, off, 4);
    return `<path d="${o}" fill="none" stroke="#8b919b" stroke-width="0.45" stroke-opacity="0.6" stroke-linecap="round"/>` +
      `<path d="${region(Ap, Bp, nA, prof, 0, 1, -1, 1, 8)}" fill="none" stroke="#7a808a" stroke-width="1.05" stroke-linejoin="round"/>`;
  }
  const fillP = (d, c, op = 1) => d ? `<path d="${d}" fill="${c}"${op < 1 ? ` fill-opacity="${op}"` : ''}/>` : '';
  const lineP = (d, c, w) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const ell = (p, rx, ry, rot, fill, stroke, w = 1) => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${rx}" ry="${ry}" transform="rotate(${f1(rot)} ${f1(p[0])} ${f1(p[1])})" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;

  // профили ширины: [доля длины, ширина спереди, ширина сзади]
  const PR = {
    torso: [[0, 9, 10.5], [0.3, 8, 8.5], [0.62, 10.5, 9.5], [0.84, 11, 10], [1, 7, 8]],
    uarm: [[0, 6, 6.2], [0.4, 6.4, 7], [0.85, 4.2, 4.6], [1, 3.8, 3.8]],
    farm: [[0, 4.6, 4.6], [0.25, 5.2, 4.8], [1, 2.8, 2.8]],
    thigh: [[0, 8.5, 8.5], [0.4, 8.8, 7.6], [1, 5.6, 5]],
    shin: [[0, 5, 5], [0.3, 4.4, 6.8], [1, 2.7, 3]],
    neck: [[0, 4.2, 4.2], [1, 3.6, 3.6]],
  };
  // мышца на части тела: [часть, k1, k2, o1, o2]
  function muscleSide(J, m) {
    const f = J.f, P = J.P;
    const T = [J.hip, J.sh, P.t + 90 * f, PR.torso];
    const U = [J.sh, J.el, ang(J.sh, J.el) - 90 * f, PR.uarm];
    const F = [J.el, J.ha, ang(J.el, J.ha) - 90 * f, PR.farm];
    switch (m) {
      case 'chest': return region(...T, 0.6, 0.95, 0.15, 1);
      case 'abs': return region(...T, 0.1, 0.58, 0.2, 1);
      case 'back': return region(...T, 0.55, 1, -1, -0.15);
      case 'lats': return region(...T, 0.28, 0.84, -1, -0.2);
      case 'biceps': return region(...U, 0.22, 0.88, 0, 1);
      case 'triceps': return region(...U, 0.15, 0.9, -1, 0);
      case 'forearm': return region(...F, 0.05, 0.7, -1, 1);
      default: return '';
    }
  }
  function drawSide(J, mus) {
    const { P, f } = J;
    let s = '';
    const part = (Ap, Bp, nA, prof, col) => fillP(region(Ap, Bp, nA, prof, 0, 1, -1, 1, 8), col);
    const outline = (Ap, Bp, nA, prof) => ol(Ap, Bp, nA, prof);
    // дальние нога и рука
    s += part(J.hip, J.kn2, ang(J.hip, J.kn2) - 90 * f, PR.thigh, A.far) + part(J.kn2, J.an2, ang(J.kn2, J.an2) - 90 * f, PR.shin, A.far);
    s += ell(lerpPt(J.an2, J.ft2, 0.55), 5.5, 2.6, ang(J.an2, J.ft2), A.far, 'none');
    s += part(J.sh, J.el2, ang(J.sh, J.el2) - 90 * f, PR.uarm, A.far) + part(J.el2, J.ha2, ang(J.el2, J.ha2) - 90 * f, PR.farm, A.far);
    s += ell(go(J.ha2, ang(J.el2, J.ha2), 2.5), 3.6, 3, ang(J.el2, J.ha2), A.far, 'none');
    // шея и голова
    const hdA = P.t + (P.hd || 0);
    const nk1 = go(J.sh, hdA, 1), nk2 = go(J.sh, hdA, 7.5);
    s += fillP(region(nk1, nk2, hdA + 90 * f, PR.neck, 0, 1, -1, 1, 3), A.skin) + lineP(region(nk1, nk2, hdA + 90 * f, PR.neck, 0, 1, -1, 1, 3), A.line, 1);
    s += ell(J.head, 7.4, 8.8, hdA + 90, A.skin, A.line, 1.1);
    // туловище
    const tn = P.t + 90 * f;
    s += part(J.hip, J.sh, tn, PR.torso, A.skin);
    for (const m of mus) s += fillP(muscleSide(J, m.id) && ['chest', 'abs', 'back', 'lats'].includes(m.id) ? muscleSide(J, m.id) : '', m.w ? A.m1 : A.m2, m.w ? 0.92 : 0.6);
    s += lineP(seam(J.hip, J.sh, tn, PR.torso, 0.58, 0.66, 0.9, 3), A.fine, 0.9);
    s += lineP(seam(J.hip, J.sh, tn, PR.torso, 0.12, 0.56, 0.45, 4), A.fine, 0.8);
    for (const k of [0.22, 0.34, 0.46]) s += lineP(smooth([edge(J.hip, J.sh, tn, PR.torso, k, 0.45), edge(J.hip, J.sh, tn, PR.torso, k + 0.01, 0.95)], false) || `M${f1(edge(J.hip, J.sh, tn, PR.torso, k, 0.45)[0])} ${f1(edge(J.hip, J.sh, tn, PR.torso, k, 0.45)[1])}L${f1(edge(J.hip, J.sh, tn, PR.torso, k, 0.95)[0])} ${f1(edge(J.hip, J.sh, tn, PR.torso, k, 0.95)[1])}`, A.fine, 0.8);
    s += lineP(seam(J.hip, J.sh, tn, PR.torso, 0.35, 0.82, -0.55, 4), A.fine, 0.8);
    s += outline(J.hip, J.sh, tn, PR.torso);
    // ближняя нога
    const thn = ang(J.hip, J.kn) - 90 * f, shn = ang(J.kn, J.an) - 90 * f;
    s += part(J.hip, J.kn, thn, PR.thigh, A.skin) + lineP(seam(J.hip, J.kn, thn, PR.thigh, 0.12, 0.92, 0.25, 4), A.fine, 0.8) + outline(J.hip, J.kn, thn, PR.thigh);
    s += part(J.kn, J.an, shn, PR.shin, A.skin) + lineP(seam(J.kn, J.an, shn, PR.shin, 0.1, 0.75, -0.2, 4), A.fine, 0.8) + outline(J.kn, J.an, shn, PR.shin);
    s += ell(lerpPt(J.an, J.ft, 0.55), 5.8, 2.8, ang(J.an, J.ft), A.skin, A.line, 1);
    // ближняя рука: плечо, предплечье, кисть, дельта
    const un = ang(J.sh, J.el) - 90 * f, fn = ang(J.el, J.ha) - 90 * f;
    s += part(J.sh, J.el, un, PR.uarm, A.skin);
    for (const m of mus) if (['biceps', 'triceps'].includes(m.id)) s += fillP(muscleSide(J, m.id), m.w ? A.m1 : A.m2, m.w ? 0.92 : 0.6);
    s += lineP(seam(J.sh, J.el, un, PR.uarm, 0.25, 0.9, 0, 4), A.fine, 0.8) + outline(J.sh, J.el, un, PR.uarm);
    s += part(J.el, J.ha, fn, PR.farm, A.skin);
    for (const m of mus) if (m.id === 'forearm') s += fillP(muscleSide(J, 'forearm'), m.w ? A.m1 : A.m2, m.w ? 0.92 : 0.6);
    s += outline(J.el, J.ha, fn, PR.farm);
    s += ell(go(J.ha, ang(J.el, J.ha), 2.5), 3.8, 3.1, ang(J.el, J.ha), A.skin, A.line, 1);
    const dm = mus.find(m => m.id === 'delts');
    s += ell(go(J.sh, ang(J.sh, J.el), 3), 6.6, 5.4, ang(J.sh, J.el), dm ? (dm.w ? A.m1 : A.m2) : A.skin, A.line, 1);
    return s;
  }

  function drawFront(J, mus) {
    const { x, y, sy } = J;
    const col = id => { const m = mus.find(q => q.id === id); return m ? (m.w ? A.m1 : A.m2) : null; };
    const op = id => { const m = mus.find(q => q.id === id); return m && !m.w ? 0.6 : 0.92; };
    let s = '';
    const mir = (pts) => pts.map(p => [2 * x - p[0], p[1]]);
    // ноги
    for (const [hp, kn, an, sg] of [[J.hpR, J.knR, J.anR, 1], [J.hpL, J.knL, J.anL, -1]]) {
      const tn = ang(hp, kn) - 90 * sg, sn = ang(kn, an) - 90 * sg;
      s += fillP(region(hp, kn, tn, PR.thigh, 0, 1, -1, 1, 8), A.skin) + lineP(seam(hp, kn, tn, PR.thigh, 0.15, 0.9, -0.1, 4), A.fine, 0.8) + ol(hp, kn, tn, PR.thigh);
      s += fillP(region(kn, an, sn, PR.shin, 0, 1, -1, 1, 8), A.skin) + ol(kn, an, sn, PR.shin);
      s += ell([an[0] + 4 * sg, an[1] + 1.5], 5.5, 2.6, 0, A.skin, A.line, 1);
    }
    // туловище
    const R = [[x + 5, sy - 7], [x + 14, sy - 1.5], [x + 17, sy + 3], [x + 14.5, sy + 13], [x + 12.5, sy + 26], [x + 10.5, y - 10], [x + 12, y - 1], [x + 5, y + 5]];
    s += fillP(smooth(R.concat(mir(R).reverse())), A.skin);
    const pecR = [[x + 1, sy + 3], [x + 12, sy + 1.5], [x + 15.5, sy + 10], [x + 11, sy + 17], [x + 1, sy + 16]];
    const latR = [[x + 14.5, sy + 13], [x + 13, sy + 29], [x + 10.5, sy + 19]];
    const trapR = [[x + 4, sy - 7], [x + 14, sy - 1.5], [x + 7, sy + 0.5]];
    const absR = [[x + 1, sy + 18.5], [x + 7, sy + 18], [x + 7, y - 3], [x + 1, y + 1]];
    for (const [id, shape] of [['chest', pecR], ['lats', latR], ['back', trapR], ['abs', absR]]) {
      const c = col(id);
      if (c) s += fillP(smooth(shape), c, op(id)) + fillP(smooth(mir(shape)), c, op(id));
    }
    for (const shape of [pecR, mir(pecR)]) s += lineP(smooth(shape), A.fine, 0.9);
    for (const sg of [1, -1]) for (const yy of [5, 8.5, 12]) s += `<path d="M${f1(x + 1.5 * sg)} ${f1(sy + yy + 2)}Q${f1(x + 8 * sg)} ${f1(sy + yy + 3.5)} ${f1(x + 14 * sg)} ${f1(sy + 6 + yy * 0.25)}" fill="none" stroke="#8b919b" stroke-width="0.45" stroke-opacity="0.6"/>`;
    for (const yy of [sy + 25, sy + 32, sy + 39]) s += lineP(`M${f1(x - 6.5)} ${f1(yy)}Q${x} ${f1(yy + 1.2)} ${f1(x + 6.5)} ${f1(yy)}`, A.fine, 0.8);
    s += lineP(`M${x} ${f1(sy + 17)}L${x} ${f1(y - 2)}`, A.fine, 0.8);
    s += lineP(smooth(R.concat(mir(R).reverse())), A.line, 1.1);
    // шея и голова
    s += fillP(`M${x - 4.5} ${sy - 4}L${x - 4} ${sy - 11}L${x + 4} ${sy - 11}L${x + 4.5} ${sy - 4}Z`, A.skin) + lineP(`M${x - 4.5} ${sy - 4}L${x - 4} ${sy - 11}M${x + 4} ${sy - 11}L${x + 4.5} ${sy - 4}`, A.line, 1);
    s += ell(J.head, 7.6, 9.2, 0, A.skin, A.line, 1.1);
    // руки
    for (const [sh, el, ha, sg] of [[J.shR, J.elR, J.haR, 1], [J.shL, J.elL, J.haL, -1]]) {
      const un = ang(sh, el) + (sg > 0 ? -90 : 90), fn = ang(el, ha) + (sg > 0 ? -90 : 90);
      s += fillP(region(sh, el, un, PR.uarm, 0, 1, -1, 1, 8), A.skin);
      if (col('biceps')) s += fillP(region(sh, el, un, PR.uarm, 0.25, 0.85, -0.5, 0.35), col('biceps'), op('biceps'));
      if (col('triceps')) s += fillP(region(sh, el, un, PR.uarm, 0.15, 0.9, 0.45, 1), col('triceps'), op('triceps'));
      s += ol(sh, el, un, PR.uarm);
      s += fillP(region(el, ha, fn, PR.farm, 0, 1, -1, 1, 8), A.skin);
      if (col('forearm')) s += fillP(region(el, ha, fn, PR.farm, 0.05, 0.7, -1, 1), col('forearm'), op('forearm'));
      s += ol(el, ha, fn, PR.farm);
      s += ell(go(ha, ang(el, ha), 2.5), 3.4, 3.9, ang(el, ha) + 90, A.skin, A.line, 1);
      s += ell(go(sh, ang(sh, el), 3.5), 7.4, 6.6, ang(sh, el), col('delts') || A.skin, A.line, 1.1);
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
    { id: 'pulldown', n: 'Тяга верхнего блока к груди', m: 'Широчайшие', cue: 'Гриф перед лицом, тяни к верху груди, локти вниз', sets: 3, reps: '8–12', rest: 90, v: 'side', hl: 'lats',
      A: { x: 95, y: 112, t: -100, ua: -68, fa: -74, th: 0, sh: 90, f: 1, ft: 0 },
      M: { x: 95, y: 112, t: -100, ua: -35, fa: -70, th: 0, sh: 90, f: 1, ft: 0, s: { ua: 0.35 } },
      B: { x: 95, y: 112, t: -100, ua: 105, fa: -54, th: 0, sh: 90, f: 1, ft: 0 },
      gear: J => G.post(168) + ln([168, 8], [110, 8], C.eq, 4) + G.cable([110, 8], J.ha) + ln([J.ha[0] - 8, J.ha[1]], [J.ha[0] + 8, J.ha[1]], C.w, 4) +
        `<rect x="74" y="113" width="44" height="8" rx="3" fill="${C.eqFill}" stroke="${C.eq}" stroke-width="1.5"/>` + ln([96, 121], [96, FLOOR], C.eq, 4) + ln([82, FLOOR], [110, FLOOR], C.eq, 3) +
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
    const J = ex.v === 'front' ? front(P) : side(P);
    const body = ex.v === 'front' ? drawFront(J, musOf(ex.id)) : drawSide(J, musOf(ex.id));
    const inner = ex.gear(J) + body;
    const g = ex.sc ? `<g transform="translate(100 ${FLOOR}) scale(${ex.sc}) translate(-100 -${FLOOR})">${inner}</g>` : inner;
    return DEFS + G.floor() + g;
  }
  return { EX, svg };
})();
