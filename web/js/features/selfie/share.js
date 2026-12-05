import { el } from '../../ui/dom.js';

const sharePrefix = '#/selfie-share/';
const maxLinkPayload = 16000;

export function createShareLink(canvas) {
  const thumbnail = document.createElement('canvas');
  for (const width of [480, 360, 240, 160]) {
    thumbnail.width = width;
    thumbnail.height = Math.round(width * canvas.height / canvas.width);
    thumbnail.getContext('2d').drawImage(canvas, 0, 0, thumbnail.width, thumbnail.height);
    const payload = thumbnail.toDataURL('image/jpeg', .65).split(',')[1]
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (payload.length <= maxLinkPayload) {
      const url = new URL(location.pathname, location.origin);
      url.hash = sharePrefix + payload;
      return url.href;
    }
  }
  throw new Error('Photo is too large for a share link');
}

export function mountSharedSelfie(root, en) {
  if (!location.hash.startsWith(sharePrefix)) return false;
  const payload = location.hash.slice(sharePrefix.length);
  const valid = payload.length <= maxLinkPayload && /^[a-zA-Z0-9_-]+$/.test(payload);
  const home = el('a', { className: 'button button--secondary', href: location.pathname, text: en ? 'Open LifeQuest' : 'Mở LifeQuest' });
  const title = en ? 'LifeQuest selfie' : 'Ảnh selfie LifeQuest';
  const invalid = () => el('p', { text: en ? 'This photo link is incomplete or invalid.' : 'Liên kết ảnh bị thiếu hoặc không hợp lệ.' });
  const image = valid ? el('img', { alt: title, on: { error: () => image.replaceWith(invalid()) } }) : null;
  if (image) image.src = 'data:image/jpeg;base64,' + payload.replace(/-/g, '+').replace(/_/g, '/');
  root.replaceChildren(el('main', { className: 'selfie-shared' }, [el('h1', { text: title }), image ?? invalid(), home]));
  root.setAttribute('aria-busy', 'false');
  document.title = title;
  return true;
}
