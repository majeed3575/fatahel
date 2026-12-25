/* التنقل بالريموت: إطار ينتقل من خانة لخانة بالأسهم، وOK للاختيار. ما يعتمد على سهم الماوس أبدًا.
   الملف ما يعرف شي عن اللعبة، يشوف الأزرار اللي على الشاشة ويحسب أقربها في اتجاه السهم. */
const Nav = (() => {
  const root = document.documentElement, over = () => document.getElementById('over');
  const ring = document.createElement('div'); ring.id = 'ring'; ring.setAttribute('aria-hidden', 'true'); document.body.append(ring);
  const CAN = 'button:not(:disabled):not(.skip), g[data-a]:not(.off), input', OPP = { left: 'right', right: 'left', up: 'down', down: 'up' };
  const hook = { tick() {}, hint() {} };
  let back = null, view = '', mem = {};

  const key = e => e?.dataset?.a ? e.dataset.a + '|' + (e.dataset.v ?? '') : e?.id ? '#' + e.id : e?.type === 'submit' ? 'submit' : '';
  const box = e => { const r = e.getBoundingClientRect(); return { e, l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const area = () => over()?.innerHTML ? over() : document.body;
  const all = () => [...area().querySelectorAll(CAN)].map(box).filter(b => b.w && b.h && getComputedStyle(b.e).visibility !== 'hidden');
  const now = () => { const e = document.activeElement; return e && e !== document.body && area().contains(e) && e.matches(CAN) ? e : null; };

  /* أقرب خانة في اتجاه السهم: اللي على نفس الصف أو العمود أولى من القريبة المايلة */
  const next = (from, dir, list = all()) => {
    const a = box(from), side = dir === 'left' || dir === 'right'; let best = null, low = Infinity;
    for (const c of list) { if (c.e === from) continue;
      const [ahead, gap] = dir === 'right' ? [c.x - a.x, c.l - a.r] : dir === 'left' ? [a.x - c.x, a.l - c.r] : dir === 'down' ? [c.y - a.y, c.t - a.b] : [a.y - c.y, a.t - c.b];
      if (ahead <= 1 || gap < -.5 * Math.min(side ? a.w : a.h, side ? c.w : c.h)) continue;
      const off = side ? Math.max(0, c.t - a.b, a.t - c.b) : Math.max(0, c.l - a.r, a.l - c.r), lean = side ? Math.abs(c.y - a.y) : Math.abs(c.x - a.x);
      if (side && off > a.h) continue;
      const s = Math.max(0, gap) + off * 2.5 + lean * .35; if (s < low) { low = s; best = c.e; } }
    return best; };

  const place = (glide = true) => { const e = now(), on = root.classList.contains('keys') && e && !e.ownerSVGElement;
    if (on) { const b = e.getBoundingClientRect(), f = parseFloat(getComputedStyle(root).fontSize), p = root.classList.contains('tv') ? f * .5 : 5, was = ring.classList.contains('on');
      ring.style.transition = glide && was ? '' : 'none'; ring.style.transform = `translate(${b.left - p}px,${b.top - p}px)`; ring.style.width = b.width + p * 2 + 'px'; ring.style.height = b.height + p * 2 + 'px';
      ring.style.borderRadius = Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, b.height / 2) + p + 'px'; }
    ring.classList.toggle('on', !!on); };
  /* لو تغير مقاس الخانة أو الشاشة بعد الرسم (خط توه نزل مثلًا) يلحقها الإطار */
  const watch = window.ResizeObserver ? new ResizeObserver(() => place(false)) : null; let seen = null;
  const focus = (e, glide = true) => { if (!e) return place(); if (watch && seen !== e) { if (seen) watch.unobserve(seen); watch.observe(seen = e); } e.focus({ preventScroll: true }); e.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); if (!over()?.innerHTML) mem[view] = key(e); hook.hint(e); place(glide); };

  const START = { home: ['go|match', 'matchnew|'], board: [], hex: ['letter|12'], make: ['edit|n'], setup: [], act: ['actok|'], own: [], titles: [], fib: ['lie|0'], rope: ['pull|0'], cover: ['tile|5'] };
  const byKey = k => k && all().find(b => key(b.e) === k)?.e;
  const first = () => { const l = all(), q = s => l.find(b => b.e.matches(s))?.e;
    if (over()?.innerHTML) return q('.first') || q('[data-a=shut]') || l[0]?.e;
    for (const k of START[view] || []) { const e = byKey(k); if (e) return e; }
    return (view === 'board' ? q('[data-a=ask]') : view === 'setup' ? q('.cat') : view === 'hex' ? q('.cell') : null) || q('#app .sun') || q('#app .opts button') || q('#app [data-a]') || l[0]?.e; };
  /* الخانة اللي كنا عليها صارت مقفولة: نروح لأقرب وحدة لها */
  const close = k => { const [a, v] = k.split('|'), old = [...document.querySelectorAll(`#app [data-a="${a}"]`)].find(e => (e.dataset.v ?? '') === v); if (!old) return null; const o = box(old);
    return all().filter(b => b.e.dataset.a === a).sort((p, q) => Math.hypot(p.x - o.x, p.y - o.y) - Math.hypot(q.x - o.x, q.y - o.y))[0]?.e; };

  /* تنادى بعد كل رسم للشاشة: ترجّع الإطار لمكانه */
  let last = '', wasOver = false;
  const after = v => { const inOver = !!over()?.innerHTML, same = v === view && inOver === wasOver, k = inOver ? same ? last : '' : v === view ? mem[v] : START[v] ? mem[v] : ''; view = v;
    const want = byKey(k) || (!inOver && k && START[v] && close(k)) || first(); wasOver = inOver; if (want) focus(want, same); else { document.activeElement?.blur?.(); place(); } last = key(want); };

  const clear = v => { document.activeElement?.blur?.(); view = v; wasOver = false; last = ''; place(false); };

  /* عكس السهم يرجّعك لنفس الخانة اللي جيت منها */
  const peek = dir => { const cur = now(), list = all(); return back && back.dir === OPP[dir] && back.to === cur && list.some(b => b.e === back.from) ? back.from : next(cur, dir, list); };
  const move = dir => { const cur = now(); if (!cur) return focus(first(), false);
    const to = peek(dir);
    if (!to) { if (ring.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const d = { left: '-7px 0', right: '7px 0', up: '0 -7px', down: '0 7px' }[dir]; ring.animate([{ translate: '0 0' }, { translate: d }, { translate: '0 0' }], 140); } return; }
    back = { from: cur, to, dir }; last = key(to); hook.tick(); focus(to); };
  const press = () => { const e = now(); if (!e) return focus(first(), false); if (e.matches('input')) return; ring.animate?.([{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], 160); e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); };

  const keysOn = on => { if (root.classList.contains('keys') === on) return false; root.classList.toggle('keys', on); place(false); return true; };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) keysOn(false); }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') keysOn(false); }, { passive: true });
  addEventListener('resize', () => place(false)); addEventListener('scroll', () => place(false), true); document.fonts?.addEventListener?.('loadingdone', () => place(false));
  document.addEventListener('focusin', () => place());

  const DIR = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', 37: 'left', 39: 'right', 38: 'up', 40: 'down' };
  const dirOf = e => DIR[e.key] || (!e.key || e.key === 'Unidentified' ? DIR[e.keyCode] : undefined);
  const okOf = e => ['Enter', 'Select', 'Accept', 'NumpadEnter'].includes(e.key) || ((!e.key || e.key === 'Unidentified') && [13, 23].includes(e.keyCode));
  return { move, peek, press, after, clear, next, all, place, focus, keysOn, dirOf, okOf, hook, now, first, key };
})();

