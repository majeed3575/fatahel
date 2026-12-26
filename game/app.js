{
/* ===== إعدادات تقدر تغيرها ===== */
const NAME = 'استراحة الفسح';
const TAGLINE = 'فريقين، شاشة وحدة، وخمس فقرات ورهان أخير يكشف مين بطل الاستراحة.';
const SECS = { board: 60, hex: 30, list: 30, act: 60, race: 20, buzz: 8, bet: 60, fib: 30, dumb: 30, rope: 15, cover: 60, vault: 45, maze: 60 };
/* المستويات. كل سؤال صعوبته من 1 إلى 6: g = من وين يبدأ المستوى ووين يوصل، row = صعوبة خانات كل فئة في اللوحة (200، 200، 400، 400، 600، 600)، maze = طول المتاهة */
const LEVELS = {
  1: { name: 'سهل', all: 'السهلة', how: 'للعيال والعايلة. تبدأ خفيفة مرة وتوصل للوسط.', g: [1, 3], row: [1, 1, 2, 2, 3, 3], maze: [21, 25] },
  2: { name: 'متوسط', all: 'المتوسطة', how: 'للربع. تبدأ سهلة وتوصل لأسئلة تتعبكم.', g: [2, 5], row: [2, 3, 3, 4, 4, 5], maze: [25, 29] },
  3: { name: 'صعب', all: 'الصعبة', how: 'للي واثق من نفسه. تبدأ من الوسط وتوصل لأصعب شي عندنا.', g: [4, 6], row: [4, 4, 5, 5, 6, 6], maze: [31, 35] },
};
const RACE = [1, 1, 1, 1, 2, 2, 2, 3, 3, 3];          // نقاط كل سؤال في «مين أسرع؟» من RACE_PTS
const RACE_PTS = { 1: 100, 2: 200, 3: 300 };
const FIB_N = 8, DUMB_N = 10, COVER_N = 6;             // كم جولة في «صدق ولا خرط» و«الوصف الغبي» و«الصورة المغطاة»
const ROPE_END = 4, ROPE_MAX = 24;                     // كم سحبة تطيّح الفريق، وأكثر عدد أسئلة في «شد الحبل»
const CODE = 5, VAULT_MAX = 24;                        // كم رقم في سر الخزنة، وأكثر عدد أسئلة
const ORDER = ['race', 'list', 'hex', 'act', 'board']; // فقرات التحديات القديمة. الجديدة يختارها newOrder
const TO_WIN = 3;                                      // كم فقرة تكفي للفوز بالتحدي
const KEY = 'fatahel.v1';

/* ===== الحالة ===== */
const app = document.getElementById('app'), top_ = document.getElementById('top'), over = document.getElementById('over'), say = document.getElementById('say');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fresh = () => ({ view: 'home', names: ['الدلّة', 'الفنجان'], wins: [0, 0], used: {}, era: {}, custom: [], pick: [], lvl: 2, mute: false, quiet: false, inMatch: false, run: { good: [0, 0], bad: [0, 0] }, glory: {} });
let S = fresh();
/* شاشة التلفزيون (وأي شاشة عريضة): كل شي في شاشة وحدة بدون نزول، والحجم يكبر مع الشاشة */
const root = document.documentElement, WIDE = matchMedia('(min-width:940px) and (min-aspect-ratio:29/20)');
const tv = () => root.classList.contains('tv');
const APP = /FatahelTV/.test(navigator.userAgent), TVUA = APP || /Android TV|GoogleTV|SMART-TV|SmartTV|Tizen|Web0S|BRAVIA|AFT[A-Z]|HbbTV/i.test(navigator.userAgent);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { save.off = true; /* التخزين مقفل: اللعبة تكمل بدون حفظ */ } };
/* المحفوظ إذا كان ناقص أو خربان: ناخذ منه الصالح بس */
const clean = d => { const f = fresh(), plain = o => o && typeof o === 'object' && !Array.isArray(o); if (!plain(d)) return f; const s = { ...f, ...d };
  for (const k in f) if (Array.isArray(f[k]) ? !Array.isArray(s[k]) : typeof f[k] === 'object' ? !plain(s[k]) : typeof s[k] !== typeof f[k]) s[k] = f[k];
  s.names = f.names.map((n, i) => typeof s.names[i] === 'string' && s.names[i] || n); s.wins = f.wins.map((_, i) => +s.wins[i] || 0);
  if (!LEVELS[s.lvl]) s.lvl = f.lvl; for (const k in s.used) if (!Array.isArray(s.used[k])) delete s.used[k];
  s.custom = s.custom.filter(c => c && typeof c.id === 'string' && typeof c.name === 'string' && Array.isArray(c.q) && c.q.length === 6 && c.q.every(Array.isArray)); return s; };
const cats = () => [...BANK, ...S.custom];
/* الشاشات اللي فيها لعب ماشي */
const BUSY = ['ask', 'hexask', 'list', 'act', 'race', 'fib', 'dumb', 'rope', 'cover', 'vault', 'maze', 'bet', 'mines'], KEEPS = ['ask', 'hexask', 'bet', 'mines'];

/* ===== سجل الأسئلة: السؤال اللي انعرض ما يرجع =====
   S.used = أرقام الأسئلة اللي انلعبت لكل فئة، وS.era يزيد لما تختارون إعادة الأسئلة */
const LKEYS = Object.keys(LETTERS), lk = l => 'L' + LKEYS.indexOf(l);
const rnd = a => a[Math.random() * a.length | 0];
const free = (key, n, ok = () => true) => { const u = new Set(S.used[key]); return [...Array(n).keys()].filter(i => !u.has(i) && ok(i)); };
const mark = (key, i) => { if (i === undefined) return; const u = S.used[key] ??= []; if (!u.includes(i)) { u.push(i); push(); } };
/* المستوى الحين: مستوى التحدي إذا نلعب تحدي، وإلا اللي اختاروه للفقرة */
const lvl = () => { const l = inM() ? S.match.lvl : S.lvl; return LEVELS[l] ? l : 2; };
const inLv = (g, l = lvl()) => g >= LEVELS[l].g[0] && g <= LEVELS[l].g[1];
const own = c => c.id.startsWith('my'); // فئة كتبوها اللاعبين: أسئلتها ست، ومستوياتها 1 و2 و3 بس
const gradeOf = key => { const c = BANK.find(x => x.id === key); if (c) return i => c.q[i][0]; const s = key[0] === 'L' ? GRADE.letters[+key.slice(1)] : GRADE[key]; return i => +s?.[i] || 4; };
/* التدرّج: p من 0 (أول الجولة) إلى 1 (آخرها). وفي التحدي كل فقرة تبدأ وتخلص أصعب شوي من اللي قبلها */
const climb = (p, l = lvl()) => { const [a, b] = LEVELS[l].g; if (inM()) p = .1 * Math.min(4, S.match.log.length) + .6 * p; return a + Math.round(p * (b - a)); };
/* أقرب الأسئلة للصعوبة المطلوبة. اللي داخل المستوى أولى من اللي براه */
const off = (g, to, l) => Math.abs(g - to) + (inLv(g, l) ? 0 : 6);
const nearest = (ids, grade, to, l = lvl()) => { const m = Math.min(...ids.map(i => off(grade(i), to, l))); return rnd(ids.filter(i => off(grade(i), to, l) === m)); };
const pickOne = (key, n, to, l) => nearest(free(key, n), gradeOf(key), to, l);
const left = (key, n, l) => { const g = l && gradeOf(key); return free(key, n, g ? i => inLv(g(i), l) : undefined).length; };
const rounds = (c, l = lvl()) => own(c) ? Math.min(...[1, 2, 3].map(x => free(c.id, c.q.length, i => c.q[i][0] === x).length >> 1)) : left(c.id, c.q.length, l) / 6 | 0;
const held = id => new Set(S.board?.cats.filter(c => c.id === id).flatMap(c => c.qs.map(q => q.i))); // أسئلة محجوزة في اللوحة المفتوحة
const forRace = c => { const h = held(c.id); return free(c.id, c.q.length, i => !h.has(i)); };
const freeLetters = () => LKEYS.filter(l => free(lk(l), LETTERS[l].length).length);
const stock = {
  board: l => cats().reduce((n, c) => n + (own(c) ? left(c.id, c.q.length) : left(c.id, c.q.length, l)), 0),
  race: l => BANK.reduce((n, c) => n + left(c.id, c.q.length, l), 0),
  hex: l => LKEYS.reduce((n, x) => n + left(lk(x), LETTERS[x].length, l), 0),
  list: l => left('lists', LISTS.length, l),
  act: l => left('acts', ACTS.length, l),
  fib: l => left('facts', FACTS.length, l),
  dumb: l => left('dumb', DUMB.length, l),
  cover: l => left('pics', PICS.length, l),
  rope: l => stock.race(l), vault: l => stock.race(l), maze: () => Infinity,
};
/* الفقرات اللي أسئلتها من الفئات: فيها أسئلة تكفي كل مستوى لحاله. الباقي إذا خلص مستواها ناخذ الأقرب له */
const STRICT = ['race', 'rope', 'vault'];
const KEYS = { race: () => BANK.map(c => c.id), rope: () => KEYS.race(), vault: () => KEYS.race(), fib: () => ['facts'], dumb: () => ['dumb'], cover: () => ['pics'], hex: () => LKEYS.map(lk), list: () => ['lists'], act: () => ['acts'], all: () => [...cats().map(c => c.id), ...LKEYS.map(lk), 'lists', 'acts', 'facts', 'dumb', 'pics'] };
/* نسخة 4 بدّلت أسئلة كثيرة في أماكنها: عهدها يبدأ من 1000، والسجل اللي قبله نخلي منه الأسئلة اللي بقت بس */
const AGE = 1000;
const lift = o => { for (const k of [...BANK.map(c => c.id), ...LKEYS.map(lk)]) if ((+o.era[k] || 0) < AGE) { if (Array.isArray(o.used[k])) o.used[k] = o.used[k].filter(i => KEPT[k]?.includes(i)); o.era[k] = (+o.era[k] || 0) + AGE; } return o; };
/* لوحة مفتوحة من قبل التحديث: الخانات اللي ما انلعبت تاخذ أسئلة من المستوى الجديد */
const renew = b => { for (const [x, c] of b.cats.entries()) { const now = BANK.find(k => k.id === c.id); if (!now) continue;
    for (const [y, q] of c.qs.entries()) { const is = now.q[q.i]; if (q.done !== null || b.cur && b.cur.c === x && b.cur.i === y || is && is[1] === q.q) continue;
      const i = nearest(free(c.id, now.q.length, n => !c.qs.some(z => z.i === n)), n => now.q[n][0], LEVELS[2].row[y], 2); if (i !== undefined) Object.assign(q, { q: now.q[i][1], a: now.q[i][2], p: now.q[i][6], i }); } }
  b.prev = null; if (b.snap) { const { snap, ...rest } = b; b.snap = JSON.stringify({ ...rest, cur: null }); } };
/* l = نعيد أسئلة هالمستوى بس */
const refill = (keys, l) => { for (const k of keys) { S.used[k] = l ? (S.used[k] || []).filter(i => !inLv(gradeOf(k)(i), l)) : []; S.era[k] = (S.era[k] || 0) + 1; } push(); };

/* السجل ينحفظ في حساب اللاعب إذا الصفحة مفتوحة من claude.ai، وإلا يبقى في المتصفح */
const cloud = { ref: null, ready: false, busy: false, t: 0 };
const mineOnly = k => !k.startsWith('my');
const push = () => { if (!cloud.ready) return; clearTimeout(cloud.t); cloud.t = setTimeout(flush, 1200); };
const flush = async () => { if (cloud.busy) return push(); cloud.busy = true;
  const pick = o => Object.fromEntries(Object.entries(o).filter(([k]) => mineOnly(k)));
  try { await cloud.ref.set({ used: pick(S.used), era: pick(S.era) }); } catch (e) { if (e?.code === 'unavailable' && !cloud.again) { cloud.again = true; setTimeout(push, 4000); } else cloud.ready = false; } finally { cloud.busy = false; } };
/* يدمج السجلين: الأحدث عهدًا يغلب، وإذا تساووا نجمعهم. يرجع true إذا عندنا شي مو محفوظ في الحساب */
const absorb = got => { const d = lift({ used: { ...got.used }, era: { ...got.era } }); let more = false; const list = x => Array.isArray(x) ? x.filter(Number.isInteger) : [];
  for (const k of new Set([...Object.keys(d.used || {}), ...Object.keys(S.used)].filter(mineOnly))) { const there = list(d.used?.[k]), a = +d.era?.[k] || 0, b = S.era[k] || 0;
    if (a > b) { S.era[k] = a; S.used[k] = there; } else if (a < b) more = true; else { S.used[k] = [...new Set([...(S.used[k] || []), ...there])]; if (S.used[k].length > there.length) more = true; } }
  return more; };
const connect = async () => { try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = await user?.id(); if (!db || !id) return;
    cloud.ref = db.doc(`data/users/${id}/seen`);
    cloud.ref.onSnapshot(snap => { const more = absorb(snap.data() || {}); if (!snap.metadata.fromCache) { cloud.ready = true; if (more) push(); }
      save(); if (['home', 'setup'].includes(S.view) && !over.innerHTML && document.activeElement?.tagName !== 'INPUT') render(); }, () => { cloud.ready = false; });
  } catch { /* بدون حساب: السجل يبقى في المتصفح */ } };
const team = t => `فريق ${esc(S.names[t])}`;
const nq = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;

