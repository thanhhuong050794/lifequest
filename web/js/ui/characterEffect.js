import { el } from './dom.js';

export function showCharacterEffect(stage, effect, particleCount = 12) {
  if (!effect) return stage;
  stage.classList.add('character-effect-stage', `character-effect-stage--${effect.id}`);
  const particles = Array.from({ length: particleCount }, (_, index) => el('span', {
    className: 'character-effect__particle',
    text: effect.particles[index % effect.particles.length],
    style: {
      '--lane': `${6 + (index * 37) % 87}%`,
      '--delay': `${-index * .58}s`,
      '--drift': `${index % 2 ? 28 : -18}px`,
    },
  }));
  stage.append(el('span', { className: 'character-effect', 'aria-hidden': 'true' }, particles));
  return stage;
}
