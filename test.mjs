// Run: node test.mjs
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import assert from 'node:assert/strict'; import test from 'node:test'; import vm from 'node:vm';
const box = { module: { exports: {} } }; vm.runInNewContext(readFileSync(new URL('find.js', import.meta.url), 'utf8'), box); const { findSubscriptions: find, readAmount, readDate } = box.module.exports;
const names = t => [...find(t).found].map(f => f.name);
const months = (text, amt = '-10.00', n = 6, d = 5) => Array.from({ length: n }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}-0${d},${text},${amt}`).join('\n');
const H = 'Date,Description,Amount\n';
test('the sample finds the five subscriptions and nothing else', () => { const s = vm.runInNewContext(readFileSync(new URL('sample.js', import.meta.url), 'utf8') + ';SAMPLE'); assert.deepEqual(names(s), ['CITY GYM', 'NETFLIX', 'SPOTIFY', 'CLOUD STORAGE', 'PHOTO EDITOR']); const n = find(s).found[1]; assert.equal(n.amount, 17.99); assert.equal(n.up, true); assert.equal(n.yearly, 215.88); });
test('money coming in is ignored', () => assert.deepEqual(names(H + months('SALARY', '2000') + '\n' + months('NETFLIX')), ['NETFLIX']));
test('shopping that does not repeat on time is ignored', () => assert.deepEqual(names(H + '2026-01-03,SHOP,-10\n2026-01-05,SHOP,-11\n2026-02-20,SHOP,-10\n2026-04-01,SHOP,-10'), []));
test('groceries bought monthly at changing prices are ignored', () => assert.deepEqual(names(H + [30, 47, 64, 40, 57].map((p, i) => `2026-0${i + 1}-05,GROCER,-${p}`).join('\n')), []));
test('two payments a month apart are not enough', () => assert.deepEqual(names(H + months('NETFLIX', '-10', 2)), []));
test('a cancelled one is marked', () => assert.equal(find(H + months('NETFLIX', '-10', 4) + '\n' + '2026-12-01,SHOP,-5').found[0].stopped, true));
test('debit columns, headings below other lines, semicolons and quotes work', () => { const t = 'My Bank;;;\nAccount;1;;\nTrans Date;Narration;Debit;Credit\n' + [1, 2, 3, 4].map(m => `15/0${m}/2026;"SPOTIFY; Lagos";"1.300,50";`).join('\n') + '\n16/04/2026;Pay;;5000'; const r = find(t); assert.equal(r.found[0].amount, 1300.5); assert.equal(r.found[0].every, 'month'); });
test('US dates are understood', () => assert.equal(find(H + '01/25/2026,HULU,-8\n02/25/2026,HULU,-8\n03/25/2026,HULU,-8').found[0].every, 'month'));
test('amounts in many styles', () => { for (const [a, b] of [['$1,234.50', 1234.5], ['(12.00)', -12], ['₦1,500', 1500], ['1.234,56', 1234.56], ['-9.99', -9.99], ['', null], ['abcd', null]]) assert.equal(readAmount(a), b, a); });
test('dates in many styles', () => { const d = Date.UTC(2026, 11, 3) / 864e5; for (const s of ['2026-12-03', '03/12/2026', '3 Dec 2026', '03-Dec-26', 'December 3, 2026']) assert.equal(readDate(s, true), d, s); assert.equal(readDate('31/02/2026', true), null); });
test('a file without the right columns explains itself', () => assert.throws(() => find('a,b\n1,2'), /heading row/));
test('the page has no way to send data out', () => { const h = readFileSync(new URL('index.html', import.meta.url), 'utf8'); assert.match(h, /connect-src 'none'/); assert.match(h, /default-src 'none'/); assert.doesNotMatch(h + readFileSync(new URL('find.js', import.meta.url), 'utf8'), /fetch\(|XMLHttp|sendBeacon|WebSocket/); });
