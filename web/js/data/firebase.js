const SDK_VERSION = '12.6.0';

export async function loadFirebaseSdk() {
  const base = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;
  const [app, auth, firestore] = await Promise.all([
    import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`),
  ]);
  return { app, auth, firestore };
}

export async function createFirebaseConnection(options, sdkLoader = loadFirebaseSdk) {
  const sdk = await sdkLoader();
  // Auth's persistence key includes the app name. It must survive browser reloads.
  const appName = typeof window === 'undefined' ? `lifequest-${crypto.randomUUID()}` : 'lifequest-web';
  const app = sdk.app.initializeApp(options.firebaseConfig, appName);
  const auth = sdk.auth.initializeAuth(app, {
    persistence: typeof window === 'undefined'
      ? sdk.auth.inMemoryPersistence : sdk.auth.browserLocalPersistence,
  });
  // Memory cache: game commands never enqueue optimistic/offline save writes.
  const db = sdk.firestore.initializeFirestore(app, { localCache: sdk.firestore.memoryLocalCache() });
  if (options.emulators) {
    sdk.auth.connectAuthEmulator(auth, options.emulators.authUrl, { disableWarnings: true });
    sdk.firestore.connectFirestoreEmulator(db, options.emulators.firestoreHost,
      options.emulators.firestorePort);
  }
  return { sdk, app, auth, db,
    async dispose() { await sdk.firestore.terminate(db); await sdk.app.deleteApp(app); } };
}
