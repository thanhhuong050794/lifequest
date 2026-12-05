import { el, AppText, Screen, Panel, Button, ProgressBar, SectionHeader, EmptyState, InlineFeedback, ResponsiveColumns } from '../../ui/index.js';
import { mountFeature, createView, featureHeader, loadStyle, commandError } from '../shared/view.js';
import { isCampaignChapterCleared, ownsCampaignVisa } from '../../domain/services/campaignVisa.js';
import { campaignVisaMark } from './visa.js';

export function mountScreen(container, context) {
  loadStyle('../campaign/style.css');
  return mountFeature(container, context, (domain) => {
    const { t } = context.i18n;
    let busy = false, error = null, view;
    let stamping = false, stampError = null;
    const isEnglish = () => context.i18n.getLanguage() === 'en';
    async function stampChapter(index) {
      if (stamping || busy) return;
      stamping = true; stampError = null; view.render();
      try { await context.commands.stampCampaignChapter(index); }
      catch (caught) {
        stampError = caught?.code === 'campaign_visa_locked'
          ? (isEnglish() ? 'Buy the Visa stamp in the Shop first.' : 'Bạn cần mua con dấu Visa trong Cửa hàng.')
          : commandError(caught, t);
      } finally { stamping = false; view.render(); }
    }
    view = createView(container, context, (state) => {
      const game = state.game;
      if (!game?.player) return Screen({ children: featureHeader(context, 'campaign', { subtitle: t('character.saveNotReady') }) });
      const progress = game.campaignProgress ?? domain.combat.defaultCampaignProgress(game.player.id, game.player.updatedAt);
      const ownsVisa = ownsCampaignVisa(game.settings);
      const stampedChapters = new Set(game.settings?.campaignVisaChapters ?? []);
      const { chapterIndex, stagesCleared } = progress, total = domain.campaign.campaignStageCount(chapterIndex), finished = domain.combat.nextPlayableStage(progress) === null;
      const current = Panel({ children: [SectionHeader({ title: t('campaign.currentRoad') }), AppText({ text: t(`campaign.chapters.${chapterIndex}.title`), variant: 'heading' }), AppText({ text: t(`campaign.chapters.${chapterIndex}.blurb`), variant: 'caption' }),
        AppText({ text: t('campaign.stageProgress', { cleared: String(Math.min(stagesCleared, total)), total: String(total) }), variant: 'caption' }), ProgressBar({ value: Math.min(stagesCleared, total), max: Math.max(total, 1), label: t('campaign.currentRoad') }),
        AppText({ text: t('campaign.rewardHint'), variant: 'caption' }), finished ? EmptyState({ icon: 'map-outline', title: t('campaign.completeTitle'), message: t('campaign.completeBody') }) : Button({ label: t(busy ? 'campaign.opening' : 'campaign.fightNext'), disabled: busy || stamping, onPress: async () => {
          if (busy || stamping) return; busy = true; error = null; view.render();
          try { await context.commands.startCampaignBattle(); if (!context.signal.aborted) context.router.navigate('/campaign/battle'); }
          catch (caught) { error = commandError(caught, t); }
          finally { busy = false; view.render(); }
        } }), InlineFeedback({ message: error, tone: 'danger' })] });
      const chapters = el('section', { className: 'stack' }, [SectionHeader({ title: t('campaign.allChapters') }), InlineFeedback({ message: stampError, tone: 'danger' }), el('div', { className: 'campaign-chapters' }, domain.campaign.CAMPAIGN_CHAPTERS.map((chapter) => {
        const locked = chapter.index > chapterIndex, done = isCampaignChapterCleared(progress, chapter.index);
        const stamped = done && ownsVisa && stampedChapters.has(chapter.index);
        return Panel({ className: stamped ? 'campaign-visa-panel' : '', children: [
          AppText({ text: t('campaign.chapterLabel', { index: String(chapter.index) }), variant: 'label', color: locked ? 'var(--color-faint)' : undefined }),
          AppText({ text: t(`campaign.chapters.${chapter.index}.title`), variant: 'heading', color: locked ? 'var(--color-faint)' : undefined }),
          AppText({ text: `${t('campaign.stageCount', { count: String(chapter.stageCount) })} · ${t(done ? 'campaign.cleared' : locked ? 'campaign.locked' : 'campaign.active')}`, variant: 'caption' }),
          stamped ? campaignVisaMark(context.i18n) : null,
          done && ownsVisa && !stamped ? Button({ label: isEnglish() ? 'Stamp Visa' : 'Đóng dấu Visa', tone: 'secondary',
            disabled: stamping || busy, onPress: () => stampChapter(chapter.index) }) : null,
        ] });
      }))]);
      return Screen({ children: [featureHeader(context, 'campaign'), ResponsiveColumns({ main: current, aside: chapters })] });
    });
    return view.dispose;
  });
}
