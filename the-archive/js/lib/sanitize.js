import DOMPurify from '../vendor/purify.es.js';

// Article bodies can come from any signed-in writer, so they are cleaned both on save and on display.
DOMPurify.addHook('afterSanitizeAttributes', (el) => {
  if (el.hasAttribute('class') && !['pull', 'video'].includes(el.getAttribute('class'))) el.removeAttribute('class');
  if (el.tagName === 'A') {
    const href = el.getAttribute('href') || '';
    if (/^https?:/i.test(href)) { el.setAttribute('rel', 'noopener noreferrer'); el.setAttribute('target', '_blank'); }
  }
  if (el.tagName === 'IMG') { el.setAttribute('loading', 'lazy'); if (!el.hasAttribute('alt')) el.setAttribute('alt', ''); }
  if (el.hasAttribute('data-video') && !/^(youtube:[\w-]{11}|vimeo:\d{5,12})$/.test(el.getAttribute('data-video'))) el.removeAttribute('data-video');
});

export const cleanBody = (html) => DOMPurify.sanitize(html || '', {
  ALLOWED_TAGS: ['p', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'a', 'ul', 'ol', 'li', 'blockquote', 'figure', 'figcaption', 'img', 'audio', 'hr', 'br'],
  ALLOWED_ATTR: ['href', 'src', 'alt', 'class', 'controls', 'preload', 'target', 'rel', 'loading', 'data-video'],
  ALLOW_DATA_ATTR: false,
  ADD_URI_SAFE_ATTR: ['data-video'], // checked by the hook above
});

/** Turn a pasted YouTube or Vimeo address into the id we store, or null. */
export function parseVideo(url) {
  const y = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  if (y) return { key: `youtube:${y[1]}`, link: `https://www.youtube.com/watch?v=${y[1]}`, name: 'YouTube' };
  const v = /vimeo\.com\/(?:video\/)?(\d{5,12})/.exec(url);
  if (v) return { key: `vimeo:${v[1]}`, link: `https://vimeo.com/${v[1]}`, name: 'Vimeo' };
  return null;
}
export const videoSrc = (key) => {
  const [kind, id] = key.split(':');
  return kind === 'youtube' ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : `https://player.vimeo.com/video/${id}?autoplay=1`;
};
