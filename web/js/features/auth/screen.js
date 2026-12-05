import { el, AppText, Screen, Panel, Button, TextField, InlineFeedback } from '../../ui/index.js';
import { mountLanguagePicker } from '../../ui/language-picker.js';
import { errorMessage } from '../../i18n/index.js';

export function mountScreen(container, context) {
  const { t } = context.i18n;
  let mode = 'signIn';
  let busy = false;
  const title = AppText({ text: 'LifeQuest', variant: 'display', tag: 'h1' });
  const body = AppText();
  const language = el('div');
  const email = TextField({ label: t('auth.email'), type: 'email', name: 'email', autocomplete: 'email', required: true });
  const password = TextField({ label: t('auth.password'), type: 'password', name: 'password', autocomplete: 'current-password', required: true, minLength: 6 });
  const feedback = InlineFeedback({ message: null, tone: 'danger' });
  const submit = Button({ label: '', type: 'submit' });
  const toggle = Button({ label: '', tone: 'secondary', onPress: () => { mode = mode === 'signIn' ? 'signUp' : 'signIn'; feedback.hidden = true; update(); } });
  const form = el('form', { className: 'stack' }, [language, email, password, feedback, submit, toggle]);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    busy = true; feedback.hidden = true; update();
    try {
      await context.commands[mode === 'signIn' ? 'signIn' : 'register']({ email: email.input.value.trim(), password: password.input.value });
    } catch (error) {
      if (!context.signal.aborted) {
        feedback.textContent = errorMessage(error, 'web.authFailed'); feedback.hidden = false;
        if (['auth/email-already-in-use', 'account_exists'].includes(error?.code)) mode = 'signIn';
      }
    } finally { busy = false; if (!context.signal.aborted) update(); }
  }, { signal: context.signal });
  const update = () => {
    body.textContent = t(mode === 'signIn' ? 'auth.signInBody' : 'auth.signUpBody');
    email.querySelector('label').textContent = t('auth.email'); email.input.placeholder = t('auth.emailPlaceholder');
    password.querySelector('label').textContent = t('auth.password'); password.input.placeholder = t('auth.passwordPlaceholder');
    password.input.autocomplete = mode === 'signIn' ? 'current-password' : 'new-password';
    submit.textContent = t(busy ? 'auth.working' : mode === 'signIn' ? 'auth.signIn' : 'auth.signUp');
    toggle.textContent = t(mode === 'signIn' ? 'auth.needAccount' : 'auth.haveAccount');
    for (const control of [submit, toggle, email.input, password.input]) control.disabled = busy;
    form.setAttribute('aria-busy', String(busy));
  };
  container.append(Screen({ width: 'form', children: [el('div', { className: 'stack' }, [title, body]), Panel({ children: form })] }));
  const offPicker = mountLanguagePicker(language, context);
  const offLanguage = context.i18n.subscribeLanguage(update);
  update();
  return () => { offPicker(); offLanguage(); password.input.value = ''; };
}