/* لوحة حروف على الشاشة، كل حرف خانة. تشتغل بالريموت وبالماوس وبكيبورد حقيقي */
const Keys = (() => {
  const ROWS = ['ابتثجحخدذرز', 'سشصضطظعغفقك', 'لمنهويءأإآة', '1234567890؟'];
  let o = null, txt = '', whole = false;
  const show = () => { const e = document.getElementById('typed'); if (e) { e.textContent = txt; e.classList.toggle('whole', whole && !!txt); } };
  const open = opt => { api.hw = false; o = { max: 40, ...opt }; txt = o.value || ''; whole = !!txt; const k = (v, l = v, c = '') => `<button type="button" class="${c}" data-a="k" data-v="${v}">${l}</button>`;
    o.dialog(`<div class="osk"><h2>${o.title}</h2><p class="typed"><b id="typed"></b><i></i></p>${o.hint ? `<p class="oskhint">${o.hint}</p>` : ''}
      ${o.presets ? `<div class="presets">${o.presets.map(p => `<button type="button" data-a="kset" data-v="${p}">${p}</button>`).join('')}</div>` : ''}
      <div class="keys11">${ROWS.map((r, i) => [...r].map((c, j) => k(c, c, i === 1 && j === 5 && !o.presets ? 'first' : '')).join('')).join('')}${k('ى')}${k('ئ')}${k('ؤ')}${k('space', 'مسافة', 'wide')}${k('bs', 'مسح', 'two')}${k('ok', o.ok || 'تم', 'two done')}</div></div>`); show(); };
  const close = () => { o = null; };
  const add = c => { if (whole) { txt = ''; whole = false; } if ([...txt].length < o.max) txt = (txt + c).replace(/^ +/, '').replace(/ {2,}/g, ' '); show(); };
  const press = v => { if (!o) return; if (v === 'ok') { const d = o; if (d.done(txt.trim()) !== false && o === d) o = null; return; } if (v === 'bs') { txt = whole ? '' : [...txt].slice(0, -1).join(''); whole = false; return show(); } add(v === 'space' ? ' ' : v); };
  const set = v => { const d = o; o = null; d?.done(v); };
  const api = { open, press, set, close, hw: false, get on() { return !!o; } }; return api;
})();
