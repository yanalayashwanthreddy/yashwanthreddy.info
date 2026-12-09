(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;

  /* ---------- theme ---------- */
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('#themeBtn')?.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('yr-theme', next); } catch (e) {}
    readColors();
  });

  /* ---------- split headings into words (for the slide-up reveal) ---------- */
  if (!reduce) {
    $$('.sec-head h2, .big').forEach(h => {
      const words = h.textContent.trim().split(/\s+/);
      h.setAttribute('aria-label', h.textContent.trim());
      h.textContent = '';
      words.forEach((w, i) => {
        const m = document.createElement('span'); m.className = 'wm'; m.setAttribute('aria-hidden', 'true');
        const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.transitionDelay = (120 + i * 70) + 'ms';
        m.appendChild(s); h.appendChild(m);
        if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
      });
    });
  }

  /* ---------- nav state, progress, timeline, parallax ---------- */
  const nav = $('.nav'), bar = $('#progress'), tl = $('#timeline');
  const heroCopy = $('.hero-copy'), heroDemo = $('#parser'), dotsCv = $('#dots');
  const jobs = $$('.job');
  const links = $$('.nav-links a[href^="#"]');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav?.classList.toggle('scrolled', y > 8);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (tl) {
      const r = tl.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      tl.style.setProperty('--fill', f.toFixed(3));
      const lineY = r.top + 8 + (r.height - 16) * f;
      jobs.forEach(j => j.classList.toggle('lit', j.getBoundingClientRect().top + 32 <= lineY + 1));
    }
    if (!reduce && heroCopy && y < innerHeight * 1.2) {
      heroCopy.style.transform = `translate3d(0,${y * 0.14}px,0)`;
      heroCopy.style.opacity = Math.max(0, 1 - y / 700).toFixed(3);
      if (heroDemo) heroDemo.style.translate = `0 ${y * 0.06}px`;
      if (dotsCv) dotsCv.style.opacity = Math.max(0, 1 - y / 500).toFixed(3);
    }
    let cur = null;
    sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
    links.forEach(a => a.classList.toggle('active', !!cur && a.getAttribute('href') === '#' + cur.id));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- reveal (only below the first screen) ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('pending'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((el, i) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('pending');
        el.style.transitionDelay = (i % 3) * 80 + 'ms';
        io.observe(el);
      }
    });
  }
  onScroll();

  /* ---------- name letters ---------- */
  if (!reduce) {
    let d = 0;
    $$('.name .line').forEach(line => {
      const words = line.textContent.split(' ');
      line.textContent = '';
      words.forEach((w, wi) => {
        const ws = document.createElement('span'); ws.style.whiteSpace = 'nowrap'; ws.setAttribute('aria-hidden', 'true');
        [...w].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.animationDelay = (d++ * 32) + 'ms'; ws.appendChild(s); });
        line.appendChild(ws);
        if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
      });
    });
  }

  /* ---------- spotlight cards ---------- */
  document.addEventListener('pointermove', e => {
    const el = e.target.closest?.('.spot'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- 3D tilt ---------- */
  if (fine && !reduce) {
    $$('.proj, .edu-card, .now-card').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -8;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
        el.style.transition = 'transform .12s ease-out, box-shadow .35s, opacity .35s, filter .35s';
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = ''; el.style.transform = ''; });
    });

    /* ---------- magnetic buttons ---------- */
    $$('.btn.primary, .mono-mark, .theme-btn').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- expandable jobs ---------- */
  $$('.more').forEach(btn => btn.addEventListener('click', () => {
    const list = document.getElementById(btn.getAttribute('aria-controls'));
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Hide details' : 'Show details';
    list.hidden = !open;
    list.classList.toggle('open', open);
    if (open) $$('li', list).forEach((li, i) => li.style.animationDelay = i * 55 + 'ms');
    onScroll();
  }));

  /* ---------- skill filter ---------- */
  const chips = $$('#chips .chip');
  chips.forEach(ch => ch.addEventListener('click', () => {
    const k = ch.dataset.skill;
    chips.forEach(c => { const on = c === ch; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    $$('.filterable').forEach(el => {
      const has = k === 'all' || el.dataset.skills.split(' ').includes(k);
      el.classList.toggle('dim', !has);
      $$('.tags li', el).forEach(t => t.classList.toggle('match', k !== 'all' && t.dataset.skill === k));
    });
  }));

  /* ---------- copy email ---------- */
  $('#copyEmail')?.addEventListener('click', async e => {
    const btn = e.currentTarget, text = $('#email').textContent.trim();
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied ✓'; }
    catch { const r = document.createRange(); r.selectNodeContents($('#email')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Selected, press Ctrl+C'; }
    setTimeout(() => btn.textContent = 'Copy email', 2200);
  });

  /* ---------- interactive dot field (hover glow + click ripples) ---------- */
  let colors = {};
  function readColors() {
    const cs = getComputedStyle(root);
    colors = { dot: cs.getPropertyValue('--line').trim() || '#ccc', hot: cs.getPropertyValue('--accent').trim() || '#3346ff', teal: cs.getPropertyValue('--teal').trim() || '#0a9' };
  }
  readColors();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', readColors);
  if (dotsCv) {
    const cv = dotsCv, ctx = cv.getContext('2d');
    let w = 0, h = 0, px = -999, py = -999, tx = -999, ty = -999, visible = true, looping = false;
    const ripples = [], GAP = 26, t0 = performance.now();
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const r = cv.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    }
    const hero = cv.parentElement;
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; kick(); });
    hero.addEventListener('pointerleave', () => { tx = ty = -999; });
    hero.addEventListener('pointerdown', e => {
      if (reduce || e.target.closest('a,button,.parser')) return;
      const r = cv.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
      kick();
    });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(hero);
    function kick() { if (!looping && visible) { looping = true; requestAnimationFrame(draw); } }
    function draw(now) {
      if (!visible) { looping = false; return; }
      const t = (now - t0) / 1000;
      if (tx < -900) { px = py = -999; } else if (px < -900) { px = tx; py = ty; } else { px += (tx - px) * 0.14; py += (ty - py) * 0.14; }
      for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 1800) ripples.splice(i, 1);
      ctx.clearRect(0, 0, w, h);
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const near = px < -900 ? 0 : Math.max(0, 1 - Math.hypot(x - px, y - py) / 150);
          let ring = 0;
          for (const rp of ripples) {
            const a = (now - rp.t) / 1000, R = a * 520, d = Math.hypot(x - rp.x, y - rp.y);
            ring = Math.max(ring, Math.max(0, 1 - Math.abs(d - R) / 46) * (1 - a / 1.8));
          }
          const wave = reduce ? 0 : (Math.sin(x * 0.02 + y * 0.015 - t * 1.2) + 1) * 0.25;
          const k = Math.max(near, ring);
          ctx.globalAlpha = 0.55 + k * 0.45;
          ctx.fillStyle = ring > near && ring > 0.05 ? colors.hot : near > 0.05 ? (near > 0.5 ? colors.hot : colors.teal) : colors.dot;
          ctx.beginPath(); ctx.arc(x, y, 1 + wave * 0.6 + near * 2.6 + ring * 3.2, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce || ripples.length || tx > -900) requestAnimationFrame(draw); else looping = false;
    }
    size(); addEventListener('resize', size);
  }

  /* ---------- RFQ parser demo ---------- */
  const EMAILS = [
    { from: 'Dana Ortiz', subj: 'RFQ: pipe and fittings for Job 2231',
      lines: ['Hi team,', 'Can you quote the following, delivered to our Tulsa shop:',
        ['– ', 0, '40 pcs 2" Sch 40 304 SS pipe nipple, 6" long'],
        ['– ', 1, '12 ea 3" 150# RF slip-on flange, A105'],
        ['– ', 2, '200 ft 1/2" OD x .035 wall 316 tubing'],
        'Need pricing by Friday. Thanks, Dana'],
      items: [['40 pc', 'Pipe nipple, 304 SS', '2" Sch 40 × 6"', 97], ['12 ea', 'Slip-on flange, A105', '3" 150# RF', 94], ['200 ft', 'Tubing, 316 SS', '1/2" OD × .035"', 91]] },
    { from: 'Mike Chen', subj: 'Quote request: valves + gaskets',
      lines: ['Morning,', 'Please price these for the plant shutdown:',
        ['', 0, '6 ea 1" 3-pc ball valve, SS, threaded, 1000 WOG'],
        ['', 1, '30 spiral wound gaskets 4" 300#'],
        'Also, do you stock 2" check valves?', 'Thx, Mike'],
      items: [['6 ea', 'Ball valve, 3-pc SS', '1" NPT, 1000 WOG', 96], ['30 ea', 'Spiral wound gasket', '4" 300#', 89]] },
    { from: 'J. Patel', subj: 'FW: FW: need asap',
      lines: ['---- forwarded message ----', 'pls quote asap',
        ['', 0, 'qty 25  1/2 npt 90 elbow 3000# FS'],
        ['', 1, '10 x 4in sch80 pvc pipe 20ft lengths'],
        ['', 2, '5 bx hex bolts 5/8-11 x 3 gr8'],
        'sent from my phone'],
      items: [['25 ea', '90° elbow, forged steel', '1/2" NPT 3000#', 93], ['10 ea', 'PVC pipe, Sch 80', '4" × 20 ft', 90], ['5 bx', 'Hex bolt, Grade 8', '5/8"-11 × 3"', 88]] },
  ];
  const pBody = $('#pBody');
  if (pBody) {
    const pFrom = $('#pFrom'), pSubj = $('#pSubj'), pAv = $('#pAvatar'), pRows = $('#pRows'), pStatus = $('#pStatus');
    const parser = $('#parser');
    let idx = 0, run = 0, hovering = false, onScreen = true;
    const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 120) : ms));
    parser.addEventListener('pointerenter', () => hovering = true);
    parser.addEventListener('pointerleave', () => hovering = false);
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(parser);
    $('#pNext').addEventListener('click', () => { idx = (idx + 1) % EMAILS.length; play(); });

    const status = (text, busy) => { pStatus.innerHTML = busy ? '<span class="spin"></span>' : ''; pStatus.append(text); };
    function countUp(el, to, ms = 900) {
      if (reduce) { el.textContent = to + '%'; return; }
      const s = performance.now();
      const tick = now => { const p = Math.min(1, (now - s) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + '%'; if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    function fly(fromEl, toEl, text) {
      if (reduce || !onScreen) return Promise.resolve();
      const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
      const f = document.createElement('div'); f.className = 'fly'; f.textContent = text;
      f.style.width = Math.min(a.width + 12, 280) + 'px';
      document.body.appendChild(f);
      const x0 = a.left - 6, y0 = a.top - 3, x1 = b.left, y1 = b.top + (b.height - f.offsetHeight) / 2;
      const midX = (x0 + x1) / 2, midY = Math.min(y0, y1) - 40;
      const sx = Math.max(0.45, Math.min(1, b.width / (a.width + 12)));
      const anim = f.animate([
        { transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 0.0 },
        { transform: `translate(${x0}px,${y0 - 6}px) scale(1.04)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${midX}px,${midY}px) scale(${(1 + sx) / 2}) rotate(-2deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x1}px,${y1}px) scale(${sx})`, opacity: 0.2 }
      ], { duration: 820, easing: 'cubic-bezier(.55,0,.25,1)' });
      return anim.finished.then(() => f.remove(), () => f.remove());
    }
    function render(m) {
      pFrom.textContent = m.from; pSubj.textContent = m.subj; pAv.textContent = m.from[0];
      pAv.classList.remove('pop'); void pAv.offsetWidth; pAv.classList.add('pop');
      pBody.innerHTML = '';
      m.lines.forEach((l, i) => {
        const div = document.createElement('div'); div.className = 'ln';
        if (typeof l === 'string') div.textContent = l;
        else { div.append(l[0]); const s = document.createElement('span'); s.className = 'mk'; s.dataset.i = l[1]; s.textContent = l[2]; div.appendChild(s); }
        div.style.transitionDelay = (i * 110) + 'ms';
        pBody.appendChild(div);
      });
      requestAnimationFrame(() => requestAnimationFrame(() => $$('.ln', pBody).forEach(d => d.classList.add('in'))));
      pRows.innerHTML = '<tr class="empty"><td colspan="4">Waiting for the parser…</td></tr>';
    }
    async function play() {
      const my = ++run, m = EMAILS[idx];
      render(m); status('New email', true);
      await wait(m.lines.length * 110 + 650); if (my !== run) return;
      status('Reading…', true);
      pBody.classList.remove('scanning'); void pBody.offsetWidth; pBody.classList.add('scanning');
      await wait(1050); if (my !== run) return;
      pRows.innerHTML = '';
      for (let i = 0; i < m.items.length; i++) {
        const mk = $(`.mk[data-i="${i}"]`, pBody);
        mk?.classList.add('scan'); status(`Extracting line ${i + 1} of ${m.items.length}`, true);
        await wait(520); if (my !== run) return;
        const [q, item, spec, conf] = m.items[i];
        const tr = document.createElement('tr'); tr.className = 'ghost';
        tr.innerHTML = `<td></td><td></td><td></td><td><span class="conf"><i><b></b></i><span class="pct">0%</span></span></td>`;
        tr.children[0].textContent = q; tr.children[1].textContent = item; tr.children[2].textContent = spec;
        tr.children[1].title = item; tr.children[2].title = spec;
        pRows.appendChild(tr);
        await fly(mk || pBody, tr.children[1], mk ? mk.textContent : item); if (my !== run) return;
        mk?.classList.add('done');
        tr.classList.remove('ghost'); tr.classList.add('land');
        tr.querySelector('b').style.width = conf + '%';
        countUp(tr.querySelector('.pct'), conf);
        await wait(380); if (my !== run) return;
      }
      status(`✓ ${m.items.length} lines matched to catalog`, false);
      pStatus.classList.remove('ok'); void pStatus.offsetWidth; pStatus.classList.add('ok');
      await wait(4200);
      while ((hovering || !onScreen) && my === run) await wait(400);
      if (my !== run) return;
      idx = (idx + 1) % EMAILS.length; play();
    }
    play();
  }
})();
