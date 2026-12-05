import { planAppearanceSave } from '../../character/appearanceSave.js';
import { applyShopOrder, assertAllowedOutfit } from '../game/shopOrders.js';
import { cosmeticOwnershipKeys, shopCosmetic } from '../domain/catalog/shopCosmetics.js';
import { chooseRegularAvatarFrame, ownedAvatarFrame } from '../domain/catalog/avatarFrames.js';
import { stampCampaignChapterSave } from '../domain/services/campaignVisa.js';

/** Explicit UI-only fixture. No Firebase, network writes, passwords, or production fallback. */
export function createFixture({ storage = globalThis.sessionStorage, initialLanguage = 'en' } = {}) {
  const storageKey = 'lifequest-ui-fixture-v1';
  let saved;
  try { saved = JSON.parse(storage?.getItem(storageKey) ?? 'null'); } catch { saved = null; }
  const accounts = saved?.accounts ?? {};
  const listeners = new Set();
  let state = { status: 'signedOut', user: null, language: initialLanguage, game: null, pendingCommands: [], bootstrapError: null, notices: [], campaignSession: null };
  if (saved?.uid && accounts[saved.uid]) {
    const account = accounts[saved.uid];
    state = { ...state, user: { uid: saved.uid, email: account.email }, game: account.game, language: account.game?.settings?.language ?? account.language ?? initialLanguage, status: account.game ? 'ready' : 'onboarding' };
  }
  const persist = () => {
    if (state.user) accounts[state.user.uid] = { email: state.user.email, game: state.game, language: state.language };
    try { storage?.setItem(storageKey, JSON.stringify({ uid: state.user?.uid ?? null, accounts })); } catch { /* Preview remains usable when storage is unavailable. */ }
  };
  const publish = (patch) => { const previous = state; state = { ...state, ...patch }; persist(); for (const listener of [...listeners]) listener(state, previous); };
  const stores = { getState: () => state, getSnapshot: () => state.game, subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
    dismissNotice: (id) => publish({ notices: state.notices.filter((notice) => notice.id !== id) }) };
  const validateCharacterName = (raw) => {
    const name = raw.trim();
    return !name ? 'required' : name.length < 2 ? 'too_short' : name.length > 24 ? 'too_long' : !/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(name) ? 'invalid' : null;
  };
  const fixtureDomain = {
    validateCharacterName, primaryBonus: 3,
    classes: [ { id: 'warrior', primaryStats: ['strength', 'vitality'] }, { id: 'mage', primaryStats: ['intelligence', 'wisdom'] }, { id: 'assassin', primaryStats: ['agility', 'strength'] }, { id: 'ranger', primaryStats: ['agility', 'wisdom'] } ],
    avatarIds: ['crest', 'wolf', 'raven', 'flame', 'moon', 'stag'],
  };
  const fail = (code) => { throw Object.assign(new Error(code), { kind: 'fixture', code }); };
  const authenticate = async ({ email, password }, register) => {
    if (!email.includes('@') || password.length < 6) fail('auth/invalid-credential');
    const uid = `fixture:${email.trim().toLowerCase()}`;
    if (register && accounts[uid]) fail('auth/email-already-in-use');
    const account = accounts[uid] ?? { email, game: null, language: state.language };
    publish({ user: { uid, email: account.email }, game: account.game, language: account.language, status: account.game ? 'ready' : 'onboarding', notices: [], campaignSession: null });
  };
  const auth = { register: (input) => authenticate(input, true), signIn: (input) => authenticate(input, false), signOut: async () => { persist(); publish({ status: 'signedOut', user: null, game: null, notices: [], campaignSession: null }); } };
  const shopCommand = (name, args) => {
    if (!state.game) fail('save_missing');
    const game = structuredClone(state.game);
    const now = new Date();
    const result = applyShopOrder(game, name, args, { now, timestamp: now.toISOString() });
    game.revision++;
    publish({ game });
    return result;
  };
  const purchaseCosmetic = async (category, cosmeticId, currency) => {
    if (!state.game) fail('save_missing');
    const cosmetic = shopCosmetic(category, cosmeticId);
    if (!cosmetic || !['gold', 'ruby'].includes(currency)) fail('shop_item_not_found');
    const game = structuredClone(state.game);
    const key = cosmeticOwnershipKeys[category];
    const owned = game.settings[key] ?? [];
    if (owned.includes(cosmeticId)) fail('shop_already_owned');
    const price = cosmetic.price[currency];
    if (currency === 'gold') {
      if (game.player.gold < price) fail('shop_gold_short');
      game.player.gold -= price;
    } else {
      const wardrobe = { ruby: 0, owned: [], plans: {}, ...(game.settings.wardrobeShop ?? {}) };
      if (wardrobe.ruby < price) fail('shop_ruby_short');
      wardrobe.ruby -= price;
      game.settings.wardrobeShop = wardrobe;
    }
    game.settings[key] = [...owned, cosmeticId];
    if (category === 'frame') chooseRegularAvatarFrame(game.settings, cosmeticId);
    game.revision++;
    publish({ game });
    return { category, cosmeticId, price, currency };
  };
  const commands = {
    purchaseOutfit: async (...args) => shopCommand('purchaseOutfit', args),
    purchaseShopCosmetic: purchaseCosmetic,
    stampCampaignChapter: async chapterIndex => {
      if (!state.game) fail('save_missing');
      const stamp = stampCampaignChapterSave(state.game, chapterIndex);
      if (stamp.error) fail(stamp.error);
      publish({ game: { ...state.game, settings: stamp.settings, revision: state.game.revision + 1 } });
      return chapterIndex;
    },
    equipAvatarFrame: async frameId => {
      if (!state.game) fail('save_missing');
      const game = structuredClone(state.game);
      if (frameId !== null && !ownedAvatarFrame(game.settings, frameId)) fail('shop_item_not_found');
      chooseRegularAvatarFrame(game.settings, frameId);
      game.revision++;
      publish({ game });
      return frameId;
    },
    checkoutShop: async (...args) => shopCommand('checkoutShop', args),
    saveCharacterAppearance: async input => {
      if (!state.game) fail('save_missing');
      const game = planAppearanceSave(state.game, input);
      assertAllowedOutfit(game.settings.characterAppearance, game.settings, new Date());
      publish({ game: { ...game, revision: game.revision + 1 } });
      return game.settings.characterAppearance;
    },
    setAppLanguage: async (language) => {
      if (!['en', 'vi'].includes(language)) fail('invalid');
      publish({ language, ...(state.game ? { game: { ...state.game, settings: { ...state.game.settings, language } } } : {}) });
    },
    createCharacter: async ({ name, classId, avatarId }) => {
      if (!state.user) fail('auth/invalid-credential');
      if (state.game) fail('save_exists');
      const code = validateCharacterName(name); if (code) fail(code);
      if (!fixtureDomain.avatarIds.includes(avatarId)) fail('avatarRequired');
      if (!fixtureDomain.classes.some((entry) => entry.id === classId)) fail('classRequired');
      const now = new Date().toISOString();
      const game = { revision: 1, schemaVersion: 1,
        player: { id: state.user.uid, displayName: name.trim(), gold: 0, lifetimeGoldEarned: 0, onboardingCompleted: true, createdAt: now, updatedAt: now },
        character: { id: 'fixture-character', playerId: state.user.uid, name: name.trim(), classId, avatarId, level: 1, experience: 0, unspentStatPoints: 0, unspentSkillPoints: 0, stats: { strength: 5, vitality: 5, intelligence: 5, agility: 5, wisdom: 5 }, createdAt: now, updatedAt: now },
        quests: [], occurrences: [], completions: [], inventory: { playerId: state.user.uid, entries: [], equipment: { playerId: state.user.uid, weaponItemId: null, armorItemId: null, accessoryItemId: null } }, items: [], skills: [], equippedActiveIds: [], unlockedAchievements: [], achievementStreak: null, campaignProgress: null, settings: { language: state.language } };
      publish({ game, status: 'ready' }); return game;
    },
  };
  return { stores, auth, commands, fixtureDomain, bootstrapGame: async () => {}, refreshGame: async () => {}, disposeGame: () => listeners.clear(),
    /** Test hook; only exported from the explicit fixture module. */
    publishNotice: (notice) => publish({ notices: [...state.notices, { ...notice, uid: state.user?.uid }] }),
    replaceSnapshot: (game) => publish({ game, status: 'ready' }),
    setCampaignSession: (campaignSession) => publish({ campaignSession }) };
}
