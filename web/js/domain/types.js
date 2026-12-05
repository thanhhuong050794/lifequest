/** @type {readonly ['warrior', 'mage', 'assassin', 'ranger']} */
export const CHARACTER_CLASS_IDS = ['warrior', 'mage', 'assassin', 'ranger'];
/** @typedef {"warrior" | "mage" | "assassin" | "ranger"} CharacterClassId */
/** Older saves may still store these. They are not offered during onboarding. */
/** @type {readonly ['rogue', 'cleric']} */
export const LEGACY_CLASS_IDS = ['rogue', 'cleric'];
/** @typedef {"rogue" | "cleric"} LegacyClassId */
/** @type {readonly [...typeof CHARACTER_CLASS_IDS, ...typeof LEGACY_CLASS_IDS]} */
export const STORED_CLASS_IDS = [...CHARACTER_CLASS_IDS, ...LEGACY_CLASS_IDS];
/** @typedef {"warrior" | "mage" | "assassin" | "ranger" | "rogue" | "cleric"} StoredClassId */
/** @type {readonly ['crest', 'wolf', 'raven', 'flame', 'moon', 'stag']} */
export const AVATAR_IDS = ['crest', 'wolf', 'raven', 'flame', 'moon', 'stag'];
/** @typedef {"crest" | "wolf" | "raven" | "flame" | "moon" | "stag"} AvatarId */
/** @type {readonly ['strength', 'vitality', 'intelligence', 'agility', 'wisdom']} */
export const STAT_KEYS = ['strength', 'vitality', 'intelligence', 'agility', 'wisdom'];
/** @typedef {"strength" | "vitality" | "intelligence" | "agility" | "wisdom"} StatKey */
/** @typedef {Record<StatKey, number>} CharacterStats */
/**
 * @typedef {Object} CharacterClass
 * @property {CharacterClassId} id
 * @property {readonly [StatKey, StatKey]} primaryStats
 * @property {string} skillId
 */
/**
 * @typedef {Object} Player
 * @property {string} id
 * @property {string} displayName
 * @property {number} gold
 * @property {number} lifetimeGoldEarned
 * @property {boolean} onboardingCompleted
 * @property {string} createdAt
 * @property {string} updatedAt
 */
/**
 * @typedef {Object} Character
 * @property {string} id
 * @property {string} playerId
 * @property {string} name
 * @property {StoredClassId | null} classId
 * @property {AvatarId | null} avatarId
 * @property {number} level
 * @property {number} experience
 * @property {number} unspentStatPoints
 * @property {number} unspentSkillPoints
 * @property {CharacterStats} stats
 * @property {string} createdAt
 * @property {string} updatedAt
 */
/** @type {readonly [ 'health', 'fitness', 'learning', 'work', 'mindfulness', 'social', 'creative', 'exploration', 'home', ]} */
export const QUEST_CATEGORIES = [
    'health',
    'fitness',
    'learning',
    'work',
    'mindfulness',
    'social',
    'creative',
    'exploration',
    'home',
];
/** @typedef {"health" | "fitness" | "learning" | "work" | "mindfulness" | "social" | "creative" | "exploration" | "home"} QuestCategory */
/** @type {readonly [ 'trivial', 'easy', 'normal', 'hard', 'epic', 'legendary', ]} */
export const QUEST_DIFFICULTIES = [
    'trivial',
    'easy',
    'normal',
    'hard',
    'epic',
    'legendary',
];
/** @typedef {"trivial" | "easy" | "normal" | "hard" | "epic" | "legendary"} QuestDifficulty */
/** @type {readonly ['active', 'completed']} */
export const QUEST_STATUSES = ['active', 'completed'];
/** @typedef {"active" | "completed"} QuestStatus */
/** @type {readonly ['main', 'side', 'daily', 'weekly']} */
export const QUEST_TYPES = ['main', 'side', 'daily', 'weekly'];
/** @typedef {"main" | "side" | "daily" | "weekly"} QuestType */
/** @type {readonly ['system', 'custom']} */
export const QUEST_SOURCES = ['system', 'custom'];
/** @typedef {"system" | "custom"} QuestSource */
/** @type {readonly ['none', 'daily', 'weekly']} */
export const QUEST_RECURRENCES = ['none', 'daily', 'weekly'];
/** @typedef {"none" | "daily" | "weekly"} QuestRecurrence */
/**
 * @typedef {Object} Quest
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {QuestCategory} category
 * @property {QuestType} questType
 * @property {QuestSource} source
 * @property {string | null} templateId
 * @property {string | null} assignedPeriod
 * @property {QuestDifficulty} difficulty
 * @property {QuestStatus} status
 * @property {string | null} parentQuestId
 * @property {string | null} dueOn
 * @property {QuestRecurrence} recurrence
 * @property {boolean} required
 * @property {number} experienceReward
 * @property {number} goldReward
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {string | null} completedAt
 * @property {string | null} archivedAt
 */
