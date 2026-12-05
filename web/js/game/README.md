# LifeQuest web game boundary

The shell imports `bootstrapGame`, `refreshGame`, `disposeGame`, `auth`, and `commands`
from `./index.js`; screens read `../state/store.js`. This package uses the Agent 1
ES-module domain under `../domain/`. No Expo, Zustand, bundler or production config
is needed to load the modules. Firebase 12.6.0 is loaded from its official CDN.
The default web connection uses project `vibecoding-c4196` from `../data/firebaseConfig.js`, including on localhost.
Emulator runs must explicitly pass `EMULATOR_CONFIG` or `emulators`; fixture previews never write to Firebase.

```js
import { bootstrapGame, auth, commands } from './js/game/index.js';
import * as stores from './js/state/store.js';

const unsubscribe = stores.subscribe(state => render(state));
render(stores.getState());
await bootstrapGame({
  firebaseConfig: {
    projectId: 'demo-lifequest', apiKey: 'fake-api-key',
    authDomain: 'demo-lifequest.firebaseapp.com',
  },
  emulators: {
    authUrl: 'http://127.0.0.1:9099',
    firestoreHost: '127.0.0.1', firestorePort: 8080,
  },
  initialLanguage: navigator.language.startsWith('vi') ? 'vi' : 'en',
});
await auth.register({ email, password }); // onboarding
await commands.createCharacter({ name, classId: 'warrior', avatarId: 'crest' });
await commands.completeQuest(questId); // reward already queued in state.notices
```

## Store

`getState()`, `getSnapshot()`, `subscribe(listener) => unsubscribe`,
`dismissNotice(id)` are the screen API. Subscribe does not invoke the callback
immediately. Snapshots and state are deeply frozen. Every publish is a complete
state; failed commands never optimistically modify a save. `pendingCommands` uses
`commandName:operationId` strings. Transient pending flags are not save data.

Status: `initializing`, `signedOut`, `loading`, `onboarding`, `ready`, `error`.
State: `user: {uid,email}|null`, `language`, `game`, `pendingCommands`,
`bootstrapError`, `notices`, `campaignSession: {battle,lastRewards}`.

Game: `uid`, `schemaVersion`, `revision`, `player`, `character`, `quests`,
`occurrences`, `completions`, `inventory`, `items`, `skills`, `equippedActiveIds`,
`unlockedAchievements`, `achievementStreak`, `campaignProgress`, `settings`.

Notice: `{id,uid,kind,payload}`. `kind: 'reward'` contains the existing
`QuestRewardNotice` union; `kind: 'skills'` contains `{skillIds: string[]}`.
Only commands enqueue notices, once after commit. Renderers dismiss by ID;
do not enqueue another notice from the command's return value. Subscription
refreshes, bootstrap and notice dismissal do not grant rewards.

## Commands

All return Promises. Existing domain IDs, draft shapes and error codes are kept.

| Name | Arguments | Result |
| --- | --- | --- |
| createCharacter | `{name,classId,avatarId}` | GameSnapshot |
| completeQuest | questId | QuestRewardNotice |
| createQuestCommand | QuestDraft | questId |
| updateQuestCommand | questId, QuestDraft | void |
| archiveQuest / deleteQuest | questId | void |
| acceptSideQuest | templateId | void |
| allocateAttributes | AttributeSpend | void |
| reviseCharacterProfile | `{name?,avatarId?}` | void |
| purchaseItem | itemId | PlayerInventory |
| equipItem / unequipItem | itemId / EquipmentSlot | existing domain result |
| raiseSkillRank | skillId | void |
| setEquippedActiveSkills | skillIds | void |
| setAppLanguage | `'en'` or `'vi'` | void |
| startCampaignBattle | none | CampaignBattleState |
| performCampaignAction | action, activeSkillId? | CampaignBattleState |

`QuestDraft` is `{title,description,category,difficulty,questType,parentQuestId,dueOn,required}`.
Before onboarding, language is session-only; createCharacter commits it with the
save. Afterwards the language changes after its transaction commits.

Errors have `kind`, `code`, `operation`, `retryable`, `commitStatus`, optional
`field`, and a diagnostic cause. UI translates the code. New infrastructure
codes include `unauthenticated`, `session_changed`, `invalid_save`, `conflict`,
`unavailable`, `permission_denied`, `stale_battle`, `command_pending`.
Auth uses `account_exists`, `invalid-email`, `weak-password`, and
`invalid-credential`, matching the shell's translation map. Network failures use
`unavailable`; raw backend error sentences are diagnostic only.

## Save and concurrency

`users/{uid}` holds `{schemaVersion,revision,player,characterId}`. Child documents:
`character/main`, `equipment/current`, `loadout/current`, `settings/preferences`,
`campaign/progress`, `progress/streak`; collections `quests`, `occurrences`,
`completions`, `inventory`, `skills`, `achievements`, `settlements`, `operations`.

Inventory IDs equal itemId; achievements use milestoneId. Occurrence/completion
IDs are encoded JSON tuples, respectively `[questId,periodKey]` and
`[questId,periodKey ?? 'once']`. Domain values such as catalog/template IDs and
period strings are unchanged. Dates use the existing local calendar rules.

Every save write increments the root revision in the same transaction. A server
read brackets its collection queries with root reads. The transaction compares
that revision again before deriving a change; a mismatch triggers a fresh read
and calculation. Callbacks perform no store, notice, random or clock effects.
The root listener ignores local pending writes and cached snapshots.

The command publishes its committed snapshot directly, without a fallible
post-commit fetch. Reload/root notifications load a coherent version independently.
Mutation receipts keyed by operation ID prevent an SDK callback retry after a
lost commit acknowledgement from applying a non-idempotent change twice. An
ambiguous network error after transaction submission has `commitStatus: 'unknown'`
and requires a refresh before the UI offers another write attempt.
UID changes clear all game state and detach listeners; generation guards discard
old-account results. Terminal battle settlement uses a stable per-battle receipt;
a save revision change while fighting returns `stale_battle` for restart.

## Ownership

Only this layer writes saves. Screens must not import repository or Firebase
modules. Agent 1 owns domain planners/validation. The shell owns routes, locale
rendering, responsive styles and notice presentation. Firebase Rules protect
account isolation and revision advancement; browser commands enforce game rules.
