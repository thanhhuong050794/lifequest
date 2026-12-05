import { el } from '../../ui/dom.js';
import { drawScene, loadScene } from './scene.js';
import { createShareLink } from './share.js';

const cameraIcon = new URL('../../../assets/camera.png', import.meta.url).href;

export function mountSelfie(frame, context, hasTabBar) {
  const { signal, stores, i18n, getContentBackground } = context;
  const copy = (vi, en) => i18n.getLanguage() === 'en' ? en : vi;
  const cameraLabel = () => copy('Chụp ảnh selfie', 'Take a selfie');
  const launch = el('button', { className: 'selfie-launch', type: 'button', 'aria-label': cameraLabel(),
    'data-tab-bar': String(hasTabBar), 'aria-haspopup': 'dialog', on: { click: open } },
  el('img', { src: cameraIcon, alt: '' }));
  frame.append(launch);
  const unsubscribe = i18n.subscribeLanguage(() => launch.setAttribute('aria-label', cameraLabel()));
  signal.addEventListener('abort', unsubscribe, { once: true });
  let activeDialog;
  signal.addEventListener('abort', () => activeDialog?.close(), { once: true });

  async function open() {
    const game = stores.getState().game;
    if (!game || activeDialog) return;

    let scene, zoom = 1, photoUrl, photoFile, shareLink, capturing = false;
    const dialog = el('dialog', { className: 'selfie-dialog', 'aria-label': cameraLabel() });
    activeDialog = dialog;
    const status = el('p', { className: 'selfie-status', role: 'status', text: copy('Đang tải máy ảnh…', 'Loading camera…') });
    const controls = el('div', { className: 'selfie-controls' });
    const canvas = el('canvas', { width: 1200, height: 675, role: 'img', 'aria-label': copy('Khung ngắm selfie', 'Selfie viewfinder') });
    const viewport = el('div', { className: 'selfie-viewfinder' }, [canvas,
      el('span', { className: 'selfie-corners', 'aria-hidden': 'true' }, Array.from({ length: 4 }, () => el('i')))]);
    const close = el('button', { type: 'button', className: 'selfie-close', text: '×',
      'aria-label': copy('Đóng máy ảnh', 'Close camera'), on: { click: () => dialog.close() } });
    const showName = el('input', { type: 'checkbox' });
    showName.addEventListener('change', redraw);
    const zoomButtons = [.5, 1].map(value => el('button', { type: 'button', text: `${value}x`, 'aria-pressed': String(value === zoom),
      on: { click: () => {
        zoom = value;
        zoomButtons.forEach((button, index) => button.setAttribute('aria-pressed', String([.5, 1][index] === zoom)));
        redraw();
      } } }));
    const shutter = el('button', { type: 'button', className: 'selfie-shutter', disabled: true,
      'aria-label': copy('Chụp ảnh', 'Take photo'), on: { click: capture } });
    function redraw() {
      if (scene) drawScene(canvas, scene, zoom, showName.checked);
    }
    function viewfinder() {
      viewport.dataset.captured = 'false';
      viewport.firstElementChild.replaceWith(canvas);
      controls.replaceChildren(el('div', { className: 'selfie-zoom', role: 'group', 'aria-label': copy('Góc chụp', 'Camera zoom') }, zoomButtons), shutter,
        el('label', { className: 'selfie-name' }, [showName, copy('Hiển thị tên', 'Show name')]));
    }
    function clearPhoto() {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      photoUrl = photoFile = shareLink = undefined;
    }
    function capture() {
      if (!scene || capturing) return;
      capturing = true;
      const cameraInputs = [shutter, showName, ...zoomButtons];
      cameraInputs.forEach(input => { input.disabled = true; });
      canvas.toBlob(blob => {
        capturing = false;
        cameraInputs.forEach(input => { input.disabled = false; });
        if (!dialog.open) return;
        if (!blob) {
          status.textContent = copy('Không thể chụp ảnh. Hãy thử lại.', 'Could not take the photo. Please try again.');
          return;
        }
        photoFile = new File([blob], `LifeQuest-selfie-${Date.now()}.png`, { type: 'image/png' });
        photoUrl = URL.createObjectURL(photoFile);
        canvas.replaceWith(el('img', { src: photoUrl, alt: cameraLabel() }));
        viewport.dataset.captured = 'true';
        const save = el('a', { className: 'selfie-action', href: photoUrl, download: photoFile.name, text: copy('↓ Lưu ảnh', '↓ Save photo') });
        const shareButton = el('button', { type: 'button', className: 'selfie-action selfie-action--primary', text: copy('Chia sẻ', 'Share'), on: { click: share } });
        const copyButton = el('button', { type: 'button', className: 'selfie-action', text: copy('Sao chép liên kết', 'Copy link'), on: { click: copyLink } });
        const retake = el('button', { type: 'button', className: 'selfie-action', text: copy('Chụp lại', 'Retake'), on: { click: () => {
          clearPhoto();
          status.textContent = '';
          viewfinder();
          shutter.focus();
        } } });
        controls.replaceChildren(save, shareButton, copyButton, retake);
        status.textContent = '';
        save.focus();
      }, 'image/png');
    }
    async function share() {
      if (!photoFile) return;
      try {
        const files = { files: [photoFile] };
        if (navigator.canShare?.(files)) {
          await navigator.share(files);
          return;
        }
        if (navigator.share) {
          shareLink ??= createShareLink(canvas);
          await navigator.share({ title: 'LifeQuest', url: shareLink });
          return;
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
      await copyLink();
    }
    async function copyLink() {
      try {
        shareLink ??= createShareLink(canvas);
        await navigator.clipboard.writeText(shareLink);
        if (dialog.open) status.textContent = copy('Đã sao chép liên kết ảnh.', 'Photo link copied.');
      } catch {
        if (!dialog.open) return;
        status.replaceChildren();
        if (shareLink) {
          const input = el('input', { type: 'text', readOnly: true, value: shareLink,
            'aria-label': copy('Liên kết ảnh', 'Photo link') });
          status.append(copy('Sao chép liên kết trong ô bên dưới.', 'Copy the link from the field below.'), input);
          input.focus();
          input.select();
        } else status.textContent = copy('Không tạo được liên kết cho ảnh này.', 'Could not create a link for this photo.');
      }
    }
    dialog.addEventListener('close', () => {
      clearPhoto();
      dialog.remove();
      activeDialog = undefined;
      if (!signal.aborted) launch.focus();
    }, { once: true });
    viewfinder();
    dialog.append(el('div', { className: 'selfie-camera' }, [close, viewport, controls, status]));
    frame.append(dialog);
    dialog.showModal();
    try {
      scene = await loadScene(game, getContentBackground(), signal);
      if (!dialog.open) return;
      redraw();
      shutter.disabled = false;
      status.textContent = '';
    } catch {
      if (dialog.open) status.textContent = copy('Không tải được cảnh selfie. Hãy đóng máy ảnh và thử lại.', 'Could not load the selfie scene. Close the camera and try again.');
    }
  }
}
