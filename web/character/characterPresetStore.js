// Plain JavaScript state for the Character screen.
export const characterUi = { selectedItem: null, avatarId: null, appearanceCategory: 'hair', doctorHair: null, doctorHairColor: null, doctorSkin: null, doctorGlasses: null, doctorGlassesColor: null, doctorHat: null, doctorHatColor: null, characterBackground: null, doctorOutfit: null, spend: {} };

export function publishCharacterPreset(data, presetId, savedAccountId, currentAccountId, doctorHair = 'original', doctorHairColor = '#c4ed96', doctorSkin = 'original', doctorGlasses = 'none', doctorGlassesColor = '#314b63', doctorHat = 'medical', doctorHatColor = '#58bfdf', characterBackground = 'original', doctorOutfit = 'original') {
  if (savedAccountId !== currentAccountId) return false;
  data.preset = presetId;
  data.doctorHair = doctorHair;
  data.doctorHairColor = doctorHairColor;
  data.doctorSkin = doctorSkin;
  data.doctorGlasses = doctorGlasses;
  data.doctorGlassesColor = doctorGlassesColor;
  data.doctorHat = doctorHat;
  data.doctorHatColor = doctorHatColor;
  data.characterBackground = characterBackground;
  data.doctorOutfit = doctorOutfit;
  return true;
}
