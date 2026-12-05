# Browser domain

Port of `src/domain` at `dbff4d7` to browser ES modules. Imports are relative and
include `.js`; no bundler, DOM, Firebase, store or runtime package is required.
Entities and service inputs/results are documented with JSDoc. Existing catalog
IDs, numeric rules, saved field names and service signatures are preserved.

`../lib` provides `createId()`, `nowIso()` and `formatNumber(value)`; the last
retains `en-US` formatting. IDs and timestamps must be supplied to planners.

## Command integration

```js
import {resolveQuestCompletion} from './services/questService.js';
import {planAchievementSettlement} from './services/planAchievementSettlement.js';
import {questRewardNotice} from './services/rewardNotice.js';

const result = resolveQuestCompletion(completionInput);
const plan = planAchievementSettlement({
  player: result.player,
  character: result.character,
  completions: [...savedCompletions, result.completion],
  skills: savedSkills,
  ownedItemIds: [],
  equippedSlots: 0,
  scope: 'quest',
  now,
  unlockedAt: result.completion.completedAt,
  existingUnlocks: savedUnlocks,
});
// Persist result.quest, result.occurrence (if present), result.completion,
// plan.player, plan.character, plan.unlocks, plan.createdSkills and plan.streak
// atomically. Publish state and this notice only after a successful commit.
const notice = questRewardNotice(result, plan.grants, plan.levelsGained, plan.character.level);
```

`planAchievementSettlement(input)` receives all queried data. It returns
`{player, character, grants, unlocks, skills, createdSkills, newSkillIds,
levelsGained, streak}`. `unlocks` and `createdSkills` contain only new rows;
`skills` is the complete next list. `levelsGained` counts only milestone rewards.
`streak` is `null` outside quest scope; do not clear a saved streak in that case.

Settlement evaluates achievements once using the supplied character and skill
list, applies rewards in catalog order, calculates quest streaks, then syncs
adventure skills at the final level. It does not re-evaluate milestones after
rewards or skill sync. Skills unlocked for achievements count all supplied skill
rows, matching the reference behavior.

`planAdventureSkillSync(character, skills, unlockedAt)` returns
`{skills, createdSkills, newSkillIds}` without I/O. Its rows are safe to include in
the same transaction as progression. For shop/equipment/attribute commands use
settlement scopes `collection`, `equipment`, `attributes`, respectively.

The command/repository owns UID checks, a consistent snapshot/revision, stable
document identities, current-period verification, deduplication and transaction
retries. `resolveQuestCompletion` accepts a supplied active occurrence; it does
not establish that the occurrence belongs to the current period. Read all data
needed by the plan before writes, and never publish state inside a retry callback.

Daily keys use `day:YYYY-MM-DD`; weekly keys use `week:YYYY-MM-DD` for Monday of
the device's local week. Timestamps are ISO UTC strings, not SDK timestamps.
Occurrence rewards and completion `recorded*`/bonus fields remain historical
snapshots. A recurring completion leaves its quest definition active.

## Validation and errors

`schemas.js` preserves all existing schema names with `.parse(unknown)` and
`.safeParse(unknown)` plus the existing `parse*` functions. It is not a general
Zod replacement: only that repository/catalog interface is exposed. It strips
unknown keys, clones parsed objects, validates enums and safe integers, normalizes
ISO timestamps with seconds and offsets, validates real calendar dates, and checks
both completion EXP conservation equations. Do not bypass it at repository edges.

`ValidationError` exposes `kind: 'validation'`, `code: 'validation_failed'` and
`issues: [{path, code, message}]`. `DomainError` retains its original `name` and
`message` and adds `kind: 'domain'` and `code === message`. Translate errors by
context/code in the UI. Rank caps, ownership and relationship rules still belong
to their services; parser validation does not replace them.

## Exports

- `types.js`: all enum constants and JSDoc entity/union types from `src/domain/types.ts`.
- `rules.js`: all numeric constants from `src/domain/rules.ts` unchanged.
- `errors.js`: `DomainError`, `assertNever`.
- `schemas.js`: all existing schemas and `parsePlayer`, `parseCharacter`,
  `parseQuest`, `parseQuestOccurrence`, `parseQuestCompletion`, `parseItem`,
  `parseInventoryEntry`, `parseEquipment`, `parseCharacterClass`, `parseSkill`,
  `parseAchievement`, `parseUnlockedAchievement`; native validation adds
  `ValidationError`, `equipmentDefinitionSchema`, `systemQuestTemplateSchema`.
