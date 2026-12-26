/* يفحص ملفات اللعبة قبل البناء أو التنزيل: node check.js <مجلد اللعبة> [مجلد النسخة القديمة] */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [game, old] = process.argv.slice(2), bad = [], file = (d, f) => path.resolve(d, f);
for (const f of ['version.js', 'questions.js', 'fun.js', 'pics.js', 'art.js', 'nav.js', 'app.js']) { const r = cp.spawnSync(process.execPath, ['--check', file(game, f)], { encoding: 'utf8' }); if (r.status) bad.push(`${f}: خطأ في الكود\n${r.stderr.split('\n').slice(0, 4).join('\n')}`); }
if (!bad.length) {
  /* النسخ القديمة ما فيها fun.js أو pics.js */
  const src = (d, f) => fs.existsSync(file(d, f)) ? fs.readFileSync(file(d, f), 'utf8') : '', get = n => `${n}: typeof ${n} === 'undefined' ? [] : ${n}`;
  const read = d => new Function(['questions.js', 'fun.js', 'pics.js'].map(f => src(d, f)).join('\n') + `\nreturn { BANK, LETTERS, LISTS, ACTS, ${['FACTS', 'DUMB', 'PICS', 'GRADE'].map(get)} };`)(), { BANK, LETTERS, LISTS, ACTS, FACTS, DUMB, PICS, GRADE } = read(game);
  const plain = s => String(s).replace(/[\u064B-\u0652\u2066\u2069]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/[؟?.،«»]/g, '').replace(/\s+/g, ' ').trim(), text = s => typeof s === 'string' && !!s.trim(), seen = new Map();
  const once = (k, where) => { if (seen.has(k)) bad.push(`مكرر: ${k} (${seen.get(k)} و${where})`); seen.set(k, where); };
  const flags = fs.readFileSync(file(game, 'art.js'), 'utf8');
  if (new Set(BANK.map(c => c.id)).size !== BANK.length || BANK.some(c => c.id.startsWith('my') || ['race', 'hex', 'list', 'act', 'all', 'board', 'lists', 'acts', 'facts', 'dumb', 'pics', 'fib', 'rope', 'cover', 'vault', 'maze'].includes(c.id))) bad.push('رقم فئة مكرر أو محجوز');
  for (const c of BANK) { c.q.forEach((q, i) => { const at = `${c.id}[${i}]`; if (![1, 2, 3, 4, 5, 6].includes(q[0]) || !q.slice(1, 6).every(text) || q.length < 6 || q.length > 7) bad.push(`${at}: سؤال ناقص`); else if (new Set(q.slice(2, 6).map(plain)).size !== 4) bad.push(`${at}: خيارات مكررة`); if (q[6] && !new RegExp(`\\b${q[6]}\\b`).test(flags)) bad.push(`${at}: العلم ${q[6]} مو مرسوم`); once(plain(q[1]) + (q[6] || ''), at); });
    for (const l of [1, 2, 3, 4, 5, 6]) if (c.q.filter(q => q[0] === l).length < 4) bad.push(`${c.id}: أسئلة الصعوبة ${l} أقل من أربعة`); }
  /* رقم صعوبة لكل حرف وقائمة وكلمة وصورة */
  const levels = (name, s, n) => { if (typeof s !== 'string' || s.length !== n || /[^1-6]/.test(s)) bad.push(`GRADE ${name}: لازم ${n} رقم من 1 إلى 6، والموجود ${s?.length}`); };
  Object.keys(LETTERS).forEach((l, i) => levels(`حرف ${l}`, GRADE.letters?.[i], LETTERS[l].length)); if (GRADE.letters?.length !== Object.keys(LETTERS).length) bad.push('GRADE letters: عددها مو عدد الحروف');
  for (const [k, a] of Object.entries({ lists: LISTS, acts: ACTS, facts: FACTS, dumb: DUMB, pics: PICS })) levels(k, GRADE[k], a.length);
  if (Object.keys(LETTERS).length < 25) bad.push('الحروف أقل من 25');
  for (const l in LETTERS) LETTERS[l].forEach((q, i) => { const at = `حرف ${l}[${i}]`; if (q.length !== 2 || !q.every(text)) return bad.push(`${at}: ناقص`); const f = plain(l)[0], a = plain(q[1]); if (a[0] !== f && a.replace(/^ال/, '')[0] !== f) bad.push(`${at}: «${q[1]}» ما يبدأ بالحرف`); once(plain(q[0]), at); });
  LISTS.forEach((d, i) => { const all = [...d.a, ...d.trap]; if (!text(d.q) || d.a.length !== 10 || d.trap.length !== 2 || !all.every(text) || new Set(all.map(plain)).size !== 12) bad.push(`القائمة ${i}: لازم 10 إجابات وفخين بدون تكرار`); for (const k in d.alt || {}) if (!all.includes(d.alt[k])) bad.push(`القائمة ${i}: «${k}» مربوطة بإجابة مو موجودة`); once(plain(d.q), `القائمة ${i}`); });
  ACTS.forEach((a, i) => text(a) ? once(plain(a), `ولا كلمة ${i}`) : bad.push(`ولا كلمة ${i}: فاضية`));
  FACTS.forEach((f, i) => { if (f.length !== 4 || !f.every(text)) bad.push(`صدق ولا خرط ${i}: لازم ثلاث جمل والتصحيح`); else f.slice(0, 3).forEach(x => once(plain(x), `صدق ولا خرط ${i}`)); });
  DUMB.forEach((d, i) => { if (d.length !== 2 || !d.every(text)) bad.push(`الوصف الغبي ${i}: ناقص`); else { once(plain(d[0]), `الوصف الغبي ${i}`); once('جواب ' + plain(d[1]), `الوصف الغبي ${i}`); } });
  PICS.forEach((p, i) => { if (p.length !== 2 || !p.every(text) || /<(script|image|foreignObject)|href=|\son\w+=/i.test(p[1])) bad.push(`الصورة ${i}: ناقصة أو فيها شي غير الرسم`); else once('صورة ' + plain(p[0]), `الصورة ${i}`); });
  if (old && fs.existsSync(file(old, 'questions.js'))) { const o = read(old), key = q => plain(q[1]) + (q[6] || '');
    /* السجل بالأرقام: القديم يبقى في مكانه. تصحيح نص السؤال مسموح، ونقله من مكانه لا */
    const same = (name, was, now) => { if (now.length < was.length) bad.push(`${name}: انحذفت أسئلة قديمة (${was.length} وصارت ${now.length})`); was.forEach((k, i) => { const j = now.indexOf(k); if (j >= 0 && j !== i) bad.push(`${name}: «${k}» انتقل من ${i} إلى ${j}`); }); };
    for (const c of o.BANK) { const n = BANK.find(x => x.id === c.id); if (n) same(c.id, c.q.map(key), n.q.map(key)); else bad.push(`انحذفت الفئة ${c.id}`); }
    if (Object.keys(o.LETTERS).some((l, i) => Object.keys(LETTERS)[i] !== l)) bad.push('ترتيب الحروف تغيّر'); else for (const l in o.LETTERS) same(`حرف ${l}`, o.LETTERS[l].map(q => plain(q[0])), LETTERS[l].map(q => plain(q[0])));
    same('القوائم', o.LISTS.map(d => plain(d.q)), LISTS.map(d => plain(d.q))); same('ولا كلمة', o.ACTS.map(plain), ACTS.map(plain));
    same('صدق ولا خرط', o.FACTS.map(f => plain(f[2])), FACTS.map(f => plain(f[2]))); same('الوصف الغبي', o.DUMB.map(d => plain(d[1])), DUMB.map(d => plain(d[1]))); same('الصورة المغطاة', o.PICS.map(p => plain(p[0])), PICS.map(p => plain(p[0]))); }
  if (!bad.length) console.log(`الأسئلة سليمة: ${BANK.length} فئة، ${BANK.reduce((n, c) => n + c.q.length, 0)} سؤال، ${Object.values(LETTERS).flat().length} سؤال حروف، ${LISTS.length} قائمة، ${ACTS.length} كلمة تمثيل، ${FACTS.length} صدق ولا خرط، ${DUMB.length} وصف غبي، ${PICS.length} صورة${old ? '، والترتيب القديم محفوظ' : ''}`);
}
if (bad.length) { console.error(bad.slice(0, 40).join('\n')); process.exit(1); }
