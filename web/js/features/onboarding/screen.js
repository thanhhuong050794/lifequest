import { el, AppText, Screen, Panel, Button, TextField, CharacterMark, Icon, InlineFeedback } from '../../ui/index.js';
import { mountLanguagePicker } from '../../ui/language-picker.js';
import { errorMessage } from '../../i18n/index.js';

const STEPS = ['welcome', 'identity', 'class', 'confirm'];
const CLASS_ICONS = { warrior: 'shield', mage: 'book', assassin: 'flash', ranger: 'compass' };
const AVATAR_ICONS = { crest: 'ribbon', wolf: 'paw', raven: 'eye', flame: 'flame', moon: 'moon', stag: 'leaf' };

export function mountScreen(container, context) {
  const { t } = context.i18n;
  let step = 0, avatarId = null, classId = null, busy = false, name = '';
  let offPicker = () => {};
  let validateCharacterName, classes, avatarIds, primaryBonus;
  const host = Screen({ width: 'form' }); container.append(host);
  // The real runtime always uses Agent 1's domain exports. Fixture metadata is explicit.
  const domainReady = context.fixtureDomain ? Promise.resolve(context.fixtureDomain) : Promise.all([
    import('../../domain/services/characterService.js'), import('../../domain/catalog/classes.js'),
    import('../../domain/types.js'), import('../../domain/rules.js'),
  ]).then(([service, catalog, types, rules]) => ({ validateCharacterName: service.validateCharacterName, classes: catalog.CHARACTER_CLASSES, avatarIds: types.AVATAR_IDS, primaryBonus: rules.CLASS_PRIMARY_STAT_BONUS }));

  const error = InlineFeedback({ message: null, tone: 'danger' });
  function showError(message) { error.textContent = message; error.hidden = false; }
  function render({ focus = false } = {}) {
    if (!classes || context.signal.aborted) return;
    offPicker();
    const progress = el('ol', { className: 'onboarding-steps', 'aria-label': t('onboarding.confirmTitle') }, STEPS.map((key, index) =>
      el('li', { className: `text text--label ${index < step ? 'is-done' : ''}`, 'aria-current': index === step ? 'step' : null, text: t(`onboarding.steps.${key}`) })));
    const children = [];
    let pickerHost;
    if (step === 0) {
      pickerHost = el('div');
      children.push(AppText({ text: t('onboarding.welcomeTitle'), variant: 'title', tag: 'h1' }), AppText({ text: t('onboarding.welcomeBody') }), pickerHost);
    } else if (step === 1) {
      const field = TextField({ label: t('onboarding.nameLabel'), value: name, placeholder: t('onboarding.namePlaceholder'), autocomplete: 'nickname', onChangeText: (value) => { name = value; error.hidden = true; preview.replaceChildren(CharacterMark({ name, avatarId }), AppText({ text: name.trim() || t('onboarding.namePlaceholder'), variant: 'heading' })); } });
      const preview = el('div', { className: 'row' }, [CharacterMark({ name, avatarId }), AppText({ text: name.trim() || t('onboarding.namePlaceholder'), variant: 'heading' })]);
      const choices = el('div', { className: 'row', role: 'group', 'aria-label': t('onboarding.avatarLabel') });
      for (const id of avatarIds) {
        const choice = el('button', { className: 'choice avatar-choice', type: 'button', 'aria-pressed': String(avatarId === id) }, [Icon({ name: AVATAR_ICONS[id], size: 22 }), AppText({ text: t(`avatars.${id}`), variant: 'caption' })]);
        choice.addEventListener('click', () => {
          avatarId = id; error.hidden = true;
          for (const button of choices.children) button.setAttribute('aria-pressed', String(button === choice));
          preview.replaceChildren(CharacterMark({ name, avatarId }), AppText({ text: name.trim() || t('onboarding.namePlaceholder'), variant: 'heading' }));
        }, { signal: context.signal });
        choices.append(choice);
      }
      children.push(AppText({ text: t('onboarding.identityTitle'), variant: 'title', tag: 'h1' }), AppText({ text: t('onboarding.identityBody') }), field,
        AppText({ text: t('onboarding.avatarLabel'), variant: 'label' }), choices, AppText({ text: t('onboarding.preview'), variant: 'label' }), preview);
    } else if (step === 2) {
      const choices = el('div', { className: 'class-choices', role: 'group', 'aria-label': t('onboarding.classTitle') });
      for (const entry of classes) {
        const choice = el('button', { className: 'choice class-choice', type: 'button', 'aria-pressed': String(classId === entry.id) }, [
          Icon({ name: CLASS_ICONS[entry.id], size: 22 }), AppText({ text: t(`classes.${entry.id}.name`), variant: 'heading' }),
          AppText({ text: t(`classes.${entry.id}.description`), variant: 'caption' }),
          AppText({ text: `${t('onboarding.primary')}: ${entry.primaryStats.map((stat) => t(`stats.abbr.${stat}`)).join(' · ')}`, variant: 'caption' }),
          AppText({ text: t('onboarding.bonus', { value: primaryBonus }), variant: 'caption' }),
          AppText({ text: `${t('onboarding.startingSkill')}: ${t(`classes.${entry.id}.skillName`)}`, variant: 'caption' })]);
        choice.addEventListener('click', () => { classId = entry.id; error.hidden = true; for (const button of choices.children) button.setAttribute('aria-pressed', String(button === choice)); }, { signal: context.signal });
        choices.append(choice);
      }
      children.push(AppText({ text: t('onboarding.classTitle'), variant: 'title', tag: 'h1' }), AppText({ text: t('onboarding.classBody') }), choices);
    } else {
      children.push(AppText({ text: t('onboarding.confirmTitle'), variant: 'title', tag: 'h1' }), AppText({ text: t('onboarding.confirmBody') }),
        el('div', { className: 'row' }, [CharacterMark({ name, avatarId }), el('div', { className: 'stack' }, [AppText({ text: name.trim(), variant: 'heading' }),
          AppText({ text: t(`classes.${classId}.name`), variant: 'caption' }), AppText({ text: t(`avatars.${avatarId}`), variant: 'caption' }),
          AppText({ text: `${t(`classes.${classId}.skillName`)} — ${t(`classes.${classId}.skillDescription`)}`, variant: 'caption' })])]));
    }
    const next = Button({ label: t(busy ? 'onboarding.creating' : step === 3 ? 'onboarding.create' : 'onboarding.continue'), disabled: busy, onPress: async () => {
      if (busy) return;
      error.hidden = true;
      if (step === 1) {
        const code = validateCharacterName(name);
        if (code) { showError(t(`validation.${code}`)); return; }
        if (!avatarId) { showError(t('validation.avatarRequired')); return; }
      }
      if (step === 2 && !classId) { showError(t('validation.classRequired')); return; }
      if (step < 3) { step += 1; render({ focus: true }); return; }
      busy = true; render();
      try { await context.commands.createCharacter({ name, classId, avatarId }); if (!context.signal.aborted) context.router.navigate('/', { replace: true }); }
      catch (caught) { if (!context.signal.aborted) showError(errorMessage(caught)); }
      finally { busy = false; if (!context.signal.aborted) render(); }
    } });
    const actions = el('div', { className: 'row' }, [step ? Button({ label: t('onboarding.back'), tone: 'secondary', disabled: busy, onPress: () => { step -= 1; error.hidden = true; render({ focus: true }); } }) : null, next]);
    host.replaceChildren(progress, Panel({ children: [...children, error] }), actions);
    if (pickerHost) offPicker = mountLanguagePicker(pickerHost, context);
    if (focus) { const heading = host.querySelector('h1'); heading.tabIndex = -1; heading.focus(); }
  }
  const offLanguage = context.i18n.subscribeLanguage(() => {
    const input = host.querySelector('input');
    const selection = input && document.activeElement === input ? [input.selectionStart, input.selectionEnd] : null;
    render();
    if (selection) { const next = host.querySelector('input'); next.focus(); next.setSelectionRange(...selection); }
  });
  host.append(AppText({ text: t('web.loading') }));
  domainReady.then((domain) => {
    ({ validateCharacterName, classes, avatarIds, primaryBonus } = domain);
    render();
  }).catch(() => { if (!context.signal.aborted) host.replaceChildren(InlineFeedback({ message: t('notifications.saveFailed'), tone: 'danger' })); });
  return () => { offPicker(); offLanguage(); };
}