/* ===== الصوت والوقت ===== */
let ac;
const beep = (f = 600, d = .09, type = 'triangle', at = 0, vol = .16) => {
  if (S.mute) return;
  try { ac ??= new AudioContext(); if (ac.state !== 'running') ac.resume().catch(() => {}); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch { /* المتصفح ما يدعم الصوت */ }
};
const good = () => [523, 659, 784].forEach((f, i) => beep(f, .16, 'triangle', i * .09));
const bad = () => [260, 190].forEach((f, i) => beep(f, .22, 'sawtooth', i * .16));
const T = { id: 0, left: 0, total: 1, end: null, was: false };
const drawClock = () => document.querySelectorAll('.clock').forEach(c => { c.querySelector('b').textContent = T.left; c.querySelector('i').style.width = T.left / T.total * 100 + '%'; c.classList.toggle('low', T.left <= 5); c.querySelector('button')?.replaceChildren(T.id ? 'وقّف' : T.left ? 'كمّل' : 'من جديد'); });
const stop = () => { clearInterval(T.id); T.id = 0; };
const run = () => { stop(); T.id = setInterval(() => { T.left--; if (T.left <= 0) { T.left = 0; stop(); beep(180, .6, 'sawtooth'); drawClock(); T.end?.(); return; } if (T.left <= 5) beep(880, .06); drawClock(); }, 1000); drawClock(); };
const clock = (sec, end = null, go = true) => { stop(); T.left = T.total = sec; T.end = end; if (go) run(); };
const clockHTML = (btn = true) => `<div class="clock"><b>${T.left}</b><span><i style="width:${T.left / T.total * 100}%"></i></span>${btn ? '<button data-a="clock">وقّف</button>' : ''}</div>`;

/* ===== أجزاء مشتركة ===== */
const btn = (a, label, v = '', cls = '', dis = false) => `<button type="button" class="btn ${cls}" data-a="${a}" data-v="${v}"${dis ? ' disabled' : ''}>${label}</button>`;
const shortTeam = t => tv() && S.names[t].length > 8 ? esc(S.names[t]) : team(t);
const long = t => S.names[t].length > 8 ? 'long' : '';
const duel = (score, turn, extra = () => '', sub = t => turn === t ? 'الدور عليكم' : 'انتظار') => `<section class="duel ${turn === null ? 'calm' : ''}">${[0, 1].map(t => `<div class="side t${t} ${turn === t ? 'on' : ''}">${t ? ART.finjan() : ART.dallah()}<div><h2 class="${long(t)}">${shortTeam(t)}</h2><p>${sub(t)}</p></div><strong class="${String(score[t]).length > 4 ? 'wide' : ''}">${score[t]}</strong>${extra(t)}</div>`).join('')}</section>`;
const dialog = html => { over.innerHTML = `<div class="veil"><div class="box" role="dialog" aria-modal="true">${html}</div></div>`; Nav.after(S.view); };
/* وسط المتاهة ما فيه خانات: الأسهم تحرك اللاعب */
const blind = () => S.view === 'maze' && S.maze?.st === 'play';
const shut = () => { if (!over.innerHTML) return; over.innerHTML = ''; Keys.close(); blind() ? Nav.clear('maze') : Nav.after(S.view); };
const toast = m => { hushTalk(); say.textContent = m; say.className = 'show'; clearTimeout(toast.t); toast.t = setTimeout(() => say.className = '', 2600); };
const hush = () => { say.className = ''; };

/* ===== الدلة والفنجان يطقطقون ===== */
const chat = document.createElement('div'); chat.id = 'talk'; chat.setAttribute('role', 'status'); document.body.append(chat);
const hushTalk = () => { clearTimeout(chat.t); chat.className = ''; };
const said = {};
/* t = مين يتكلم، kind = المناسبة. الجملة ما ترجع لين تخلص الباقيات */
const talk = (t, kind, plus = '', line = '') => { if (S.quiet && !line) return false;
  if (!line) { const all = SAY[kind], left = said[kind]?.length ? said[kind] : shuffle(all); line = left.pop(); said[kind] = left; }
  hush(); clearTimeout(chat.t); chat.innerHTML = `${t ? ART.finjan() : ART.dallah()}<p>${plus ? `<b>${plus}</b>` : ''}${esc(line.replaceAll('{a}', S.names[t]).replaceAll('{b}', S.names[1 - t]))}</p>`;
  chat.className = ''; void chat.offsetWidth; chat.className = `show t${t}`; chat.t = setTimeout(hushTalk, 4600); return true; };

/* ===== الألقاب: محفوظة باسم الفريق ===== */
const TITLES = [...Object.entries(FEATS).map(([id, [name, how, ic]]) => ({ id, name, how, ic })), ...BANK.filter(c => EXPERT[c.id]).map(c => ({ id: c.id, name: EXPERT[c.id], how: c.name, ic: c.id, cat: true }))];
const glory = t => { const n = '@' + S.names[t], g = S.glory[n]; if (g && Array.isArray(g.t) && g.c && typeof g.c === 'object') return g; return { c: {}, t: [], m: 0 }; };
const setGlory = (t, f) => { const g = glory(t); f(g); S.glory['@' + S.names[t]] = g; };
let news = [];
const earn = (t, id) => { if (glory(t).t.includes(id)) return false; setGlory(t, g => g.t.push(id)); news.push([t, id]); return true; };
const nameOf = id => TITLES.find(x => x.id === id)?.name || '';
const lastTitle = t => nameOf(glory(t).t.at(-1));
const newsHTML = () => news.length ? `<ul class="news">${news.slice(-4).map(([t, id]) => `<li class="t${t}">${icon('cup')}<span>لقب جديد لـ${team(t)}</span><b>${esc(nameOf(id))}</b></li>`).join('')}</ul>` : '';

/* كل نتيجة سؤال تمر من هنا: w = مين جاوب صح، turn = مين كان دوره. يحسب السلسلة والألقاب ويختار التعليق */
const react = (w, turn, { id = '', v = 0, plus = '', led = false, mute = false } = {}) => { const R = S.run, had = news.length;
  if (w !== null) { R.good[w]++; R.bad[w] = 0; if (R.good[w] >= 5) earn(w, 'streak');
    if (EXPERT[id]) { setGlory(w, g => { g.c[id] = (+g.c[id] || 0) + 1; }); if (glory(w).c[id] >= EXPERT_AT) earn(w, id); } }
  if (turn !== null && w !== turn) { R.bad[turn]++; R.good[turn] = 0; }
  if (news.length > had) { const [t, x] = news.at(-1); good(); return talk(t, '', plus, `لقب جديد لفريق {a}: «${nameOf(x)}»`); }
  if (mute) return false;
  const k = w !== null && R.good[w] && R.good[w] % 3 === 0 ? [w, 'hit3'] : turn !== null && w !== turn && R.bad[turn] % 3 === 0 ? [1 - turn, 'miss3'] : led ? [w, 'lead'] : w !== null && v >= 600 && Math.random() < .7 ? [w, 'big'] : Math.random() > .5 ? null : w === null ? Math.random() < .3 ? [Math.random() * 2 | 0, 'none'] : [1 - (turn ?? 0), 'miss'] : turn !== null && w !== turn ? [w, 'steal'] : [w, 'hit'];
  return k ? talk(k[0], k[1], plus) : false; };
const go = v => { stop(); T.was = false; if (v === 'board' || v === 'hex') S.inMatch = !!S[v]?.m; over.innerHTML = ''; Keys.close(); if (v === 'board' && S.board?.plant) v = 'mines'; if (v !== 'board') hush(); if (!['board', 'match', 'end', 'hex'].includes(v)) hushTalk(); S.view = v; render(); scrollTo(0, 0); };
const MODES = [
  ['board', 'لوحة الفئات', 'ست فئات و36 سؤال. كل ما زادت النقاط زادت الصعوبة.', 'setup'],
  ['hex', 'الحروف', 'الجواب يبدأ بالحرف. وصّلوا طريقكم من طرف لطرف.', 'hexnew'],
  ['list', 'القائمة', 'عشر إجابات صح وفخّين. اكتب إجابتك واللعبة تحكم.', 'listnew'],
  ['act', 'ولا كلمة', 'واحد يمثّل بدون كلام والباقي يخمّن في دقيقة.', 'actnew'],
  ['race', 'مين أسرع؟', 'سؤال وأربع خيارات وزر لكل فريق. اللي يضغط أول يجاوب، وإذا غلط راحت الفرصة للثاني.', 'racenew'],
  ['fib', 'صدق ولا خرط', 'ثلاث معلومات غريبة، وحدة منها كذب. اكشفوها.', 'fibnew'],
  ['dumb', 'الوصف الغبي', 'نوصف لكم شي تعرفونه بأغبى طريقة. وش هو؟', 'dumbnew'],
  ['rope', 'شد الحبل', 'كل جواب صح يسحب الحبل، لين يطيح الفريق الثاني.', 'ropenew'],
  ['cover', 'الصورة المغطاة', 'رسمة تنكشف مربع مربع، وكل مربع ينقص نقاطكم.', 'covernew'],
  ['vault', 'الخزنة', 'الجواب الصح يكشف الرقم السري. اللي يفتحها ياخذ اللي داخلها.', 'vaultnew'],
  ['maze', 'وجّهني', 'متاهة، واللي ماسك الريموت ظهره للشاشة وفريقه يوجهه.', 'mazenew'],
];
const MODE = Object.fromEntries(MODES.map(([id, name, , start]) => [id, { name, start }]));
const chip = (id, l) => { const n = stock[id](l); if (l && id === 'maze') return ['', 'متاهات قصيرة', 'متاهات متوسطة', 'متاهات طويلة'][l]; return !n ? 'خلصت، وتقدرون تعيدونها' : id === 'list' ? nq(n, 'قائمة جديدة', 'قائمتين جديدتين', 'قوائم جديدة', 'قائمة جديدة') : id === 'act' ? nq(n, 'كلمة جديدة', 'كلمتين جديدتين', 'كلمات جديدة', 'كلمة جديدة') : id === 'maze' ? 'متاهة جديدة كل مرة' : id === 'cover' ? nq(n, 'صورة جديدة', 'صورتين جديدتين', 'صور جديدة', 'صورة جديدة') : id === 'dumb' ? nq(n, 'وصف جديد', 'وصفين جديدين', 'أوصاف جديدة', 'وصف جديد') : nq(n, 'سؤال جديد', 'سؤالين جديدين', 'أسئلة جديدة', 'سؤال جديد'); };
/* فقرات التحدي: أربع عشوائية فيها أسئلة تكفي، ولوحة الفئات آخر شي */
const newOrder = l => { const min = { race: 40, rope: ROPE_MAX, vault: VAULT_MAX, hex: 60, act: 40, fib: FIB_N, dumb: DUMB_N, cover: COVER_N }, all = shuffle(MODES.map(m => m[0]).filter(id => id !== 'board')), ok = id => stock[id](STRICT.includes(id) ? l : undefined) >= (min[id] || 1); return [...all.filter(ok), ...all.filter(id => !ok(id))].slice(0, 4).concat('board'); };
const order = () => { const o = S.match.order; return Array.isArray(o) && o.length === ORDER.length && o.every(id => MODE[id]) ? o : ORDER; };
const lvlOf = m => LEVELS[m.lvl] ? m.lvl : 2;
const wonBy = t => S.match.log.filter(x => x.w === t).length;
/* المتصدر بعد الفقرات، والبطل ما يتحدد إلا بعد الرهان الأخير */
const lead = () => { const m = S.match, p = [wonBy(0), wonBy(1)]; if (p[0] >= TO_WIN) return 0; if (p[1] >= TO_WIN) return 1; return m.log.length >= ORDER.length && p[0] !== p[1] ? +(p[1] > p[0]) : null; };
const champ = () => S.match.final;
const tied = () => { const m = S.match; return m.final === null && (!!m.tie || lead() === null && m.log.length >= ORDER.length); };
const path = () => { const m = S.match, c = m.tie ? 0 : lead(); return `<ol class="path">${order().map((id, i) => { const x = m.log[i], now = c === null && i === m.log.length; return `<li class="m-${id} ${x ? x.w === null ? 'tie' : 'w' + x.w : now ? 'now' : 'later'}">${PIC[id]()}<b>${MODE[id].name}</b><span>${x ? x.w === null ? 'تعادل' : `فاز ${team(x.w)}` : now ? 'الفقرة الحين' : c === null ? 'بعدين' : 'ما احتجناها'}</span></li>`; }).join('')}</ol>`; };

const SAME = 'هذا اسم الفريق الثاني، اختاروا غيره';
const HINT = 'التحدي خمس فقرات. اللي يفوز بثلاث يتصدر، والرهان الأخير يحسم البطل.';
/* ===== الشاشات ===== */
const V = {
  home: () => tv() ? `<section class="hero">${ART.lantern}${ART.lantern}
      <div class="stage">${ART.dallah()}<div class="plate"><h1>${NAME}</h1><p>${TAGLINE}</p>
        <div class="night">${[0, 1].map(t => `<button type="button" class="t${t}" data-a="name" data-v="${t}" data-h="اضغطوا OK عشان تغيرون اسم الفريق. الرقم هو الفقرات اللي فاز فيها الليلة."><span>${lastTitle(t) || `الفريق ${t ? 'الثاني' : 'الأول'}`}</span><strong>${esc(S.names[t])}</strong><b>${S.wins[t]}</b></button>`).join('')}</div>
        <div class="row">${S.match ? btn('go', champ() === null ? 'كمّلوا التحدي' : 'شوفوا البطل', 'match', 'sun') : btn('matchnew', 'ابدأوا التحدي', '', 'sun')}${S.board && !S.board.m ? btn('go', 'كمّلوا اللوحة', 'board', 'thin') : ''}${S.hex && !S.hex.m ? btn('go', 'كمّلوا الحروف', 'hex', 'thin') : ''}</div></div>${ART.finjan()}</div></section>
    <div class="sadu"></div>
    <section class="rail">${MODES.map(([id, n, d]) => `<button type="button" class="mode m-${id}" data-a="mode" data-v="${id}" data-h="${d} ${chip(id)}.">${PIC[id]()}<b>${n}</b></button>`).join('')}</section>
    <p id="hint">${HINT}</p>` : `<section class="hero">${ART.lantern}${ART.lantern}
      <div class="stage">${ART.dallah()}<div class="plate"><h1>${NAME}</h1><p>${TAGLINE}</p>
        <div class="night">${[0, 1].map(t => `<label class="t${t}"><span>${lastTitle(t) || `الفريق ${t ? 'الثاني' : 'الأول'}`}</span><input id="name${t}" maxlength="14" value="${esc(S.names[t])}" autocomplete="off"><b>${S.wins[t]}</b></label>`).join('')}</div>
        <small>الرقم = الفقرات اللي فاز فيها الفريق الليلة${S.wins[0] + S.wins[1] ? '. <button class="link" data-a="zero">صفّر السهرة</button>' : ''}</small>
        <div class="row">${S.match ? btn('go', champ() === null ? 'كمّلوا التحدي' : 'شوفوا البطل', 'match', 'sun') : btn('matchnew', 'ابدأوا التحدي', '', 'sun')}${S.board && !S.board.m ? btn('go', 'كمّلوا اللوحة', 'board', 'thin') : ''}${S.hex && !S.hex.m ? btn('go', 'كمّلوا الحروف', 'hex', 'thin') : ''}</div><small>${HINT} <button class="link" data-a="titles">الألقاب</button></small></div>${ART.finjan()}</div></section>
    <div class="sadu"></div>
    <section class="modes"><h2>أو العبوا فقرة وحدة</h2><p>السؤال اللي ينلعب ما يرجع في أي فقرة. السجل محفوظ ${cloud.ready ? 'في حسابكم ويمشي معكم على أي جهاز' : save.off ? 'لين تسكرون الصفحة بس، لأن المتصفح ما يسمح بالحفظ' : 'على هذا الجهاز'}. <button class="link" data-a="again">أعيدوا كل الأسئلة من جديد</button></p>${MODES.map(([id, n, d]) => `<button class="mode m-${id}" data-a="mode" data-v="${id}">${PIC[id]()}<span><b>${n}</b>${d}<em>${chip(id)}</em></span></button>`).join('')}</section>
    <section class="own"><div><h2>فئاتكم الخاصة</h2><p>اكتبوا ستة أسئلة عن العيال أو الربع أو الدوام، وتطلع لكم فئة جاهزة في اللوحة. تنحفظ على هذا الجهاز بس.</p>${btn('make', 'اصنع فئة', '', 'sun')}</div>
      <ul>${S.custom.length ? S.custom.map(c => `<li>${icon('mine')}<b>${esc(c.name)}</b>${btn('make', 'تعديل', c.id, 'thin')}${btn('unmake', 'حذف', c.id, 'thin')}</li>`).join('') : `<li class="none">ما فيه فئات للحين. مثال: «مواقف أبوي» أو «سنة أولى جامعة».</li>`}</ul></section>
    <div class="sadu"></div>`,

  own: () => `<section class="page"><div class="head"><h1>فئاتكم الخاصة</h1><p>اصنعوا فئة بستة أسئلة عن العيال أو الربع، وتطلع لكم في اللوحة. تنحفظ على هذا الجهاز بس.</p></div>
      <ul class="mine">${S.custom.map(c => `<li>${icon('mine')}<b>${esc(c.name)}</b>${btn('make', 'تعديل', c.id, 'thin')}${btn('unmake', 'حذف', c.id, 'thin')}</li>`).join('') || '<li class="none">ما فيه فئات للحين. مثال: «مواقف أبوي» أو «سنة أولى جامعة».</li>'}</ul>
      <div class="row bar">${btn('make', 'اصنعوا فئة جديدة', '', 'sun')}${btn('go', 'الرئيسية', 'home', 'thin')}</div></section>`,

  match: () => { const m = S.match, c = champ();
    const sub = t => nq(wonBy(t), 'فاز بفقرة', 'فاز بفقرتين', 'فقرات', 'فقرة').replace(/^0 .*/, 'ما فاز بفقرة للحين').replace(/^(\d)/, 'فاز بـ$1');
    if (c !== null) return `<section class="play fin ${news.length ? 'withnews' : ''}"><div class="card champ t${c}">${c ? ART.finjan('#fff4e2', '#f3cf9f') : ART.dallah('#dfe5ff', '#aebcff')}<h1>${team(c)} بطل التحدي!</h1><p class="ans">${wonBy(c)} : ${wonBy(1 - c)}</p>${m.how === 'sudden' ? '<p>حسموها بسؤال واحد بعد التعادل.</p>' : m.how === 'bet' ? `<p>${m.flip ? 'قلبوها في الرهان الأخير' : 'ثبتوا في الرهان الأخير'}، <bdi>${m.end[c]}</bdi> : <bdi>${m.end[1 - c]}</bdi></p>` : ''}${newsHTML()}</div>${path()}
      <div class="row">${btn('matchnew', 'تحدي جديد', '', 'sun')}${btn('matchendok', 'الرئيسية', '', 'thin')}</div></section>`;
    if (lead() !== null && !m.tie) return `<section class="play pathv">${duel([wonBy(0), wonBy(1)], null, undefined, sub)}<div class="head"><h1>الرهان الأخير</h1><p>${team(lead())} متصدر. كل فقرة فزتوا فيها صارت 1000 نقطة، وتراهنون منها.</p></div>${path()}
      <div class="acts"><div class="row">${btn('betnew', m.bet ? 'كمّلوا الرهان' : 'ابدأوا الرهان', '', 'sun')}${btn('betskip', 'توّجوا المتصدر', '', 'thin')}${btn('go', 'الرئيسية', 'home', 'thin')}</div></div></section>`;
    const next = tied() ? undefined : order()[m.log.length];
    return `<section class="play pathv">${duel([wonBy(0), wonBy(1)], null, undefined, sub)}<div class="head"><h1>${next ? `الفقرة ${m.log.length + 1} من ${ORDER.length}: ${MODE[next].name}` : 'تعادل! نحسمها بسؤال واحد'}</h1><p>${next ? `المستوى ${LEVELS[lvlOf(m)].name}، ويصعب فقرة بعد فقرة. اللي يفوز بثلاث يتصدر.` : 'أول فريق يجاوب صح ياخذ التحدي كله.'}</p></div>${path()}
      <div class="acts"><div class="row">${btn('stage', next ? S[next]?.m && ['board', 'hex'].includes(next) ? 'كمّلوا الفقرة' : 'ابدأوا الفقرة' : 'سؤال الحسم', '', 'sun')}${tv() && !m.log.length && !S[next]?.m ? '' : btn('go', 'الرئيسية', 'home', 'thin')}${m.log.length || S[next]?.m ? btn('matchend', 'إلغاء التحدي', '', 'thin') : btn('reroll', 'غيّروا الفقرات', '', 'thin') + btn('matchnew', 'غيّروا المستوى', '', 'thin')}</div></div></section>`; },

  bet: () => { const b = S.match.bet, t = b.t, n = b.put[t], cat = `<div class="tag">${icon(b.id)}<span>${esc(b.c)}</span>${n ? `<b>الرهان ${n}</b>` : ''}</div>`, sub = x => b.ok[x] !== null ? b.ok[x] ? 'صابوا' : 'غلطوا' : b.put[x] ? `راهنوا بـ${b.put[x]}` : x === t ? 'الدور عليكم' : 'انتظار';
    const q = b.st === 'ask' || b.st === 'show' ? BANK.find(c => c.id === b.id).q[b.q[t]] : null;
    return `<section class="play betv">${duel(b.sum, t, undefined, sub)}<div class="card">${cat}${q ? `<div class="q">${flag(q[6])}<h1>${esc(q[1])}</h1></div>${b.st === 'show' ? `<p class="ans">${esc(q[2])}</p>` : clockHTML()}`
      : b.st === 'put' ? `<h1>${team(t)}، بكم تراهنون؟</h1><p>${t === b.first ? 'عرفتوا الفئة بس، والسؤال من أصعب أسئلة مستواكم.' : `${team(1 - t)} راهنوا بـ${b.put[1 - t]}. دوركم.`} الصح يزيدكم الرهان، والغلط ينقصه.</p>`
      : `${t ? ART.finjan() : ART.dallah()}<h1>${team(t)}، السؤال لكم</h1><p>${t === b.first ? 'لكل فريق سؤال من نفس الفئة. لا يجاوب إلا فريقكم.' : `هذا آخر سؤال في التحدي. ${b.sum[t] + n > b.sum[1 - t] ? 'إذا صبتوا، البطولة لكم.' : 'إذا صبتوا، تتعادلون.'}`}</p>`}</div>
      <div class="acts ${b.st === 'show' ? 'ask3' : ''}">${b.st === 'put' ? `<div class="row">${[[4, 'الربع'], [2, 'النص'], [1, 'الكل']].map(([d, l]) => btn('betput', `${l}<small>${b.sum[t] / d}</small>`, d, 'c' + t)).join('')}</div>` : b.st === 'ready' ? `<div class="row">${btn('betask', 'أظهروا السؤال', '', 'sun')}</div>` : b.st === 'ask' ? `<div class="row">${btn('betshow', 'أظهر الجواب', '', 'sun')}</div>`
      : `<h2 class="mid">${team(t)} جاوب صح؟</h2><div class="row">${btn('betok', 'إي، صح', 1, 'c' + t)}${btn('betok', 'غلط', 0, 'thin')}</div>`}</div></section>`; },

  mines: () => { const b = S.board, t = b.plant.t;
    return `<section class="play">${duel(b.score, t, () => '', x => x === t ? 'تخبون اللغم' : 'غمّضوا عيونكم')}${b.plant.st === 'pick' ? `<div class="grid">${b.cats.map((c, ci) => `<article><h3>${icon(I[c.id] ? c.id : 'mine')}${esc(c.name)}</h3>${c.qs.map((q, i) => `<button data-a="mineset" data-v="${ci},${i}" aria-label="${esc(c.name)} ${q.v}">${q.v}</button>`).join('')}</article>`).join('')}</div><div class="acts"><h2 class="mid">خبوا لغمكم تحت أي سؤال</h2><p class="mid">${team(1 - t)} مغمضين؟</p></div>`
      : `<div class="card">${ART.mine}<h1>${team(1 - t)}، غمّضوا عيونكم!</h1><p>${team(t)} يخبي لغم تحت سؤال. إذا فتحتوه انخصمت منكم نقاطه.</p></div><div class="acts"><div class="row">${btn('mineopen', 'غمّضوا، كمّلوا', '', 'sun')}${btn('nomines', 'العبوا بدون ألغام', '', 'thin')}</div></div>`}</section>`; },

  titles: () => `<section class="page titlesv"><div class="head"><h1>الألقاب</h1><p>خمس أجوبة صح في الفئة تعطيكم لقبها، وتنحفظ باسم فريقكم.</p></div>
      <ul class="titles">${TITLES.map(x => { const has = [0, 1].map(t => glory(t).t.includes(x.id)); return `<li class="${has[0] || has[1] ? 'got' : ''}"><b>${esc(x.name)}</b><small>${esc(x.how)}</small><span>${icon(x.ic)}${[0, 1].map(t => `<i class="t${t} ${has[t] ? 'on' : ''}">${has[t] ? '✓' : x.cat ? `${Math.min(+glory(t).c[x.id] || 0, EXPERT_AT)}/${EXPERT_AT}` : ''}</i>`).join('')}</span></li>`; }).join('')}</ul>
      <div class="row bar"><p class="who">${[0, 1].map(t => `<span class="t${t}"><i></i>${team(t)}: ${nq(glory(t).t.length, 'لقب واحد', 'لقبين', 'ألقاب', 'لقب').replace(/^0 .*/, 'بدون ألقاب')}</span>`).join('')}</p>${btn('go', 'الرئيسية', 'home', 'sun')}</div></section>`,

  setup: () => { const n = S.pick.length, ok = cats().filter(c => rounds(c)).length;
    return `<section class="page"><div class="head"><h1>اختاروا ست فئات</h1><p>${ok < 6 ? `${ok ? `باقي ${nq(ok, 'فئة وحدة', 'فئتين', 'فئات', 'فئة')} بس فيها أسئلة ${lvl() === 1 ? 'سهلة' : lvl() === 2 ? 'متوسطة' : 'صعبة'} جديدة` : `خلصت الأسئلة ${LEVELS[lvl()].all} في كل الفئات`}. اضغطوا على فئة خلصانة إذا تبون تعيدونها.` : `المستوى ${LEVELS[lvl()].name}. كل فريق يختار ثلاث، واخترتوا ${n} من 6.`}</p></div>
      <div class="cats">${cats().map(c => { const on = S.pick.includes(c.id), dry = !rounds(c); return `<button class="cat ${on ? 'on' : ''} ${dry ? 'dry' : ''}" data-a="cat" data-v="${c.id}" aria-pressed="${on}">${icon(I[c.id] ? c.id : 'mine')}<b>${esc(c.name)}</b><small>${dry ? 'خلصت. اضغط للإعادة' : nq(left(c.id, c.q.length, own(c) ? 0 : lvl()), 'سؤال جديد', 'سؤالين جديدين', 'أسئلة جديدة', 'سؤال جديد')}</small></button>`; }).join('')}</div>
      <div class="row bar">${btn('rand', 'اختر لنا عشوائي', '', 'thin')}${btn('start', 'ابدأ اللوحة', '', 'sun', n !== 6)}</div></section>`; },

  board: () => { const b = S.board;
    return `<section class="play">${duel(b.score, b.turn, perks)}
      <div class="grid">${b.cats.map((c, ci) => `<article><h3>${icon(I[c.id] ? c.id : 'mine')}${esc(c.name)}</h3>${c.qs.map((q, i) => `<button data-a="ask" data-v="${ci},${i}" class="${q.done === null ? '' : 'done d' + q.done}" ${q.done !== null ? 'disabled' : ''} aria-label="${esc(c.name)} ${q.v}">${q.v}</button>`).join('')}</article>`).join('')}</div>
      <div class="acts"><div class="row">${btn('undo', tv() ? 'تراجع' : 'تراجع عن آخر سؤال', '', 'thin', !b.prev)}${btn('fix', 'تعديل النقاط', '', 'thin')}${btn('stopboard', 'إنهاء اللوحة', '', 'thin')}</div></div></section>`; },

  ask: () => { const b = S.board, c = b.cur, q = b.cats[c.c].qs[c.i], who = c.steal ?? b.turn;
    const note = [b.arm !== null && `دبل: نقاط ${team(b.arm)} مضاعفة`, c.x3 !== undefined && `العجلة: 3 أضعاف لـ${team(c.x3)}`, c.block && `منع: ${team(1 - b.turn)} ما يقدر يجاوب`, c.steal !== undefined && `خطف: السؤال صار لـ${team(c.steal)}. إذا غلط، النقاط للمنافس`].filter(Boolean);
    return `<section class="play">${duel(b.score, who, perks)}
      <div class="card"><div class="tag"><span>${esc(b.cats[c.c].name)}</span><b>${q.v} نقطة</b></div>
        ${note.map(n => `<p class="note">${n}</p>`).join('')}
        <div class="q">${flag(q.p)}<h1>${esc(q.q)}</h1></div>${c.show ? `<p class="ans">${esc(q.a)}</p>` : clockHTML()}</div>
      <div class="acts ${c.show ? 'ask3' : ''}">${c.show ? `<h2 class="mid">${tv() && c.steal !== undefined ? `${team(c.steal)} جاوب صح؟` : 'مين جاوب صح؟'}</h2><div class="row">${c.steal !== undefined ? btn('give', tv() ? 'إي، صح' : `${team(c.steal)} جاوب صح`, c.steal, 'c' + c.steal) + btn('give', tv() ? 'غلط، للمنافس' : 'غلط، النقاط للمنافس', 'x', 'thin') : [0, 1].map(t => btn('give', shortTeam(t), t, `c${t} ${long(t)}`, c.block && t !== b.turn)).join('') + btn('give', 'ولا أحد', 'x', 'thin')}</div>`
        : `<div class="row">${btn('show', 'أظهر الجواب', '', 'sun')}${btn('back', 'رجوع للوحة', '', 'thin')}</div>`}</div></section>`; },

  hex: () => { const h = S.hex, w = 660, H = 556, r = 62;
    const cells = h.letters.map((l, i) => { const row = i / 5 | 0, col = i % 5, x = 94 + col * 105 + (row % 2) * 52, y = 92 + row * 93, o = h.own[i];
      return `<g data-a="letter" data-v="${i}" class="cell ${o === null ? '' : 'o' + o} ${(h.fixing === null ? o === null : o === 1 - h.fixing) ? '' : 'off'}" tabindex="0" role="button" aria-label="حرف ${l}"><polygon points="${hexPts(x, y, r - 4)}"/><text x="${x}" y="${y + 16}">${l}</text></g>`; }).join('');
    return `<section class="play hexv">${duel(h.score, h.turn, t => `<div class="perks"><button data-a="unlock" data-v="${t}" class="${h.fixing === t ? 'armed' : ''}" ${h.used[t] || h.turn !== t ? 'disabled' : ''}>${icon('steal')}فكّها</button></div>`)}
      <p class="mid">${h.fixing !== null ? 'اختاروا خلية من خلايا المنافس عشان ترجع فاضية' : `${team(0)} يوصّل من فوق لتحت، و${team(1)} من اليمين لليسار`}</p>
      <svg class="hexes" viewBox="0 0 ${w} ${H}"><path d="M0 0H${w}L${w - 34} 34H34zM0 ${H}H${w}L${w - 34} ${H - 34}H34z" fill="var(--t0)"/><path d="M0 0L34 34V${H - 34}L0 ${H}zM${w} 0L${w - 34} 34V${H - 34}L${w} ${H}z" fill="var(--t1)"/>${cells}</svg>
      ${tv() ? '' : `<div class="acts"><div class="row">${h.m ? '' : btn('hexnew', 'لوحة جديدة', '', 'thin')}${btn('go', 'الرئيسية', 'home', 'thin')}</div></div>`}</section>`; },

  hexask: () => { const h = S.hex, l = h.letters[h.cur], q = LETTERS[l][h.q[h.cur]];
    return `<section class="play">${duel(h.score, h.turn)}<div class="card"><div class="big">${l}</div><h1>${esc(q[0])}</h1>${h.show ? `<p class="ans">${esc(q[1])}</p>` : clockHTML()}</div>
      <div class="acts ${h.show ? 'ask3' : ''}">${h.show ? `<h2 class="mid">مين جاوب أول؟</h2><div class="row">${[0, 1].map(t => btn('hexgive', shortTeam(t), t, `c${t} ${long(t)}`)).join('')}${btn('hexgive', 'ولا أحد', 'x', 'thin')}</div>` : `<div class="row">${btn('hexshow', 'أظهر الجواب', '', 'sun')}${btn('hexback', 'رجوع', '', 'thin')}</div>`}</div></section>`; },

  list: () => { const L = S.list, d = LISTS[L.order[L.n]], all = [...d.a, ...d.trap], over_ = L.shown;
    return `<section class="play listv">${duel(L.score, over_ ? null : L.turn, t => `<div class="perks"><button data-a="shield" data-v="${t}" class="${L.armed === t ? 'armed' : ''}" ${L.used[t] || L.turn !== t || over_ ? 'disabled' : ''}>${icon('block')}حصانة</button></div>`)}
      <div class="head"><p>القائمة ${L.n + 1} من ${L.order.length}</p><h1>${esc(d.q)}</h1>${tv() && !over_ ? clockHTML() : ''}</div>
      ${over_ || tv() ? '' : `${clockHTML()}<form class="guess" data-f="guess"><input id="guess" autocomplete="off" placeholder="اكتب إجابة ${team(L.turn)}" aria-label="الإجابة"><button class="btn sun">تحقق</button>${btn('pass', 'غلط أو سكتوا', '', 'thin')}</form>`}
      <ol class="slots">${all.map((a, i) => { const by = L.by[i], open = by !== undefined || over_, trap = i > 9; return `<li class="${open ? 'open' : ''} ${by !== undefined ? 'b' + by : ''} ${trap ? 'trap' : ''}"><i>${trap ? 'فخ' : i + 1}</i><b>${open ? esc(a) : ''}</b><em>${listVal(i)}</em></li>`; }).join('')}</ol>
      <div class="acts"><div class="row">${over_ ? btn('listnext', L.n + 1 < L.order.length ? 'القائمة اللي بعدها' : 'النتيجة', '', 'sun') : `${tv() ? btn('answer', 'عندنا جواب', '', 'sun') + btn('pass', 'غلط أو سكتوا', '', 'thin') : ''}${btn('listshow', 'اكشف الباقي', '', 'thin')}`}${tv() ? '' : btn('go', 'الرئيسية', 'home', 'thin')}</div></div></section>`; },

  act: () => { const A = S.act;
    if (A.st === 'ready') return `<section class="play">${duel(A.score, A.turn)}<div class="card">${A.turn ? ART.finjan() : ART.dallah()}<h1>${team(A.turn)}، اختاروا الممثل</h1><p>${tv() ? 'الممثل يقابل الشاشة، وفريقه يعطون الشاشة ظهورهم.' : 'الممثل بس يشوف الشاشة.'} بدون كلام ولا أصوات. كل كلمة صح بـ100 نقطة.</p></div><div class="acts ask3"><p class="mid">الجولة ${A.r + 1} من 4</p><div class="row">${btn('actgo', 'ابدأ الدقيقة', '', 'sun')}${btn('go', 'الرئيسية', 'home', 'thin')}</div></div></section>`;
    if (A.st === 'done') return `<section class="play">${duel(A.score, null)}<div class="card"><h1>${A.dry ? 'خلصت كلمات هالدور' : 'خلص الوقت'}</h1><p class="ans">${A.got ? nq(A.got, 'كلمة وحدة', 'كلمتين', 'كلمات', 'كلمة') + ' صح' : 'ولا كلمة صح'}</p></div><div class="acts"><div class="row">${btn('actnext', A.r < 3 ? 'الفريق الثاني' : 'النتيجة', '', 'sun')}</div></div></section>`;
    return `<section class="play wordv"><div class="card word">${clockHTML()}<h1>${esc(ACTS[A.w])}</h1><p>صح: ${A.got}</p></div><div class="row two">${btn('actok', 'صح', '', 'ok')}${btn('actskip', 'تخطي', '', 'thin')}</div></section>`; },

  race: () => { const r = S.race, q = r.q, a = q.o.indexOf(q.a), say_ = t => r.done ? r.win === t ? r.sudden ? 'صح!' : `<bdi>+${RACE_PTS[q.l]}</bdi>` : r.out.includes(t) ? 'غلط' : '' : r.by === t ? 'جاوبوا الحين!' : r.out.includes(t) ? 'راحت عليكم' : r.by === null ? 'اضغطوا!' : 'انتظار';
    return `<section class="play race"><div class="raceTop"><span>${r.sudden ? 'سؤال الحسم' : `السؤال ${r.n + 1} من ${RACE.length}`}</span><span>${esc(q.c)}</span><b>${r.sudden ? 'للبطولة' : `${RACE_PTS[q.l]} نقطة`}</b></div>
      <div class="card"><div class="q">${flag(q.p)}<h1>${esc(q.q)}</h1></div>${r.done ? `<div class="row">${btn('racego', r.sudden ? r.win === null ? 'سؤال ثاني' : 'أعلنوا البطل' : r.n + 1 < RACE.length ? 'السؤال التالي' : 'النتيجة', '', 'sun')}</div>` : clockHTML(false)}</div>
      <div class="opts">${q.o.map((o, i) => `<button data-a="opt" data-v="${i}" ${r.done || r.by === null || r.wrong.includes(i) ? 'disabled' : ''} class="${r.done && i === a ? 'yes' : r.wrong.includes(i) ? 'no' : r.by === null && !r.done ? 'wait' : ''}">${esc(o)}</button>`).join('')}</div>
      <div class="buzzers">${[0, 1].map(t => `<button class="buzz c${t} ${r.by === t && !r.done ? 'lit' : ''} ${r.out.includes(t) || (r.done && r.win !== t) ? 'out' : ''}" data-a="buzz" data-v="${t}" ${r.done || r.by !== null ? 'disabled' : ''}>${t ? ART.finjan('#ffd9a8', '#f3bb78') : ART.dallah('#8fa6ff', '#6d86ee')}<span><b class="${long(t)}">${shortTeam(t)}</b><em>${say_(t)}</em></span>${r.sudden ? '' : `<strong>${r.score[t]}</strong>`}<kbd>${t ? 'A' : 'L'}</kbd>${r.done || r.by !== null ? '' : `<svg class="pad" viewBox="0 0 60 60" aria-label="${t ? 'سهم اليسار' : 'سهم اليمين'} من الريموت"><circle cx="30" cy="30" r="28"/><circle cx="30" cy="30" r="10"/><path d="${t ? 'M16 22v16L5 30z' : 'M44 22v16l11-8z'}"/></svg>`}</button>`).join('')}</div></section>`; },

  fib: () => { const x = S.fib, d = FACTS[x.i];
    return `<section class="play fibv">${duel(x.score, x.done ? null : x.by, undefined, t => x.done ? x.win === t ? 'كشفوا الخرط' : x.win === null ? 'انخدعوا' : '' : x.by === t ? 'وين الخرط؟' : x.tries ? 'انخدعوا' : 'انتظار')}<div class="card"><h1>${x.done ? 'هذا هو الخرط!' : `${team(x.by)}، وين الخرط؟`}</h1>${x.done ? `<p class="fact">${esc(d[3])}</p>` : clockHTML(false)}</div>
      <div class="lies">${x.o.map((k, i) => `<button data-a="lie" data-v="${i}" ${x.done || x.out.includes(k) ? 'disabled' : ''} class="${x.done && k === 2 ? 'lied' : x.done || x.out.includes(k) ? 'true' : ''}"><i>${x.done ? k === 2 ? 'خرط' : 'صدق' : x.out.includes(k) ? 'صدق' : i + 1}</i>${esc(d[k])}</button>`).join('')}</div>
      <div class="acts">${x.done ? `<div class="row">${btn('fibgo', x.n + 1 < FIB_N ? 'اللي بعدها' : 'النتيجة', '', 'sun')}</div>` : `<h2 class="mid">الجولة ${x.n + 1} من ${FIB_N}</h2><p class="mid">${x.tries ? 'الصح بـ100 نقطة' : 'جملتين صدق ووحدة خرط. الصح بـ200 نقطة.'}</p>`}</div></section>`; },

  dumb: () => { const x = S.dumb, d = DUMB[x.i];
    return `<section class="play dumbv">${duel(x.score, null, undefined, () => 'جاوبوا أول')}<div class="card"><div class="tag"><span>وش هذا؟</span><b>${x.n + 1} من ${DUMB_N}</b></div><div class="dumbq">${x.n % 2 ? ART.finjan() : ART.dallah()}<h1>${esc(d[0])}</h1></div>${x.show ? `<p class="ans">${esc(d[1])}</p>` : clockHTML()}</div>
      <div class="acts ${x.show ? 'ask3' : ''}">${x.show ? `<h2 class="mid">مين جاوب أول؟</h2><div class="row">${[0, 1].map(t => btn('dumbgive', shortTeam(t), t, `c${t} ${long(t)}`)).join('')}${btn('dumbgive', 'ولا أحد', 'x', 'thin')}</div>` : `<div class="row">${btn('dumbshow', 'أظهر الجواب', '', 'sun')}</div>`}</div></section>`; },

  rope: () => { const x = S.rope, q = x.q, a = q.o.indexOf(q.a), end = fell(x), lost = x.pos > 0 ? 1 : 0, last = end || x.n + 1 >= ROPE_MAX, need = t => ROPE_END - (t ? -x.pos : x.pos);
    return `<section class="play ropev">${duel(x.score, x.done ? null : x.turn, undefined, t => end ? t === lost ? 'طاحوا!' : 'سحبوهم' : nq(need(t), 'باقي سحبة وحدة', 'باقي سحبتين', 'سحبات', 'سحبة').replace(/^(\d)/, 'باقي $1'))}
      <div class="tug" style="--p:${x.pos};--w:${x.was}"><i class="pit"></i><div class="team t1 ${end && lost === 1 ? 'down' : ''}">${ART.finjan()}</div><div class="cord"><b></b></div><div class="team t0 ${end && lost === 0 ? 'down' : ''}">${ART.dallah()}</div></div>
      <div class="card"><div class="q">${flag(q.p)}<h1>${esc(q.q)}</h1></div></div>
      <div class="opts">${q.o.map((o, i) => `<button data-a="pull" data-v="${i}" ${x.done ? 'disabled' : ''} class="${x.done ? i === a ? 'yes' : i === x.pick ? 'no' : 'wait' : ''}">${esc(o)}</button>`).join('')}</div>
      <div class="acts">${x.done ? `<h2 class="mid">${end ? `طاح ${team(lost)}!` : x.q.o[x.pick] === q.a ? 'صح! انسحب الحبل' : x.pick < 0 ? 'خلص الوقت!' : 'غلط! فلت الحبل'}</h2><div class="row">${btn('ropego', last ? 'النتيجة' : 'السؤال التالي', '', 'sun')}</div>` : `<h2 class="mid">${team(x.turn)}، جاوبوا بسرعة!</h2>${clockHTML(false)}`}</div></section>`; },

  cover: () => { const x = S.cover, p = PICS[x.i], v = coverVal(x), t = x.turn;
    return `<section class="play coverv">${duel(x.score, t)}<div class="card"><div class="worth"><small>الصورة ${x.n + 1} من ${COVER_N}</small><strong>${v}</strong><span>${x.open.length ? 'نقطة الحين' : 'أول مربع ببلاش'}</span></div>
      <div class="pic ${x.show ? 'all' : ''}"><svg viewBox="0 0 32 32" role="img" aria-label="${x.show ? esc(p[0]) : 'صورة مغطاة'}">${p[1]}</svg><div>${[...Array(16).keys()].map(i => { const on = x.show || x.open.includes(i); return `<button data-a="tile" data-v="${i}" ${on ? 'disabled' : ''} class="${on ? 'gone' : ''}" aria-label="مربع ${i + 1}">${on ? '' : i + 1}</button>`; }).join('')}</div></div>
      <div class="worth">${x.show ? `<p class="ans">${esc(p[0])}</p>` : `<p>كل مربع زيادة ينقص 50.</p><p>وإذا غلطتوا، نص النقاط للفريق الثاني.</p>`}</div></div>
      <div class="acts ${x.show ? 'ask3' : ''}">${x.show ? `<h2 class="mid">${team(t)} جاوب صح؟</h2><div class="row">${btn('coverok', 'إي، صح', 1, 'c' + t)}${btn('coverok', 'غلط', 0, 'thin')}</div>` : `${clockHTML()}<div class="row">${btn('coverask', 'عندنا جواب', '', 'sun', !x.open.length)}</div>`}</div></section>`; },

  vault: () => { const x = S.vault, t = x.turn, q = x.q, open = x.st === 'open', tag = x.hard ? 'صعب: رقمين' : 'عادي: رقم واحد';
    const code = k => `<div class="code" aria-label="${x.score[k]} من ${CODE}">${x.code[k].map((d, i) => `<i class="${i < x.score[k] ? 'on' : ''}">${i < x.score[k] ? d : '؟'}</i>`).join('')}</div>`;
    return `<section class="play vaultv">${duel(x.score, open ? null : t, code, k => open ? k === t ? 'فتحوا الخزنة!' : 'مقفولة' : k === t ? 'الدور عليكم' : 'انتظار')}<div class="card">${open ? `${ART.vault(true)}<h1>${team(t)} فتح الخزنة!</h1><p>لقوا داخلها:</p><p class="ans">${esc(x.prize)}</p>`
      : x.st === 'pick' ? `${ART.vault()}<h1>${team(t)}، وش تختارون؟</h1><p>السؤال الصعب يكشف رقمين، بس إذا غلطتوا ينقفل عليكم رقم.</p>`
      : `<div class="tag">${icon(q.id)}<span>${esc(q.c)}</span><b>${tag}</b></div><div class="q">${flag(q.p)}<h1>${esc(q.q)}</h1></div>${x.st === 'show' ? `<p class="ans">${esc(q.a)}</p>` : clockHTML()}`}</div>
      <div class="acts ${x.st === 'show' ? 'ask3' : ''}">${open ? `<div class="row">${btn('vaultend', 'النتيجة', '', 'sun')}</div>` : x.st === 'pick' ? `<div class="row">${btn('vaultask', 'سؤال عادي<small>رقم واحد</small>', 2, 'big2 c' + t)}${btn('vaultask', 'سؤال صعب<small>رقمين</small>', 3, 'big2 c' + t)}</div>`
      : x.st === 'ask' ? `<div class="row">${btn('vaultshow', 'أظهر الجواب', '', 'sun')}</div>` : `<h2 class="mid">${team(t)} جاوب صح؟</h2><div class="row">${btn('vaultok', 'إي، صح', 1, 'c' + t)}${btn('vaultok', 'غلط', 0, 'thin')}</div>`}</div></section>`; },

  maze: () => { const x = S.maze, t = x.turn;
    if (x.st === 'ready') return `<section class="play">${duel(x.score, t)}<div class="card">${t ? ART.finjan() : ART.dallah()}<h1>${team(t)}، ${tv() ? 'مين يمسك الريموت؟' : 'مين يمسك الجوال؟'}</h1><p>${tv() ? 'يعطي الشاشة ظهره، وفريقه يقولون له: يمين، يسار، فوق، تحت.' : 'يغمّض عيونه ويسحب إصبعه على الشاشة، وفريقه يوجهونه.'} كل ثانية باقية بـ10 نقاط، وكل صدمة تنقص ثانيتين.</p></div><div class="acts ask3"><p class="mid">الجولة ${x.r + 1} من 4</p><div class="row">${btn('mazego', 'ابدأوا', '', 'sun')}${btn('go', 'الرئيسية', 'home', 'thin')}</div></div></section>`;
    if (x.st === 'done') return `<section class="play">${duel(x.score, null)}<div class="card">${t ? ART.finjan() : ART.dallah()}<h1>${x.got ? 'وصلوا للمخرج!' : 'خلص الوقت وهم ضايعين'}</h1><p class="ans"><bdi>${x.got ? '+' : ''}${x.got}</bdi></p><p>${x.got ? `باقي ${nq(x.left, 'ثانية', 'ثانيتين', 'ثواني', 'ثانية')}. ` : ''}${x.bumps ? `صدموا الجدار ${nq(x.bumps, 'مرة وحدة', 'مرتين', 'مرات', 'مرة')}.` : 'ولا صدمة!'}</p></div><div class="acts"><div class="row">${btn('mazenext', x.r < 3 ? 'الفريق الثاني' : 'النتيجة', '', 'sun')}</div></div></section>`;
    return `<section class="play mazev">${duel(x.score, t, undefined, k => k === t ? 'وجّهوه بالكلام' : 'لا تخربون عليهم')}<div class="card">${mazeSVG(x)}</div><div class="acts">${clockHTML(false)}<p class="mid">${tv() ? 'الأسهم تمشي، والصدمة بثانيتين' : 'اسحبوا على الشاشة أو اضغطوا'}</p>${tv() ? '' : `<div class="dpad">${[['up', 'فوق', 'M12 5l8 12H4z'], ['right', 'يمين', 'M19 12L7 20V4z'], ['left', 'يسار', 'M5 12l12-8v16z'], ['down', 'تحت', 'M12 19L4 7h16z']].map(([d, l, p]) => `<button data-a="step" data-v="${d}" class="${d}" aria-label="${l}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${p}"/></svg></button>`).join('')}</div>`}</div></section>`; },

  end: () => { const e = S.end, w = e.w;
    return `<section class="play fin"><div class="card">${w === null ? `<div class="pair">${ART.dallah()}${ART.finjan()}</div>` : w ? ART.finjan() : ART.dallah()}<h1>${w === null ? 'تعادل!' : `مبروك ${team(w)}`}</h1><p class="ans">${e.hex ? 'وصّلوا الطريق كامل' : `<bdi>${e.score[0]}</bdi> : <bdi>${e.score[1]}</bdi>`}</p><p>فقرة «${MODE[e.id].name}». نتيجة السهرة الحين: ${esc(S.names[0])} ${S.wins[0]}، ${esc(S.names[1])} ${S.wins[1]}.</p>${newsHTML()}</div>
      <div class="row">${e.m && S.match ? btn('go', lead() === null ? 'كمّلوا التحدي' : 'للرهان الأخير', 'match', 'sun') : btn('go', 'الفقرة اللي بعدها', 'home', 'sun') + btn('mode', 'نفس الفقرة', e.id, 'thin')}</div></section>`; },

  make: () => { const d = S.draft, L = ['', 'سهل، 200', 'متوسط، 400', 'صعب، 600'];
    return `<section class="page"><div class="head"><h1>${d.id ? 'عدّل فئتك' : 'اصنع فئتك'}</h1><p>ستة أسئلة: اثنين لكل مستوى.</p></div>
      ${tv() ? `<form class="maker" data-f="make"><button type="button" class="slot name" data-a="edit" data-v="n"><small>اسم الفئة</small><b>${esc(d.name) || '<i>اضغطوا OK واكتبوا الاسم</i>'}</b></button>
      ${d.q.map((q, i) => `<div class="qa"><em>${L[q[0]]}</em>${['q', 'a'].map((x, k) => `<button type="button" class="slot" data-a="edit" data-v="${x}${i}"><small>${k ? 'الجواب' : 'السؤال'}</small><b>${esc(q[k + 1]) || '<i>فاضي</i>'}</b></button>`).join('')}</div>`).join('')}
      <div class="row bar"><button class="btn sun">احفظ الفئة</button>${btn('quitmake', 'إلغاء', '', 'thin')}</div></form>` : `<form class="maker" data-f="make"><label>اسم الفئة<input id="mname" maxlength="20" value="${esc(d.name)}" placeholder="مثال: مواقف أبوي"></label>
      ${d.q.map((q, i) => `<fieldset><legend>${L[q[0]]}</legend><label>السؤال<input id="mq${i}" maxlength="120" value="${esc(q[1])}"></label><label>الجواب<input id="ma${i}" maxlength="80" value="${esc(q[2])}"></label></fieldset>`).join('')}
      <div class="row bar"><button class="btn sun">احفظ الفئة</button>${btn('quitmake', 'إلغاء', '', 'thin')}</div></form>`}</section>`; },
};

/* ===== وسائل المساعدة في اللوحة ===== */
const PERKS = [['dbl', 'دبل'], ['block', 'منع'], ['steal', 'خطف'], ['wheel', 'العجلة']];
const canPerk = (p, t) => { const b = S.board, c = b.cur; if (b.perk[t][p]) return false; const mine = b.turn === t;
  if (p === 'dbl') return !c && mine && b.arm === null;
  if (!c || c.show) return false;
  if (p === 'block') return mine && c.steal === undefined;
  if (p === 'steal') return !mine && !c.block && c.steal === undefined;
  return mine && c.steal === undefined; };
const perks = t => `<div class="perks">${PERKS.map(([p, n]) => `<button data-a="perk" data-v="${p},${t}" class="${S.board.perk[t][p] ? 'gone' : ''} ${p === 'dbl' && S.board.arm === t ? 'armed' : ''}" ${canPerk(p, t) ? '' : 'disabled'}>${icon(p)}${n}</button>`).join('')}</div>`;

const REMOTE = `<svg viewBox="0 0 120 300" class="remote" aria-hidden="true"><rect x="8" y="4" width="104" height="292" rx="40" fill="#2a0a12"/><rect x="14" y="10" width="92" height="280" rx="34" fill="#4d0719"/><circle cx="60" cy="92" r="40" fill="#fff9f1"/><circle cx="60" cy="92" r="17" fill="#ffd34d"/><path d="M60 57l9 11H51zM60 127l9-11H51zM25 92l11-9v18zM95 92l-11-9v18z" fill="#7a0f2b"/><text x="60" y="98" text-anchor="middle" font-size="14" font-weight="700" fill="#2a0a12">OK</text><circle cx="38" cy="164" r="13" fill="#ff8a1f"/><path d="M43 170h-6a5 5 0 0 1 0-10h6M41 156l-5 4 5 4" fill="none" stroke="#2a0a12" stroke-width="2.6"/><circle cx="82" cy="164" r="13" fill="#fff9f1" opacity=".35"/><circle cx="38" cy="202" r="13" fill="#fff9f1" opacity=".25"/><circle cx="82" cy="202" r="13" fill="#fff9f1" opacity=".25"/></svg>`;
const WHEEL = [['النقاط لكم', 'نقاط السؤال لكم بدون جواب!'], ['3 أضعاف', 'إذا جاوبتوا صح، النقاط 3 أضعاف.'], ['خصم منهم', 'انخصمت نقاط السؤال من المنافس. كملوا السؤال.'], ['خصم منكم', 'هاردلك! انخصمت نقاط السؤال منكم. كملوا السؤال.'], ['كلّم صديق', 'معكم 30 ثانية تتصلون على أحد.'], ['ابحث', 'معكم 30 ثانية تبحثون بالجوال.'], ['تبديل', 'تبدلت نقاط الفريقين!'], ['ولا شي', 'العجلة ما عطتكم شي. الشطارة عليكم.']];
const spin = () => { stop(); const i = Math.random() * 8 | 0, C = ['#fff9f1', '#ffd34d'];
  const pt = (a, r) => `${(150 + r * Math.sin(a)).toFixed(1)} ${(150 - r * Math.cos(a)).toFixed(1)}`;
  const sl = WHEEL.map(([n], k) => { const a = (k - .5) * Math.PI / 4, b = (k + .5) * Math.PI / 4; return `<path d="M150 150L${pt(a, 142)}A142 142 0 0 1 ${pt(b, 142)}z" fill="${C[k % 2]}" stroke="#2a0a12" stroke-width="3"/><text transform="rotate(${k * 45} 150 150)" x="150" y="44" text-anchor="middle">${n}</text>`; }).join('');
  dialog(`<div class="wheel"><svg viewBox="0 0 300 300"><g id="disc">${sl}</g><circle cx="150" cy="150" r="20" fill="#7a0f2b" stroke="#2a0a12" stroke-width="3"/><path d="M136 0h28l-14 26z" fill="#ff5a4d" stroke="#2a0a12" stroke-width="3"/></svg></div><p id="wres" class="mid">العجلة تلف...</p><div class="row">${btn('wheelok', 'تمام', i, 'sun', true)}</div>`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, disc = document.getElementById('disc');
  requestAnimationFrame(() => requestAnimationFrame(() => { disc.style.transition = calm ? 'none' : 'transform 3s cubic-bezier(.12,.7,.1,1)'; disc.style.transform = `rotate(${1800 - i * 45}deg)`; }));
  setTimeout(() => { const r = document.getElementById('wres'); if (!r) return; r.textContent = WHEEL[i][1]; good(); const b = over.querySelector('[data-a=wheelok]'); b.disabled = false; Nav.after(S.view); }, calm ? 50 : 3150); };
/* اللغم انفجر: ينخصم من اللي فتحه، والسؤال يكمل */
const boom = (t, v) => { stop(); T.was = true; drawClock(); [90, 70, 55].forEach((f, i) => beep(f, .5, 'sawtooth', i * .07, .3)); dialog(`<div class="boom">${ART.mine}<h2>انفجر اللغم!</h2><p class="ans"><bdi>−${v}</bdi></p><p>لغم ${team(1 - t)} انفجر في ${team(t)}. السؤال باقي، تقدرون تعوضون.</p>${btn('shut', 'كمّلوا السؤال', '', 'sun')}</div>`); document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); talk(1 - t, 'boom'); };
const wheelDo = i => { shut(); const b = S.board, c = b.cur, v = b.cats[c.c].qs[c.i].v, t = b.turn;
  if (i === 0) return give(t);
  if (i === 1) c.x3 = t;
  if (i === 2) b.score[1 - t] -= v;
  if (i === 3) b.score[t] -= v;
  if (i === 6) b.score.reverse();
  if (i === 4 || i === 5) clock(30); else run();
  render(); };

/* ===== منطق الفقرات ===== */
const first = () => S.inMatch && S.match ? S.match.log.length % 2 : 0; // في التحدي يتبادلون البداية
const inM = () => !!(S.inMatch && S.match);
/* ست أسئلة من الفئة، مرتبة من الأسهل للأصعب */
const sixOf = c => { const g = i => c.q[i][0], got = []; for (const to of own(c) ? [1, 1, 2, 2, 3, 3] : LEVELS[lvl()].row) got.push(nearest(free(c.id, c.q.length, i => !got.includes(i)), g, to, own(c) ? 1 : lvl())); return got.sort((a, b) => g(a) - g(b)); };
const newBoard = () => { S.board = null; const list = S.pick.map(id => { const c = cats().find(x => x.id === id);
    return { id, name: c.name, qs: sixOf(c).map((i, k) => ({ v: 200 * ((k >> 1) + 1), q: c.q[i][1], a: c.q[i][2], p: c.q[i][6], i, done: null })) }; });
  S.board = { cats: list, turn: first(), score: [0, 0], perk: [{}, {}], arm: null, cur: null, prev: null, m: inM(), low: [0, 0], mines: [null, null], plant: { t: 0, st: 'close' } }; news = []; };
const give = w => { const b = S.board, c = b.cur, q = b.cats[c.c].qs[c.i]; let v = q.v;
  b.prev = b.snap; delete b.snap; b.mem = JSON.stringify([S.glory, S.run]); const turn = b.turn, was = [...b.score]; let plus = '';
  const lost = w === null && c.steal !== undefined; if (lost) w = 1 - c.steal;
  if (w !== null) { if (!lost && b.arm === w) v *= 2; if (!lost && c.x3 === w) v *= 3; b.score[w] += v; plus = `+${v}`; good(); } else bad();
  b.low = [0, 1].map(t => Math.max(b.low?.[t] || 0, b.score[1 - t] - b.score[t]));
  const spoke = react(w, c.steal ?? turn, { id: b.cats[c.c].id, v: q.v, plus, led: w !== null && was[w] < was[1 - w] && b.score[w] > b.score[1 - w] }); if (w !== null && !spoke) toast(`+${v} لـفريق ${S.names[w]}`);
  q.done = w === null ? 'x' : w; b.arm = null; b.cur = null; b.turn = 1 - b.turn;
  if (b.cats.every(x => x.qs.every(y => y.done !== null))) return finish('board');
  go('board'); };
const finish = (id, w, hex = false) => { const o = S[id], [a, b] = o.score; if (w === undefined) w = a === b ? null : +(b > a); if (w !== null) S.wins[w]++;
  if (w !== null) { if (id === 'board' && (o.low?.[w] || 0) >= 1000) earn(w, 'comeback'); if (id === 'race' && o.hits?.[w] >= 7) earn(w, 'flash'); } const m = !!(o.m && S.match && order()[S.match.log.length] === id); if (m) S.match.log.push({ id, w });
  delete S[id]; S.end = { id, score: [a, b], w, hex, m }; good(); go('end');
  if (w === null) talk(Math.random() * 2 | 0, 'tie'); else talk(w, !hex && Math.abs(a - b) >= Math.max(500, (a + b) / 2) ? 'crush' : 'win'); };
/* تتويج البطل. how: skip بدون رهان، bet بعد الرهان، sudden بعد سؤال الحسم */
const crown = (w, how) => { const m = S.match, l = lead(); m.final = w; m.how = how; m.flip = l !== null && w !== l; if (how !== 'skip') S.wins[w]++; if (m.bet) m.end = m.bet.sum; delete m.bet; delete m.tie;
  if (wonBy(w) === 3 && !wonBy(1 - w)) earn(w, 'sweep'); if (m.flip) earn(w, 'comeback'); setGlory(w, g => { g.m = (+g.m || 0) + 1; }); if (glory(w).m >= 3) earn(w, 'kings'); good(); go('match'); talk(w, m.flip ? 'lead' : 'win'); };
const dry = id => { const s = STRICT.includes(id); dialog(`<h2>خلصتوا ${s ? `الأسئلة ${LEVELS[lvl()].all}` : `أسئلة «${MODE[id].name}»`}</h2><p>ما بقى فيها أسئلة جديدة تكفي جولة. إذا عدتوها بترجع لكم أسئلة شفتوها قبل${s ? '، هنا وفي لوحة الفئات' : ''}.</p><div class="row">${btn('refill', 'أعيدوها من الأول', id, 'sun first')}${s && !inM() ? btn('ask4', 'غيّروا المستوى', id, 'thin') : ''}${btn('shut', 'لا، خلها', '', 'thin')}</div>`); };
/* اختيار المستوى قبل كل تحدي أو فقرة. الإطار يوقف على آخر مستوى لعبتوه */
const askLevel = id => dialog(`<div class="lv"><h2>${id === 'match' ? 'مستوى التحدي؟' : `«${MODE[id].name}»، أي مستوى؟`}</h2><p>${id === 'maze' ? 'كل ما صعب المستوى طالت المتاهة.' : id === 'match' ? 'الأسئلة تصعب شوي شوي، وكل فقرة أصعب من اللي قبلها.' : 'أول الأسئلة أخفها، وتصعب شوي شوي.'}</p>
  <div class="lvs">${[1, 2, 3].map(l => `<button type="button" class="lvl l${l} ${l === S.lvl ? 'first' : ''}" data-a="lvl" data-v="${l},${id}"><i>${ART.finjan().repeat(l)}</i><b>${LEVELS[l].name}</b><span>${id === 'maze' ? '' : LEVELS[l].how}</span><small>${chip(id === 'match' ? 'race' : id, l)}</small></button>`).join('')}</div>
  <div class="row">${btn('shut', 'رجوع', '', 'thin')}</div></div>`);

/* لوحة ما كملت ومو من التحدي، وفيها لعب ينخسر */
const half = id => !!S[id] && !S[id].m && (id === 'board' ? S.board.cats.some(c => c.qs.some(q => q.done !== null)) : id === 'hex' && S.hex.own.some(o => o !== null));

const hexLvl = h => LEVELS[h.lvl] ? h.lvl : lvl(); // لوحة الحروف ممكن تنكمل بعدين، فمستواها معها
const near = i => { const r = i / 5 | 0, c = i % 5, o = r % 2; return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]].filter(([y, x]) => y >= 0 && y < 5 && x >= 0 && x < 5).map(([y, x]) => y * 5 + x); };
const linked = (own, t) => { const st = [0, 1, 2, 3, 4].map(k => t ? k * 5 : k).filter(i => own[i] === t), seen = new Set(st); while (st.length) { const i = st.pop(); if (t ? i % 5 === 4 : i >= 20) return true; for (const j of near(i)) if (own[j] === t && !seen.has(j)) { seen.add(j); st.push(j); } } return false; };

