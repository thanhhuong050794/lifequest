import { catPreset, renderCatPortrait } from './CatAppearance.js';
import { applyDoctorHat, normalizeDoctorHat, usesOriginalDoctorCap } from './DoctorHat.js';
import { findCharacterPreset } from './characterPresets.js';
import { renderDoctorHairPortrait, normalizeDoctorHair, normalizeDoctorHairColor, defaultDoctorHairColor } from './DoctorHair.js';
import { normalizeDoctorOutfit, renderDoctorOutfit } from './DoctorOutfits.js';
import { applyDoctorSkin, normalizeDoctorSkin } from './DoctorSkin.js';
import { applyDoctorGlasses, normalizeDoctorGlasses } from './DoctorGlasses.js';
import { cinderellaPreset, renderCinderellaPortrait } from './CinderellaAppearance.js';
import { maidPreset, renderMaidPortrait } from './MaidAppearance.js';

import { witchPreset, renderWitchPortrait } from './WitchAppearance.js';
import { findChristmasOutfit } from './christmasCollection.js';
import { findTeam } from './teamCatalog.js';
import { teamUniformBody } from './TeamUniform.js';

let outfitPortraitSequence = 0;

export function renderPresetPortrait(id, height = 60, doctorHair = 'original', hairColor = defaultDoctorHairColor, doctorSkin = 'original', doctorGlasses = 'none', glassesColor, doctorHat = 'medical', hatColor, doctorOutfit, cinderellaAppearance, maidAppearance, witchAppearance, catAppearance, christmasOutfitId, teamId) {
  const preset = findCharacterPreset(id);
  if (!preset) return '';
  const christmas = findChristmasOutfit(id, christmasOutfitId);
  const team = christmas ? null : findTeam(teamId);
  const uniformBody = team ? teamUniformBody(id, team) : null;
  if (id === maidPreset) {
    const customized = renderMaidPortrait(height, maidAppearance, christmas, uniformBody);
    if (customized) return customized;
  }
  if (id === cinderellaPreset) {
    const customized = renderCinderellaPortrait(height, cinderellaAppearance, christmas, uniformBody);
    if (customized) return customized;
  }
  if (id === catPreset) {
    const customized = renderCatPortrait(height, catAppearance, undefined, christmas, uniformBody);
    if (customized) return customized;
  }
  if (id === witchPreset) {
    const customized = renderWitchPortrait(height, witchAppearance, undefined, christmas, uniformBody);
    if (customized) return customized;
  }
  const customOutfit = !!christmas || !!uniformBody || normalizeDoctorOutfit(doctorOutfit) !== 'original';
  if (id === 'scientist' && (customOutfit || doctorHair !== 'original' || normalizeDoctorHairColor(hairColor) !== defaultDoctorHairColor || normalizeDoctorSkin(doctorSkin) !== 'original' || normalizeDoctorGlasses(doctorGlasses) !== 'none' || !usesOriginalDoctorCap(doctorHat, hatColor))) {
    let svg = renderDoctorHairPortrait(doctorHair, height, hairColor, usesOriginalDoctorCap(doctorHat, hatColor), !customOutfit) || `<svg class="doctor-hair-portrait" aria-hidden="true" width="${312 * height / 740}" height="${height}" viewBox="100 25 312 740" xmlns="http://www.w3.org/2000/svg"><image href="/assets/wardrobe/character-lineup-transparent.png" width="1925" height="817"/></svg>`;
    svg = applyDoctorSkin(svg, doctorSkin);
    if (customOutfit) {
      const outfit = renderDoctorOutfit(doctorOutfit, doctorSkin, christmas, uniformBody);
      if (normalizeDoctorHair(doctorHair) === 'original') {
        // Keep the original head and braid, cutting along the coat collar.
        const clip = `doctor-outfit-head-${++outfitPortraitSequence}`;
        svg = svg.replace(/<svg\b[^>]*>/, tag => tag + outfit + `<defs><clipPath id="${clip}"><path transform="translate(95 25)" d="M0 0H317V280L281 319Q294 353 268 375Q263 399 224 412L211 400 216 372 211 349 218 327Q192 341 159 340Q113 340 88 319H0Z"/></clipPath></defs><g clip-path="url(#${clip})">`).replace('</svg>', '</g></svg>');
      } else {
        svg = svg.replace(/<svg\b[^>]*>/, tag => tag + outfit);
      }
    }
    return applyDoctorHat(applyDoctorGlasses(svg, doctorGlasses, glassesColor), doctorHat, hatColor);
  }
  const scale = height / 740;
  return `<div class="portrait" aria-hidden="true" style="width:${preset.width * scale}px;height:${height}px"><img alt="" src="/assets/wardrobe/character-lineup-transparent.png" style="width:${1925 * scale}px;height:${817 * scale}px;left:${-preset.left * scale}px;top:${-25 * scale}px"></div>`;
}

export function renderAppearancePortrait(appearance, height) {
  return renderPresetPortrait(appearance.preset, height, appearance.doctorHair, appearance.doctorHairColor,
    appearance.doctorSkin, appearance.doctorGlasses, appearance.doctorGlassesColor, appearance.doctorHat,
    appearance.doctorHatColor, appearance.doctorOutfit, appearance.cinderellaAppearance,
    appearance.maidAppearance, appearance.witchAppearance, appearance.catAppearance, appearance.christmasOutfitId, appearance.teamId);
}

// Sprite-local square crops for the non-SVG fallback portraits.
const faceViews = {
  scientist: '0 45 312 312',
  candyMaid: '25 75 310 310',
  broomMaid: '22 65 265 265',
  witch: '45 32 340 340',
  cat: '25 70 260 260',
};

// These presets render as standalone SVGs, whose coordinates start at 0.
const customFaceViews = {
  scientist: '90 35 330 330',
  candyMaid: '-20 20 220 220',
  broomMaid: '0 30 155 155',
  witch: '0 6 220 190',
  cat: '0 20 155 155',
};

export function renderPresetFace(appearance) {
  const id = appearance?.preset;
  const viewBox = faceViews[id];
  if (!viewBox) return '';
  const svg = renderAppearancePortrait(appearance, 370);
  if (!svg.startsWith('<svg')) {
    const preset = findCharacterPreset(id);
    const crop = faceViews[id] ?? viewBox;
    return `<svg class="character-face" aria-hidden="true" viewBox="${crop}" xmlns="http://www.w3.org/2000/svg"><image href="/assets/wardrobe/character-lineup-transparent.png" x="-${preset.left}" y="-25" width="1925" height="817"/></svg>`;
  }
  return svg.replace(/<svg\b([^>]*)>/, (_match, attributes) => {
    const withoutSize = attributes.replace(/\s(?:width|height|viewBox|class)="[^"]*"/g, '');
    return `<svg${withoutSize} class="character-face" aria-hidden="true" viewBox="${customFaceViews[id] ?? viewBox}">`;
  }).replace(/class="[^"]*character-face[^"]*"/, 'class="character-face"');
}
