import { catPreset, catProfile, normalizeCatAppearance, renderCatPortrait } from './CatAppearance.js';
import { renderElementBadge } from './ElementBadge.js';
import { normalizeDoctorHat, normalizeHatColor, renderDoctorHatChoices } from './DoctorHat.js';
import { cinderellaPreset, normalizeCinderellaAppearance, renderCinderellaChoices } from './CinderellaAppearance.js';
import { maidPreset, maidProfile, normalizeMaidAppearance } from './MaidAppearance.js';
import { witchPreset, witchProfile, normalizeWitchAppearance, renderWitchPortrait } from './WitchAppearance.js';
import { normalizeDoctorOutfit, renderDoctorOutfitChoices } from './DoctorOutfits.js';
import { normalizeCharacterBackground, characterBackgroundColor, renderCharacterBackgroundChoices } from './CharacterBackground.js';
import { renderCharacterPresetChoices } from './CharacterPresetsPanel.js';
import { renderDoctorHairChoices, normalizeDoctorHair, normalizeDoctorHairColor } from './DoctorHair.js';
import { characterUi } from './characterPresetStore.js';
import { normalizeDoctorSkin, renderDoctorSkinChoices } from './DoctorSkin.js';
import { normalizeDoctorGlasses, normalizeGlassesColor, renderDoctorGlassesChoices } from './DoctorGlasses.js';