const norm = s => s.replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15).replace(/ک/g, 'ك').replace(/ی/g, 'ي').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim().split(/\s+/).map(w => w.length > 4 ? w.replace(/^ال/, '') : w).join('');
const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = n; } return p[b.length]; };
/* بالريموت تكفي أول ثلاث حروف. ترجع رقم الإجابة، أو -1 غلط، أو -2 الحروف قليلة، أو -3 تنطبق على أكثر من إجابة */
const bare = s => norm(s).replace(/^ال/, '');
const matchShort = (txt, d) => { const g = bare(txt), all = [...d.a, ...d.trap].map(bare), i = all.indexOf(g); if (i >= 0) return i; const m = match(txt, d); if (m >= 0) return m; if (/^\d+$/.test(g)) return -1; if (g.length < 3) return -2;
  const hit = new Set(all.flatMap((x, k) => x.startsWith(g) ? [k] : [])); for (const k in d.alt || {}) if (bare(k).startsWith(g)) hit.add(all.indexOf(bare(d.alt[k]))); return hit.size === 1 ? [...hit][0] : hit.size ? -3 : -1; };
const match = (txt, d) => { let g = norm(txt); if (!g) return -1; for (const k in d.alt || {}) if (norm(k) === g) g = norm(d.alt[k]); const all = [...d.a, ...d.trap].map(norm); const e = all.indexOf(g); if (e >= 0) return e; if (g.length < 5) return -1; const c = all.map((x, i) => [dist(x, g), i]).filter(x => x[0] <= 1); return c.length === 1 ? c[0][1] : -1; };
const listVal = i => i > 9 ? -200 : i < 4 ? 100 : i < 7 ? 200 : 300;
/* إذا خلص الوقت مرتين ورا بعض وما أحد جاوب نوقف وننتظركم */
const listClock = () => clock(SECS.list, () => { const L = S.list; L.quiet = (L.quiet || 0) + 1; toast('خلص الوقت، الدور للثاني'); listPass(); if (L.quiet > 1) { L.quiet = 0; A.menu(); } });
const listPass = () => { const L = S.list; L.turn = 1 - L.turn; L.armed = null; listClock(); render(); };
const makeDraft = c => ({ id: c?.id || '', name: c?.name || '', q: c ? c.q.map(q => [...q]) : [1, 1, 2, 2, 3, 3].map(l => [l, '', '']) });

