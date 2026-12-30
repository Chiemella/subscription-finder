// Made-up statement for the "Try a sample" button.
const SAMPLE = (() => {
  const out = ['Date,Description,Amount'], add = (y, m, d, t, a) => out.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')},${t},${a}`);
  for (let m = 1; m <= 12; m++) { add(2026, m, 1, 'SALARY', '2100.00'); add(2026, m, 3, 'NETFLIX.COM 8662', m < 7 ? '-15.49' : '-17.99'); add(2026, m, 9, 'Spotify P2F' + (1000 + m * 37), '-11.99'); add(2026, m, 14, 'CITY GYM MEMBERSHIP', '-39.00'); add(2026, m, 20, 'Cloud Storage Plus', '-9.99'); add(2026, m, 5 + m, 'GREEN GROCER', '-' + (30 + (m * 17) % 41) + '.20'); if (m % 3) add(2026, m, 22 - m, 'CORNER CAFE', '-' + (4 + m % 5) + '.50'); }
  add(2025, 2, 11, 'PHOTO EDITOR PRO ANNUAL', '-89.00'); add(2026, 2, 11, 'PHOTO EDITOR PRO ANNUAL', '-89.00');
  return out.join('\n');
})();
