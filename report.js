// Отчёт PDF: страницы рисуются как обычная разметка, снимаются html2canvas и складываются в PDF.
const GROUP = {
  bench: 'Грудь', incline: 'Грудь', pecdeck: 'Грудь',
  dbpress: 'Плечи', lateral: 'Плечи', ohp: 'Плечи',
  pushdown: 'Трицепс', ohext: 'Трицепс', closegrip: 'Трицепс', skull: 'Трицепс',
  pulldown: 'Спина', bbrow: 'Спина', dbrow: 'Спина', pullover: 'Спина', rgpulldown: 'Спина',
  curl: 'Бицепс', hammer: 'Бицепс',
  crunch: 'Пресс', legraise: 'Пресс',
};
const GROUP_COLOR = { 'Грудь': '#d6b48a', 'Плечи': '#f0a35e', 'Трицепс': '#e5484d', 'Спина': '#7aa2f7', 'Бицепс': '#4cc38a', 'Пресс': '#b48ad6' };

function periodPresets() {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  const first = db.sessions.length ? new Date(db.sessions[0].start) : n;
  return {
    cur: ['Этот месяц', new Date(y, m, 1), new Date(y, m + 1, 1)],
    prev: ['Прошлый месяц', new Date(y, m - 1, 1), new Date(y, m, 1)],
    q: ['3 месяца', new Date(y, m - 2, 1), new Date(y, m + 1, 1)],
    year: ['Этот год', new Date(y, 0, 1), new Date(y + 1, 0, 1)],
    all: ['Всё время', new Date(first.getFullYear(), first.getMonth(), 1), new Date(y, m + 1, 1)],
  };
}
function periodLabel(from, to) {
  const a = from, b = new Date(to - 1);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return MONTHS[a.getMonth()] + ' ' + a.getFullYear();
  if (a.getMonth() === 0 && b.getMonth() === 11 && a.getFullYear() === b.getFullYear()) return a.getFullYear() + ' год';
  return MONTHS[a.getMonth()] + (a.getFullYear() !== b.getFullYear() ? ' ' + a.getFullYear() : '') + ' — ' + MONTHS[b.getMonth()] + ' ' + b.getFullYear();
}

let reportPick = 'cur';
function openReport() {
  openSheet('Отчёт PDF', sh => {
    const P = periodPresets();
    const [, from, to] = P[reportPick];
    const list = db.sessions.filter(s => s.start >= +from && s.start < +to);
    sh.bd.innerHTML = `<div class="chips">${Object.entries(P).map(([k, v]) => `<button data-k="${k}" class="${k === reportPick ? 'on' : ''}">${v[0]}</button>`).join('')}</div>
      <p class="note" style="margin-top:14px">${periodLabel(from, to)} · тренировок: ${list.length}</p>
      <div class="act"><button class="pri" id="mk" ${list.length ? '' : 'disabled style="opacity:.4"'}>Создать PDF</button></div>`;
    sh.bd.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { reportPick = b.dataset.k; sh.refresh(); });
    sh.bd.querySelector('#mk').onclick = () => { if (list.length) showDeck(from, to, list); };
  });
}

// подсчёты за период
function reportStats(list) {
  const ex = {}, groups = {};
  let sets = 0, reps = 0, ton = 0, sec = 0;
  const types = { A: 0, B: 0 };
  for (const s of list) {
    sec += (s.end - s.start) / 1000;
    types[s.type] = (types[s.type] || 0) + 1;
    for (const it of s.items) {
      const ds = doneSets(it);
      if (!ds.length || !EXM[it.id]) continue;
      const e = ex[it.id] = ex[it.id] || { id: it.id, count: 0, sets: 0, reps: 0, best: 0, pts: [] };
      e.count++; e.sets += ds.length;
      const mx = Math.max(0, ...ds.map(x => x.w || 0));
      e.best = Math.max(e.best, mx);
      if (mx) e.pts.push({ t: s.start, y: mx });
      for (const x of ds) { e.reps += x.r || 0; reps += x.r || 0; ton += (x.w || 0) * (x.r || 0); }
      sets += ds.length;
      const g = GROUP[it.id] || 'Другое';
      groups[g] = (groups[g] || 0) + ds.length;
    }
  }
  const exList = Object.values(ex).sort((a, b) => b.count - a.count || b.sets - a.sets);
  const days = list.map(s => s.start).sort((a, b) => a - b);
  let gapSum = 0, gapMax = 0;
  for (let i = 1; i < days.length; i++) { const g = (days[i] - days[i - 1]) / 864e5; gapSum += g; gapMax = Math.max(gapMax, g); }
  const longest = list.reduce((a, s) => !a || s.end - s.start > a.end - a.start ? s : a, null);
  return { n: list.length, sec, sets, reps, ton, types, exList, groups, avgGap: days.length > 1 ? gapSum / (days.length - 1) : 0, gapMax, longest };
}