/**
 * @typedef {Object} QuestOccurrence
 * @property {string} id
 * @property {string} questId
 * @property {string} periodKey
 * @property {QuestStatus} status
 * @property {number} experienceReward
 * @property {number} goldReward
 * @property {string} createdAt
 * @property {string | null} completedAt
 */
/**
 * @typedef {Object} PassiveExperienceShare
 * @property {string} skillId
 * @property {number} experience
 */
/**
 * @typedef {Object} QuestCompletion
 * @property {string} id
 * @property {string} questId
 * @property {string} playerId
 * @property {string | null} occurrenceId
 * @property {number} baseExperience
 * @property {number} bonusExperience
 * @property {PassiveExperienceShare[]} bonusLines
 * @property {number} experienceAwarded
 * @property {number} goldAwarded
 * @property {string} completedAt
 * @property {QuestType | null} recordedQuestType
 * @property {QuestCategory | null} recordedCategory
 * @property {string | null} recordedPeriodKey
 */
/** @type {readonly ['common', 'uncommon', 'rare', 'epic', 'legendary']} */
export const ITEM_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
/** @typedef {"common" | "uncommon" | "rare" | "epic" | "legendary"} ItemRarity */
/** @type {readonly ['weapon', 'armor', 'accessory']} */
export const EQUIPMENT_SLOTS = ['weapon', 'armor', 'accessory'];
/** @typedef {"weapon" | "armor" | "accessory"} EquipmentSlot */
/**
 * @typedef {Object} Item
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {ItemRarity} rarity
 * @property {EquipmentSlot | null} slot
 * @property {CharacterStats} statBonuses
 * @property {number} goldValue
 */
/**
 * @typedef {Object} InventoryEntry
 * @property {string} id
 * @property {string} playerId
 * @property {string} itemId
 * @property {number} quantity
 * @property {string} acquiredAt
 */
/**
 * @typedef {Object} Equipment
 * @property {string} playerId
 * @property {string | null} weaponItemId
 * @property {string | null} armorItemId
 * @property {string | null} accessoryItemId
 */
/**
 * @typedef {Object} PlayerInventory
 * @property {string} playerId
 * @property {InventoryEntry[]} entries
 * @property {Equipment} equipment
 */
/** @type {readonly ['adventure', 'passive', 'active', 'stat']} */
export const SKILL_CATEGORIES = ['adventure', 'passive', 'active', 'stat'];
/** @typedef {"adventure" | "passive" | "active" | "stat"} SkillCategory */
/**
 * @typedef {Object} Skill
 * @property {string} id
 * @property {CharacterClassId} classId
 * @property {SkillCategory} category
 * @property {number} maxLevel
 * @property {number} gridX
 * @property {number} gridY
 * @property {number | null} requiredLevel
 * @property {string | null} requiresSkillId
 * @property {StatKey | null} statKey
 * @property {number} statPerRank
 */
/**
 * @typedef {Object} CharacterSkill
 * @property {string} characterId
 * @property {string} skillId
 * @property {number} level
 * @property {string} unlockedAt
 */
