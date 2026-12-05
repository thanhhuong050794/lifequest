import { firebaseConfig } from './firebaseConfig.js';
import { AppError } from './errors.js';

export const EMULATOR_CONFIG = Object.freeze({
  firebaseConfig: Object.freeze({ projectId: 'demo-lifequest', apiKey: 'fake-api-key',
    authDomain: 'demo-lifequest.firebaseapp.com' }),
  emulators: Object.freeze({ authUrl: 'http://127.0.0.1:9099', firestoreHost: '127.0.0.1', firestorePort: 8080 }),
});

export function resolveFirebaseOptions(options = {}) {
  const resolved = options.firebaseConfig ? options : options.emulators
    ? { ...EMULATOR_CONFIG, ...options } : { ...options, firebaseConfig };
  if (!resolved.firebaseConfig?.projectId || !resolved.firebaseConfig?.apiKey) {
    throw new AppError('configuration_missing', { retryable: false });
  }
  if (resolved.firebaseConfig.projectId.startsWith('demo-') && !resolved.emulators) {
    throw new AppError('emulator_required');
  }
  return resolved;
}
