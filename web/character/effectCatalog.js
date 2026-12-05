export const effectPrice = Object.freeze({ gold: 1500, ruby: 70 });

export const characterEffects = [
  { id: 'snowfall', vi: 'Tuyết rơi', en: 'Snowfall', icon: '❄', particles: ['❄', '❅', '·'] },
  { id: 'cherry-blossom', vi: 'Hoa anh đào rơi', en: 'Falling Cherry Blossoms', icon: '🌸', particles: ['🌸', '❀', '✿'] },
  { id: 'fireflies', vi: 'Ánh sao lấp lánh', en: 'Twinkling Starlight', icon: '✦', particles: ['✦', '·', '✧'] },
  { id: 'autumn-leaves', vi: 'Lá thu rơi', en: 'Falling Autumn Leaves', icon: '🍁', particles: ['🍁', '🍂', '🍁'] },
];

export function findCharacterEffect(id) {
  return characterEffects.find(effect => effect.id === id);
}