const unsaved = () => S.view === 'make' && !!S.draft && JSON.stringify(S.draft) !== JSON.stringify(makeDraft(S.custom.find(c => c.id === S.draft.id)));

/* ===== الفقرات الجديدة ===== */
/* سؤال بأربع خيارات من أقرب صعوبة للمطلوب، ومن فئة ما طلعت قبل إذا أمكن. ترجع null إذا خلصت الأسئلة */
const byGrade = (to, least = 1) => { for (const g of [1, 2, 3, 4, 5, 6].sort((a, b) => off(a, to) - off(b, to))) { const from = BANK.map(c => [c, forRace(c).filter(i => c.q[i][0] === g)]).filter(x => x[1].length >= least); if (from.length) return from; } return []; };
const quiz = (to, seen) => { const from = byGrade(to);
  if (!from.length) return null; const fresh_ = from.filter(([c]) => !seen.includes(c.id)), [c, ids] = rnd(fresh_.length ? fresh_ : from), i = rnd(ids), q = c.q[i]; mark(c.id, i); seen.push(c.id);
  return { id: c.id, c: c.name, g: q[0], q: q[1], a: q[2], p: q[6], o: shuffle(q.slice(2, 6)) }; };

/* صدق ولا خرط: الجملة رقم 2 في FACTS هي الخرط */
const fibDraw = () => { const x = S.fib, i = pickOne('facts', FACTS.length, climb((x.n >> 1) / (FIB_N / 2 - 1))); if (i === undefined) return false; mark('facts', i); Object.assign(x, { i, o: shuffle([0, 1, 2]), by: x.turn, tries: 0, out: [], done: false, win: null }); return true; };
const fibClock = (go = true) => clock(S.fib.tries ? SECS.fib / 2 : SECS.fib, () => fibMiss(), go);
const fibMiss = k => { const x = S.fib; if (k !== undefined) x.out.push(k); bad(); react(null, x.by, { mute: true }); if (x.tries++) { stop(); x.done = true; render(); talk(Math.random() * 2 | 0, 'fooled'); return; }
  x.by = 1 - x.by; toast(`${k === undefined ? 'خلص الوقت' : 'هذي صدق'}. الفرصة لفريق ${S.names[x.by]}`); fibClock(); render(); };

