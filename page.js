const $ = id => document.getElementById(id), money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const add = (parent, tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; parent.append(e); return e; };
function show(text, note) {
  const out = $('out'); out.replaceChildren(); const box = add(out, 'div', undefined, 'box');
  try {
    const { found, payments } = findSubscriptions(text), on = found.filter(f => !f.stopped);
    if (!found.length) { add(box, 'p', `No repeating payments found in ${payments} payments. Try a longer statement.`); return; }
    add(box, 'p', money(on.reduce((s, f) => s + f.yearly, 0)), 'total'); add(box, 'p', `a year, on ${on.length} payment${on.length === 1 ? '' : 's'} that keep${on.length === 1 ? 's' : ''} repeating${note ? ' (' + note + ')' : ''}`, 'sub');
    const ul = add(box, 'ul');
    for (const f of found) { const li = add(ul, 'li', undefined, f.stopped ? 'off' : ''), a = add(li, 'div'); add(a, 'b', f.name.toLowerCase()); add(a, 'small', f.stopped ? 'Looks cancelled' : `${money(f.amount)} every ${f.every}`); if (f.up && !f.stopped) add(a, 'small', ` · went up from ${money(f.first)}`, 'up'); const y = add(li, 'div', undefined, 'y'); add(y, 'b', f.stopped ? '-' : money(f.yearly)); add(y, 'small', 'a year'); }
  } catch (e) { add(box, 'p', e.message, 'err'); }
}
const open = f => { if (!f) return; if (/\.(pdf|xlsx?)$/i.test(f.name)) return show('', ''), $('out').querySelector('p').textContent = 'That is a PDF or Excel file. Download your statement as CSV instead.'; f.text().then(t => show(t)); };
$('file').onchange = e => { open(e.target.files[0]); e.target.value = ''; }; $('sample').onclick = () => show(SAMPLE, 'made-up sample');
const d = $('drop'); for (const n of ['dragover', 'dragleave', 'drop']) d.addEventListener(n, e => { e.preventDefault(); d.classList.toggle('over', n === 'dragover'); if (n === 'drop') open(e.dataTransfer.files[0]); });
