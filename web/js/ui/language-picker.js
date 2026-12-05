import { el } from './dom.js';
import { t, errorMessage } from '../i18n/index.js';

/** Update labels in place, so switching language never drops form values/focus. */
export function mountLanguagePicker(container, context, { onChanged } = {}) {
  const label = el('p', { className: 'text text--label' });
  const feedback = el('p', { className: 'text text--caption', role: 'alert', hidden: true, style: { color: 'var(--color-danger)' } });
  const group = el('div', { className: 'row', role: 'group' });
  let pending = false;
  const buttons = ['en', 'vi'].map((language) => {
    const button = el('button', { type: 'button', className: 'choice', 'aria-pressed': 'false' });
    button.addEventListener('click', async () => {
      if (pending || context.stores.getState().language === language) return;
      pending = true; feedback.hidden = true; update();
      try {
        await context.commands.setAppLanguage(language);
        if (!context.signal.aborted) onChanged?.(language);
      } catch (error) {
        if (!context.signal.aborted) { feedback.textContent = errorMessage(error); feedback.hidden = false; }
      } finally { pending = false; if (!context.signal.aborted) update(); }
    }, { signal: context.signal });
    group.append(button);
    return { button, language };
  });
  const update = () => {
    label.textContent = t('settings.language'); group.setAttribute('aria-label', t('settings.language'));
    for (const { button, language } of buttons) {
      button.textContent = t(language === 'en' ? 'settings.english' : 'settings.vietnamese');
      button.setAttribute('aria-pressed', String(context.stores.getState().language === language));
      button.disabled = pending;
    }
  };
  const node = el('div', { className: 'language-picker' }, [label, group, feedback]);
  container.append(node); update();
  const offStore = context.stores.subscribe(update);
  const offLanguage = context.i18n.subscribeLanguage(update);
  const dispose = () => { offStore(); offLanguage(); };
  context.signal.addEventListener('abort', dispose, { once: true });
  return dispose;
}