export function renderWardrobePanel({ presets, selected, saving, data, session, portrait, panel, language = 'vi' }) {
  const preset = presets.find(item => item.id === selected) ?? presets[0];
  const hair = normalizeDoctorHair(characterUi.doctorHair ?? data.doctorHair);
  const color = normalizeDoctorHairColor(characterUi.doctorHairColor ?? data.doctorHairColor);
  const skin = normalizeDoctorSkin(characterUi.doctorSkin ?? data.doctorSkin);
  const glasses = normalizeDoctorGlasses(characterUi.doctorGlasses ?? data.doctorGlasses);
  const glassesColor = normalizeGlassesColor(characterUi.doctorGlassesColor ?? data.doctorGlassesColor);
  const hat = normalizeDoctorHat(characterUi.doctorHat ?? data.doctorHat);
  const hatColor = normalizeHatColor(characterUi.doctorHatColor ?? data.doctorHatColor);
  const background = normalizeCharacterBackground(characterUi.characterBackground ?? data.characterBackground);
  const outfit = normalizeDoctorOutfit(characterUi.doctorOutfit ?? data.doctorOutfit);
  const backgroundColor = characterBackgroundColor(background);
  const cinderella = normalizeCinderellaAppearance(characterUi.cinderellaAppearance ?? data.cinderellaAppearance);
  const savedCinderella = normalizeCinderellaAppearance(data.cinderellaAppearance);
  const maid = normalizeMaidAppearance(characterUi.maidAppearance ?? data.maidAppearance);
  const savedMaid = normalizeMaidAppearance(data.maidAppearance);
  const witch = normalizeWitchAppearance(characterUi.witchAppearance ?? data.witchAppearance);
  const savedWitch = normalizeWitchAppearance(data.witchAppearance);
  const cat = normalizeCatAppearance(characterUi.catAppearance ?? data.catAppearance);
  const savedCat = normalizeCatAppearance(data.catAppearance);
  const previewPortrait = (id, height, hairId = hair) =>
    portrait(id, height, hairId, color, skin, glasses, glassesColor, hat, hatColor, outfit, cinderella, maid, witch, cat, characterUi.christmasOutfitId, characterUi.teamId);
  const cinderellaUnchanged = selected !== cinderellaPreset || Object.keys(cinderella).every(key => cinderella[key] === savedCinderella[key]);
  const maidUnchanged = selected !== maidPreset || Object.keys(maid).every(key => maid[key] === savedMaid[key]);
  const witchUnchanged = selected !== witchPreset || Object.keys(witch).every(key => witch[key] === savedWitch[key]);
  const catUnchanged = selected !== catPreset || Object.keys(cat).every(key => cat[key] === savedCat[key]);
  const cinderellaPanel = selected === cinderellaPreset ? renderCinderellaChoices({
    category: characterUi.appearanceCategory, appearance: cinderella, saving, language,
    portrait: (height, appearance) => portrait(cinderellaPreset, height, hair, color, skin, glasses, glassesColor, hat, hatColor, outfit, appearance, maid),
  }) : '';
  const maidPanel = selected === maidPreset ? renderCinderellaChoices({
    category: characterUi.appearanceCategory, appearance: maid, saving, language, profile: maidProfile,
    portrait: (height, appearance) => portrait(maidPreset, height, hair, color, skin, glasses, glassesColor, hat, hatColor, outfit, cinderella, appearance),
  }) : '';
  const witchPanel = selected === witchPreset ? renderCinderellaChoices({
    category: characterUi.appearanceCategory, appearance: witch, saving, language, profile: witchProfile,
    portrait: (height, appearance) => ['hair', 'outfit'].includes(characterUi.appearanceCategory)
      ? renderWitchPortrait(height, appearance, characterUi.appearanceCategory)
      : portrait(witchPreset, height, hair, color, skin, glasses, glassesColor, hat, hatColor, outfit, cinderella, maid, appearance),
  }) : '';
  const catPanel = selected === catPreset ? renderCinderellaChoices({
    category: characterUi.appearanceCategory, appearance: cat, saving, language, profile: catProfile,
    portrait: (height, appearance) => ['hair', 'outfit'].includes(characterUi.appearanceCategory)
      ? renderCatPortrait(height, appearance, characterUi.appearanceCategory)
      : portrait(catPreset, height, hair, color, skin, glasses, glassesColor, hat, hatColor, outfit, cinderella, maid, witch, appearance),
  }) : '';
  const unchanged = selected === data.preset && background === normalizeCharacterBackground(data.characterBackground)
    && (selected !== 'scientist' || (hair === normalizeDoctorHair(data.doctorHair)
      && color === normalizeDoctorHairColor(data.doctorHairColor) && skin === normalizeDoctorSkin(data.doctorSkin)
      && glasses === normalizeDoctorGlasses(data.doctorGlasses) && glassesColor === normalizeGlassesColor(data.doctorGlassesColor)
      && hat === normalizeDoctorHat(data.doctorHat) && hatColor === normalizeHatColor(data.doctorHatColor)
      && outfit === normalizeDoctorOutfit(data.doctorOutfit)));
  const en = language === 'en';
  const hasSidePreview = selected === 'scientist' || selected === cinderellaPreset || selected === maidPreset || selected === witchPreset || selected === catPreset;
  return panel(en ? 'Character wardrobe' : 'Tủ đồ nhân vật', `<div class="stage" id="preview" style="background-color:${backgroundColor}">${previewPortrait(preset.id, 270)}${renderElementBadge(preset.id, language)}</div>
    <h3 id="preview-name">${preset.name}</h3><p class="muted">${en ? 'Choose a complete character to preview.' : 'Chọn một bộ nhân vật hoàn chỉnh để xem thử.'}</p>
    ${renderCharacterPresetChoices({ presets, selected, saving, portrait: previewPortrait, language })}
    <div id="wardrobe-appearance" tabindex="-1" ${hasSidePreview ? 'class="wardrobe-appearance-layout"' : ''}>
    ${hasSidePreview ? `<div class="wardrobe-preview-column"><div class="wardrobe-appearance-preview stage" id="wardrobe-appearance-preview" style="background-color:${backgroundColor}">${previewPortrait(preset.id, 220)}${renderElementBadge(preset.id, language)}</div></div>` : ''}
    <div class="wardrobe-appearance-options">
    ${cinderellaPanel ? '<div data-cinderella-panel>' + cinderellaPanel + '</div>' : ''}
    ${maidPanel ? '<div data-maid-panel>' + maidPanel + '</div>' : ''}
    ${witchPanel}
    ${catPanel}
    <div data-appearance-panel="hair" ${characterUi.appearanceCategory === 'hair' ? '' : 'hidden'}>${selected === 'scientist' ? renderDoctorHairChoices({ selectedHair: hair, hairColor: color, saving, language, portrait: previewPortrait }) : ''}</div>
    <div data-appearance-panel="skin" ${characterUi.appearanceCategory === 'skin' ? '' : 'hidden'}>${selected === 'scientist' ? renderDoctorSkinChoices({ selectedSkin: skin, saving, language }) : ''}</div>
    <div data-appearance-panel="glasses" ${characterUi.appearanceCategory === 'glasses' ? '' : 'hidden'}>${selected === 'scientist' ? renderDoctorGlassesChoices({ selectedGlasses: glasses, glassesColor, saving, language, portrait: glassesId => portrait('scientist', 140, hair, color, skin, glassesId, glassesColor, hat, hatColor, outfit) }) : ''}</div>
    <div data-appearance-panel="hat" ${characterUi.appearanceCategory === 'hat' ? '' : 'hidden'}>${selected === 'scientist' ? renderDoctorHatChoices({ selectedHat: hat, hatColor, saving, language, portrait: hatId => portrait('scientist', 140, hair, color, skin, glasses, glassesColor, hatId, hatColor, outfit) }) : ''}</div>
    <div data-appearance-panel="background" ${characterUi.appearanceCategory === 'background' ? '' : 'hidden'}>${renderCharacterBackgroundChoices({ selectedBackground: background, saving, language })}</div>
    <div data-appearance-panel="outfit" ${characterUi.appearanceCategory === 'outfit' ? '' : 'hidden'}>${selected === 'scientist' ? renderDoctorOutfitChoices({ selectedOutfit: outfit, saving, language }) : ''}</div>
    </div>
    </div>
    <div class="actions"><button id="save-preset" ${saving || (session && unchanged && cinderellaUnchanged && maidUnchanged && witchUnchanged && catUnchanged) ? 'disabled' : ''}>${saving ? (en ? 'Saving…' : 'Đang lưu…') : session ? (en ? 'Save character' : 'Lưu nhân vật') : (en ? 'Sign in to save character' : 'Đăng nhập để lưu nhân vật')}</button>
    <span class="muted">${session ? (en ? 'Save to your LifeQuest account' : 'Lưu theo tài khoản LifeQuest') : (en ? 'Sign in to save your selection to your LifeQuest account.' : 'Đăng nhập để lưu lựa chọn vào tài khoản LifeQuest.')}</span></div>`);
}
