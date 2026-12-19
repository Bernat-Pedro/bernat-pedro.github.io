/* ==========================================================================
   Gaming Hub — search
   One matching function shared by the catalogue search box and the
   command-palette style search overlay (opened with the nav button or "/").
   ========================================================================== */
(function () {
  'use strict';
  const { games, esc } = window.GH;

  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  /** Score how well a game matches a query. 0 = no match. */
  function score(game, query) {
    const q = norm(query);
    if (!q) return 1;
    const title = norm(game.title);
    const cats = game.tags.map(norm);
    const words = q.split(/\s+/).filter(Boolean);
    let total = 0;
    for (const w of words) {
      let s = 0;
      if (title === w) s = 100;
      else if (title.startsWith(w)) s = 80;
      else if (title.split(/\s+/).some((t) => t.startsWith(w))) s = 60;
      else if (title.includes(w)) s = 40;
      else if (cats.some((c) => c === w)) s = 50;
      else if (cats.some((c) => c.startsWith(w))) s = 35;
      else if (norm(game.short).includes(w)) s = 10;
      if (!s) return 0; // every word must match something
      total += s;
    }
    return total;
  }

  /** Filter + rank games by query and category. */
  function filter({ query = '', category = 'All' } = {}) {
    return games
      .filter((g) => category === 'All' || g.tags.includes(category))
      .map((g) => ({ g, s: score(g, query) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.g);
  }

  /** Wrap matched parts of text in <mark>, safely escaped. */
  function highlight(text, query) {
    const words = norm(query).split(/\s+/).filter(Boolean);
    let out = esc(text);
    if (!words.length) return out;
    const re = new RegExp('(' + words.map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return out.replace(re, '<mark>$1</mark>');
  }

  /* -------------------------------------------------------- palette UI */
  function initPalette() {
    const pal = document.getElementById('palette');
    if (!pal) return;
    const input = document.getElementById('palette-input');
    const list = document.getElementById('palette-list');
    let items = [];
    let sel = 0;
    let lastFocus = null;

    function render() {
      const q = input.value;
      items = filter({ query: q });
      sel = Math.min(sel, Math.max(0, items.length - 1));
      if (!items.length) {
        list.innerHTML = `<li class="palette-empty"><b>No games match “${esc(q)}”</b>Try a title like “Skybound” or a category like “puzzle”.</li>`;
        return;
      }
      list.innerHTML =
        `<li class="palette-label">${q ? `${items.length} result${items.length > 1 ? 's' : ''}` : 'All games'}</li>` +
        items
          .map(
            (g, i) => `<li class="${i === sel ? 'sel' : ''}" role="option" aria-selected="${i === sel}" data-i="${i}">
              <a href="games/${g.id}.html"><img src="assets/images/${g.id}.svg" alt=""><span><b>${highlight(g.title, q)}</b><small>${highlight(g.tags.join(' · '), q)}</small></span>${icon('arrow-right')}</a></li>`
          )
          .join('');
    }
    function open(prefill = '') {
      lastFocus = document.activeElement;
      pal.classList.add('open');
      pal.setAttribute('aria-hidden', 'false');
      input.value = prefill;
      sel = 0;
      render();
      setTimeout(() => input.focus(), 30);
      document.body.style.overflow = 'hidden';
    }
    function close() {
      pal.classList.remove('open');
      pal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); render(); scrollSel(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); scrollSel(); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const a = list.querySelector('li.sel a');
        if (a) a.click();
      }
    });
    function scrollSel() { list.querySelector('li.sel')?.scrollIntoView({ block: 'nearest' }); }
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('li[data-i]');
      if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; list.querySelectorAll('li[data-i]').forEach((x) => { x.classList.toggle('sel', +x.dataset.i === sel); x.setAttribute('aria-selected', +x.dataset.i === sel); }); }
    });
    pal.addEventListener('click', (e) => { if (e.target.closest('[data-close-search]')) close(); });
    document.addEventListener('keydown', (e) => {
      if (pal.classList.contains('open')) {
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
        return;
      }
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        open();
      }
    });
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-open-search], #open-search');
      if (t) { e.preventDefault(); open(); }
    });
    window.GHSearch.openPalette = open;
    window.GHSearch.closePalette = close;
  }

  window.GHSearch = { filter, score, highlight };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPalette);
  else initPalette();
})();
