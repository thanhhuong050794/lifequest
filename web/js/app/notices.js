import { el, AppText, Panel, Button, StatRow, formatNumber } from '../ui/index.js';
import { memeCatalog } from '../domain/catalog/memes.js';

/** Domain notices contain committed rewards. This renderer never computes rewards. */
export function mountNotices({ banners, overlay }, context) {
  const { t } = context.i18n;
  let currentId = null, dialog = null, timer = null, previousFocus = null;
  const clearDialog = () => {
    clearTimeout(timer);
    if (dialog) {
      dialog.close(); dialog.remove(); dialog = null;
      const target = previousFocus?.isConnected ? previousFocus : document.querySelector('main');
      target?.focus({ preventScroll: true });
    }
    previousFocus = null;
    currentId = null;
  };
  const dismiss = (id) => context.stores.dismissNotice(id);
  const rewardKinds = new Set(['reward', 'questReward', 'quest_reward', 'achievementReward', 'achievement_reward']);
  const levelKinds = new Set(['levelUp', 'level_up', 'level']);
  const skillKinds = new Set(['skillUnlock', 'skill_unlock', 'skills']);
  const levelCopy = (payload) => payload.levelsGained > 1 ? t('character.levelUpMany', { count: formatNumber(payload.levelsGained), points: formatNumber(payload.pointsEarned) }) : t('character.levelUpSingle', { points: formatNumber(payload.pointsEarned) });
  const questTitle = (quest) => quest?.templateId ? t(`quests.catalog.${quest.templateId}.title`, { defaultValue: quest.title }) : quest?.title ?? '';
  function update() {
    const state = context.stores.getState();
    const notices = (state.notices ?? []).filter((notice) => notice.uid === state.user?.uid);
    banners.replaceChildren();
    if (state.status !== 'ready') { clearDialog(); return; }
    for (const notice of notices.filter((item) => levelKinds.has(item.kind) || skillKinds.has(item.kind))) {
      const payload = notice.payload;
      const level = levelKinds.has(notice.kind);
      const skillIds = payload.skillIds ?? [];
      const names = skillIds.map((id) => t(`skills.${id}.name`)).join(', ');
      banners.append(Panel({ children: [AppText({ text: level ? t('character.levelUpTitle', { level: payload.level }) : t('character.skillUnlockTitle'), variant: 'label' }),
        AppText({ text: level ? levelCopy(payload) : t(skillIds.length === 1 ? 'character.skillUnlockOne' : 'character.skillUnlockMany', { name: names, names }) }),
        el('div', { className: 'row' }, [level ? Button({ label: t('character.levelUpAction'), onPress: () => { dismiss(notice.id); context.router.navigate('/character'); } }) : null,
          Button({ label: t(level ? 'character.levelUpDismiss' : 'character.skillUnlockDismiss'), tone: 'secondary', onPress: () => dismiss(notice.id) })])] }));
    }
    const notice = notices.find((item) => rewardKinds.has(item.kind) || item.payload?.source === 'quest' || item.payload?.source === 'achievement');
    if (!notice) { clearDialog(); return; }
    // Keep the open dialog and its focus stable across unrelated store updates.
    if (notice.id === currentId && dialog?.dataset.language === context.i18n.getLanguage()) return;
    clearDialog(); currentId = notice.id;
    const payload = notice.payload;
    const children = [];
    if (payload.source === 'quest' && payload.completion) {
      const completion = payload.completion;
      children.push(AppText({ text: t('quests.notice.title'), variant: 'label' }), AppText({ text: questTitle(payload.quest), variant: 'heading', tag: 'h2' }),
        StatRow({ label: t('quests.notice.base'), value: t('quests.notice.exp', { exp: formatNumber(completion.baseExperience) }) }));
      for (const line of completion.bonusLines ?? []) children.push(StatRow({ label: t(`skills.${line.skillId}.name`), value: t('quests.notice.bonus', { exp: formatNumber(line.experience) }) }));
      children.push(el('div', { className: 'stack notice-total' }, [StatRow({ label: t('quests.notice.total'), value: t('quests.notice.exp', { exp: formatNumber(completion.experienceAwarded) }) }),
        StatRow({ label: t('quests.notice.gold'), value: t('quests.notice.goldValue', { gold: formatNumber(completion.goldAwarded), goldLabel: t('common.gold') }) })]));
    } else children.push(AppText({ text: t('achievements.noticeTitle'), variant: 'heading', tag: 'h2' }));
    for (const grant of payload.milestones ?? []) children.push(StatRow({ label: t('achievements.noticeLine', { name: t(`achievements.items.${grant.achievementId}.title`), tier: formatNumber(grant.tier) }), value: t('achievements.noticeReward', { gold: formatNumber(grant.gold), exp: formatNumber(grant.experience) }) }));
    if (payload.levelsGained > 0) children.push(el('div', { className: 'stack notice-total' }, [AppText({ text: t('character.levelUpTitle', { level: formatNumber(payload.level) }), variant: 'label' }), AppText({ text: levelCopy(payload), variant: 'caption' })]));
    if (context.route?.pathname === '/' && payload.source === 'quest' && payload.completion) {
      const owned = new Set(state.game?.settings?.ownedSpecials ?? []);
      const memes = memeCatalog.filter(meme => owned.has(meme.id));
      if (memes.length) {
        const label = context.i18n.getLanguage() === 'en' ? 'Your memes' : 'Meme đã sở hữu';
        children.push(el('ul', { className: 'notice-memes', 'aria-label': label, tabIndex: memes.length > 1 ? 0 : null },
          memes.map(meme => el('li', {}, el('img', { src: meme.src, alt: meme.name, decoding: 'async' })))));
      }
    }
    const buttons = [Button({ label: t('quests.notice.continue'), disabled: true, onPress: () => dismiss(notice.id) })];
    if (payload.levelsGained > 0) buttons.push(Button({ label: t('character.levelUpAction'), disabled: true, tone: 'secondary', onPress: () => { dismiss(notice.id); context.router.navigate('/character'); } }));
    children.push(...buttons);
    dialog = el('dialog', { className: 'notice-dialog', 'aria-label': t('quests.notice.title'), 'data-language': context.i18n.getLanguage() }, Panel({ children }));
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); });
    previousFocus = document.activeElement;
    overlay.append(dialog); dialog.showModal();
    // The dialog receives focus while controls are intentionally held for readability.
    dialog.tabIndex = -1; dialog.focus();
    timer = setTimeout(() => { for (const button of buttons) button.disabled = false; buttons[0].focus(); }, 450);
  }
  const offState = context.stores.subscribe(update);
  const offLanguage = context.i18n.subscribeLanguage(update);
  update();
  return () => { offState(); offLanguage(); clearDialog(); };
}