/** @type {readonly [ 'quest_completion', 'category_mastery', 'character_progression', 'consistency', 'exploration', 'collection', ]} */
export const ACHIEVEMENT_CATEGORIES = [
    'quest_completion',
    'category_mastery',
    'character_progression',
    'consistency',
    'exploration',
    'collection',
];
/** @typedef {"quest_completion" | "category_mastery" | "character_progression" | "consistency" | "exploration" | "collection"} AchievementCategory */
/** @typedef {| { type: 'quests_completed'; count: number } | { type: 'quest_type_completed'; questType: QuestType; count: number } | { type: 'category_completed'; category: QuestCategory; count: number } | { type: 'level_reached'; level: number } | { type: 'points_spent'; count: number } | { type: 'skills_unlocked'; count: number } | { type: 'daily_streak'; days: number } | { type: 'weekly_streak'; weeks: number } | { type: 'exploration_completed'; count: number } | { type: 'exploration_distinct'; count: number } | { type: 'items_owned'; count: number } | { type: 'slots_equipped'; count: number } | { type: 'gold_earned'; amount: number }} MilestoneRequirement */
/**
 * @typedef {Object} AchievementMilestone
 * @property {string} id
 * @property {MilestoneRequirement} requirement
 * @property {{ gold: number; experience: number; }} reward
 */
/**
 * @typedef {Object} Achievement
 * @property {string} id
 * @property {AchievementCategory} category
 * @property {string} icon
 * @property {readonly AchievementMilestone[]} milestones
 */
/**
 * @typedef {Object} UnlockedAchievement
 * @property {string} playerId
 * @property {string} achievementId
 * @property {string} milestoneId
 * @property {string} unlockedAt
 * @property {number} goldAwarded
 * @property {number} experienceAwarded
 */
/**
 * @typedef {Object} AchievementStreak
 * @property {string} playerId
 * @property {number} dailyStreak
 * @property {string | null} dailyLastPeriod
 * @property {number} weeklyStreak
 * @property {string | null} weeklyLastPeriod
 */
/**
 * @typedef {Object} Reward
 * @property {number} experience
 * @property {number} gold
 * @property {readonly string[]} itemIds
 */
/** @type {readonly ['attack', 'skill', 'run']} */
export const CAMPAIGN_ACTIONS = ['attack', 'skill', 'run'];
/** @typedef {"attack" | "skill" | "run"} CampaignAction */
/** @type {readonly ['ongoing', 'victory', 'defeat', 'fled']} */
export const CAMPAIGN_BATTLE_OUTCOMES = ['ongoing', 'victory', 'defeat', 'fled'];
/** @typedef {"ongoing" | "victory" | "defeat" | "fled"} CampaignBattleOutcome */
/**
 * @typedef {Object} CampaignEnemy
 * @property {string} nameKey
 * @property {number} maxHp
 * @property {number} attack
 * @property {number} defense
 */
/**
 * @typedef {Object} CampaignStage
 * @property {string} id
 * @property {number} chapterIndex
 * @property {number} stageIndex
 * @property {CampaignEnemy} enemy
 * @property {number} experienceReward
 * @property {number} goldReward
 * @property {number} defeatGoldLoss
 * @property {number} lootChance
 */
/**
 * @typedef {Object} CampaignChapter
 * @property {number} index
 * @property {string} id
 * @property {number} stageCount
 * @property {readonly CampaignStage[]} stages
 */
/**
 * @typedef {Object} CampaignProgress
 * @property {string} playerId
 * @property {number} chapterIndex
 * @property {number} stagesCleared
 * @property {string} updatedAt
 */
/**
 * @typedef {Object} CampaignCombatant
 * @property {string} nameKey
 * @property {number} hp
 * @property {number} maxHp
 * @property {number} mp
 * @property {number} maxMp
 * @property {number} attack
 * @property {number} magic
 * @property {number} defense
 * @property {number} agility
 */
/**
 * @typedef {Object} CampaignBattleState
 * @property {number} chapterIndex
 * @property {number} stageIndex
 * @property {string} stageId
 * @property {CampaignCombatant} player
 * @property {CampaignCombatant} enemy
 * @property {CampaignBattleOutcome} outcome
 * @property {readonly string[]} log
 * @property {number} turn
 */
/**
 * @typedef {Object} CampaignBattleRewards
 * @property {number} experience
 * @property {number} gold
 * @property {string | null} lootItemId
 * @property {number} goldLost
 */
