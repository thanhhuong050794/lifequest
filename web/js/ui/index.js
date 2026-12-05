import { el, append } from './dom.js';
import { renderPresetFace } from '../../character/PresetPortrait.js';
import { characterBackgroundColor, normalizeCharacterBackground } from '../../character/CharacterBackground.js';
import { findCharacterEffect } from '../../character/effectCatalog.js';
import { showCharacterEffect } from './characterEffect.js';
import { findChristmasFrame, renderChristmasFrame } from '../../character/christmasCollection.js';
import { availableAppearance } from '../../character/appearanceSave.js';
import { equippedAvatarFrame } from '../domain/catalog/avatarFrames.js';
export { el, append, watch, formatNumber } from './dom.js';

export function AppText({ text = '', variant = 'body', color, tag = 'p', className = '' } = {}) {
  return el(tag, { className: `text text--${variant} ${className}`, text, style: color ? { color } : {} });
}
export function Icon({ name = 'ellipse-outline', size = 20, label } = {}) {
  const safeName = /^[a-z][a-z-]*$/.test(name) ? name : 'ellipse-outline';
  const url = new URL(`../../assets/icons/${safeName}.svg`, import.meta.url).href;
  return el('span', { className: 'icon', role: label ? 'img' : null, 'aria-label': label,
    'aria-hidden': label ? null : 'true', style: { display: 'inline-block', flexShrink: '0', width: `${size}px`, height: `${size}px`, backgroundColor: 'currentColor', mask: `url("${url}") center / contain no-repeat`, webkitMask: `url("${url}") center / contain no-repeat` } });
}
export function Button({ label, onPress, tone = 'primary', disabled = false, type = 'button' }) {
  return el('button', { className: `button button--${tone}`, type, disabled, text: label, on: onPress ? { click: onPress } : {} });
}
export function Panel({ children = [], className = '' } = {}) {
  return el('section', { className: `panel ${className}` }, [el('span', { className: 'panel__corners', 'aria-hidden': 'true' }), children]);
}
export function Screen({ children = [], width = 'page', scroll = true } = {}) {
  return el('div', { className: `screen screen--${width}`, 'data-scroll': String(scroll) }, children);
}
export function ResponsiveColumns({ main, aside }) {
  return el('div', { className: 'responsive-columns' }, [el('div', { className: 'responsive-columns__main' }, main), aside ? el('aside', { className: 'responsive-columns__aside' }, aside) : null]);
}
export function ScreenHeader({ eyebrow, title, subtitle }) {
  return el('header', { className: 'screen-header' }, [eyebrow ? AppText({ text: eyebrow, variant: 'label' }) : null,
    AppText({ text: title, variant: 'title', tag: 'h1' }), subtitle ? AppText({ text: subtitle, variant: 'subtitle' }) : null,
    el('div', { className: 'screen-header__rule', 'aria-hidden': 'true' })]);
}
export function DestinationHeader({ eyebrow, title, subtitle, settingsLabel = 'Settings', router }) {
  return el('div', { className: 'destination-header' }, [ScreenHeader({ eyebrow, title, subtitle }),
    el('a', { className: 'icon-button destination-header__settings', href: router?.href('/settings') ?? '#/settings', 'aria-label': settingsLabel }, Icon({ name: 'settings-outline' }))]);
}
export function SectionHeader({ title, aside }) {
  return el('div', { className: 'section-header' }, [AppText({ text: title, variant: 'label', tag: 'h2' }), aside != null ? AppText({ text: aside, variant: 'caption' }) : null]);
}
let fieldId = 0;
export function TextField({ label, value = '', onChangeText, placeholder = '', error = null, type = 'text', multiline = false, autocomplete, required = false, name, minLength, maxLength } = {}) {
  const id = `field-${++fieldId}`;
  const input = el(multiline ? 'textarea' : 'input', { id, type: multiline ? null : type, value, placeholder,
    className: 'field__input', autocomplete, required, name, minLength, maxLength,
    'aria-invalid': error ? 'true' : null, 'aria-describedby': `${id}-error`, on: { input: (event) => onChangeText?.(event.target.value) } });
  const feedback = AppText({ text: error ?? '', variant: 'caption', color: 'var(--color-danger)' });
  feedback.id = `${id}-error`; feedback.hidden = !error;
  const field = el('div', { className: 'field' }, [el('label', { htmlFor: id, className: 'text text--label', text: label }), input, feedback]);
  field.input = input;
  field.setError = (message) => { feedback.textContent = message ?? ''; feedback.hidden = !message; input.setAttribute('aria-invalid', String(Boolean(message))); };
  return field;
}
export function Badge({ label, color }) { return el('span', { className: 'badge', text: label, style: color ? { '--badge-color': color } : {} }); }
export function ProgressBar({ value, max, fill, label }) {
  const ratio = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  return el('div', { className: 'progress-bar', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': Math.max(0, max), 'aria-valuenow': Math.max(0, Math.min(value, max)) },
    el('div', { className: 'progress-bar__fill', style: { width: `${ratio * 100}%`, '--progress-fill': fill ?? 'var(--color-gold)' } }));
}
export function Metric({ label, value }) { return el('div', { className: 'stack', style: { gap: '4px' } }, [AppText({ text: label, variant: 'caption' }), AppText({ text: value, variant: 'stat' })]); }
export function StatRow({ label, value, detail }) {
  return el('div', { className: 'stat-row' }, [AppText({ text: label, variant: 'caption' }), el('div', { className: 'stat-row__values' }, [AppText({ text: value, variant: 'heading' }), detail ? AppText({ text: detail, variant: 'caption' }) : null])]);
}
export function EmptyState({ icon = 'ellipse-outline', title, message }) {
  return el('div', { className: 'empty-state' }, [Icon({ name: icon, size: 28 }), AppText({ text: title, variant: 'heading', tag: 'h2' }), AppText({ text: message, variant: 'caption' })]);
}
export function InlineFeedback({ message, tone = 'success' }) {
  return el('p', { className: `text text--caption feedback feedback--${tone}`, role: tone === 'danger' ? 'alert' : 'status', hidden: !message, text: message ?? '' });
}
export function BootMessage({ title, message, retryLabel, onRetry, secondaryLabel, onSecondary }) {
  return el('div', { className: 'boot' }, el('div', { className: 'stack boot__message', role: 'status' }, [AppText({ text: 'LifeQuest', variant: 'label' }),
    AppText({ text: title, variant: 'title', tag: 'h1' }), AppText({ text: message }),
    onRetry ? Button({ label: retryLabel, onPress: onRetry }) : null,
    onSecondary ? Button({ label: secondaryLabel, onPress: onSecondary, tone: 'secondary' }) : null]));
}
const avatarIcons = { crest: 'ribbon', wolf: 'paw', raven: 'eye', flame: 'flame', moon: 'moon', stag: 'leaf' };
export function Monogram({ name = '' }) { return el('span', { className: 'character-mark text text--stat', text: [...name.trim()][0]?.toLocaleUpperCase() ?? 'L', 'aria-hidden': 'true' }); }
export function ProfileAvatar({ character, settings }) {
  return CharacterMark({
    name: character.name,
    avatarId: character.avatarId,
    characterAppearance: settings?.characterAppearance ? availableAppearance(settings) : undefined,
    frame: equippedAvatarFrame(settings),
  });
}

export function CharacterMark(options) {
  const appearance = options.characterAppearance;
  const christmas = findChristmasFrame(appearance?.preset, appearance?.christmasFrameId);
  const avatar = christmas ? el('span', {
    className: 'christmas-avatar-frame', 'aria-hidden': 'true',
  }, [
    renderCharacterMark({ ...options, frame: null }),
    el('span', { className: 'christmas-avatar-frame__art', innerHTML: renderChristmasFrame(christmas) }),
  ]) : renderCharacterMark(options);
  const effect = findCharacterEffect(options.characterAppearance?.effectId);
  return effect ? showCharacterEffect(el('span', { className: 'character-effect-avatar' }, avatar), effect) : avatar;
}

function renderCharacterMark({ name, avatarId, characterAppearance, frame }) {
  if (frame) {
    return el('span', {
      className: `avatar-frame avatar-frame--${frame.tier} avatar-frame--${frame.preset}${frame.atlasPosition ? ' avatar-frame--atlas' : ''}`,
      style: frame.atlasPosition ? {
        '--frame-atlas-position': frame.atlasPosition,
        '--frame-atlas-height': frame.atlasHeight,
      } : {},
      'aria-hidden': 'true',
    }, [
      renderCharacterMark({ name, avatarId, characterAppearance }),
      el('span', { className: 'avatar-frame__art' }),
    ]);
  }
  if (characterAppearance?.preset) {
    const background = normalizeCharacterBackground(characterAppearance.characterBackground);
    return el('span', { className: 'character-mark character-mark--portrait', 'aria-hidden': 'true',
      style: background === 'original' ? {} : { backgroundColor: characterBackgroundColor(background) },
      innerHTML: renderPresetFace(characterAppearance) });
  }
  return avatarIcons[avatarId] ? el('span', { className: 'character-mark', 'aria-hidden': 'true' }, Icon({ name: avatarIcons[avatarId], size: 28 })) : Monogram({ name });
}
export function CoinMark() { return el('span', { className: 'coin-mark', text: 'G', 'aria-hidden': 'true' }); }
export function Rule() { return el('div', { className: 'rule', 'aria-hidden': 'true' }, Icon({ name: 'diamond', size: 8 })); }
export function SoftFade({ children, rise = 0 }) { return el('div', { className: 'soft-fade', style: { '--rise': `${rise}px` } }, children); }
