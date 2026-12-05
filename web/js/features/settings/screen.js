import { el, Screen, ScreenHeader, Panel, Button, InlineFeedback } from '../../ui/index.js';
import { mountLanguagePicker } from '../../ui/language-picker.js';
import { errorMessage } from '../../i18n/index.js';
import { shopIcons } from '../shop/icons.js';

export function mountScreen(container, context) {
  const { t } = context.i18n;
  const heading = el('div');
  const language = el('div');
  const creditsLabel = el('summary');
  const iconCredits = el('details', {}, [creditsLabel, el('ul', {}, Object.values(shopIcons).map(([id, name, author]) =>
    el('li', {}, el('a', { href: `https://www.flaticon.com/free-icon/${name}_${id}`, target: '_blank',
      rel: 'noopener noreferrer', text: `${author} · Flaticon (${name})` }))))]);
  const feedback = InlineFeedback({ message: null });
  let busy = false;
  const signOut = Button({ label: '', tone: 'secondary', onPress: async () => {
    if (busy) return;
    busy = true; update();
    try { await context.commands.signOut(); }
    catch (error) {
      if (!context.signal.aborted) { feedback.textContent = errorMessage(error); feedback.hidden = false; feedback.classList.add('feedback--danger'); }
    } finally { busy = false; if (!context.signal.aborted) update(); }
  } });
  const back = Button({ label: '', tone: 'secondary', onPress: () => context.router.back('/') });
  const update = () => {
    heading.replaceChildren(ScreenHeader({ eyebrow: t('navigation.settings'), title: t('settings.title'), subtitle: t('settings.subtitle') }));
    signOut.textContent = t(busy ? 'auth.working' : 'auth.signOut'); signOut.disabled = busy;
    back.textContent = t('onboarding.back'); back.disabled = busy;
    creditsLabel.textContent = context.i18n.getLanguage() === 'vi' ? 'Nguồn biểu tượng Cửa hàng' : 'Shop icon credits';
  };
  container.append(Screen({ width: 'form', children: [heading, Panel({ children: [language, feedback] }), iconCredits, signOut, back] }));
  const offPicker = mountLanguagePicker(language, context, { onChanged: (language) => {
    feedback.classList.remove('feedback--danger'); feedback.textContent = t('notifications.languageChanged', { language: t(language === 'vi' ? 'settings.vietnamese' : 'settings.english') }); feedback.hidden = false;
  } });
  const offLanguage = context.i18n.subscribeLanguage(update); update();
  return () => { offPicker(); offLanguage(); };
}
