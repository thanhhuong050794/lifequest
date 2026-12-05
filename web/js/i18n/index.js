import { en } from './en.js';
import { vi } from './vi.js';

export const APP_LANGUAGES = Object.freeze(['en', 'vi']);
export const isAppLanguage = (value) => APP_LANGUAGES.includes(value);
const web = {
  en: { loading: 'Preparing your record…', notFound: 'This path could not be found.', missingScreen: 'This screen is being prepared.', backHome: 'Return to Home', skip: 'Skip to content', fixture: 'Preview · fixture data', configuration: 'The game connection has not been configured.', fixtureOpen: 'Open interface preview', authFailed: 'Sign-in could not be completed. Try again.', weakPassword: 'Use a password of at least 6 characters.', invalidEmail: 'Enter a valid email address.', network: 'The connection failed. Try again.', unavailable: 'This action is not available yet.', menu: 'Main navigation' },
  vi: { loading: 'Đang chuẩn bị hồ sơ…', notFound: 'Không tìm thấy đường dẫn này.', missingScreen: 'Màn hình này đang được chuẩn bị.', backHome: 'Về Trang chủ', skip: 'Chuyển đến nội dung', fixture: 'Bản xem trước · dữ liệu mẫu', configuration: 'Chưa cấu hình kết nối trò chơi.', fixtureOpen: 'Mở bản xem trước giao diện', authFailed: 'Không thể đăng nhập. Vui lòng thử lại.', weakPassword: 'Dùng mật khẩu ít nhất 6 ký tự.', invalidEmail: 'Nhập địa chỉ email hợp lệ.', network: 'Kết nối thất bại. Vui lòng thử lại.', unavailable: 'Thao tác này chưa sẵn sàng.', menu: 'Điều hướng chính' },
};
web.en.profileError = {
  permission_denied: 'You are signed in, but Firestore denied access to your profile.',
  invalid_save: 'Your saved profile has missing or incompatible data.',
  unavailable: 'Could not reach Firestore to load your profile. Try again.',
  offline: 'Could not reach Firestore to load your profile. Try again.',
  not_found: 'The Firestore database or profile resource could not be found.',
};
web.vi.profileError = {
  permission_denied: 'Bạn đã đăng nhập, nhưng Firestore từ chối quyền đọc hồ sơ.',
  invalid_save: 'Dữ liệu hồ sơ đã lưu bị thiếu hoặc không tương thích.',
  unavailable: 'Không kết nối được với Firestore để tải hồ sơ. Vui lòng thử lại.',
  offline: 'Không kết nối được với Firestore để tải hồ sơ. Vui lòng thử lại.',
  not_found: 'Không tìm thấy cơ sở dữ liệu Firestore hoặc tài nguyên hồ sơ.',
};
const resources = { en: { ...en, web: web.en }, vi: { ...vi, web: web.vi } };
let language = globalThis.navigator?.language?.split('-')[0] === 'vi' ? 'vi' : 'en';
const listeners = new Set();
function lookup(lang, key) { return key.split('.').reduce((value, part) => value?.[part], resources[lang]); }
export function t(key, options = {}) {
  const suffix = typeof options.count === 'number' ? `_${new Intl.PluralRules(language).select(options.count)}` : '';
  let value = suffix ? lookup(language, key + suffix) ?? lookup('en', key + suffix) : undefined;
  value ??= lookup(language, key) ?? lookup('en', key) ?? options.defaultValue ?? key;
  if (typeof value !== 'string') return options.defaultValue ?? key;
  return value.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (match, name) => options[name] == null ? match : String(options[name]));
}
export const getLanguage = () => language;
export function applySavedLanguage(next) {
  if (!isAppLanguage(next)) return;
  const changed = next !== language;
  language = next;
  if (globalThis.document) document.documentElement.lang = next;
  if (changed) for (const listener of listeners) listener(next);
}
export function subscribeLanguage(listener) { listeners.add(listener); return () => listeners.delete(listener); }
export const i18n = { t, getLanguage, applySavedLanguage, subscribeLanguage };

export function profileErrorMessage(error, user) {
  const code = error?.code;
  const fallback = user ? 'notifications.saveFailed' : 'web.configuration';
  const message = user ? lookup(language, `web.profileError.${code}`) ?? t(fallback) : t(fallback);
  return typeof code === 'string' && /^[a-z0-9_-]+$/.test(code) ? `${message} (${code})` : message;
}

/** Translate stable command error codes rather than exposing backend messages. */
export function errorMessage(error, fallback = 'notifications.saveFailed') {
  const code = String(error?.code ?? error?.message ?? '').replace(/^auth\//, '');
  const authKeys = { 'email-already-in-use': 'auth.accountExists', account_exists: 'auth.accountExists', 'invalid-email': 'web.invalidEmail', 'weak-password': 'web.weakPassword', 'invalid-credential': 'auth.invalidCredentials', 'wrong-password': 'auth.invalidCredentials', 'user-not-found': 'auth.invalidCredentials', 'network-request-failed': 'web.network', unavailable: 'web.network', save_exists: 'notifications.saveExists' };
  const validation = lookup(language, `validation.${code}`);
  return validation ?? t(authKeys[code] ?? fallback);
}
