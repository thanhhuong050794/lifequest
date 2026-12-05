import { availableAppearance } from '../../../character/appearanceSave.js';
import { findCharacterPreset } from '../../../character/characterPresets.js';
import { renderAppearancePortrait } from '../../../character/PresetPortrait.js';
import { findPet } from '../../../character/petCatalog.js';
import { backgroundSource } from '../../domain/catalog/backgrounds.js';

const lineup = new URL('../../../assets/wardrobe/character-lineup-transparent.png', import.meta.url);

function loadImage(source) {
  const image = new Image();
  image.src = source;
  return image.decode().then(() => image);
}

async function inlineImage(source) {
  const response = await fetch(source);
  if (!response.ok) throw new Error('Portrait image unavailable');
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function loadPortrait(appearance) {
  const markup = renderAppearancePortrait(appearance, 740);
  if (!markup.startsWith('<svg')) {
    const { left, width } = findCharacterPreset(appearance.preset);
    return { image: await loadImage(lineup), crop: [left, 25, width, 740], ratio: width / 740 };
  }
  const svg = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
  if (svg.localName !== 'svg') throw new Error('Invalid portrait SVG');
  const embeddedImages = new Map();
  await Promise.all([...svg.querySelectorAll('image')].map(async node => {
    const source = node.getAttribute('href');
    if (!source || source.startsWith('data:')) return;
    const url = source === '/assets/wardrobe/character-lineup-transparent.png' ? lineup : new URL(source, location.href);
    if (!embeddedImages.has(url.href)) embeddedImages.set(url.href, inlineImage(url));
    node.setAttribute('href', await embeddedImages.get(url.href));
  }));
  const image = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)));
  return { image, ratio: image.naturalWidth / image.naturalHeight };
}

export async function loadScene(game, backgroundId, signal) {
  const appearance = availableAppearance(game.settings);
  const pet = findPet(appearance.petId);
  const [background, portrait, companion] = await Promise.all([
    loadImage(backgroundSource(backgroundId) || backgroundSource('exploration-1')),
    loadPortrait(appearance),
    pet ? loadImage(pet.source) : null,
  ]);
  signal.throwIfAborted();
  return { background, portrait, companion, name: game.character.name };
}

export function drawScene(canvas, scene, zoom, showName) {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  const { background, portrait, companion, name } = scene;
  const scale = Math.max(width / background.naturalWidth, height / background.naturalHeight) * (zoom / .5);
  const sceneWidth = background.naturalWidth * scale;
  const sceneHeight = background.naturalHeight * scale;
  ctx.drawImage(background, (width - sceneWidth) / 2, (height - sceneHeight) / 2, sceneWidth, sceneHeight);

  const avatarHeight = height * (zoom === 1 ? .77 : .39);
  const avatarWidth = avatarHeight * portrait.ratio;
  const x = width * .35 - avatarWidth / 2;
  const y = height * .92 - avatarHeight;
  if (portrait.crop) ctx.drawImage(portrait.image, ...portrait.crop, x, y, avatarWidth, avatarHeight);
  else ctx.drawImage(portrait.image, x, y, avatarWidth, avatarHeight);
  if (companion) {
    const petHeight = avatarHeight * .31;
    const petWidth = petHeight * companion.naturalWidth / companion.naturalHeight;
    ctx.drawImage(companion, x + avatarWidth * .88, height * .92 - petHeight, petWidth, petHeight);
  }

  if (showName && name) {
    ctx.save();
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    const labelWidth = Math.min(width * .45, ctx.measureText(name).width) + 40;
    ctx.fillStyle = '#101018d9';
    ctx.beginPath();
    ctx.roundRect(width * .35 - labelWidth / 2, height * .94, labelWidth, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, width * .35, height * .94 + 16, labelWidth - 30);
    ctx.restore();
  }
}
