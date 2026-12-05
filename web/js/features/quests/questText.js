import {SYSTEM_QUEST_TEMPLATES} from '../../domain/catalog/systemQuests/index.js';
export const questTitle = (quest, t) => quest.templateId ? t(`quests.catalog.${quest.templateId}.title`) : quest.title;
export const questDescription = (quest, t) => quest.templateId ? t(`quests.catalog.${quest.templateId}.description`) : quest.description;
export const catalogLabels = t => Object.fromEntries(SYSTEM_QUEST_TEMPLATES.map(q => [q.id, {title: questTitle({templateId:q.id},t), description:questDescription({templateId:q.id},t)}]));