const fmtHM = sec => { const m = Math.round(sec / 60); return Math.floor(m / 60) + '<small> ч </small>' + (m % 60) + '<small> мин</small>'; };
const fnum = n => Math.round(n).toLocaleString('ru');
const dlt = (a, b, unit = '') => { const d = Math.round(a - b); return d > 0 ? `<i class="up">+${fnum(d)}${unit} к прошлому периоду</i>` : d < 0 ? `<i class="dn">−${fnum(-d)}${unit} к прошлому периоду</i>` : `<i>как в прошлом периоде</i>`; };

function deckHtml(from, to, list, shots = []) {
  const st = reportStats(list);
  const len = to - from;
  const prevList = db.sessions.filter(s => s.start >= +from - len && s.start < +from);
  const pv = reportStats(prevList);
  const label = periodLabel(from, to);
  const top = (t, p) => `<div class="dk-top"><span>Тренировки · ${label}</span><span>${p}</span></div><div class="dk-h">${t}</div>`;
  const pages = [];
  let pn = 0;
  const page = (t, body) => { pn++; pages.push(`<div class="dk-slide">${top(t, pn)}${body}</div>`); };

  // 1. обложка
  pn++;
  pages.push(`<div class="dk-slide dk-cover"><div class="dk-top"><span>Отчёт о тренировках</span><span>1</span></div>
    <div class="dk-big">${label[0].toUpperCase() + label.slice(1)}</div>
    <div class="dk-kpis">
      <div class="dk-k"><b>${st.n}</b><span>${plural(st.n, 'тренировка', 'тренировки', 'тренировок')}</span>${prevList.length ? dlt(st.n, pv.n) : ''}</div>
      <div class="dk-k"><b>${fmtHM(st.sec)}</b><span>в зале всего</span>${prevList.length ? dlt(st.sec / 60, pv.sec / 60, ' мин') : ''}</div>
      <div class="dk-k"><b>${Math.round(st.sec / Math.max(1, st.n) / 60)}<small> мин</small></b><span>в среднем одна тренировка</span></div>
      <div class="dk-k"><b>${fnum(st.sets)}</b><span>подходов</span></div>
      <div class="dk-k"><b>${fnum(st.reps)}</b><span>повторений</span></div>
      <div class="dk-k"><b>${(st.ton / 1000).toLocaleString('ru', { maximumFractionDigits: 1 })}<small> т</small></b><span>поднято всего (вес × повторы)</span></div>
    </div>
    <div class="dk-types"><span><i style="background:#d6b48a"></i>${TYPE_NAME.A}: <b>${st.types.A || 0}</b></span><span><i style="background:#7aa2f7"></i>${TYPE_NAME.B}: <b>${st.types.B || 0}</b></span></div></div>`);

  // 2. упражнения — по 8 на страницу
  for (let i = 0; i < st.exList.length; i += 8) {
    const chunk = st.exList.slice(i, i + 8);
    page(i ? 'Упражнения (продолжение)' : 'Какие упражнения и сколько раз', `<div class="dk-cards">` + chunk.map(e => {
      const x = EXM[e.id];
      const p = e.pts;
      const gain = p.length >= 2 ? p[p.length - 1].y - p[0].y : 0;
      return `<div class="dk-card"><svg viewBox="0 0 200 160" width="214" height="171">${FIG.svg(x, 1)}</svg><div class="dk-cn">${x.n}</div>
        <div class="dk-cc"><b>${e.count}</b> ${plural(e.count, 'раз', 'раза', 'раз')} · ${e.sets} ${plural(e.sets, 'подход', 'подхода', 'подходов')}</div>
        <div class="dk-cw">${e.best ? 'лучший ' + fw(e.best) + ' кг' : e.reps + ' ' + plural(e.reps, 'повтор', 'повтора', 'повторов')}${gain > 0 ? ` <i class="up">+${fw(gain)} кг</i>` : ''}</div></div>`;
    }).join('') + `</div>`);
  }

  // 3. мышцы и регулярность
  const gs = Object.entries(st.groups).sort((a, b) => b[1] - a[1]);
  const gmax = Math.max(1, ...gs.map(g => g[1]));
  const bars = gs.map(([g, n]) => `<div class="dk-bar"><span>${g}</span><div><i style="width:${(n / gmax * 100).toFixed(1)}%;background:${GROUP_COLOR[g] || '#8a909c'}"></i></div><b>${n}</b><em>${Math.round(n / Math.max(1, st.sets) * 100)}%</em></div>`).join('');
  const facts = [];
  if (st.n > 1) facts.push(['В среднем тренировка', `раз в ${st.avgGap.toLocaleString('ru', { maximumFractionDigits: 1 })} ${plural(Math.round(st.avgGap), 'день', 'дня', 'дней')}`]);
  if (st.n > 1) facts.push(['Самый длинный перерыв', `${Math.round(st.gapMax)} ${plural(Math.round(st.gapMax), 'день', 'дня', 'дней')}`]);
  if (st.longest) facts.push(['Самая длинная тренировка', `${fmtDur((st.longest.end - st.longest.start) / 1000)} · ${dshort(st.longest.start)}`]);
  if (st.exList[0]) facts.push(['Чаще всего', `${EXM[st.exList[0].id].n} — ${st.exList[0].count} ${plural(st.exList[0].count, 'раз', 'раза', 'раз')}`]);
  page('На какие мышцы и как регулярно', `<div class="dk-two"><div><div class="dk-sub">Подходов по группам мышц</div>${bars}</div>
    <div><div class="dk-sub">Ритм</div>${facts.map(f => `<div class="dk-fact"><span>${f[0]}</span><b>${f[1]}</b></div>`).join('')}${calendarsHtml(from, to, list)}</div></div>`);

  // 4. прогресс в весах
  const prog = st.exList.filter(e => e.pts.length >= 2).slice(0, 4);
  if (prog.length) {
    page('Прогресс в весах', `<div class="dk-charts">` + prog.map(e => {
      const p = e.pts, a = p[0].y, b = p[p.length - 1].y;
      return `<div class="dk-ch"><div class="dk-chh"><span>${EXM[e.id].n}</span><b>${fw(a)} → ${fw(b)} кг ${b > a ? `<i class="up">+${fw(b - a)}</i>` : ''}</b></div>${lineSvg(p)}</div>`;
    }).join('') + `</div>`);
  }
  // 5. фото «До» и «После» за месяцы периода — в самом конце
  for (const m of shots) {
    const cell = (x, lbl) => x
      ? `<div class="dk-ph"><img src="${x.src}" width="${x.w}" height="${x.h}"><span>${lbl}</span></div>`
      : `<div class="dk-ph none"><span>${lbl}</span><em>нет фото</em></div>`;
    page('Фото: до и после · ' + m.label, `<div class="dk-pair">${cell(m.before, 'До')}${cell(m.after, 'После')}</div>`);
  }
  return pages.join('');
}
function lineSvg(p) {
  const W = 470, H = 200, pad = 18;
  const ys = p.map(q => q.y), lo0 = Math.min(...ys), hi0 = Math.max(...ys);
  const lo = lo0 === hi0 ? lo0 - 1 : lo0, hi = lo0 === hi0 ? hi0 + 1 : hi0;
  const X = i => pad + (W - 2 * pad) * (p.length === 1 ? .5 : i / (p.length - 1));
  const Y = v => H - pad - (H - 2 * pad) * (v - lo) / (hi - lo);
  const d = p.map((q, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(q.y).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path d="${d} L${X(p.length - 1).toFixed(1)} ${H - pad} L${X(0).toFixed(1)} ${H - pad} Z" fill="rgba(214,180,138,.12)"/><path d="${d}" fill="none" stroke="#d6b48a" stroke-width="3" stroke-linejoin="round"/>` +
    p.map((q, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="4.5" fill="#d6b48a"/>`).join('') + `</svg>`;
}
// календари периода (до 3 месяцев), иначе тренировки по месяцам
function calendarsHtml(from, to, list) {
  const months = [];
  for (let d = new Date(from); d < to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(new Date(d));
  const byDay = {};
  for (const s of list) byDay[dkey(s.start)] = s.type;
  if (months.length > 3) {
    const cnt = months.map(m => list.filter(s => { const d = new Date(s.start); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); }).length);
    const mx = Math.max(1, ...cnt);
    return `<div class="dk-sub" style="margin-top:22px">Тренировок по месяцам</div><div class="dk-mbars">` + months.map((m, i) => `<div><b>${cnt[i] || ''}</b><i style="height:${(cnt[i] / mx * 110).toFixed(0)}px"></i><span>${MONTHS[m.getMonth()].slice(0, 3)}</span></div>`).join('') + `</div>`;
  }
  return `<div class="dk-cals">` + months.map(m => {
    const shift = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let c = '';
    for (let i = 0; i < shift; i++) c += '<span></span>';
    for (let d = 1; d <= days; d++) { const t = byDay[m.getFullYear() + '-' + pad(m.getMonth() + 1) + '-' + pad(d)]; c += `<span class="${t || ''}">${d}</span>`; }
    return `<div class="dk-cal"><div>${MONTHS[m.getMonth()]}</div><div class="dk-g">${c}</div></div>`;
  }).join('') + `</div>`;
}

// окно просмотра отчёта и сохранение
let deckPdf = null;
// фото месяцев периода: картинки как data-адреса с размером, вписанным в рамку 470×540
async function periodShots(from, to) {
  const m = slotsByMonth(), out = [];
  const fit = p => new Promise(res => {
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(470 / img.naturalWidth, 540 / img.naturalHeight); res({ src: r.result, w: Math.round(img.naturalWidth * k), h: Math.round(img.naturalHeight * k) }); }; img.onerror = () => res(null); img.src = r.result; };
    r.onerror = () => res(null);
    r.readAsDataURL(p.blob);
  });
  for (let d = new Date(from); d < to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const k = d.getFullYear() + '-' + pad(d.getMonth() + 1);
    const o = m[k];
    if (!o || (!o.before && !o.after)) continue;
    out.push({ label: MONTHS[d.getMonth()] + ' ' + d.getFullYear(), before: o.before ? await fit(o.before) : null, after: o.after ? await fit(o.after) : null });
  }
  return out;
}
async function showDeck(from, to, list) {
  const html = deckHtml(from, to, list, await periodShots(from, to));
  const name = 'Тренировки — ' + periodLabel(from, to);
  closeDeck();
  const v = document.createElement('div');
  v.id = 'pdfview';
  v.innerHTML = `<div class="pv-head"><button id="pvx">Закрыть</button><b>Отчёт</b><span style="width:70px"></span></div>
    <div class="pv-scroll"><div class="dk" id="deck">${html}</div></div>
    <div class="pv-foot"><p class="pv-hint" id="pv-hint">Собираю PDF…</p><button class="big" id="pv-save" disabled style="opacity:.5">Сохранить PDF</button></div>`;
  document.body.appendChild(v);
  v.querySelector('#pvx').onclick = closeDeck;
  swipeClose(v, v.querySelector('.pv-scroll'), closeDeck);
  v.querySelector('#pv-save').onclick = shareDeck;
  fitDeck();
  deckPdf = null;
  buildDeckPdf(html, name).then(f => {
    if (!document.getElementById('pdfview')) return;
    deckPdf = f;
    const b = document.getElementById('pv-save'); b.disabled = false; b.style.opacity = '';
    document.getElementById('pv-hint').textContent = 'Откроется «Поделиться»: «Сохранить в Файлы» или отправить';
  }).catch(() => { const h = document.getElementById('pv-hint'); if (h) h.textContent = 'Не получилось собрать PDF'; });
}
function fitDeck() { const d = document.getElementById('deck'); if (d) d.style.zoom = Math.min(1, (window.innerWidth - 16) / 1123); }
window.addEventListener('resize', fitDeck);
function closeDeck() { const v = document.getElementById('pdfview'); if (v) { if (v.dataset.gone) setTimeout(() => v.remove(), 280); else v.remove(); } const r = document.getElementById('deck-render'); if (r) r.remove(); }
// «Поделиться» — сразу по нажатию: iPhone разрешает его только в момент нажатия
async function shareDeck() {
  if (!deckPdf) return;
  if (navigator.canShare && navigator.canShare({ files: [deckPdf] })) {
    try { await navigator.share({ files: [deckPdf], title: deckPdf.name }); } catch (e) {}
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(deckPdf); a.download = deckPdf.name;
    document.body.appendChild(a); a.click(); a.remove();
  }
}
function loadH2C() {
  if (window.html2canvas) return Promise.resolve();
  return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'html2canvas.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
}
async function buildDeckPdf(html, name) {
  await loadH2C();
  // копия в полном размере за окном просмотра — с неё снимаются страницы
  const box = document.createElement('div');
  box.id = 'deck-render'; box.className = 'dk';
  box.style.cssText = 'position:fixed;left:0;top:0;width:1123px;z-index:-1;pointer-events:none';
  box.innerHTML = html;
  document.body.appendChild(box);
  // рисунки упражнений — сразу готовыми картинками, иначе сборка идёт очень долго
  await Promise.all([...box.querySelectorAll('.dk-card svg')].map(sv => new Promise(done => {
    const q = sv.getBoundingClientRect(), w = Math.round(q.width), h = Math.round(q.height), img = new Image();
    const src = sv.cloneNode(true);
    src.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); src.setAttribute('width', w * 2); src.setAttribute('height', h * 2);
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const pic = new Image(); pic.onload = pic.onerror = done;
      pic.style.cssText = `display:block;background:#0e1016;width:100%;height:${h}px`;
      pic.src = c.toDataURL('image/png'); sv.replaceWith(pic);
    };
    img.onerror = done;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(src));
  })));
  // остальные экраны приложения в снимок не нужны
  const skip = el => el.id === 'main' || el.id === 'pdfview' || (el.classList && el.classList.contains('sheet'));
  const pages = [];
  const jpeg = c => new Promise(res => c.toBlob(b => b.arrayBuffer().then(a => res({ w: c.width, h: c.height, data: new Uint8Array(a) })), 'image/jpeg', 0.9));
  try {
    for (const el of box.querySelectorAll('.dk-slide')) {
      const c = await html2canvas(el, { scale: 2, backgroundColor: '#0b0d12', logging: false, width: 1123, height: 794, windowWidth: 1123, ignoreElements: skip });
      pages.push(await jpeg(c));
    }
  } finally { box.remove(); }
  return new File([pdfFromJpegs(pages)], name + '.pdf', { type: 'application/pdf' });
}
// простой PDF: каждая страница — одна картинка на весь лист A4 альбомом
function pdfFromJpegs(pages) {
  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
  const W = 842, H = 595, n = pages.length;
  put('%PDF-1.4\n');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put(`<< /Type /Pages /Count ${n} /Kids [${pages.map((p, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`));
  pages.forEach((p, i) => {
    const pg = 3 + i * 3, im = pg + 1, ct = pg + 2;
    const draw = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(pg, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
    obj(im, () => { put(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`); put(p.data); put('\nendstream'); });
    obj(ct, () => put(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
  });
  const total = 3 + n * 3, xref = len;
  put(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let k = 1; k < total; k++) put(String(offs[k]).padStart(10, '0') + ' 00000 n \n');
  put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
