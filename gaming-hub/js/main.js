/* ==========================================================================
   Gaming Hub — homepage
   Renders the catalogue sections, runs the snowfall, garlands, navigation,
   scroll effects, filters and the trophy shelf.
   ========================================================================== */
(function () {
  'use strict';
  const { games, store, best, esc, fmt } = window.GH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CATEGORIES = [
    { name: 'Action', icon: 'action', c: '#ff5a6c', blurb: 'Fast reflexes, big moments' },
    { name: 'Adventure', icon: 'adventure', c: '#f4c46a', blurb: 'Explore, jump and discover' },
    { name: 'Racing', icon: 'racing', c: '#4cc9f0', blurb: 'Speed, traffic and risk' },
    { name: 'Simulation', icon: 'simulation', c: '#9fe870', blurb: 'Real physics to master' },
    { name: 'Strategy', icon: 'strategy', c: '#a78bfa', blurb: 'Think a move ahead' },
    { name: 'Puzzle', icon: 'puzzle', c: '#2fd08f', blurb: 'Patterns that click' },
    { name: 'Sports', icon: 'sports', c: '#ff8a3d', blurb: 'Rallies and rivalries' },
    { name: 'Multiplayer', icon: 'multiplayer', c: '#ff7cc3', blurb: 'Play with a friend' },
    { name: 'Arcade', icon: 'arcade', c: '#ffd166', blurb: 'Pick up and play' }
  ];
  const catOf = (name) => CATEGORIES.find((c) => c.name === name) || CATEGORIES[0];
  const count = (name) => games.filter((g) => g.tags.includes(name)).length;

  /* today's date in local time (not UTC) */
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysAgo = (s) => Math.round((today - parseDay(s)) / 86400000);
  const isNew = (g) => daysAgo(g.added) <= 3 && daysAgo(g.added) >= 0;
  const dateLabel = (s) => parseDay(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  /* ------------------------------------------------------------ cards */
  function card(g, { hero = false, recent = false } = {}) {
    const cat = catOf(g.category);
    const b = best.get(g.id);
    const url = `games/${g.id}.html`;
    return `<article class="card${hero ? ' hero-card' : ''}${recent ? ' recent-card' : ''}">
      <a class="card-media" href="${url}" tabindex="-1" aria-hidden="true">
        <img src="assets/images/${g.id}.svg" alt="" loading="lazy" width="640" height="400">
        <span class="badge-row">${isNew(g) ? '<span class="badge badge-new">New</span>' : ''}${hero ? `<span class="badge">${icon('star')}Editor’s pick</span>` : ''}</span>
        <span class="play-fab">${icon('play')}</span>
      </a>
      <div class="card-body">
        <div class="card-meta">
          <span class="cat-tag" style="color:${cat.c}">${icon(cat.icon)}${esc(g.category)}</span>
          ${recent ? `<span class="recent-date">${icon('calendar')}Added ${dateLabel(g.added)}</span>` : b ? `<span class="best">${icon('trophy')}Best ${fmt(b)}</span>` : ''}
        </div>
        <h3><a href="${url}">${esc(g.title)}</a></h3>
        <p>${esc(hero ? g.description : g.short)}</p>
        <div class="card-foot">
          <div class="tags">${g.tags.filter((t) => t !== g.category).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          <a class="btn btn-gold btn-sm" href="${url}" aria-label="Play ${esc(g.title)}">${icon('play')}Play</a>
        </div>
      </div>
    </article>`;
  }

  /* --------------------------------------------------------- featured */
  function renderFeatured() {
    const top = [...games].sort((a, b) => a.featured - b.featured).slice(0, 3);
    $('#featured-grid').innerHTML = top.map((g, i) => card(g, { hero: i === 0 })).join('');
  }

  /* ------------------------------------------------------- categories */
  function renderCategories() {
    $('#cat-grid').innerHTML = CATEGORIES.map(
      (c) => `<button class="cat-card reveal" style="--c:${c.c}" data-cat="${c.name}">
        <span class="cat-icon">${icon(c.icon)}</span>
        <span><b>${c.name}</b><small>${c.blurb}</small></span>
        <span class="cat-count" aria-label="${count(c.name)} game${count(c.name) === 1 ? '' : 's'}">${count(c.name)}</span>
      </button>`
    ).join('');
    $('#cat-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      setFilter({ category: b.dataset.cat, query: '' });
      $('#games').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
    $('#stat-cats').textContent = CATEGORIES.length;
    $('#stat-games').textContent = games.length;
  }

  /* -------------------------------------------------------- catalogue */
  const filt = { query: '', category: 'All', sort: store.get('pref:sort', 'featured') };
  const input = $('#search-input');
  function renderChips() {
    $('#chips').innerHTML = ['All', ...CATEGORIES.map((c) => c.name)]
      .map((n) => `<button class="chip" data-chip="${n}" aria-pressed="${filt.category === n}">${n === 'All' ? icon('grid') : icon(catOf(n).icon)}${n}<small>${n === 'All' ? games.length : count(n)}</small></button>`)
      .join('');
  }
  function renderGames() {
    let list = window.GHSearch.filter({ query: filt.query, category: filt.category });
    if (!filt.query) {
      if (filt.sort === 'featured') list.sort((a, b) => a.featured - b.featured);
      if (filt.sort === 'newest') list.sort((a, b) => parseDay(b.added) - parseDay(a.added));
      if (filt.sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title));
      if (filt.sort === 'best') list.sort((a, b) => best.get(b.id) - best.get(a.id));
    }
    const grid = $('#games-grid');
    const line = $('#results-line');
    const desc = [filt.category !== 'All' ? `in ${filt.category}` : '', filt.query ? `matching “${esc(filt.query)}”` : ''].filter(Boolean).join(' ');
    if (!list.length) {
      line.innerHTML = '';
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1">
        <svg class="big" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="40" fill="rgba(244,196,106,.08)" stroke="rgba(244,196,106,.35)"/><path d="M42 18v48M21 30l42 24M21 54l42-24" stroke="#f4c46a" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="42" r="6" fill="#0a1433" stroke="#f4c46a" stroke-width="3"/></svg>
        <h3>No games found</h3>
        <p>Nothing ${desc || 'here'} yet. Try another word, or browse every category — there is plenty to play.</p>
        <button class="btn btn-gold btn-sm" id="reset-filters">${icon('restart')}Show all games</button>
      </div>`;
      $('#reset-filters').addEventListener('click', () => setFilter({ query: '', category: 'All' }));
      return;
    }
    line.innerHTML = `Showing <b>${list.length}</b> of ${games.length} games ${desc}`;
    grid.innerHTML = list.map((g) => card(g)).join('');
    if (filt.query) $$('#games-grid h3 a').forEach((a, i) => (a.innerHTML = window.GHSearch.highlight(list[i].title, filt.query)));
  }
  function setFilter(next) {
    Object.assign(filt, next);
    if ('query' in next) input.value = filt.query;
    $('#search-box').classList.toggle('has', !!filt.query);
    $$('#chips .chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.chip === filt.category));
    renderGames();
  }
  function bindCatalogue() {
    input.addEventListener('input', () => setFilter({ query: input.value.trim() === '' ? '' : input.value }));
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') setFilter({ query: '' }); });
    $('#search-clear').addEventListener('click', () => { setFilter({ query: '' }); input.focus(); });
    $('#chips').addEventListener('click', (e) => {
      const c = e.target.closest('[data-chip]');
      if (c) setFilter({ category: c.dataset.chip });
    });
    const sort = $('#sort');
    sort.value = filt.sort;
    sort.addEventListener('change', () => { store.set('pref:sort', sort.value); setFilter({ sort: sort.value }); });
  }

  /* ----------------------------------------------------------- recent */
  function renderRecent() {
    const list = [...games].sort((a, b) => parseDay(b.added) - parseDay(a.added));
    const rail = $('#rail');
    rail.innerHTML = list.map((g) => card(g, { recent: true })).join('');
    const step = () => (rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width + 20 : 300);
    $('#rail-prev').addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
    $('#rail-next').addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); rail.scrollBy({ left: step(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); rail.scrollBy({ left: -step(), behavior: 'smooth' }); }
    });
    const upd = () => {
      $('#rail-prev').disabled = rail.scrollLeft < 4;
      $('#rail-next').disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4;
      $('#rail-prev').style.opacity = $('#rail-prev').disabled ? 0.4 : 1;
      $('#rail-next').style.opacity = $('#rail-next').disabled ? 0.4 : 1;
    };
    rail.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ------------------------------------------------- shelf + footer */
  function renderShelf() {
    const recs = games.map((g) => ({ g, b: best.get(g.id) })).filter((x) => x.b > 0).sort((a, b) => b.b - a.b);
    const last = GH.byId(store.get('last', '')) || null;
    if (recs.length) {
      $('[data-shelf-title]').textContent = `${recs.length} personal record${recs.length > 1 ? 's' : ''} and counting`;
      $('#shelf-text').textContent = 'Saved on this device. Jump back in and beat your own best.';
      $('#records').innerHTML = recs.map(({ g, b }) => `<a href="games/${g.id}.html"><img src="assets/images/${g.id}.svg" alt="">${esc(g.title)} <b>${fmt(b)}</b></a>`).join('');
    }
    const target = last || [...games].sort((a, b) => a.featured - b.featured)[0];
    $('#shelf-cta').href = `games/${target.id}.html`;
    $('#shelf-cta span').textContent = last ? `Continue ${target.title}` : 'Start playing';
    $('#play-now').href = `games/${target.id}.html`;
    $('#play-now').title = `Play ${target.title}`;
  }
  function renderFooter() {
    $('#footer-games').innerHTML = games.map((g) => `<li><a href="games/${g.id}.html">${esc(g.title)}</a></li>`).join('');
    $('#footer-cats').innerHTML = CATEGORIES.map((c) => `<li><button type="button" data-foot-cat="${c.name}">${c.name}</button></li>`).join('');
    $('#footer-cats').addEventListener('click', (e) => {
      const b = e.target.closest('[data-foot-cat]');
      if (!b) return;
      setFilter({ category: b.dataset.footCat, query: '' });
      $('#games').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
    $('#year').textContent = today.getFullYear();
    $$('[data-placeholder]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); toast('Our social channels are coming soon'); }));
  }

  /* ------------------------------------------------------------ toast */
  let toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.setAttribute('role', 'status');
      toastEl.style.cssText = 'position:fixed;left:50%;bottom:28px;z-index:90;padding:12px 20px;border-radius:999px;background:#0f1d4a;border:1px solid rgba(244,196,106,.35);color:#f6f2ea;font-weight:600;box-shadow:0 20px 40px -12px rgba(0,0,0,.7);transform:translate(-50%,20px);opacity:0;transition:all .3s';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    requestAnimationFrame(() => { toastEl.style.opacity = 1; toastEl.style.transform = 'translate(-50%,0)'; });
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.opacity = 0; toastEl.style.transform = 'translate(-50%,20px)'; }, 2200);
  }

  /* -------------------------------------------------- christmas lights */
  const BULBS = ['#ff4d5e', '#ffd166', '#3ddc97', '#7cc7ff', '#ffffff'];
  function bulb(x, y, i, s = 1, rot = 0) {
    const c = BULBS[i % BULBS.length];
    return `<g class="bulb" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})">
      <ellipse cx="0" cy="9" rx="9" ry="11" fill="${c}" opacity=".25" filter="url(#bulb-glow)"/>
      <rect x="-2.6" y="-1" width="5.2" height="4.4" rx="1" fill="#2b4a3a"/>
      <path d="M0 3c3.6 0 4.6 4 4.6 6.4C4.6 12.6 2.6 15 0 15s-4.6-2.4-4.6-5.6C-4.6 7 -3.6 3 0 3Z" fill="${c}"/>
      <ellipse cx="-1.4" cy="7.4" rx="1.2" ry="2" fill="#fff" opacity=".7"/></g>`;
  }
  function drawGarland() {
    const svg = $('#garland');
    const w = window.innerWidth;
    const span = w < 700 ? 90 : 130;
    const n = Math.ceil(w / span);
    let d = 'M0 2';
    let bulbs = '';
    let k = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * span, x1 = x0 + span, sag = 14;
      d += ` Q${x0 + span / 2} ${2 + sag * 2} ${x1} 2`;
      [0.25, 0.5, 0.75].forEach((t) => {
        const x = x0 + span * t;
        const y = (1 - t) * (1 - t) * 2 + 2 * (1 - t) * t * (2 + sag * 2) + t * t * 2;
        const slope = (2 * (1 - t) * (sag * 2) + 2 * t * -(sag * 2)) / span;
        bulbs += bulb(x, y, k++, 0.9, (-Math.atan(slope) * 180) / Math.PI * 0.6);
      });
    }
    svg.setAttribute('viewBox', `0 0 ${w} 30`);
    svg.innerHTML = `<defs><filter id="bulb-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter></defs><path class="wire" d="${d}"/>${bulbs}`;
  }
  function drawArtGarland() {
    const svg = $('#art-garland');
    const d = 'M-4 22 Q24 52 50 36 T104 40';
    svg.innerHTML = `<defs><filter id="ag" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter></defs><path id="ag-path" d="${d}" fill="none" stroke="#1d3a2b" stroke-width=".45"/>`;
    const path = $('#ag-path');
    const L = path.getTotalLength();
    let out = '';
    const n = 14;
    for (let i = 1; i < n; i++) {
      const p = path.getPointAtLength((L * i) / n);
      const c = BULBS[i % BULBS.length];
      out += `<g class="bulb"><circle cx="${p.x}" cy="${p.y + 1.4}" r="2.4" fill="${c}" opacity=".45" filter="url(#ag)"/><rect x="${p.x - 0.45}" y="${p.y - 0.2}" width=".9" height=".9" fill="#2b4a3a"/><ellipse cx="${p.x}" cy="${p.y + 1.5}" rx=".85" ry="1.15" fill="${c}"/></g>`;
    }
    svg.insertAdjacentHTML('beforeend', out);
  }

  /* --------------------------------------------------------- tree line */
  function drawTrees() {
    let s = 17;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const tree = (x, base, h, col, lights) => {
      const w = h * 0.7;
      let g = '';
      const tiers = 3;
      for (let i = 0; i < tiers; i++) {
        const top = base - h + h * 0.24 * i;
        const bot = top + h * (0.42 + i * 0.04);
        const hw = (w / 2) * (0.62 + i * 0.19);
        g += `<path d="M${x} ${top}L${x + hw} ${bot}Q${x} ${bot - h * 0.05} ${x - hw} ${bot}Z" fill="${col}"/>`;
        const cy = top + (bot - top) * 0.24, cw = hw * 0.24;
        g += `<path d="M${x} ${top}L${x + cw} ${cy}Q${x + cw * 0.4} ${cy - 2} ${x} ${cy + 3}Q${x - cw * 0.4} ${cy - 2} ${x - cw} ${cy}Z" fill="#e6edff" opacity=".8"/>`;
        if (lights) for (let j = 0; j < 3; j++) {
          const t = 0.5 + r() * 0.45;
          const lx = x + (r() * 2 - 1) * hw * t * 0.85, ly = top + (bot - top) * t;
          g += `<circle class="light" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.3" fill="${BULBS[(j + i) % 4]}"/>`;
        }
      }
      g += `<rect x="${x - h * 0.035}" y="${base - h * 0.12}" width="${h * 0.07}" height="${h * 0.12}" fill="#040817"/>`;
      return g;
    };
    let back = '', front = '';
    for (let x = -20; x < 1480; x += 40 + r() * 50) back += tree(x, 168, 60 + r() * 50, '#13265a', false);
    for (let x = 10; x < 1460; x += 80 + r() * 110) front += tree(x, 178, 90 + r() * 70, '#0b1a44', r() > 0.5);
    $('#treeline').innerHTML = `<defs><linearGradient id="tl-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a1d" stop-opacity="0"/><stop offset="1" stop-color="#050a1d"/></linearGradient></defs>${back}${front}<rect x="0" y="120" width="1440" height="50" fill="url(#tl-fade)"/>`;
  }

  /* ------------------------------------------------------------- snow */
  function snow() {
    const cv = $('#snow');
    const ctx = cv.getContext('2d');
    const btn = $('#snow-toggle');
    let on = store.get('pref:snow', true);
    let flakes = [], w = 0, h = 0, dpr = 1, raf = 0, last = performance.now();
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(240, (w * h) / (reduced ? 26000 : 8000)));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function make(anywhere) {
      const z = Math.random();
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r: 0.6 + z * 2.6, vy: 18 + z * 48, ph: Math.random() * 6.28, sw: 8 + Math.random() * 24, a: 0.25 + z * 0.65 };
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      const wind = Math.sin(now / 5000) * 10;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.ph += dt * 0.8;
        const x = f.x + Math.sin(f.ph) * f.sw + wind * (f.r / 3);
        if (f.y > h + 6) Object.assign(f, make(false));
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc((x + w) % w, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function start() { cancelAnimationFrame(raf); if (!on) { ctx.clearRect(0, 0, w, h); return; } if (reduced) { last = performance.now(); frame(last); cancelAnimationFrame(raf); return; } last = performance.now(); raf = requestAnimationFrame(frame); }
    function setOn(v) { on = v; store.set('pref:snow', v); btn.setAttribute('aria-pressed', v); btn.title = v ? 'Turn snowfall off' : 'Turn snowfall on'; start(); }
    btn.addEventListener('click', () => { setOn(!on); toast(on ? 'Snowfall on' : 'Snowfall off'); });
    window.addEventListener('resize', () => { size(); if (reduced) start(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });
    size();
    setOn(on);
  }

  /* ------------------------------------------------------- navigation */
  function nav() {
    const header = $('#header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // scrollspy
    const links = $$('[data-spy]');
    const sections = ['home', 'games', 'categories', 'recent'].map((id) => document.getElementById(id));
    const spy = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let cur = 'home';
      [...sections].sort((a, b) => a.offsetTop - b.offsetTop).forEach((s) => { if (s.offsetTop <= y) cur = s.id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = 'recent';
      links.forEach((a) => a.classList.toggle('active', a.dataset.spy === cur));
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();

    // mobile drawer
    const drawer = $('#drawer');
    const openBtn = $('#open-menu');
    const setDrawer = (open) => {
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', !open);
      openBtn.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => $('.drawer a.dl', drawer).focus(), 50);
      else openBtn.focus({ preventScroll: true });
    };
    openBtn.addEventListener('click', () => setDrawer(true));
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) setDrawer(false);
      else if (e.target.closest('a')) { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', true); openBtn.setAttribute('aria-expanded', false); document.body.style.overflow = ''; }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 960 && drawer.classList.contains('open')) setDrawer(false); });
  }

  function reveals() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduced) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e, i) => { e.style.transitionDelay = `${(i % 4) * 60}ms`; io.observe(e); });
  }

  /* -------------------------------------------------------------- boot */
  renderFeatured();
  renderCategories();
  renderChips();
  bindCatalogue();
  renderGames();
  renderRecent();
  renderShelf();
  renderFooter();
  drawGarland();
  drawArtGarland();
  drawTrees();
  snow();
  nav();
  reveals();
  GH.setupTransitions();
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawGarland, 120); });
  // keep scores fresh when returning from a game via the back button
  window.addEventListener('pageshow', (e) => { if (e.persisted) { renderFeatured(); renderGames(); renderShelf(); } });
  window.__hub = { setFilter, filt };
})();