/* الوصف الغبي */
const dumbDraw = () => { const x = S.dumb, i = pickOne('dumb', DUMB.length, climb(x.n / (DUMB_N - 1))); if (i === undefined) return false; mark('dumb', i); x.i = i; x.show = false; return true; };

/* شد الحبل: pos موجب يعني الحبل عند الفريق الأول (يمين الشاشة)، وسالب عند الثاني */
const fell = x => Math.abs(x.pos) >= ROPE_END;
const ropeDraw = () => { const x = S.rope, q = quiz(climb(Math.min(1, (x.n >> 1) / 6)), x.cats); if (!q) return false; Object.assign(x, { q, pick: null, done: false, was: x.pos }); return true; };
const ropeClock = (go = true) => clock(SECS.rope, () => pull(-1), go);
const pull = i => { const x = S.rope, t = x.turn, ok = x.q.o[i] === x.q.a; if (x.done) return; stop(); x.pick = i; x.done = true; x.was = x.pos; x.pos += ok === (t === 0) ? 1 : -1; if (ok) { x.score[t]++; good(); } else bad(); render();
  const end = fell(x), n = news.length; react(ok ? t : null, t, { id: x.q.id, mute: end }); if (end && news.length === n) talk(x.pos > 0 ? 0 : 1, 'fall'); };

