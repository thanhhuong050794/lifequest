import { campaignStageCount } from '../catalog/campaign.js';

export function ownsCampaignVisa(settings) {
  return settings?.ownedSpecials?.includes('visa') === true;
}

export function isCampaignChapterCleared(progress, chapterIndex) {
  if (!progress || !Number.isInteger(chapterIndex)) return false;
  const stageCount = campaignStageCount(chapterIndex);
  return stageCount > 0 && (chapterIndex < progress.chapterIndex
    || (chapterIndex === progress.chapterIndex && progress.stagesCleared >= stageCount));
}

export function stampCampaignChapterSave(game, chapterIndex) {
  if (!ownsCampaignVisa(game.settings)) return { error: 'campaign_visa_locked' };
  if (!isCampaignChapterCleared(game.campaignProgress, chapterIndex)) return { error: 'campaign_chapter_not_cleared' };
  const stamped = game.settings.campaignVisaChapters ?? [];
  return { settings: stamped.includes(chapterIndex) ? game.settings
    : { ...game.settings, campaignVisaChapters: [...stamped, chapterIndex] } };
}
