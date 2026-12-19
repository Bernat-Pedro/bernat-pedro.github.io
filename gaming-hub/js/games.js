/* ==========================================================================
   Gaming Hub — game catalogue + shared game runtime
   - GH.games      : the catalogue used by the homepage and every game page
   - GH.store      : safe localStorage wrapper (scores + preferences)
   - GH.sfx        : tiny WebAudio synth, so games need no sound files
   - GameShell     : builds the game page chrome (HUD, buttons, info panel)
                     and handles keys, pause, fullscreen, overlays and scores
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ data */
  const games = [
    {
      id: 'neon-drift',
      title: 'Neon Drift',
      category: 'Racing',
      tags: ['Racing', 'Arcade'],
      added: '2026-11-20',
      featured: 1,
      accent: '#2ef2ff',
      short: 'Thread a hover-car through midnight traffic on an endless neon highway.',
      description:
        'An arcade highway run at 300 km/h and climbing. Weave between traffic, dodge barriers and oil slicks, skim past cars for near-miss bonuses and grab energy cells to repair your hull. The road only gets busier.',
      controls: [
        ['A D / ← →', 'Steer'],
        ['W / ↑', 'Accelerate'],
        ['S / ↓', 'Brake'],
        ['P', 'Pause']
      ],
      tips: ['Near misses are worth 50 points each — fly close.', 'Cyan cells restore one hull bar.', 'Oil slicks kill your grip for a second.']
    },
    {
      id: 'block-breaker',
      pointer: true,
      title: 'Block Breaker',
      category: 'Arcade',
      tags: ['Arcade'],
      added: '2026-11-28',
      featured: 3,
      accent: '#ff7a45',
      short: 'Six hand-built walls, armoured bricks, explosive charges and power-ups.',
      description:
        'The brick-breaking classic, rebuilt with weight and crunch. Armoured bricks take several hits, steel never breaks, charges blow up their neighbours and bonus bricks drop power-ups. Every cleared wall makes the ball faster.',
      controls: [
        ['Mouse / ← →', 'Move paddle'],
        ['Click / Space', 'Launch ball'],
        ['P', 'Pause']
      ],
      tips: ['Hit the ball with the paddle edge for sharper angles.', 'Charges (red with a core) clear the bricks around them.', 'Catch the falling capsules: wide paddle, multi-ball, slow-mo and extra life.']
    },
    {
      id: 'shadow-ops',
      title: 'Shadow Ops',
      category: 'Action',
      tags: ['Action', 'Arcade'],
      added: '2026-12-06',
      featured: 2,
      accent: '#ff3b3b',
      short: 'Hold the compound against endless waves in a top-down survival shooter.',
      description:
        'Lights are out in the compound and they are coming in from every side. Move, aim and fire, use crates as cover, dash out of trouble and pick up med-kits from the fallen. Each wave brings more — and worse.',
      controls: [
        ['W A S D', 'Move'],
        ['Mouse', 'Aim'],
        ['Click / hold', 'Fire'],
        ['Space', 'Dash'],
        ['P', 'Pause']
      ],
      tips: ['Brutes soak up bullets — keep moving.', 'Spitters fire from range from wave 4.', 'Dash has a short cooldown shown under your health.']
    },
    {
      id: 'mindshift',
      pointer: true,
      title: 'Mindshift',
      category: 'Puzzle',
      tags: ['Puzzle', 'Strategy'],
      added: '2026-12-11',
      featured: 4,
      accent: '#5b5fef',
      short: 'Slide rows and columns until the grid matches the pattern.',
      description:
        'A calm, sharp sliding puzzle. Every row and column wraps around like a ring — shift them to rebuild the target pattern in as few moves as you can. Ten levels grow from a 3×3 warm-up to a 5×5 brain-bender.',
      controls: [
        ['Click arrows', 'Shift a row or column'],
        ['Drag a tile', 'Shift its row or column'],
        ['Arrows + W A S D', 'Select a tile, then shift'],
        ['H', 'Hint (+10 s)']
      ],
      tips: ['Match par for three stars.', 'Solve one row at a time, then fix the columns.', 'A hint shows the next move of a working solution.']
    },
    {
      id: 'skybound',
      title: 'Skybound',
      category: 'Adventure',
      tags: ['Adventure', 'Action'],
      added: '2026-12-15',
      featured: 5,
      accent: '#ffb547',
      short: 'Leap across floating islands, grab coins and reach the beacon.',
      description:
        'A crisp platformer across three sky islands. Run, jump and stomp, ride moving platforms, bounce off springs and avoid the spikes on your way to the beacon at the end of each stage.',
      controls: [
        ['A D / ← →', 'Run'],
        ['W / ↑ / Space', 'Jump (hold for higher)'],
        ['P', 'Pause']
      ],
      tips: ['Land on top of crawlers to defeat them.', 'Finish faster for a bigger time bonus.', 'You can still jump a split second after leaving a ledge.']
    },
    {
      id: 'pulse-pong',
      pointer: true,
      title: 'Pulse Pong',
      category: 'Sports',
      tags: ['Sports', 'Multiplayer', 'Arcade'],
      added: '2026-12-18',
      featured: 6,
      accent: '#ff8a3d',
      short: 'Fast table rallies against the CPU or a friend on the same keyboard.',
      description:
        'A modern take on table tennis. Play the CPU at three levels or challenge a friend on one keyboard. Every return adds pace, and the angle depends on where the ball meets your bat. First to seven wins.',
      controls: [
        ['W / S', 'Player 1 bat'],
        ['↑ / ↓', 'Player 2 bat (or P1 vs CPU)'],
        ['Mouse', 'Player 1 bat (vs CPU)'],
        ['P', 'Pause']
      ],
      tips: ['Hitting with the bat’s edge sends the ball steeply.', 'Best score is your longest rally.', 'Hard CPU reads spin — mix up your angles.']
    },
    {
      id: 'orbit-lab',
      title: 'Orbit Lab',
      category: 'Simulation',
      tags: ['Simulation', 'Puzzle'],
      added: '2026-12-12',
      featured: 7,
      accent: '#ffb86b',
      pointer: true,
      short: 'Launch satellites into stable orbits around planets and moving moons.',
      description:
        'A small orbital-mechanics lab with real gravity. Drag to set each satellite’s speed and direction, watch the predicted path, and keep enough of them circling at once to complete each mission. Moons, binary planets and debris make every orbit harder to hold.',
      controls: [
        ['Drag', 'Aim and set launch speed'],
        ['Release', 'Launch satellite'],
        ['Space', 'Fast-forward time'],
        ['X', 'Clear all satellites'],
        ['P', 'Pause']
      ],
      tips: ['Launch sideways to the planet, not at it — orbits come from sideways speed.', 'Green path = stays in orbit, red = it will crash or escape.', 'Satellites that touch each other are both lost.']
    },
    {
      id: 'bastion',
      title: 'Bastion',
      category: 'Strategy',
      tags: ['Strategy'],
      added: '2026-12-13',
      featured: 8,
      accent: '#ff9e3d',
      pointer: true,
      short: 'Build and upgrade towers to hold the road against endless waves.',
      description:
        'A tower-defence game about smart placement. Spend gold on arrow towers, cannons and frost spires, upgrade the ones that matter and sell the ones that do not. Every fifth wave brings a warlord.',
      controls: [
        ['1 / 2 / 3', 'Pick arrow, cannon or frost tower'],
        ['Click grass', 'Build the selected tower'],
        ['Click tower', 'Select · U upgrade · S sell'],
        ['Space', 'Send next wave'],
        ['F', 'Fast-forward'],
        ['Esc', 'Cancel']
      ],
      tips: ['Frost spires make everything else stronger.', 'Cannons hit groups — place them on bends.', 'Sending a wave early earns bonus gold.']
    },
    {
      id: 'serpentine',
      title: 'Serpentine',
      category: 'Arcade',
      tags: ['Arcade'],
      added: '2026-12-14',
      featured: 9,
      accent: '#ff5fa2',
      short: 'Grow the serpent, ride the portals and survive the changing arenas.',
      description:
        'The snake game with a few new tricks. Eat to grow and speed up, hop through linked portals, chase the gold fruit before it fades, and survive a new arena layout every eight fruits.',
      controls: [
        ['W A S D / Arrows', 'Turn'],
        ['Swipe', 'Turn (touch)'],
        ['P', 'Pause']
      ],
      tips: ['Turns are buffered — tap two keys quickly for tight U-turns.', 'Gold fruit is worth five times more but vanishes quickly.', 'Portals keep your direction.']
    },
    {
      id: 'stackline',
      title: 'Stackline',
      category: 'Strategy',
      tags: ['Strategy', 'Multiplayer', 'Puzzle'],
      added: '2026-12-16',
      featured: 10,
      accent: '#36e2b4',
      pointer: true,
      short: 'Drop discs and line up four — against a sharp CPU or a friend.',
      description:
        'A four-in-a-row duel on a seven-column board. Take on a CPU that thinks up to eight moves ahead, or play a friend on the same screen. Win streaks against the CPU are saved as your best.',
      controls: [
        ['Click column', 'Drop a disc'],
        ['← / →', 'Move selector'],
        ['Enter / Space / ↓', 'Drop'],
        ['1 – 7', 'Drop in that column'],
        ['U', 'Undo (vs CPU)']
      ],
      tips: ['Own the centre column early.', 'Look for spots that threaten two lines at once.', 'Hard CPU rarely misses a trap.']
    },
    {
      id: 'swish',
      title: 'Swish',
      category: 'Sports',
      tags: ['Sports', 'Arcade'],
      added: '2026-12-17',
      featured: 11,
      accent: '#ff7b1c',
      pointer: true,
      short: 'Sixty seconds, one hoop: drag, aim and sink as many shots as you can.',
      description:
        'A timed shoot-out with real ball physics — the rim, backboard and floor all bounce. Pull back to aim and set power, then release. Shots from beyond the arc count three, clean swishes build a streak multiplier.',
      controls: [
        ['Drag from ball', 'Aim and set power'],
        ['Release', 'Shoot'],
        ['← → / ↑ ↓', 'Angle / power (keyboard)'],
        ['Space', 'Shoot (keyboard)'],
        ['P', 'Pause']
      ],
      tips: ['A higher arc is more forgiving.', 'Three swishes in a row doubles your points.', 'Made shots add two seconds to the clock.']
    },
    {
      id: 'starbreak',
      title: 'Starbreak',
      category: 'Action',
      tags: ['Action', 'Arcade'],
      added: '2026-12-19',
      featured: 12,
      accent: '#ffd23f',
      short: 'Pilot a vector ship through a shattering asteroid field.',
      description:
        'A drifting, wrap-around space shooter in crisp vector lines. Rotate, thrust and fire to split rocks into smaller and faster pieces, dodge the raider saucers, and use hyperspace when there is no other way out.',
      controls: [
        ['A D / ← →', 'Rotate'],
        ['W / ↑', 'Thrust'],
        ['Space', 'Fire'],
        ['Shift / H', 'Hyperspace'],
        ['P', 'Pause']
      ],
      tips: ['Small rocks are worth the most.', 'Drift instead of thrusting all the time.', 'An extra ship every 10,000 points.']
    }
  ];

  /* --------------------------------------------------------------- storage */
  const store = {
    get(key, fallback = null) {
      try {
        const v = localStorage.getItem('gh:' + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem('gh:' + key, JSON.stringify(value));
      } catch (e) {}
    }
  };
  const best = {
    get: (id) => store.get('best:' + id, 0),
    submit(id, score) {
      score = Math.floor(score);
      if (score > best.get(id)) {
        store.set('best:' + id, score);
        return true;
      }
      return false;
    }
  };

  /* ----------------------------------------------------------------- sound */
  const sfx = (() => {
    let ctx = null;
    let master = null;
    let enabled = store.get('pref:sound', true);
    const ensure = () => {
      if (!ctx) {
        try {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          master = ctx.createGain();
          master.gain.value = 0.32;
          master.connect(ctx.destination);
        } catch (e) {
          return null;
        }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    };
    ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, () => enabled && ensure(), { passive: true }));

    function tone({ type = 'square', f = 440, f2 = null, d = 0.12, v = 0.4, delay = 0 }) {
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + d + 0.02);
    }
    function noise({ d = 0.25, v = 0.5, lp = 1200, delay = 0 }) {
      const t = ctx.currentTime + delay;
      const len = Math.floor(ctx.sampleRate * d);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = lp;
      const g = ctx.createGain();
      g.gain.value = v;
      src.connect(filt).connect(g).connect(master);
      src.start(t);
    }
    const presets = {
      click: () => tone({ type: 'triangle', f: 660, f2: 880, d: 0.06, v: 0.25 }),
      blip: () => tone({ type: 'square', f: 520, f2: 760, d: 0.07, v: 0.18 }),
      bounce: () => tone({ type: 'sine', f: 330, f2: 220, d: 0.09, v: 0.35 }),
      brick: () => tone({ type: 'square', f: 880, f2: 660, d: 0.06, v: 0.16 }),
      metal: () => { tone({ type: 'triangle', f: 1400, f2: 1100, d: 0.12, v: 0.2 }); tone({ type: 'sine', f: 2100, d: 0.1, v: 0.08 }); },
      coin: () => { tone({ type: 'square', f: 988, d: 0.07, v: 0.16 }); tone({ type: 'square', f: 1319, d: 0.16, v: 0.16, delay: 0.07 }); },
      jump: () => tone({ type: 'square', f: 300, f2: 620, d: 0.14, v: 0.16 }),
      stomp: () => tone({ type: 'square', f: 220, f2: 90, d: 0.12, v: 0.3 }),
      shoot: () => { tone({ type: 'sawtooth', f: 900, f2: 180, d: 0.08, v: 0.12 }); noise({ d: 0.05, v: 0.12, lp: 3000 }); },
      hit: () => { tone({ type: 'square', f: 180, f2: 60, d: 0.18, v: 0.3 }); noise({ d: 0.12, v: 0.3, lp: 900 }); },
      explode: () => { noise({ d: 0.5, v: 0.7, lp: 700 }); tone({ type: 'sine', f: 120, f2: 40, d: 0.4, v: 0.5 }); },
      power: () => [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', f, d: 0.1, v: 0.2, delay: i * 0.06 })),
      lose: () => [392, 330, 262, 196].forEach((f, i) => tone({ type: 'triangle', f, d: 0.2, v: 0.25, delay: i * 0.12 })),
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ type: 'square', f, d: 0.14, v: 0.16, delay: i * 0.08 })),
      slide: () => tone({ type: 'sine', f: 420, f2: 560, d: 0.08, v: 0.2 }),
      dash: () => noise({ d: 0.18, v: 0.35, lp: 2200 }),
      whoosh: () => noise({ d: 0.3, v: 0.25, lp: 1600 })
    };
    return {
      get enabled() { return enabled; },
      toggle() {
        enabled = !enabled;
        store.set('pref:sound', enabled);
        if (enabled) ensure();
        return enabled;
      },
      play(name) {
        if (!enabled || !presets[name]) return;
        if (!ensure()) return;
        try { presets[name](); } catch (e) {}
      }
    };
  })();

  /* --------------------------------------------------------------- helpers */
  const root = () => (document.body && document.body.dataset.root) || '.';
  const path = (p) => root() + '/' + p;
  const byId = (id) => games.find((g) => g.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Math.floor(n).toLocaleString('en-GB');

  /* Smooth page transitions for every internal link */
  function setupTransitions() {
    document.documentElement.classList.add('page-ready');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || /^(https?:|mailto:|tel:)/.test(href)) return;
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname) return; // same page, hash links
      e.preventDefault();
      document.documentElement.classList.add('page-leaving');
      setTimeout(() => (location.href = a.href), 260);
    });
    window.addEventListener('pageshow', () => document.documentElement.classList.remove('page-leaving'));
  }

  /* =============================================================== SHELL */
  const BLOCKED = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Slash', 'Quote', 'Backspace', 'PageUp', 'PageDown', 'Home', 'End']);

  class GameShell {
    constructor(opts) {
      this.o = Object.assign({ stats: [], onKey: null, onRestart: null, canPause: () => false, onPauseChange: null, touch: null, scoreLabel: 'Score', bestLabel: 'Best' }, opts);
      this.game = byId(this.o.id);
      this.keys = new Set();
      this.paused = false;
      this.overlayOpen = false;
      this.primaryAction = null;
      this.mount();
      this.bindKeys();
      this.bindButtons();
      this.setBest(best.get(this.o.id));
      store.set('last', this.o.id);
      setupTransitions();
    }

    /* ---------- DOM ---------- */
    mount() {
      const g = this.game;
      const stage = document.getElementById('stage');
      const others = games.filter((x) => x.id !== g.id).map((x) => ({ x, s: x.tags.filter((t) => g.tags.includes(t)).length * 10 - x.featured })).sort((a, b) => b.s - a.s).slice(0, 5).map((o) => o.x);
      document.title = `${g.title} — Gaming Hub`;
      const app = document.getElementById('app');
      app.innerHTML = `
        <header class="g-bar">
          <a class="g-back" href="../index.html#games">${icon('arrow-left')}<span>Back to games</span></a>
          <a class="g-brand" href="../index.html">Gaming<span>Hub</span></a>
          <button class="g-icon-btn" data-act="sound" aria-label="Toggle sound" title="Sound">${icon(sfx.enabled ? 'volume' : 'mute')}</button>
        </header>
        <main class="g-main">
          <section class="g-play">
            <div class="g-head">
              <div class="g-titles">
                <span class="g-cat">${esc(g.category)}</span>
                <h1>${esc(g.title)}</h1>
              </div>
              <div class="g-hud">
                <div class="g-stat"><span>${esc(this.o.scoreLabel)}</span><b id="hud-score">0</b></div>
                <div class="g-stat g-stat-best"><span>${icon('trophy')}${esc(this.o.bestLabel)}</span><b id="hud-best">0</b></div>
                ${this.o.stats.map((s) => `<div class="g-stat"><span>${esc(s.label)}</span><b id="hud-${s.id}">${esc(s.value ?? '—')}</b></div>`).join('')}
              </div>
            </div>
            <div class="stage-frame" id="frame">
              <div class="g-overlay" id="overlay" hidden><div class="g-overlay-card" id="overlay-card"></div></div>
              <div class="g-toast" id="toast"></div>
              <div class="touch-pad" id="touchpad"></div>
              <button class="g-icon-btn fs-exit" data-act="fullscreen" aria-label="Exit fullscreen">${icon('shrink')}</button>
            </div>
            <div class="g-actions">
              <button class="g-btn g-btn-primary" data-act="restart">${icon('restart')}<span>Restart</span></button>
              <button class="g-btn" data-act="pause">${icon('pause')}<span>Pause</span></button>
              <button class="g-btn" data-act="fullscreen">${icon('expand')}<span>Fullscreen</span></button>
              <a class="g-btn g-btn-ghost" href="../index.html#games">${icon('grid')}<span>All games</span></a>
            </div>
          </section>
          <aside class="g-side">
            <section class="g-card">
              <h2>About the game</h2>
              <p>${esc(g.description)}</p>
            </section>
            <section class="g-card">
              <h2>${icon('keyboard')}Controls</h2>
              <ul class="g-controls">${g.controls.map(([k, v]) => `<li><span class="keys">${k.split(' / ').map((x) => `<kbd>${esc(x)}</kbd>`).join('<i>or</i>')}</span><span>${esc(v)}</span></li>`).join('')}</ul>
              <p class="g-touch-note">${g.pointer ? 'Works with keyboard, mouse and touch.' : 'Designed for keyboard — on-screen buttons appear on touch screens.'}</p>
            </section>
            <section class="g-card">
              <h2>${icon('bulb')}Tips</h2>
              <ul class="g-tips">${g.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            </section>
            <section class="g-card g-more">
              <h2>More games</h2>
              <div class="g-more-list">${others
                .map((x) => `<a href="${x.id}.html" class="g-more-item"><img src="../assets/images/${x.id}.svg" alt="" loading="lazy"><span><b>${esc(x.title)}</b><small>${esc(x.category)}</small></span>${icon('chevron-right')}</a>`)
                .join('')}</div>
            </section>
          </aside>
        </main>`;
      this.frame = document.getElementById('frame');
      this.frame.prepend(stage);
      this.stage = stage;
      stage.tabIndex = 0;
      this.overlayEl = document.getElementById('overlay');
      this.overlayCard = document.getElementById('overlay-card');
      this.toastEl = document.getElementById('toast');
      this.scoreEl = document.getElementById('hud-score');
      this.bestEl = document.getElementById('hud-best');
      this.buildTouch();
    }

    buildTouch() {
      const pad = document.getElementById('touchpad');
      if (!this.o.touch || !window.matchMedia('(pointer: coarse)').matches) return;
      pad.innerHTML = this.o.touch.map((b) => `<button class="tp-btn tp-${b.pos}" data-code="${b.code}" aria-label="${b.label || b.code}">${icon(b.icon)}</button>`).join('');
      pad.classList.add('on');
      pad.querySelectorAll('button').forEach((btn) => {
        const code = btn.dataset.code;
        const down = (e) => { e.preventDefault(); btn.setPointerCapture?.(e.pointerId); this.keys.add(code); btn.classList.add('down'); this.o.onKey && this.o.onKey(code); };
        const up = (e) => { e.preventDefault(); this.keys.delete(code); btn.classList.remove('down'); this.o.onKeyUp && this.o.onKeyUp(code); };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointercancel', up);
        btn.addEventListener('contextmenu', (e) => e.preventDefault());
      });
    }

    bindKeys() {
      window.addEventListener('keydown', (e) => {
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (BLOCKED.has(e.code)) e.preventDefault();
        if ((e.code === 'Enter' || e.code === 'Space') && this.overlayOpen && this.primaryAction) {
          e.preventDefault();
          if (!e.repeat) this.primaryAction();
          return;
        }
        if (e.code === 'KeyP' && !e.repeat) {
          this.togglePause();
          return;
        }
        if (!e.repeat) this.keys.add(e.code);
        if (!e.repeat && this.o.onKey && !this.paused) this.o.onKey(e.code, e);
      });
      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
        this.o.onKeyUp && this.o.onKeyUp(e.code, e);
      });
      window.addEventListener('blur', () => {
        this.keys.clear();
        if (this.o.canPause()) this.setPaused(true);
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.o.canPause()) this.setPaused(true);
      });
    }

    bindButtons() {
      document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        const act = b.dataset.act;
        sfx.play('click');
        if (act === 'restart') this.restart();
        if (act === 'pause') this.togglePause();
        if (act === 'fullscreen') this.toggleFullscreen();
        if (act === 'sound') {
          const on = sfx.toggle();
          b.innerHTML = icon(on ? 'volume' : 'mute');
        }
        b.blur();
        this.focusStage();
      });
      const onFs = () => {
        const fs = !!(document.fullscreenElement || document.webkitFullscreenElement);
        document.body.classList.toggle('is-fullscreen', fs);
        document.querySelectorAll('.g-actions [data-act="fullscreen"]').forEach((b) => (b.innerHTML = icon(fs ? 'shrink' : 'expand') + `<span>${fs ? 'Exit fullscreen' : 'Fullscreen'}</span>`));
        this.o.onResize && this.o.onResize();
      };
      document.addEventListener('fullscreenchange', onFs);
      document.addEventListener('webkitfullscreenchange', onFs);
    }

    focusStage() {
      try { this.stage.focus({ preventScroll: true }); } catch (e) {}
    }

    /* ---------- canvas ---------- */
    canvas(canvas, w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      this.frame.style.setProperty('--ar', `${w} / ${h}`);
      this.frame.style.setProperty('--arn', w / h);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.cw = w;
      this.ch = h;
      this.cv = canvas;
      return ctx;
    }
    toCanvas(e) {
      const r = this.cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * this.cw, y: ((e.clientY - r.top) / r.height) * this.ch };
    }

    /* ---------- loop ---------- */
    loop(update, render) {
      let last = performance.now();
      const frame = (now) => {
        const dt = Math.min((now - last) / 1000, 1 / 30);
        last = now;
        if (!this.paused) update(dt);
        render();
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }

    /* ---------- scores ---------- */
    setScore(v) {
      const t = typeof v === 'number' ? fmt(v) : v;
      if (this.scoreEl.textContent !== t) this.scoreEl.textContent = t;
    }
    setBest(v) { this.bestEl.textContent = fmt(v); }
    setStat(id, v) {
      const el = document.getElementById('hud-' + id);
      if (el && el.textContent !== String(v)) el.textContent = v;
    }
    submit(score) {
      const isNew = best.submit(this.o.id, score);
      if (isNew) {
        this.setBest(score);
        this.bestEl.parentElement.classList.remove('pulse');
        void this.bestEl.offsetWidth;
        this.bestEl.parentElement.classList.add('pulse');
      }
      return isNew;
    }
    get best() { return best.get(this.o.id); }

    /* ---------- overlay / toast ---------- */
    overlay({ kicker = '', title = '', text = '', html = '', buttons = [] }) {
      this.overlayCard.innerHTML = `
        ${kicker ? `<p class="ov-kicker">${kicker}</p>` : ''}
        ${title ? `<h2 class="ov-title">${title}</h2>` : ''}
        ${text ? `<p class="ov-text">${text}</p>` : ''}
        ${html}
        ${buttons.length ? `<div class="ov-buttons">${buttons.map((b, i) => `<button class="g-btn ${b.primary ? 'g-btn-primary' : ''}" data-ov="${i}">${b.icon ? icon(b.icon) : ''}<span>${b.label}</span></button>`).join('')}</div>` : ''}`;
      this.overlayCard.querySelectorAll('[data-ov]').forEach((el) =>
        el.addEventListener('click', () => {
          sfx.play('click');
          buttons[+el.dataset.ov].onClick();
          this.focusStage();
        })
      );
      const primary = buttons.find((b) => b.primary);
      this.primaryAction = primary ? () => { sfx.play('click'); primary.onClick(); } : null;
      this.overlayEl.hidden = false;
      this.overlayOpen = true;
      requestAnimationFrame(() => this.overlayEl.classList.add('show'));
    }
    hideOverlay() {
      this.overlayOpen = false;
      this.primaryAction = null;
      this.overlayEl.classList.remove('show');
      this.overlayEl.hidden = true;
    }
    toast(text, ms = 1400) {
      this.toastEl.textContent = text;
      this.toastEl.classList.remove('show');
      void this.toastEl.offsetWidth;
      this.toastEl.classList.add('show');
      clearTimeout(this._tt);
      this._tt = setTimeout(() => this.toastEl.classList.remove('show'), ms);
    }

    /* ---------- pause / restart / fullscreen ---------- */
    togglePause() {
      if (this.paused) this.setPaused(false);
      else if (this.o.canPause()) this.setPaused(true);
    }
    setPaused(p) {
      if (p === this.paused) return;
      this.paused = p;
      this.keys.clear();
      document.querySelectorAll('[data-act="pause"]').forEach((b) => (b.innerHTML = icon(p ? 'play' : 'pause') + `<span>${p ? 'Resume' : 'Pause'}</span>`));
      if (p) {
        this.overlay({ kicker: 'Paused', title: 'Take a breather', text: 'Press P or Resume to jump back in.', buttons: [{ label: 'Resume', icon: 'play', primary: true, onClick: () => this.setPaused(false) }, { label: 'Restart', icon: 'restart', onClick: () => this.restart() }] });
      } else {
        this.hideOverlay();
      }
      this.o.onPauseChange && this.o.onPauseChange(p);
    }
    restart() {
      if (this.paused) {
        this.paused = false;
        document.querySelectorAll('[data-act="pause"]').forEach((b) => (b.innerHTML = icon('pause') + '<span>Pause</span>'));
      }
      this.hideOverlay();
      this.keys.clear();
      this.o.onRestart && this.o.onRestart();
    }
    toggleFullscreen() {
      const el = this.frame;
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      try {
        if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else {
          const req = el.requestFullscreen || el.webkitRequestFullscreen;
          const r = req && req.call(el);
          if (r && r.catch) r.catch(() => this.toast('Fullscreen is not available here'));
          if (!req) this.toast('Fullscreen is not available here');
        }
      } catch (e) {
        this.toast('Fullscreen is not available here');
      }
    }
  }

  window.GH = { games, store, best, sfx, path, byId, esc, fmt, setupTransitions };
  window.GameShell = GameShell;
})();
