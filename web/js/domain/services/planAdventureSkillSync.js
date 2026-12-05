/** @import { Character, CharacterSkill } from '../types.js' */
import { planAdventureUnlocks } from './skillService.js';
/**
 * Pure half of src/game/skills/syncAdventureSkills.ts. Persist createdSkills
 * in the command transaction; publish skills and newSkillIds only after commit.
 * @param {Pick<Character, 'id'|'classId'|'level'>} character
 * @param {readonly CharacterSkill[]} skills
 * @param {string} unlockedAt
 * @returns {{skills: CharacterSkill[], createdSkills: CharacterSkill[], newSkillIds: string[]}}
 */
export function planAdventureSkillSync(character, skills, unlockedAt) {
    const createdSkills = planAdventureUnlocks(character, skills, unlockedAt);
    return {
        skills: [...skills, ...createdSkills],
        createdSkills,
        newSkillIds: createdSkills.map(row => row.skillId),
    };
}
