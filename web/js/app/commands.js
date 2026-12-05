/** UI adapters keep auth-only operations outside the game command namespace. */
export function connectCommands(runtime, stores) {
  const authenticate = async (operation, input) => {
    const preferredLanguage = stores.getState().language;
    const result = await runtime.auth[operation](input);
    const state = stores.getState();
    // Auth may reset session state to the device language. A new save should keep
    // the language chosen on Auth; existing saves retain their own preference.
    if (state.status === 'onboarding' && state.language !== preferredLanguage) {
      await runtime.commands.setAppLanguage(preferredLanguage);
    }
    return result;
  };
  return { ...runtime.commands, signIn: (input) => authenticate('signIn', input),
    register: (input) => authenticate('register', input), signOut: () => runtime.auth.signOut() };
}