/* الصورة المغطاة */
const coverVal = x => 850 - 50 * Math.max(1, x.open.length);
const coverDraw = () => { const x = S.cover, i = pickOne('pics', PICS.length, climb((x.n >> 1) / (COVER_N / 2 - 1))); if (i === undefined) return false; mark('pics', i); Object.assign(x, { i, open: [], show: false }); return true; };

/* الخزنة */
const codeOf = () => Array.from({ length: CODE }, () => Math.random() * 10 | 0);

/* وجّهني: متاهة 12 في 7. كل خانة رقم يجمع الاتجاهات المفتوحة: يمين 1، تحت 2، يسار 4، فوق 8 */
const MW = 12, MH = 7, IN = MW - 1, OUT = MW * (MH - 1), WAY = { right: [1, 1], down: [2, MW], left: [4, -1], up: [8, -MW] };
const carve = () => { const g = Array(MW * MH).fill(0), seen = new Set([IN]), st = [IN];
  while (st.length) { const i = st.at(-1), x = i % MW, y = i / MW | 0, to = [[x + 1, y, 1, 4], [x, y + 1, 2, 8], [x - 1, y, 4, 1], [x, y - 1, 8, 2]].filter(([a, b]) => a >= 0 && a < MW && b >= 0 && b < MH && !seen.has(b * MW + a));
    if (!to.length) { st.pop(); continue; } const [a, b, d, o] = rnd(to), j = b * MW + a; g[i] |= d; g[j] |= o; seen.add(j); st.push(j); } return g; };
const wayLen = g => { const far = { [IN]: 0 }, q = [IN]; for (const i of q) for (const [bit, d] of Object.values(WAY)) if (g[i] & bit && far[i + d] === undefined) { far[i + d] = far[i] + 1; q.push(i + d); } return far[OUT]; };
/* طول الطريق حسب المستوى، وهو نفسه للفريقين. الجولة الثانية أطول شوي */
const newMaze = to => { let best = null, gap = Infinity; for (let i = 0; i < 400 && gap; i++) { const g = carve(), d = Math.abs(wayLen(g) - to); if (d < gap) { gap = d; best = g; } } return best; };
const mazeXY = i => `translate(${i % MW * 40 + 20}px,${(i / MW | 0) * 40 + 20}px)`;
const mazeSVG = x => { let d = ''; x.g.forEach((v, i) => { const a = i % MW * 40, b = (i / MW | 0) * 40; if (!(v & 1) && i % MW < MW - 1) d += `M${a + 40} ${b}v40`; if (!(v & 2) && i < OUT) d += `M${a} ${b + 40}h40`; });
  return `<svg class="maze" viewBox="-6 -6 ${MW * 40 + 12} ${MH * 40 + 12}" role="img" aria-label="متاهة"><rect x="-3" y="-3" width="${MW * 40 + 6}" height="${MH * 40 + 6}" rx="9" fill="#fff" stroke="#7a0f2b" stroke-width="6"/><g style="transform:${mazeXY(OUT)}"><rect x="-17" y="-17" width="34" height="34" rx="7" fill="#ffd34d"/><path d="M-7 12V-12L11-5L-7 2" fill="#12a594" stroke="#2a0a12" stroke-width="3" stroke-linejoin="round"/></g><path d="${d}" fill="none" stroke="#7a0f2b" stroke-width="6" stroke-linecap="round"/>
    <g id="me" style="transform:${mazeXY(x.at)}"><circle r="14" fill="${x.turn ? '#ff8a1f' : '#2f55e0'}" stroke="#2a0a12" stroke-width="2.5"/>${eyes(-5, 5, -2, 4)}<path d="M-5 6q5 5 10 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g></svg>`; };
const mazeDone = ok => { const x = S.maze; stop(); x.got = ok ? 100 + 10 * T.left : 0; x.score[x.turn] += x.got; x.st = 'done'; x.left = T.left; ok ? good() : bad(); render(); talk(ok ? x.turn : 1 - x.turn, ok ? 'mazein' : 'mazeout'); };

/* الجولة المفتوحة بعد ما تنفتح الصفحة من جديد: الوقت يرجع كامل وهو واقف. ترجع true إذا نوقف ونفتح القائمة */
const RESUME = {
  fib: () => !S.fib.done && (fibClock(false), true), rope: () => !S.rope.done && (ropeClock(false), true),
  dumb: () => { if (!S.dumb.show) clock(SECS.dumb, null, false); }, cover: () => { if (!S.cover.show) clock(SECS.cover, null, false); }, vault: () => { if (S.vault.st === 'ask') clock(SECS.vault, null, false); },
  maze: () => { if (S.maze.st === 'play') S.maze.st = 'ready'; },
};

/* مين أسرع؟ */
const raceDraw = () => { const r = S.race, q = quiz(r.sudden ? LEVELS[lvl()].g[1] : climb(r.n / (RACE.length - 1)), r.cats); if (!q) return false; q.l = r.sudden ? 3 : RACE[r.n]; Object.assign(r, { q, by: null, out: [], wrong: [], done: false, win: null }); return true; };
const raceClock = (go = true) => S.race.by === null ? clock(SECS.race, () => { S.race.done = true; bad(); render(); }, go) : clock(SECS.buzz, () => raceMiss(), go);
const raceMiss = i => { const r = S.race; if (i !== undefined) r.wrong.push(i); r.out.push(r.by); bad(); react(null, r.by, { mute: true }); if (r.out.length > 1) { stop(); r.done = true; render(); if (Math.random() < .4) talk(Math.random() * 2 | 0, 'none'); return; } r.by = 1 - r.by; toast(`${i === undefined ? 'خلص الوقت' : 'غلط'}. الفرصة لفريق ${S.names[r.by]}`); raceClock(); render(); };
const raceStart = sudden => { const n = f => BANK.reduce((s, c) => s + forRace(c).filter(i => f(c.q[i][0])).length, 0); if (sudden ? !n(() => true) : n(g => inLv(g)) < RACE.length) return dry('race');
  S.race = { n: 0, score: [0, 0], cats: [], sudden, m: inM() }; raceDraw(); go('race'); raceClock(); };

/* ولا كلمة */
const actDone = () => { const x = S.act; x.st = 'done'; render(); if (x.got >= 8 && earn(x.turn, 'actors')) return talk(x.turn, '', '', `لقب جديد لفريق {a}: «${nameOf('actors')}»`); if (x.got >= 6) talk(x.turn, 'actgood'); else if (x.got < 2) talk(1 - x.turn, 'actbad'); };
const actWord = () => { const x = S.act, f = free('acts', ACTS.length); if (x.n >= x.cap || !f.length) { stop(); x.st = 'done'; x.dry = true; return; } x.w = nearest(f, gradeOf('acts'), climb(((x.r >> 1) + Math.min(1, x.n / 8)) / 2)); x.n++; mark('acts', x.w); };

