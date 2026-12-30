// Finds payments that repeat in a bank statement. Runs in the page: nothing is uploaded.
function readCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/).slice(0, 15).join('\n');
  const sep = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"' && !cell.trim()) { quoted = true; cell = ''; }
    else if (c === sep) { row.push(cell.trim()); cell = ''; }
    else if (c === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows.filter(r => r.some(Boolean));
}
function readAmount(s) {
  s = String(s ?? '').trim(); if (!/\d/.test(s) || /[a-z]{4,}/i.test(s)) return null;
  const minus = /^\(.*\)$/.test(s) || /-/.test(s) || /\bDR\b/i.test(s); s = s.replace(/[^\d.,]/g, '');
  const comma = s.lastIndexOf(','), dot = s.lastIndexOf('.');
  if (comma > dot && s.length - comma <= 3) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, '');
  const n = Number(s); return Number.isFinite(n) ? (minus ? -n : n) : null;
}
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
function readDate(s, dayFirst) {
  s = String(s ?? '').trim(); let m, y, mo, d;
  if (m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)) [, y, mo, d] = m.map(Number);
  else if (m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/)) { [y, mo, d] = dayFirst ? [+m[3], +m[2], +m[1]] : [+m[3], +m[1], +m[2]]; }
  else if (m = s.match(/^(\d{1,2})[-\s]([a-z]{3})[a-z]*[-\s,]+(\d{2,4})/i)) [y, mo, d] = [+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1]];
  else if (m = s.match(/^([a-z]{3})[a-z]*\s+(\d{1,2}),?\s+(\d{4})/i)) [y, mo, d] = [+m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2]];
  else return null;
  if (y < 100) y += 2000; const t = Date.UTC(y, mo - 1, d), back = new Date(t);
  return mo >= 1 && back.getUTCMonth() === mo - 1 && back.getUTCDate() === d ? t / 864e5 : null; // days, so clocks do not matter
}
const shopName = s => s.toUpperCase().replace(/\b(POS|WEB|CARD|PURCHASE|PAYMENT|DEBIT|DIRECT|RECURRING|SUBSCRIPTION|TRANSACTION|TO|FROM|REF|NO|VISA|MASTERCARD)\b/g, ' ').replace(/\b(?=\w*\d)\w{3,}\b/g, ' ').replace(/\.COM\b.*/, '').replace(/[^\p{L}+& ]/gu, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 2).join(' ');
function findSubscriptions(text) {
  const rows = readCsv(text);
  const has = (r, re) => r.findIndex(c => re.test(c)), DATE = /date/i, TEXT = /desc|narrat|detail|merchant|payee|name|remark|memo|particular/i, OUT = /debit|withdraw|money out|paid out|spent/i, AMT = /amount|value/i;
  const h = rows.findIndex(r => has(r, DATE) >= 0 && has(r, TEXT) >= 0 && (has(r, OUT) >= 0 || has(r, AMT) >= 0));
  if (h < 0) throw new Error('I could not find the columns. The file needs a heading row with a date, a description and an amount.');
  const D = has(rows[h], DATE), T = has(rows[h], TEXT), O = has(rows[h], OUT), A = O >= 0 ? O : has(rows[h], AMT), data = rows.slice(h + 1);
  const parts = data.map(r => String(r[D] || '').match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d/)).filter(Boolean);
  const dayFirst = !parts.some(p => +p[2] > 12); // 12/25 can only be month first; otherwise read as day first
  const all = data.map(r => ({ day: readDate(r[D], dayFirst), text: r[T] || '', amount: readAmount(r[A]) })).filter(x => x.day !== null && x.amount && x.text);
  const signed = O < 0 && all.some(x => x.amount < 0); // one amount column with minus signs: only the minus ones are spending
  const groups = new Map();
  for (const x of all) { if (signed && x.amount > 0) continue; const k = shopName(x.text); if (k.length < 2) continue; if (!groups.has(k)) groups.set(k, []); groups.get(k).push({ day: x.day, amount: Math.abs(x.amount) }); }
  const last = Math.max(...all.map(x => x.day)), found = [];
  const middle = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  for (const [name, list] of groups) {
    list.sort((a, b) => a.day - b.day); if (list.length < 2) continue;
    const gaps = list.slice(1).map((x, i) => x.day - list[i].day), gap = middle(gaps);
    const kind = [['week', 6, 8, 52], ['month', 26, 35, 12], ['year', 350, 380, 1]].find(k => gap >= k[1] && gap <= k[2]); if (!kind) continue;
    if (kind[0] !== 'year' && list.length < 3) continue; // two payments a month apart could be chance
    const steady = gaps.filter(g => g >= kind[1] - 2 && g <= kind[2] + 2).length / gaps.length, same = list.slice(1).filter((x, i) => Math.abs(x.amount - list[i].amount) <= list[i].amount * .08).length / gaps.length; // small moves are exchange rates
    if (steady < .7 || same < .5) continue;
    const now = list.at(-1).amount;
    found.push({ name, every: kind[0], amount: now, yearly: Math.round(now * kind[3] * 100) / 100, times: list.length, first: list[0].amount, up: now > list[0].amount * 1.01, stopped: last - list.at(-1).day > kind[2] * 1.5 });
  }
  return { payments: all.length, found: found.sort((a, b) => a.stopped - b.stopped || b.yearly - a.yearly) };
}
if (typeof module !== 'undefined') module.exports = { findSubscriptions, readCsv, readAmount, readDate, shopName };