- `catalog/classes.js`: `CHARACTER_CLASSES`, `getCharacterClass`, `findCharacterClass`.
- `catalog/skills.js`: `SKILLS`, `findSkill`.
- `catalog/items.js`: `EQUIPMENT_CATALOG`, `findCatalogItem`.
- `catalog/achievements.js`: `ACHIEVEMENTS`, `LEGACY_MILESTONE_ACHIEVEMENTS`,
  `findAchievement`, `findMilestone`.
- `catalog/campaign.js`: `CAMPAIGN_CHAPTERS`, `findCampaignChapter`,
  `findCampaignStage`, `campaignStageCount`.
- `catalog/systemQuests/index.js`: `MAIN_QUEST_TEMPLATES`,
  `DAILY_QUEST_TEMPLATES`, `WEEKLY_QUEST_TEMPLATES`, `SIDE_QUEST_TEMPLATES`,
  `SYSTEM_QUEST_TEMPLATES`, `STARTER_CHAPTER_ID`, `systemQuestTemplate`.
  Leaf modules retain `MAIN_QUESTS`, `DAILY_QUESTS`, `WEEKLY_QUESTS`, `SIDE_QUESTS`.
- `services/levelService.js`: `experienceToAdvance`, `applyExperience`.
- `services/rewardService.js`: `rewardForDifficulty`.
- `services/characterService.js`: `validateCharacterName`, `buildNewCharacter`,
  `allocateAttributePoints`, `reviseCharacterProfileRecord`.
- `services/questService.js`: `recurrenceForType`, `createQuest`, `editQuest`,
  `archiveQuestRecord`, `canDeleteQuest`, `childQuests`, `mainQuestProgress`,
  `requiredSubquestsOpen`, `resolveQuestCompletion`, `planOccurrences`,
  `isAssignedNow`, `questEntries`, `recentCompletions`.
- `services/recurrence.js`: `localDateKey`, `isCalendarDate`, `mondayOf`,
  `periodKey`, `currentPeriodKey`.
- `services/systemQuestService.js`: `localDaySerial`, `localWeekSerial`,
  `selectTemplates`, `assignedDailyTemplates`, `assignedWeeklyTemplates`,
  `isQuestOpenToClass`, `templateRecommendsClass`, `planSystemQuestChanges`,
  `acceptSideQuestRecord`, `questLogSections`, `availableSideTemplates`,
  `boardSideQuests`, `storyBoard`, `localDateKey`.
- `services/passiveService.js`: `passiveExperienceShares`, `passiveExperienceBonus`.
- `services/skillService.js`: `TREE_SKILL_CATEGORIES`, `skillsForClass`,
  `skillsForClassCategory`, `skillsForTree`, `ownedSkill`, `planAdventureUnlocks`,
  `canRaiseSkill`, `raiseSkillRank`, `equipActiveSkill`, `unequipActiveSkill`,
  `skillTreeStatBonus`, `allSkillTreeStatBonuses`, `adventureBonus`.
- `services/equipmentService.js`: `equippedItemId`, `ownsItem`,
  `purchaseItemRecord`, `equipItemRecord`, `unequipItemRecord`.
- `services/statsService.js`: `createBaseStats`, `equippedItems`, `classStatBonus`,
  `equipmentStatBonus`, `attributeBreakdown`, `getEffectiveStats`.
- `services/achievementService.js`: `pointsSpent`, `ownedCatalogItemIds`,
  `occupiedSlotCount`, `activeDailyStreak`, `activeWeeklyStreak`,
  `latestDailyPeriod`, `latestWeeklyPeriod`, `requirementTarget`,
  `measureProgress`, `planMilestoneUnlocks`, `applyAchievementRewards`,
  `achievementProgress`, `recentUnlocks`, `milestoneTotals`.
- `services/combatService.js`: `buildPlayerCombatant`, `defaultCampaignProgress`,
  `nextPlayableStage`, `startCampaignBattle`, `skillDamage`,
  `resolveCampaignAction`, `planCampaignRewards`, `advanceCampaignProgress`.
- `services/rewardNotice.js`: `questRewardNotice`, `achievementRewardNotice`.
- `services/activityService.js`: `completionDateKey`, `weekdayKey`, `rewardTotals`,
  `completionsOnDate`, `activeDateKeys`, `monthCells`, `activityOverview`,
  `firstOpenQuest`, `upcomingMilestone`, `activitySuggestions`.
- `services/planAdventureSkillSync.js`: `planAdventureSkillSync`.
- `services/planAchievementSettlement.js`: `planAchievementSettlement`, `equippedSlotsFrom`.

See `../../tests/README.md` for checks and integration boundaries.
