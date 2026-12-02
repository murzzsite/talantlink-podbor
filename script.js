const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/QLY7W4LU7Q';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };

  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
  setTimeout(() => root.classList.add('ready'), 1200);

  // header + burger
  safe(() => {
    const header = $('#header');
    const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const burger = $('#burger'), nav = $('#nav');
    const set = open => { burger.classList.toggle('is-open', open); nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); };
    burger.addEventListener('click', () => set(!nav.classList.contains('is-open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
  });

  // sieve scene: 250 tiles -> 45 -> 10 -> 1
  safe(() => {
    const board = $('#board'), sec = $('#sieve');
    if (!board || !sec) return;
    const N = 250, idx = [...Array(N).keys()];
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const lvl = new Array(N).fill(0);
    idx.slice(0, 45).forEach(i => lvl[i] = 1);
    idx.slice(0, 10).forEach(i => lvl[i] = 2);
    // the one hire sits near the middle of the board
    const mid = 112 + Math.floor(Math.random() * 12);
    const swap = lvl.indexOf(2); lvl[swap] = lvl[mid]; lvl[mid] = 3;
    if (lvl.filter(v => v >= 2).length < 10) lvl[idx[11]] = 2;
    const frag = document.createDocumentFragment();
    lvl.forEach(l => {
      const t = document.createElement('i');
      t.className = 't t' + l;
      t.style.setProperty('--dl', (Math.random() * 0.35).toFixed(2) + 's');
      frag.appendChild(t);
    });
    board.appendChild(frag);
    const steps = [[250, 'резюме на входе'], [45, 'интервью'], [10, 'кандидатов заказчику'], [1, 'вышел на работу']];
    const items = $$('#stages li'), cnt = $('#cnt'), lbl = $('#cntLbl');
    let cur = -1, shown = 250, raf;
    const count = to => {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now(), dur = reduce ? 1 : 600;
      const tick = t => {
        const p = Math.min(1, (t - t0) / dur);
        shown = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        cnt.textContent = shown;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const update = () => {
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
      const st = Math.min(3, Math.floor(p * 4.2));
      if (st === cur) return;
      cur = st;
      board.dataset.stage = st;
      items.forEach((li, i) => li.classList.toggle('is-on', i === st));
      lbl.textContent = steps[st][1];
      count(steps[st][0]);
    };
    let tick = false;
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } }, { passive: true });
    addEventListener('resize', update);
    update();
  });

  // case funnels
  safe(() => {
    $$('.funnel').forEach(f => {
      const nums = f.dataset.f.split(',').map(Number), labels = f.dataset.l.split(','), max = nums[0];
      nums.forEach((n, i) => {
        const row = document.createElement('div');
        row.className = 'funnel__row';
        const bar = document.createElement('span');
        bar.className = 'funnel__bar';
        bar.style.setProperty('--w', Math.max(2, n / max * 100) + '%');
        bar.style.setProperty('--fd', (i * 0.15) + 's');
        const l = document.createElement('span');
        l.className = 'funnel__lbl';
        const b = document.createElement('b'); b.textContent = n;
        l.append(b, ' ' + labels[i]);
        row.append(bar, l);
        f.appendChild(row);
      });
    });
  });

  // reveal: class is added only here, to the listed selectors
  safe(() => {
    const els = $$('.sec-head, .ledger__row, .terms li, .check, .roles__col, .case, .step, .founder__photo, .founder__text, .guide__box, .faq__item, .form, .contact__info');
    const funnels = $$('.funnel');
    if (reduce || !('IntersectionObserver' in window)) { funnels.forEach(f => f.classList.add('in')); return; }
    els.forEach(el => {
      const sibs = [...el.parentElement.children].filter(x => x.matches && els.includes(x));
      el.style.setProperty('--d', (Math.max(0, sibs.indexOf(el)) * 0.07) + 's');
      el.classList.add('rv');
    });
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
    funnels.forEach(el => io.observe(el));
  });

  // phone mask (skip if user types a Telegram nick)
  $$('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      const raw = e.target.value;
      if (/[a-zA-Zа-яА-Я@_]/.test(raw)) return;
      let v = raw.replace(/\D/g, '');
      if (!v) { e.target.value = ''; return; }
      if (v[0] === '8') v = '7' + v.slice(1);
      if (v[0] !== '7') v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  });

  // form -> Cloudflare Worker -> Telegram
  const form = $('#leadForm'), msg = $('#formMsg');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent;
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = String(v).trim(); });
    if (payload._gotcha) return;
    msg.classList.remove('err');
    if (!payload.name || !payload.phone) { msg.textContent = 'Укажите имя и телефон или Telegram.'; msg.classList.add('err'); return; }
    if (!payload.consent) { msg.textContent = 'Отметьте согласие на обработку данных.'; msg.classList.add('err'); return; }
    delete payload.consent; delete payload._gotcha;
    payload.comment = ['Уровень: ' + payload.level, payload.position && 'Ищут: ' + payload.position, payload.company && 'Компания: ' + payload.company].filter(Boolean).join('\n');
    btn.disabled = true; btn.textContent = 'Отправляем...'; msg.textContent = '';
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.reset();
      msg.textContent = 'Заявка отправлена. Перезвоним в рабочее время.';
    } catch (err) {
      console.error(err);
      msg.textContent = 'Не отправилось. Позвоните +7 (933) 770-79-91 или напишите в Telegram @talantlink_hr.';
      msg.classList.add('err');
    } finally { btn.disabled = false; btn.textContent = orig; }
  });

  // cookie notice
  safe(() => {
    const ck = $('#cookie'); if (!ck) return;
    let seen = false;
    try { seen = localStorage.getItem('tl_cookie_ok') === '1'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('#cookieOk').addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('tl_cookie_ok', '1'); } catch (e) {} });
  });
})();
