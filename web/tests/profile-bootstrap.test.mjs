import assert from 'node:assert/strict';
import test from 'node:test';
import { createGameRuntime } from '../js/game/runtime.js';

function restoredSession() {
  let authListener;
  let blocked = true;
  let watchers = 0;
  let disposed = false;
  const user = { uid: 'profile-test', email: 'profile@example.test' };
  const sdk = {
    app: { initializeApp: () => ({}), deleteApp: async () => { disposed = true; } },
    auth: {
      initializeAuth: () => ({}),
      onAuthStateChanged: (_auth, listen) => {
        authListener = listen;
        queueMicrotask(() => authListener(user));
        return () => {};
      },
      signOut: async () => authListener(null),
    },
    firestore: {
      initializeFirestore: () => ({}),
      memoryLocalCache: () => ({}),
      terminate: async () => {},
      doc: () => ({}),
      getDocFromServer: async () => {
        if (blocked) throw Object.assign(new Error('Missing permissions'), { code: 'permission-denied' });
        return { exists: () => false };
      },
      onSnapshot: () => { watchers++; return () => { watchers--; }; },
    },
  };
  return {
    runtime: createGameRuntime({ sdkLoader: async () => sdk }),
    unblock: () => { blocked = false; },
    watchers: () => watchers,
    disposed: () => disposed,
  };
}

test('a restored Firebase session can retry loading its Firestore profile', async () => {
  const setup = restoredSession();
  const { runtime } = setup;
  await runtime.bootstrapGame();
  assert.equal(runtime.store.getState().status, 'error');
  assert.equal(runtime.store.getState().bootstrapError.code, 'permission_denied');
  assert.equal(runtime.store.getState().user.uid, 'profile-test');
  assert.equal(setup.disposed(), false);
  await assert.rejects(runtime.refreshGame(), { code: 'permission_denied' });

  setup.unblock();
  await runtime.refreshGame();
  assert.equal(runtime.store.getState().status, 'onboarding');
  assert.equal(runtime.store.getState().bootstrapError, null);
  assert.equal(setup.watchers(), 1);
  await runtime.refreshGame();
  assert.equal(setup.watchers(), 1);
  runtime.disposeGame();
});

test('a user can sign out directly from the profile error screen', async () => {
  const { runtime } = restoredSession();
  await runtime.bootstrapGame();
  assert.equal(runtime.store.getState().status, 'error');
  await runtime.auth.signOut();
  assert.equal(runtime.store.getState().status, 'signedOut');
  assert.equal(runtime.store.getState().user, null);
  runtime.disposeGame();
});
