/* ==========================================================================
   Gaming Hub — SVG icon sprite
   Injected into the page so <svg><use href="#i-name"/></svg> works everywhere,
   including when the site is opened straight from disk (file://), where an
   external sprite file would be blocked by the browser.
   ========================================================================== */
(function () {
  const s = (d) => `<path d="${d}"/>`;
  const ICONS = {
    home: s('M3 10.5 12 3l9 7.5') + s('M5 9.5V21h5v-6h4v6h5V9.5'),
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    layers: s('M12 3 2 8l10 5 10-5-10-5Z') + s('m2 13 10 5 10-5') + s('m2 17.5 10 5 10-5'),
    clock: '<circle cx="12" cy="12" r="9"/>' + s('M12 7v5l3.5 2'),
    search: '<circle cx="11" cy="11" r="7"/>' + s('m20 20-3.5-3.5'),
    play: s('M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z'),
    close: s('M6 6l12 12M18 6 6 18'),
    menu: s('M4 7h16M4 12h16M4 17h16'),
    'arrow-left': s('M19 12H5') + s('m11 6-6 6 6 6'),
    'arrow-right': s('M5 12h14') + s('m13 6 6 6-6 6'),
    'chevron-left': s('m15 6-6 6 6 6'),
    'chevron-right': s('m9 6 6 6-6 6'),
    'chevron-up': s('m6 15 6-6 6 6'),
    'chevron-down': s('m6 9 6 6 6-6'),
    expand: s('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),
    shrink: s('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'),
    restart: s('M3 12a9 9 0 1 0 3-6.7') + s('M3 4v5h5'),
    pause: s('M8 5v14M16 5v14'),
    trophy: s('M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z') + s('M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4'),
    volume: s('M4 9v6h4l5 4V5L8 9H4Z') + s('M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'),
    mute: s('M4 9v6h4l5 4V5L8 9H4Z') + s('m17 9 5 5M22 9l-5 5'),
    star: s('m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z'),
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/>' + s('M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10'),
    mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/>' + s('M12 7v4'),
    bulb: s('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z'),
    sparkle: s('M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8'),
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/>' + s('M3 10h18M8 3v4M16 3v4'),
    shuffle: s('M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5'),
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/>' + s('M8 11V7a4 4 0 0 1 8 0v4'),
    check: s('m5 12.5 4.5 4.5L19 7.5'),
    snowflake: s('M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7') + s('m9 4 3 2.5L15 4M9 20l3-2.5 3 2.5M4 10.5l3.7.5L6.4 7.6M17.6 16.4l-1.3-3.4 3.7-.5M4 13.5l3.7-.5-1.3 3.4M17.6 7.6l-1.3 3.4 3.7.5'),
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/>' + s('M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8ZM12 8s1.5-5 4-4.5S17 8 12 8Z'),
    heart: s('M12 20s-7.5-4.6-9.2-9.3C1.7 7.5 3.8 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.2 0 5.3 3 4.2 6.2C19.5 15.4 12 20 12 20Z'),

    /* categories */
    action: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>' + s('M12 2v4M12 18v4M2 12h4M18 12h4'),
    adventure: s('M3 20 9.5 8l4 7 2.5-4L21 20H3Z') + s('M13.5 5.5h.01') + '<circle cx="15.5" cy="5" r="1.6"/>',
    simulation: '<circle cx="12" cy="12" r="3.2"/>' + s('M3.5 15.5c-1.6-3.4 2.2-8.4 8.5-11.2s12.1-2.3 8.5 4.5M20.5 8.5c1.6 3.4-2.2 8.4-8.5 11.2s-12.1 2.3-8.5-4.5') + '<circle cx="19.4" cy="6.6" r="1.2"/>',
    racing: s('M5 21V4') + s('M5 4h13l-2.5 4L18 12H5'),
    strategy: s('M7 21h10M8.5 21l1-5h5l1 5M9 16c-1-3 0-6 3-8.5-1-1.2-.6-3 .9-3.5 2.6 1.2 4.4 4.6 3.6 8.4L15 16') + s('M12 11h.01'),
    puzzle: s('M9 3h4v2.2a1.8 1.8 0 1 0 3.6 0V3H21v6h-2.2a1.8 1.8 0 1 0 0 3.6H21V21h-6v-2.2a1.8 1.8 0 1 0-3.6 0V21H3v-6h2.2a1.8 1.8 0 1 0 0-3.6H3V3h6Z'),
    sports: '<circle cx="12" cy="12" r="9"/>' + s('M3.5 9.5c5 1.5 12 1.5 17 0M3.5 14.5c5-1.5 12-1.5 17 0M12 3c-3 4-3 14 0 18M12 3c3 4 3 14 0 18'),
    multiplayer: '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9.5" r="2.5"/>' + s('M2.5 20a6.5 6.5 0 0 1 13 0M15 14.2a5 5 0 0 1 6.5 4.8'),
    arcade: '<rect x="4" y="14" width="16" height="7" rx="2"/>' + s('M12 14V8') + '<circle cx="12" cy="6" r="3"/>' + s('M8 17.5h.01M16 17.5h.01'),

    /* social placeholders */
    discord: s('M8.5 7.5C7 7.8 5.7 8.3 4.6 9 3 11.6 2.5 14.2 2.8 17c1.5 1.1 3 1.8 4.5 2.2l1-1.7M15.5 7.5c1.5.3 2.8.8 3.9 1.5 1.6 2.6 2.1 5.2 1.8 8-1.5 1.1-3 1.8-4.5 2.2l-1-1.7M7 16.5c3.2 1.4 6.8 1.4 10 0M9 6.8c2-.4 4-.4 6 0') + '<circle cx="9.3" cy="12.8" r="1.2"/><circle cx="14.7" cy="12.8" r="1.2"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/>' + s('M10 9.2v5.6l4.8-2.8L10 9.2Z'),
    xsocial: s('M4 4l16 16M20 4 4 20'),
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/>' + s('M17 7h.01'),
    twitch: s('M4 3h17v11l-4 4h-4l-3 3v-3H5V3ZM11 8v4M16 8v4')
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${Object.entries(ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`)
    .join('')}</svg>`;

  const inject = () => document.body.insertAdjacentHTML('afterbegin', svg);
  if (document.body) inject();
  else document.addEventListener('DOMContentLoaded', inject);

  window.icon = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
})();