/* ===== الأوامر ===== */
const A = {
  go: v => go(v),
  home: () => { if (unsaved()) return A.quitmake(); const busy = BUSY.includes(S.view); if (!busy) return go('home'); T.was = !!T.id; stop(); drawClock(); dialog(`<h2>ترجعون للرئيسية؟</h2><p>${S.view === 'ask' ? 'السؤال يرجع للوحة، واللوحة تنحفظ.' : S.view === 'hexask' ? 'لوحة الحروف تنحفظ.' : S.view === 'mines' ? 'اللوحة تنحفظ، وتكملون زرع الألغام بعدين.' : S.view === 'bet' ? 'الرهان ينحفظ وتكملونه بعدين.' : 'هالجولة ما تنحسب.'}</p><div class="row">${btn('leave', 'الرئيسية', '', 'sun')}${btn('shut', 'كمّل اللعب', '', 'thin')}</div>`); },
  leave: () => { if (unsaved()) return A.quitmake(); if (S.view === 'ask') { A.back(); } go('home'); },
  /* زر القائمة، وزر الرجوع وسط اللعب */
  menu: () => { if (!over.querySelector('.pause')) { T.was = !!T.id; stop(); drawClock(); } const busy = BUSY.includes(S.view);
    dialog(`<div class="pause"><h2>${busy ? 'وقفنا اللعب' : 'القائمة'}</h2>${btn('shut', S.view === 'home' ? 'إغلاق' : 'كمّلوا', '', 'sun')}${tv() && S.view === 'hex' && !S.hex.m ? btn('hexnew', 'لوحة حروف جديدة', '', 'thin') : ''}${btn('mute', S.mute ? 'شغّلوا الصوت' : 'اكتموا الصوت', '', 'thin')}${btn('quiet', S.quiet ? 'خلوا الدلة والفنجان يتكلمون' : 'سكّتوا الدلة والفنجان', '', 'thin')}${btn('help', 'كيف نتنقل بالريموت؟', '', 'thin')}${APP || !document.fullscreenEnabled ? '' : btn('full', 'ملء الشاشة', '', 'thin')}${S.view === 'home' ? '' : btn('leave', 'الرئيسية', '', 'thin')}${busy && !KEEPS.includes(S.view) ? '<p>إذا رحتوا للرئيسية هالجولة ما تنحسب.</p>' : ''}${APP && S.view === 'home' ? btn('update', 'حدّثوا اللعبة الحين', '', 'thin') : ''}${S.view === 'home' ? `<p class="ver">النسخة ${window.GAME_VERSION}</p>` : ''}</div>`); },
  /* تحديث إجباري: التطبيق ينزله ويرد علينا في tvUpdate. التطبيقات اللي قبل 1.4 ما تعرف هالطلب، بس تشيّك كل ما انفتحت */
  update: () => { const a = window.FatahelApp;
    if (!a?.update) return dialog(`<div class="pause upd"><h2>اطلعوا وادخلوا مرة ثانية</h2><p>اضغطوا زر الرجوع لين تطلعون من اللعبة، وافتحوها. تتحدث لحالها خلال ثواني.</p><p>إذا تبون الزر يحدّث على طول، ركّبوا آخر نسخة من التطبيق فوق القديمة.</p>${btn('shut', 'فهمنا', '', 'sun')}</div>`);
    dialog(`<div class="pause upd"><h2>ندوّر تحديث...</h2><div class="load"><i></i></div><p>ثواني بس، وإذا لقينا جديد نشغّله على طول.</p>${btn('shut', 'إلغاء', '', 'thin')}</div>`); a.update(); },
  help: () => dialog(`<div class="help">${REMOTE}<dl><dt>الأسهم</dt><dd>تنقل الإطار الأصفر من خانة لخانة</dd><dt>OK</dt><dd>يختار الخانة اللي عليها الإطار</dd><dt>رجوع</dt><dd>يرجع خطوة، ووسط اللعب يوقف ويفتح القائمة</dd><dt>في «مين أسرع؟»</dt><dd>السهم اليمين زر ${team(0)}، واليسار زر ${team(1)}. حطوا الريموت بينكم.</dd></dl>${btn('shut', 'فهمنا', '', 'sun')}</div>`),
  name: v => { const t = +v; Keys.open({ dialog, title: `اسم الفريق ${t ? 'الثاني' : 'الأول'}`, value: S.names[t], max: 14, presets: ['الدلّة', 'الفنجان', 'الفطاحل', 'الصقور', 'العيال', 'الكبار', 'الشباب', 'البنات'].filter(n => n !== S.names[1 - t]), done: x => { const n = x || ['الدلّة', 'الفنجان'][t]; if (n === S.names[1 - t]) { toast(SAME); return false; } S.names[t] = n; shut(); render(); } }); },
  edit: v => { const d = S.draft, i = +v[1], k = v[0] === 'q' ? 1 : 2, n = v === 'n'; Keys.open({ dialog, title: n ? 'اسم الفئة' : `${k === 1 ? 'السؤال' : 'جواب السؤال'} ${i + 1}`, value: n ? d.name : d.q[i][k], max: n ? 20 : k === 1 ? 120 : 80, done: x => { if (n) d.name = x; else d.q[i][k] = x; shut(); render(); } }); },
  answer: () => { hush(); const L = S.list, d = LISTS[L.order[L.n]]; T.was = !!T.id; stop(); drawClock(); Keys.open({ dialog, title: `جواب ${team(L.turn)}`, max: 24, ok: 'تحقق', hint: /أرقام/.test(d.q) ? 'الوقت واقف وأنتم تكتبون. اكتبوا الرقم كامل.' : 'الوقت واقف وأنتم تكتبون. تكفي أول ثلاث حروف بدون «ال».',
    done: x => { if (!x) return false; const i = matchShort(x, d); if (i === -2) { toast('اكتبوا ثلاث حروف على الأقل'); return false; } if (i === -3) { toast('كمّلوا الكتابة، أكثر من إجابة تبدأ كذا'); return false; } if (L.by[i] !== undefined) { toast('انقالت قبل، جيبوا غيرها'); return false; } T.was = false; over.innerHTML = ''; guess(x, i); } }); },
  k: v => { Keys.press(v); beep(v === 'bs' ? 420 : 760, .04, 'triangle', 0, .07); },
  kset: v => Keys.set(v),
  own: () => go('own'),
  shut: () => { shut(); if (T.was) { T.was = false; run(); } },
  mode: id => half(id) ? dialog(`<h2>عندكم «${MODE[id].name}» ما كملت</h2><p>إذا بدأتوا وحدة جديدة تنمسح القديمة ونقاطها.</p><div class="row">${btn('go', 'كمّلوا القديمة', id, 'sun first')}${btn('modenew', 'ابدأوا جديدة', id, 'thin')}</div><div class="row">${btn('shut', 'رجوع', '', 'thin')}</div>`) : A.modenew(id),
  modenew: id => askLevel(id),
  ask4: id => askLevel(id),
  lvl: v => { const [l, id] = v.split(','); S.lvl = +l; shut(); beep(500 + 120 * l, .12); if (id === 'match') return A.matchgo(); S.inMatch = false; news = []; A[MODE[id].start](); },
  matchnew: () => askLevel('match'),
  matchgo: () => { news = []; S.match = { log: [], final: null, lvl: S.lvl, order: newOrder(S.lvl) }; for (const k of ['board', 'hex']) if (S[k]) S[k].m = false; go('match'); },
  stage: () => { S.inMatch = true; const id = order()[S.match.log.length]; news = []; if (tied()) return raceStart(true); if (['board', 'hex'].includes(id) && S[id]?.m) return go(id);
    if (half(id)) return dialog(`<h2>عندكم «${MODE[id].name}» ما كملت برا التحدي</h2><p>إذا بدأتوا فقرة التحدي تنمسح القديمة ونقاطها.</p><div class="row">${btn('stagego', 'ابدأوا الفقرة', id, 'sun')}${btn('shut', 'رجوع', '', 'thin')}</div>`); A.stagego(id); },
  reroll: () => { S.match.order = newOrder(lvlOf(S.match)); beep(700); render(); },
  stagego: id => { S.inMatch = true; A[MODE[id].start](); },
  betnew: () => { const m = S.match; if (m.bet) { if (m.bet.st === 'ask') clock(SECS.bet, null, false); return go('bet'); }
    const from = byGrade(LEVELS[lvlOf(m)].g[1], 2).map(([c, ids]) => [c, shuffle(ids)]);
    if (!from.length) { toast('ما بقت أسئلة جديدة للرهان'); return A.betskip(); }
    const [c, ids] = rnd(from), w = lead(); m.bet = { id: c.id, c: c.name, q: ids.slice(0, 2), sum: [0, 1].map(t => 1000 + 1000 * wonBy(t)), put: [null, null], ok: [null, null], first: w, t: w, st: 'put' }; go('bet'); },
  betskip: () => crown(lead(), 'skip'),
  betput: v => { const b = S.match.bet; if (b.st !== 'put') return; b.put[b.t] = b.sum[b.t] / +v; beep(700, .15); if (v === '1') b.all = [...(b.all || []), b.t]; if (b.t === b.first) b.t = 1 - b.t; else { b.t = b.first; b.st = 'ready'; } render(); },
  betask: () => { const b = S.match.bet; b.st = 'ask'; mark(b.id, b.q[b.t]); hushTalk(); clock(SECS.bet); render(); scrollTo(0, 0); },
  betshow: () => { S.match.bet.st = 'show'; stop(); render(); },
  betok: v => { const m = S.match, b = m.bet, t = b.t, ok = v === '1'; if (b.st !== 'show') return; b.ok[t] = ok; b.sum[t] += ok ? b.put[t] : -b.put[t]; ok ? good() : bad(); if (ok && b.all?.includes(t)) earn(t, 'brave');
    const o = 1 - t; if (t === b.first && b.sum[o] + b.put[o] >= b.sum[t]) { b.t = o; b.st = 'ready'; render(); react(ok ? t : null, t, { id: b.id, plus: `${ok ? '+' : '−'}${b.put[t]}` }); return; }
    react(ok ? t : null, t, { id: b.id, mute: true }); if (b.sum[0] === b.sum[1]) { m.tie = true; delete m.bet; go('match'); return toast('تعادل بعد الرهان! سؤال الحسم يحددها'); } crown(+(b.sum[1] > b.sum[0]), 'bet'); },
  mineopen: () => { S.board.plant.st = 'pick'; render(); },
  mineset: v => { const b = S.board, p = b.plant; if (p?.st !== 'pick') return; b.mines[p.t] = v; beep(300, .15); if (p.t) { delete b.plant; go('board'); toast('الألغام انزرعت، فتحوا عيونكم'); } else { b.plant = { t: 1, st: 'close' }; render(); toast('انزرع! فتحوا عيونكم'); } },
  nomines: () => { S.board.mines = [null, null]; delete S.board.plant; go('board'); },
  matchend: () => dialog(`<h2>تلغون التحدي؟</h2><p>نتيجة التحدي تضيع، ونتيجة السهرة تبقى.</p><div class="row">${btn('matchendok', 'ألغوا التحدي', '', 'sun')}${btn('shut', 'كمّلوا', '', 'thin')}</div>`),
  matchendok: () => { delete S.match; for (const k of ['board', 'hex']) if (S[k]) S[k].m = false; go('home'); },
  again: () => dialog(`<h2>تعيدون كل الأسئلة من جديد؟</h2><p>بينمسح سجل الأسئلة اللي لعبتوها، وبترجع لكم أسئلة شفتوها قبل.</p><div class="row">${btn('refill', 'امسحوا السجل', 'all', 'sun')}${btn('shut', 'لا، خلها', '', 'thin')}</div>`),
  refill: v => { refill(KEYS[v] ? KEYS[v]() : [v], STRICT.includes(v) || BANK.some(c => c.id === v) ? lvl() : 0); shut(); if (MODE[v]) return v === 'race' && S.inMatch && S.match && tied() ? raceStart(true) : A[MODE[v].start](); toast(v === 'all' ? 'رجعت كل الأسئلة جديدة' : 'رجعت أسئلة الفئة جديدة'); render(); },
  zero: () => { S.wins = [0, 0]; render(); },
  mute: () => { S.mute = !S.mute; render(); if (over.querySelector('.pause')) A.menu(); },
  quiet: () => { S.quiet = !S.quiet; hushTalk(); save(); if (over.querySelector('.pause')) return A.menu(); render(); toast(S.quiet ? 'سكتت الدلة والفنجان' : 'رجعوا يتكلمون'); },
  titles: () => go('titles'),
  full: () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen?.() ?? Promise.reject())?.catch?.(() => toast('ملء الشاشة مو متاح هنا')); },
  clock: () => { if (T.id) stop(); else { if (!T.left) T.left = T.total; run(); } drawClock(); },

  setup: () => { S.pick = S.pick.filter(id => cats().some(c => c.id === id && rounds(c))); go('setup'); },
  cat: v => { const c = cats().find(x => x.id === v), i = S.pick.indexOf(v); if (i < 0 && !rounds(c)) return dialog(`<h2>خلصتوا ${own(c) ? '' : `الأسئلة ${LEVELS[lvl()].all} في `}«${esc(c.name)}»</h2><p>إذا عدتوها بترجع لكم أسئلة شفتوها قبل.</p><div class="row">${btn('refill', 'أعيدوها من الأول', v, 'sun')}${btn('shut', 'لا، خلها', '', 'thin')}</div>`); if (i >= 0) S.pick.splice(i, 1); else if (S.pick.length < 6) S.pick.push(v); else return toast('اخترتوا ست فئات. شيلوا وحدة أول'); beep(500 + S.pick.length * 60); render(); if (S.pick.length === 6 && root.classList.contains('keys')) Nav.focus(app.querySelector('[data-a=start]')); },
  rand: () => { S.pick = shuffle(cats().filter(c => rounds(c)).map(c => c.id)).slice(0, 6); beep(700); render(); if (root.classList.contains('keys')) Nav.focus(app.querySelector('[data-a=start]:not(:disabled)') || Nav.now()); },
  start: () => { if (S.pick.length !== 6) return; const m = news; newBoard(); news = inM() ? m : []; go('board'); },
  ask: v => { const [c, i] = v.split(',').map(Number), b = S.board, t = b.turn, v_ = b.cats[c].qs[i].v, hit = b.mines?.[1 - t] === v; if (hit) { b.mines[1 - t] = null; b.score[t] -= v_; earn(1 - t, 'miner'); } delete b.snap; const p = b.prev; b.prev = null; const snap = JSON.stringify(b); b.prev = p; b.snap = snap; b.cur = { c, i, show: false }; mark(b.cats[c].id, b.cats[c].qs[i].i); clock(SECS.board); S.view = 'ask'; beep(440); hushTalk(); render(); scrollTo(0, 0); if (hit) boom(t, v_); },
  back: () => { const b = S.board, p = b.prev; S.board = { ...JSON.parse(b.snap), prev: p }; go('board'); },
  show: () => { S.board.cur.show = true; stop(); render(); },
  give: v => give(v === 'x' ? null : +v),
  undo: () => { const b = S.board, p = b.prev; if (!p) return; S.board = { ...JSON.parse(p), prev: null }; if (b.mem) [S.glory, S.run] = JSON.parse(b.mem); toast('رجعنا سؤال'); render(); },
  perk: v => { const [p, t] = [v.split(',')[0], +v.split(',')[1]], b = S.board; if (!canPerk(p, t)) return; b.perk[t][p] = 1; beep(900, .2);
    if (p === 'dbl') b.arm = t; if (p === 'block') b.cur.block = true; if (p === 'steal') { b.cur.steal = t; clock(SECS.board); } render(); if (p === 'wheel') spin(); },
  wheelok: v => wheelDo(+v),
  fix: () => dialog(`<h2>تعديل النقاط</h2>${[0, 1].map(t => `<div class="fix"><b>${team(t)}</b>${btn('add', '−100', t + ',-100', 'thin')}<strong>${S.board.score[t]}</strong>${btn('add', '+100', t + ',100', 'thin')}</div>`).join('')}<div class="row">${btn('shut', 'تم', '', 'sun')}</div>`),
  add: v => { const [t, n] = v.split(',').map(Number); S.board.score[t] += n; render(); A.fix(); },
  stopboard: () => dialog(`<h2>تنهون اللوحة الحين؟</h2><p>الفائز هو صاحب النقاط الأعلى حاليًا.</p><div class="row">${btn('endboard', 'أنهِ اللوحة', '', 'sun')}${btn('shut', 'كمّل اللعب', '', 'thin')}</div>`),
  endboard: () => finish('board'),

  hexnew: () => { shut(); const n = l => left(lk(l), LETTERS[l].length), ls = shuffle(freeLetters()).sort((a, b) => n(b) - n(a)).slice(0, 25); if (ls.length < 25) return dry('hex');
    S.hex = { letters: shuffle(ls), own: Array(25).fill(null), turn: first(), score: [0, 0], used: [0, 0], fixing: null, q: {}, cur: null, show: false, lvl: lvl(), m: inM() }; go('hex'); },
  letter: v => { const h = S.hex, i = +v; if (h.fixing !== null) { if (h.own[i] !== 1 - h.fixing) return toast('اختاروا خلية ملك المنافس'); h.score[h.own[i]]--; h.own[i] = null; h.used[h.fixing] = 1; h.fixing = null; beep(300, .2); return render(); }
    if (h.own[i] !== null) return;
    if (h.q[i] === undefined) { const all = freeLetters(), old = h.letters[i]; if (!all.length) { toast('خلصت أسئلة الحروف كلها'); return finish('hex'); }
      if (!all.includes(old)) { const other = all.filter(l => !h.letters.includes(l)); h.letters[i] = rnd(other.length ? other : all); toast(`خلصت أسئلة حرف ${old}، بدلناه بحرف ${h.letters[i]}`); }
      const l = h.letters[i]; h.q[i] = pickOne(lk(l), LETTERS[l].length, climb(Math.min(1, (h.own.filter(o => o !== null).length >> 1) / 6), hexLvl(h)), hexLvl(h)); mark(lk(l), h.q[i]); }
    h.cur = i; h.show = false; clock(SECS.hex); S.view = 'hexask'; render(); scrollTo(0, 0); },
  unlock: v => { const h = S.hex, t = +v; if (h.fixing === t) h.fixing = null; else { if (!h.own.includes(1 - t)) return toast('المنافس ما عنده خلايا للحين'); h.fixing = t; } render(); if (h.fixing !== null && root.classList.contains('keys')) Nav.focus(app.querySelector('.cell:not(.off)')); },
  hexshow: () => { S.hex.show = true; stop(); render(); },
  hexback: () => go('hex'),
  hexgive: v => { const h = S.hex; delete h.q[h.cur]; h.show = false; const turn = h.turn, w = v === 'x' ? null : +v; if (v !== 'x') { const t = +v; h.own[h.cur] = t; h.score[t]++; good(); if (linked(h.own, t)) return finish('hex', t, true); } else bad(); h.turn = 1 - h.turn;
    if (!h.own.includes(null)) return finish('hex'); go('hex'); react(w, turn); },

  listnew: () => { const f = []; for (const p of [0, .5, 1]) { const all = free('lists', LISTS.length, i => !f.includes(i)); if (all.length) f.push(nearest(all, gradeOf('lists'), climb(p))); } f.sort((a, b) => gradeOf('lists')(a) - gradeOf('lists')(b)); if (!f.length) return dry('list'); mark('lists', f[0]); S.list = { order: f, n: 0, by: {}, turn: first(), first: first(), m: inM(), score: [0, 0], used: [0, 0], armed: null, shown: false }; go('list'); listClock(); },
  shield: v => { const L = S.list; L.armed = L.armed === +v ? null : +v; render(); },
  pass: () => { S.list.quiet = 0; bad(); listPass(); },
  listshow: () => { S.list.shown = true; stop(); render(); },
  listnext: () => { const L = S.list; if (L.n + 1 >= L.order.length) return finish('list'); L.n++; mark('lists', L.order[L.n]); L.by = {}; L.shown = false; L.turn = (L.n + (L.first || 0)) % 2; L.armed = null; render(); listClock(); scrollTo(0, 0); },

  actnew: () => { if (free('acts', ACTS.length).length < 40) return dry('act'); const t = first(); S.act = { turn: t, r: 0, score: [0, 0], st: 'ready', got: 0, m: inM() }; go('act'); },
  actgo: () => { const x = S.act; Object.assign(x, { st: 'play', got: 0, n: 0, dry: false, cap: Math.floor(free('acts', ACTS.length).length / (4 - x.r)) }); clock(SECS.act, actDone); actWord(); render(); },
  actok: () => { const x = S.act; x.got++; x.score[x.turn] += 100; good(); actWord(); render(); },
  actskip: () => { beep(300); actWord(); render(); },
  actnext: () => { const x = S.act; if (x.r >= 3) return finish('act'); x.r++; x.turn = 1 - x.turn; x.st = 'ready'; render(); },

  racenew: () => raceStart(false),
  buzz: v => { const r = S.race; if (S.view !== 'race' || !r || r.done || r.by !== null || over.innerHTML) return; r.by = +v; beep(r.by ? 620 : 880, .25, 'square'); raceClock(); render(); },
  opt: v => { const r = S.race, q = r.q; if (r.done || r.by === null) return; if (q.o[+v] !== q.a) return raceMiss(+v); stop(); r.done = true; r.win = r.by; r.score[r.by] += RACE_PTS[q.l]; (r.hits ??= [0, 0])[r.by]++; hush(); good(); render(); react(r.by, null, { id: q.id }); },
  racego: () => { const r = S.race; if (r.sudden && r.win !== null) { const w = r.win; delete S.race; return crown(w, 'sudden'); }
    if (!r.sudden && ++r.n >= RACE.length) return finish('race'); hush(); if (!raceDraw()) return r.sudden ? (go('match'), dry('race')) : finish('race'); hushTalk(); raceClock(); render(); scrollTo(0, 0); },

  fibnew: () => { if (stock.fib() < FIB_N) return dry('fib'); S.fib = { n: 0, turn: first(), score: [0, 0], m: inM() }; fibDraw(); go('fib'); fibClock(); },
  lie: v => { const x = S.fib, k = x.o[+v]; if (x.done || x.out.includes(k)) return; if (k !== 2) return fibMiss(k); const p = x.tries ? 100 : 200; stop(); x.done = true; x.win = x.by; x.score[x.by] += p; hush(); good(); render(); react(x.by, x.turn, { plus: `+${p}` }); },
  fibgo: () => { const x = S.fib; x.n++; x.turn = 1 - x.turn; if (x.n >= FIB_N || !fibDraw()) return finish('fib'); hush(); hushTalk(); fibClock(); render(); scrollTo(0, 0); },

  dumbnew: () => { if (stock.dumb() < DUMB_N) return dry('dumb'); S.dumb = { n: 0, score: [0, 0], m: inM() }; dumbDraw(); go('dumb'); clock(SECS.dumb); },
  dumbshow: () => { S.dumb.show = true; stop(); render(); },
  dumbgive: v => { const x = S.dumb, w = v === 'x' ? null : +v; if (!x.show) return; if (w !== null) { x.score[w] += 100; good(); } else bad(); x.n++; if (x.n >= DUMB_N || !dumbDraw()) return finish('dumb'); clock(SECS.dumb); render(); scrollTo(0, 0); react(w, null, { plus: w === null ? '' : '+100' }); },

  ropenew: () => { if (stock.rope() < ROPE_MAX) return dry('rope'); S.rope = { pos: 0, was: 0, n: 0, turn: first(), score: [0, 0], cats: [], m: inM() }; ropeDraw(); go('rope'); ropeClock(); },
  pull: v => pull(+v),
  ropego: () => { const x = S.rope; x.n++; x.turn = 1 - x.turn; if (fell(x) || x.n >= ROPE_MAX || !ropeDraw()) return finish('rope', x.pos ? +(x.pos < 0) : null); hush(); hushTalk(); ropeClock(); render(); scrollTo(0, 0); },

  covernew: () => { if (stock.cover() < COVER_N) return dry('cover'); S.cover = { n: 0, turn: first(), score: [0, 0], m: inM() }; coverDraw(); go('cover'); clock(SECS.cover); },
  tile: v => { const x = S.cover; if (x.show || x.open.includes(+v)) return; x.open.push(+v); beep(900 - x.open.length * 35, .1); render(); },
  coverask: () => { const x = S.cover; if (!x.open.length) return; x.show = true; stop(); render(); },
  coverok: v => { const x = S.cover, t = x.turn, ok = v === '1', p = ok ? coverVal(x) : coverVal(x) / 2, w = ok ? t : 1 - t; if (!x.show) return; x.score[w] += p; ok ? good() : bad(); x.n++; x.turn = 1 - t; if (x.n >= COVER_N || !coverDraw()) return finish('cover');
    clock(SECS.cover); render(); scrollTo(0, 0); if (!react(ok ? t : null, t, { v: p, plus: `+${p}`, mute: !ok })) toast(`+${p} لـفريق ${S.names[w]}`); },

  vaultnew: () => { if (stock.vault() < VAULT_MAX) return dry('vault'); S.vault = { code: [codeOf(), codeOf()], n: 0, turn: first(), score: [0, 0], cats: [], st: 'pick', m: inM() }; go('vault'); },
  vaultask: v => { const x = S.vault, [a, b] = LEVELS[lvl()].g, q = quiz(v === '3' ? b : a + Math.round(Math.min(1, (x.n >> 1) / 6) * (b - a - 1)), x.cats); if (x.st !== 'pick') return; if (!q) return finish('vault'); Object.assign(x, { q, hard: v === '3', st: 'ask' }); hushTalk(); clock(SECS.vault); render(); scrollTo(0, 0); },
  vaultshow: () => { S.vault.st = 'show'; stop(); render(); },
  vaultok: v => { const x = S.vault, t = x.turn, ok = v === '1'; if (x.st !== 'show') return; x.score[t] = Math.max(0, Math.min(CODE, x.score[t] + (ok ? x.hard ? 2 : 1 : x.hard ? -1 : 0))); ok ? good() : bad();
    if (x.score[t] >= CODE) { x.st = 'open'; x.prize = rnd(PRIZES); render(); const n = news.length; react(t, t, { id: x.q.id, mute: true }); if (news.length === n) talk(t, 'vault'); return; }
    if (++x.n >= VAULT_MAX) return finish('vault'); x.turn = 1 - t; x.st = 'pick'; render(); scrollTo(0, 0); react(ok ? t : null, t, { id: x.q.id }); },
  vaultend: () => finish('vault', S.vault.turn),

  mazenew: () => { S.maze = { r: 0, turn: first(), score: [0, 0], st: 'ready', m: inM() }; go('maze'); },
  mazego: () => { const x = S.maze; Object.assign(x, { g: newMaze(LEVELS[lvl()].maze[x.r >> 1]), at: IN, bumps: 0, got: 0, st: 'play' }); clock(SECS.maze, () => mazeDone(false)); hushTalk(); render(); scrollTo(0, 0); },
  step: d => { const x = S.maze; if (S.view !== 'maze' || x?.st !== 'play' || over.innerHTML || !T.id) return; const [bit, by] = WAY[d], me = document.getElementById('me');
    if (!(x.g[x.at] & bit)) { x.bumps++; beep(120, .2, 'sawtooth', 0, .25); const s = app.querySelector('.maze'); s.classList.remove('hit'); void s.getBoundingClientRect(); s.classList.add('hit'); T.left = Math.max(0, T.left - 2); drawClock(); if (!T.left) mazeDone(false); return; }
    x.at += by; me.style.transform = mazeXY(x.at); beep(640, .05, 'sine', 0, .1); save(); if (x.at === OUT) mazeDone(true); },
  mazenext: () => { const x = S.maze; if (x.r >= 3) return finish('maze'); x.r++; x.turn = 1 - x.turn; x.st = 'ready'; render(); },

  make: v => { S.draft = makeDraft(S.custom.find(c => c.id === v)); go('make'); },
  quitmake: () => unsaved() ? dialog(`<h2>تطلعون بدون حفظ؟</h2><p>اللي كتبتوه بيضيع.</p><div class="row">${btn('shut', 'كمّلوا الكتابة', '', 'sun')}${btn('dropdraft', 'اطلعوا بدون حفظ', '', 'thin')}</div>`) : A.dropdraft(),
  dropdraft: () => { delete S.draft; go(tv() ? 'own' : 'home'); },
  unmake: v => { const c = S.custom.find(x => x.id === v); dialog(`<h2>تحذف «${esc(c.name)}»؟</h2><p>ما تقدر ترجعها بعد الحذف.</p><div class="row">${btn('unmakeok', 'احذف الفئة', v, 'sun')}${btn('shut', 'خلها', '', 'thin')}</div>`); },
  unmakeok: v => { S.custom = S.custom.filter(c => c.id !== v); S.pick = S.pick.filter(id => id !== v); delete S.used[v]; shut(); render(); },
};
const guess = (txt, i, again) => { const L = S.list; L.quiet = 0;
    if (i < 0) { react(null, L.turn, { mute: true }); bad(); toast(`«${txt.trim()}» مو في القائمة`); return listPass(); }
    if (L.by[i] !== undefined) { again(); return toast('انقالت قبل، جيبوا غيرها'); }
    let v = listVal(i); if (L.armed !== null) { L.used[L.armed] = 1; if (v < 0) v = 0; } L.by[i] = L.turn; L.score[L.turn] += v;
    if (listVal(i) < 0) { bad(); toast(v ? 'فخ! انخصم 200' : 'فخ! بس الحصانة حمتكم'); } else { const n = news.length; react(L.turn, null, { mute: true }); good(); if (news.length === n) toast(`صح! +${v}`); }
    if ([...Array(10).keys()].every(k => L.by[k] !== undefined)) { stop(); L.shown = true; return render(); } listPass(); };
