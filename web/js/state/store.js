function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
}

function initialState(language = 'en') {
  return { status: 'initializing', user: null, language, game: null, pendingCommands: [],
    bootstrapError: null, notices: [], campaignSession: { battle: null, lastRewards: null } };
}

// Runtime-only writer; screens import only the four public functions below.
export function createStore() {
  let state = freeze(initialState());
  const listeners = new Set();
  return {
    getState: () => state,
    getSnapshot: () => state.game,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    update(patch) {
      state = freeze({ ...state, ...patch });
      for (const listener of [...listeners]) {
        try { listener(state); } catch (error) { globalThis.reportError?.(error); }
      }
    },
    reset(language) { this.update(initialState(language)); },
    dismissNotice(id) { this.update({ notices: state.notices.filter(notice => notice.id !== id) }); },
  };
}

export const runtimeStore = createStore();
export const getState = () => runtimeStore.getState();
export const getSnapshot = () => runtimeStore.getSnapshot();
export const subscribe = listener => runtimeStore.subscribe(listener);
export const dismissNotice = id => runtimeStore.dismissNotice(id);
