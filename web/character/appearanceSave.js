import { outfitFields, selectedOutfit, withOutfit } from './outfitCatalog.js';
import { hasChristmasPass, outfitAccess } from '../js/domain/catalog/wardrobeShop.js';
import { findCharacterPreset } from './characterPresets.js';
import { normalizeDoctorHair, normalizeDoctorHairColor } from './DoctorHair.js';
import { normalizeDoctorSkin } from './DoctorSkin.js';
import { normalizeDoctorGlasses, normalizeGlassesColor } from './DoctorGlasses.js';
import { normalizeDoctorHat, normalizeHatColor } from './DoctorHat.js';
import { normalizeDoctorOutfit } from './DoctorOutfits.js';
import { normalizeCharacterBackground } from './CharacterBackground.js';
import { normalizeCatAppearance } from './CatAppearance.js';
import { normalizeWitchAppearance } from './WitchAppearance.js';
import { normalizeMaidAppearance } from './MaidAppearance.js';
import { normalizeCinderellaAppearance } from './CinderellaAppearance.js';
import { findPet } from './petCatalog.js';
import { findTeam } from './teamCatalog.js';
import { findCharacterEffect } from './effectCatalog.js';
import { findChristmasFrame, findChristmasOutfit } from './christmasCollection.js';

export const appearanceNormalizers = {
  doctorHair: normalizeDoctorHair, doctorHairColor: normalizeDoctorHairColor,
  doctorSkin: normalizeDoctorSkin, doctorGlasses: normalizeDoctorGlasses,
  doctorGlassesColor: normalizeGlassesColor, doctorHat: normalizeDoctorHat,
  doctorHatColor: normalizeHatColor, doctorOutfit: normalizeDoctorOutfit,
  characterBackground: normalizeCharacterBackground,
  catAppearance: normalizeCatAppearance, witchAppearance: normalizeWitchAppearance,
  maidAppearance: normalizeMaidAppearance, cinderellaAppearance: normalizeCinderellaAppearance,
};
export function normalizeAppearance(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) input = {};
  const preset = findCharacterPreset(input.preset)?.id ?? 'scientist';
  return { preset,
    christmasOutfitId: findChristmasOutfit(preset, input.christmasOutfitId)?.outfitId ?? null,
    christmasFrameId: findChristmasFrame(preset, input.christmasFrameId)?.frameId ?? null,
    petId: findPet(input.petId)?.id ?? null,
    teamId: findTeam(input.teamId)?.id ?? null,
    effectId: findCharacterEffect(input.effectId)?.id ?? null,
    ...Object.fromEntries(Object.entries(appearanceNormalizers).map(([key, normalize]) => [key, normalize(input[key])])) };
}
export function availableAppearance(settings, input = settings?.characterAppearance, now = Date.now()) {
  let appearance = normalizeAppearance(input);
  if (!hasChristmasPass(settings, now)) {
    appearance.christmasOutfitId = null;
    appearance.christmasFrameId = null;
  }
  if (appearance.petId && !(settings?.ownedPets ?? []).includes(appearance.petId)) appearance.petId = null;
  if (appearance.teamId && !(settings?.ownedTeams ?? []).includes(appearance.teamId)) appearance.teamId = null;
  if (appearance.effectId && !(settings?.ownedEffects ?? []).includes(appearance.effectId)) appearance.effectId = null;
  for (const preset of Object.keys(outfitFields)) {
    if (outfitAccess(settings, preset, selectedOutfit(appearance, preset), now) === 'locked') {
      appearance = withOutfit(appearance, preset, 'original');
    }
  }
  return appearance;
}

export function planAppearanceSave(snapshot, input, now = Date.now()) {
  if (!findCharacterPreset(input?.preset)) throw new Error('invalid_appearance');
  const characterAppearance = normalizeAppearance(input);
  if ((characterAppearance.christmasOutfitId || characterAppearance.christmasFrameId)
    && !hasChristmasPass(snapshot.settings, now)) {
    throw Object.assign(new Error('shop_christmas_pass_required'), { code: 'shop_christmas_pass_required' });
  }
  if (characterAppearance.christmasOutfitId) characterAppearance.teamId = null;
  if (characterAppearance.petId && !(snapshot.settings?.ownedPets ?? []).includes(characterAppearance.petId)) {
    throw new Error('shop_pet_locked');
  }
  if (characterAppearance.teamId && !(snapshot.settings?.ownedTeams ?? []).includes(characterAppearance.teamId)) {
    throw Object.assign(new Error('shop_team_locked'), { code: 'shop_team_locked' });
  }
  if (characterAppearance.effectId && !(snapshot.settings?.ownedEffects ?? []).includes(characterAppearance.effectId)) {
    throw Object.assign(new Error('shop_effect_locked'), { code: 'shop_effect_locked' });
  }
  return { ...snapshot, settings: { ...snapshot.settings, characterAppearance } };
}