const F = {
  guess: () => { const el = document.getElementById('guess'); if (el.value.trim()) guess(el.value, match(el.value, LISTS[S.list.order[S.list.n]]), () => { el.value = ''; }); },
  make: () => { const d = S.draft; if (!d.name.trim()) return toast('اكتب اسم الفئة'); const n = d.q.filter(q => !q[1].trim() || !q[2].trim()).length; if (n) return toast(`باقي ${nq(n, 'سؤال واحد', 'سؤالين', 'أسئلة', 'سؤال')} ما اكتمل`);
    const c = { id: d.id || 'my' + Date.now(), name: d.name.trim(), q: d.q.map(q => [q[0], q[1].trim(), q[2].trim()]) }, i = S.custom.findIndex(x => x.id === c.id); if (i >= 0) S.custom[i] = c; else S.custom.push(c); delete S.used[c.id]; delete S.draft; toast('انحفظت الفئة'); go(tv() ? 'own' : 'home'); },
};

/* ===== الرسم والأحداث ===== */
/* لو صار خلل في رسم جولة محفوظة ما نعلّق على شاشة فاضية: نمسح الجولة ونرجع للرئيسية، والسجل والأسماء تبقى */
function render() { try { draw(); } catch (e) { rescue(e); } }
function rescue(e) { console.error(e); stop(); for (const k of ['board', 'hex', 'list', 'act', 'race', 'fib', 'dumb', 'rope', 'cover', 'vault', 'maze', 'match', 'end', 'draft']) delete S[k];
  S.view = 'home'; over.innerHTML = ''; Keys.close(); try { draw(); } catch { S = { ...fresh(), names: S.names, used: S.used, era: S.era }; draw(); } toast('صار خلل في الجولة ورجعناكم للرئيسية'); }
function draw() {
  root.classList.toggle('tv', WIDE.matches || (APP && innerWidth > innerHeight)); root.classList.toggle('app', APP);
  const need = { ask: 'board', hexask: 'hex', make: 'draft', home: 'names', setup: 'names', own: 'names', titles: 'names', bet: 'match', mines: 'board' }[S.view] || S.view;
  if (!V[S.view] || !S[need]) S.view = 'home'; if (S.view === 'bet' && !S.match.bet) S.view = 'match'; if (S.view === 'mines' && !S.board.plant) S.view = 'board';
  top_.innerHTML = tv() ? `<button class="logo skip" tabindex="-1" data-a="home">${NAME}</button><span></span>${S.view === 'home' ? [['own', 'فئاتكم', 'mine'], ['again', 'أعيدوا الأسئلة', 'wheel'], ['zero', 'صفّروا السهرة', 'block'], ['titles', 'الألقاب', 'cup'], ['menu', 'القائمة', 'list_']].filter(([a]) => a !== 'zero' || S.wins[0] + S.wins[1]).map(([a, l, i]) => `<button data-a="${a}" data-h="${{ own: 'اصنعوا فئات بأسئلتكم الخاصة.', again: `السؤال اللي ينلعب ما يرجع. السجل محفوظ ${cloud.ready ? 'في حسابكم' : save.off ? 'لين تسكرون الصفحة بس' : 'على هذا الجهاز'}.`, zero: 'ترجع نتيجة السهرة صفر لصفر.', titles: 'ألقاب تكسبونها من لعبكم، وتبقى مع فريقكم.' }[a] || ''}">${icon(i)}${l}</button>`).join('') : `<button data-a="menu">${icon('list_')}القائمة</button>`}` : `<button class="logo" data-a="home">${NAME}</button><span></span><button data-a="mute" aria-label="${S.mute ? 'شغّل الصوت' : 'اكتم الصوت'}">${icon(S.mute ? 'mute' : 'sound')}</button><button data-a="quiet" aria-label="${S.quiet ? 'خلوا الدلة والفنجان يتكلمون' : 'سكّتوا الدلة والفنجان'}" class="${S.quiet ? 'offed' : ''}">${icon('proverbs')}</button><button data-a="full" aria-label="ملء الشاشة">${icon('full')}</button>`;
  document.body.dataset.view = S.view; app.innerHTML = V[S.view](); drawClock(); save();
  if (!tv() && S.view === 'list' && matchMedia('(hover: hover)').matches) document.getElementById('guess')?.focus({ preventScroll: true }); else if (tv() || root.classList.contains('keys')) S.view === 'race' && S.race && !S.race.done && S.race.by === null ? Nav.clear('race') : blind() ? Nav.clear('maze') : Nav.after(S.view);
}
const act = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; A[b.dataset.a]?.(b.dataset.v); };
document.addEventListener('click', act);
/* الزر يشتغل من أول لمسة، عشان الأسرع ياخذها */
document.addEventListener('pointerdown', e => { const b = e.target.closest?.('[data-a=buzz]'); if (b && !b.disabled) { e.preventDefault(); A.buzz(b.dataset.v); } });
/* زر الرجوع في الريموت. ترجع false إذا المفروض نطلع من التطبيق */
const back = () => { if (over.innerHTML) { if (over.querySelector('.wheel')) return true; if (Keys.on || over.querySelector('[data-a=shut]')) A.shut(); return true; }
  const v = S.view; if (v === 'home') return false;
  if (v === 'ask' && !S.board.cur.show) A.back(); else if (v === 'hexask' && !S.hex.show) A.hexback(); else if (BUSY.includes(v)) A.menu(); else if (v === 'make') A.quitmake(); else if (v === 'end' && S.end.m && S.match) go('match'); else go('home'); return true; };
window.tvBack = back;
/* تطبيق التلفزيون يرسل ضغطات الريموت من هنا، ويوقف اللعب إذا طلعتوا للشاشة الرئيسية */
window.tvKey = (key, repeat) => (over.contains(document.activeElement) || app.contains(document.activeElement) ? document.activeElement : document.body).dispatchEvent(new KeyboardEvent('keydown', { key, repeat: !!repeat, bubbles: true, cancelable: true }));
/* التطبيق يسأل قبل ما يشغل نسخة جديدة نزلت: بس من الشاشة الرئيسية، ما نقطع لعب أحد */
window.tvIdle = () => S.view === 'home' && !over.innerHTML;
/* رد التطبيق على زر التحديث: new نزلت نسخة، latest ما فيه جديد، offline ما وصلنا، app يبي تطبيق أحدث.
   في new نرجع true إذا عادي نشغّلها الحين، وfalse إذا سكّروا النافذة وبدأوا لعب */
window.tvUpdate = r => { const open = !!over.querySelector('.upd'); if (r === 'new') return open || window.tvIdle(); if (!open) return false;
  const [h, p] = { latest: ['عندكم أحدث نسخة', `النسخة ${window.GAME_VERSION}. ما فيه جديد الحين.`], app: ['فيه تحديث يبي تطبيق جديد', 'ركّبوا آخر نسخة من التطبيق فوق القديمة. الأسماء والنقاط تبقى.'] }[r] || ['ما قدرنا ننزل التحديث', 'تأكدوا من النت وجربوا مرة ثانية.'];
  shut(); dialog(`<div class="pause upd"><h2>${h}</h2><p>${p}</p>${r === 'offline' ? btn('update', 'جربوا مرة ثانية', '', 'sun first') : ''}${btn('shut', 'تمام', '', r === 'offline' ? 'thin' : 'sun')}</div>`); return true; };
window.tvPause = () => { if (BUSY.includes(S.view) && !over.innerHTML) A.menu(); };
/* وفي المتصفح: إذا رحتوا لصفحة ثانية والوقت يمشي نوقفه */
document.addEventListener('visibilitychange', () => { if (document.hidden && T.id) window.tvPause(); });
let lock = 0;
document.addEventListener('keydown', e => { const typing = e.target.matches?.('input'), d = Nav.dirOf(e), ok_ = Nav.okOf(e); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['Escape', 'GoBack', 'BrowserBack'].includes(e.key) || (e.key === 'Backspace' && !typing && !Keys.on)) { if (back()) e.preventDefault(); return; }
  if (Keys.on && !typing) { if (e.key === 'Backspace') { e.preventDefault(); return Keys.press('bs'); } if (e.key.length === 1) { e.preventDefault(); Keys.hw = true; return Keys.press(e.key === ' ' ? 'space' : e.key); } if (ok_ && Keys.hw) { e.preventDefault(); return Keys.press('ok'); } if (d) Keys.hw = false; }
  if (e.key === 'ContextMenu') { e.preventDefault(); return over.innerHTML ? undefined : A.menu(); }
  if (e.key === 'MediaPlayPause' && app.querySelector('[data-a=clock]') && !over.innerHTML) return A.clock();
  if (!d && !ok_) return; if (typing && (ok_ || d === 'left' || d === 'right')) return;
  e.preventDefault(); const woke = Nav.keysOn(true), t = performance.now(), r = S.race;
  if (blind() && !over.innerHTML) { if (d && !e.repeat) A.step(d); return; }
  /* في «مين أسرع؟» كل فريق له سهم: اليمين للأول واليسار للثاني */
  if (S.view === 'race' && r && !over.innerHTML && !r.done && r.by === null) { if (e.repeat) return; if (d === 'left' || d === 'right') { lock = t + 450; return A.buzz(d === 'right' ? 0 : 1); } return toast(`السهم اليمين زر فريق ${S.names[0]}، واليسار زر فريق ${S.names[1]}`); }
  if (t < lock && S.view === 'race' && !over.innerHTML) return; if (ok_) { if (!e.repeat) Nav.press(); return; } if (woke && !Nav.now()) return Nav.focus(Nav.first(), false); if (e.repeat && t - (Nav.t || 0) < 85) return; Nav.t = t; Nav.move(d); });
document.addEventListener('keydown', e => { if (S.view !== 'race' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const t = { KeyL: 0, KeyA: 1 }[e.code]; if (t !== undefined) A.buzz(t); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !Keys.on && e.target.matches?.('g[data-a]')) { e.preventDefault(); act(e); } });
/* الجوال في المتاهة: سحبة بالإصبع = خطوة */
let from_ = null;
document.addEventListener('pointerdown', e => { from_ = blind() && !over.innerHTML && !e.target.closest?.('button') ? [e.clientX, e.clientY] : null; });
document.addEventListener('pointerup', e => { if (!from_) return; const x = e.clientX - from_[0], y = e.clientY - from_[1]; from_ = null; if (Math.hypot(x, y) < 24) return; A.step(Math.abs(x) > Math.abs(y) ? x > 0 ? 'right' : 'left' : y > 0 ? 'down' : 'up'); });
document.addEventListener('submit', e => { e.preventDefault(); F[e.target.dataset.f]?.(); });
document.addEventListener('input', e => { const { id, value } = e.target; if (/^name[01]$/.test(id)) S.names[+id[4]] = value.trim() || ['الدلّة', 'الفنجان'][+id[4]]; if (id === 'mname') S.draft.name = value; const m = id.match(/^m([qa])(\d)$/); if (m) S.draft.q[+m[2]][m[1] === 'q' ? 1 : 2] = value; save(); });

document.addEventListener('change', e => { if (/^name[01]$/.test(e.target.id) && S.names[0] === S.names[1]) toast('الفريقين لهم نفس الاسم، غيّروا واحد'); });

Nav.hook.tick = () => beep(1150, .03, 'sine', 0, .05);
Nav.hook.hint = e => { const h = document.getElementById('hint'); if (h) h.textContent = e.dataset.h || HINT; };
WIDE.addEventListener('change', () => { if (!over.innerHTML) render(); });
const start = d => { if (TVUA) Nav.keysOn(true); S = clean(d?.S || load()); let race = false;
  try {
    /* تحويل المحفوظ من النسخة القديمة */
    delete S.solo; delete S.best; if (S.end && !S.end.id) delete S.end;
    const old = !(S.ver >= 4); lift(S); if (old && S.board) renew(S.board);
    if (old && S.hex?.q) for (const i in S.hex.q) mark(lk(S.hex.letters[i]), S.hex.q[i]);
    if (S.hex && !S.hex.q) { if (['hex', 'hexask'].includes(S.view)) { S.hex.q = {}; S.view = 'hex'; } else delete S.hex; }
    if (S.list && S.list.m === undefined && S.view === 'list') { S.list.order.slice(0, S.list.n + 1).forEach(i => mark('lists', i)); S.list.m = false; }
    /* بعد التحديث: الوقت يبدأ من جديد وهو واقف */
    if (!(S.ver >= 6) && S.match) { const m = S.match; if (m.final !== null) m.how = 'sudden'; else if (lead() !== null) { m.final = lead(); m.how = 'skip'; } }
    if (S.board?.plant) S.board.plant.st = 'close'; if (S.view === 'bet' && S.match?.bet?.st === 'ask') clock(SECS.bet, null, false);
    for (const k of ['good', 'bad']) if (!Array.isArray(S.run[k])) S.run = fresh().run;
    if (S.view === 'ask') clock(SECS.board, null, false); if (S.view === 'hexask') clock(SECS.hex, null, false);
    if (S.view === 'list' && S.list && !S.list.shown) { listClock(); stop(); }
    if (S.view === 'act' && S.act?.st === 'play') { S.act.st = 'ready'; S.act.score[S.act.turn] -= S.act.got * 100; S.act.got = 0; }
    if (S.view === 'race' && S.race && !S.race.done) { raceClock(false); race = true; }
    if (S[S.view] && RESUME[S.view]?.()) race = true;
  } catch (e) { rescue(e); }
  const newer = S.ver && S.ver < window.GAME_VERSION; S.ver = window.GAME_VERSION; save();
  render(); if (race && BUSY.includes(S.view)) { A.menu(); T.was = true; } connect(); if (newer) toast(`تحدثت اللعبة! هذي النسخة ${S.ver}`); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
