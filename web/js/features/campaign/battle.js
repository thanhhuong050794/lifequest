import { el, AppText, Screen, Panel, Button, ProgressBar, InlineFeedback } from '../../ui/index.js';
import { mountFeature, createView, featureHeader, loadStyle, commandError } from '../shared/view.js';
import { isCampaignChapterCleared, ownsCampaignVisa } from '../../domain/services/campaignVisa.js';
import { campaignVisaMark } from './visa.js';

// Clearing a finished result is transient presentation state; no save write is needed.
const dismissedBattles = new WeakSet();

export function mountScreen(container, context) {
  loadStyle('../campaign/style.css');
  return mountFeature(container, context, (domain) => {
    const { t } = context.i18n;
    let busy = false, error = null, selectedId = null, view;
    const act = async (action, skillId) => {
      if (busy) return; busy = true; error = null; view.render();
      try { await context.commands.performCampaignAction(action, skillId); }
      catch (caught) { error = commandError(caught, t); }
      finally { busy = false; view.render(); }
    };
    view = createView(container, context, (state) => {
      const current = state.campaignSession?.battle;
      const battle = current && !dismissedBattles.has(current) ? current : null, rewards = state.campaignSession?.lastRewards;
      if (!battle) return Screen({ children: [featureHeader(context, 'campaign', { title: t('campaign.battleTitle'), subtitle: t('campaign.errors.noBattle') }), Button({ label: t('campaign.backToRoad'), onPress: () => context.router.navigate('/campaign', { replace: true }) })] });
      const chapterDone = battle.outcome === 'victory'
        && battle.stageIndex + 1 === domain.campaign.campaignStageCount(battle.chapterIndex)
        && isCampaignChapterCleared(state.game?.campaignProgress, battle.chapterIndex);
      const showVisa = chapterDone && ownsCampaignVisa(state.game?.settings);
      const equipped = state.game?.equippedActiveIds ?? [], activeSkill = equipped.includes(selectedId) ? selectedId : equipped[0], skillLabel = activeSkill ? t(`skills.${activeSkill}.name`, { defaultValue: activeSkill }) : t('campaign.actions.noSkill'), enemy = t(battle.enemy.nameKey);
      const fighter = (label, combatant, player) => Panel({ children: [AppText({ text: label, variant: 'label' }), ProgressBar({ value: combatant.hp, max: combatant.maxHp, label: `${label} HP` }), AppText({ text: t('campaign.hp', { current: String(combatant.hp), max: String(combatant.maxHp) }), variant: 'caption' }), player ? AppText({ text: t('campaign.mp', { current: String(combatant.mp), max: String(combatant.maxMp) }), variant: 'caption' }) : null] });
      const actions = battle.outcome === 'ongoing' ? el('div', { className: 'campaign-actions' }, [Button({ label: t('campaign.actions.attack'), disabled: busy, onPress: () => act('attack') }), equipped.length > 1 ? el('div', { className: 'campaign-skill-pick' }, equipped.map((id) => Button({ label: t(`skills.${id}.name`, { defaultValue: id }), tone: id === activeSkill ? 'primary' : 'secondary', disabled: busy, onPress: () => { selectedId = id; view.render(); } }))) : null,
        Button({ label: t('campaign.actions.skill', { skill: skillLabel }), disabled: busy || battle.player.mp < domain.rules.CAMPAIGN_SKILL_MP_COST || !activeSkill, onPress: () => act('skill', activeSkill) }), Button({ label: t('campaign.actions.run'), disabled: busy, onPress: () => act('run') })]) : Panel({ className: showVisa ? 'campaign-visa-panel' : '', children: [AppText({ text: t(`campaign.result.${battle.outcome === 'victory' ? 'victory' : battle.outcome === 'defeat' ? 'defeat' : 'fled'}`), variant: 'heading', tag: 'h2' }),
          chapterDone ? AppText({ text: context.i18n.getLanguage() === 'en' ? 'Chapter completed' : 'Đã hoàn thành chương', variant: 'label' }) : null,
          showVisa ? campaignVisaMark(context.i18n) : null,
          rewards ? [rewards.experience > 0 ? AppText({ text: t('campaign.result.exp', { value: String(rewards.experience) }), variant: 'caption' }) : null, rewards.gold > 0 ? AppText({ text: t('campaign.result.gold', { value: String(rewards.gold) }), variant: 'caption' }) : null, rewards.goldLost > 0 ? AppText({ text: t('campaign.result.goldLost', { value: String(rewards.goldLost) }), variant: 'caption' }) : null, rewards.lootItemId ? AppText({ text: t('campaign.result.loot', { item: t(`items.${rewards.lootItemId}.name`, { defaultValue: rewards.lootItemId }) }), variant: 'caption' }) : null] : null,
          Button({ label: t('campaign.backToRoad'), onPress: () => { dismissedBattles.add(battle); context.router.navigate('/campaign', { replace: true }); } })] });
      return Screen({ children: [featureHeader(context, 'campaign', { title: t('campaign.battleTitle'), subtitle: t('campaign.battleSubtitle', { chapter: String(battle.chapterIndex), stage: String(battle.stageIndex + 1) }) }),
        el('div', { className: 'campaign-fighters' }, [fighter(enemy, battle.enemy, false), fighter(t('campaign.combat.you'), battle.player, true)]), Panel({ children: el('div', { className: 'campaign-log', role: 'log', 'aria-label': t('campaign.battleTitle'), 'data-scroll-key': 'battle-log' }, battle.log.map((line) => AppText({ text: t(line, { enemy, skill: skillLabel }), variant: 'caption' }))) }), actions, InlineFeedback({ message: error, tone: 'danger' })] });
    });
    return view.dispose;
  });
}
