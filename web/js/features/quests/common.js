import {el,AppText,Panel,Button,Badge,ProgressBar,Screen,ScreenHeader,InlineFeedback,formatNumber as n} from '../../ui/index.js';
import {createView,loadStyle} from '../shared/view.js';
import {questTitle,questDescription} from './questText.js';
import {mainQuestProgress,requiredSubquestsOpen} from '../../domain/services/questService.js';
import {achievementProgress,pointsSpent,occupiedSlotCount} from '../../domain/services/achievementService.js';
export {el,AppText,Panel,Button,Badge,ProgressBar,Screen,ScreenHeader,InlineFeedback,n,questTitle,questDescription};
export const text=(value,variant='caption')=>AppText({text:value,variant});
export const section=(title,children)=>el('section',{className:'stack'},[text(title,'label'),children]);
export const link=(context,label,path)=>el('a',{className:'journey-link',href:context.router.href(path),text:label});
export function mount(container,context,build,local={}) {
  void loadStyle('../quests/style.css');
  let view,disposed=false;
  const ui={local,pending:null,error:null,uncertain:false,render:()=>view?.render(),
    async run(key,action,after) {
      if(ui.pending||ui.uncertain||disposed)return;
      ui.pending=key;ui.error=null;ui.render();
      try {const result=await action();if(!disposed&&!context.signal.aborted)after?.(result);}
      catch(error){if(!disposed){ui.error=context.i18n.t(`quests.validation.${error.code??error.message}`,{defaultValue:context.i18n.t('quests.validation.generic')});ui.uncertain=error.commitStatus==='unknown';}}
      finally{ui.pending=null;if(!disposed)ui.render();}
    }};
  view=createView(container,context,state=>{
    if(!state.game)return Screen({children:text(context.i18n.t('character.saveNotReady'))});
    return build(state.game,ui,state);
  });
  const dispose=()=>{disposed=true;view.dispose();};
  context.signal.addEventListener('abort',dispose,{once:true});
  return dispose;
}
export function feedback(ui,t){return [InlineFeedback({message:ui.error,tone:'danger'}),ui.uncertain?Button({label:t('notifications.tryAgain'),onPress:()=>location.reload()}):null];}
export function action(ui,key,label,fn,after){const button=Button({label,disabled:!!ui.pending||ui.uncertain,onPress:()=>ui.run(key,fn,after)});button.dataset.focus=key;return button;}
export function card(entry,game,context,ui,showComplete=true){
  const {quest:q,occurrence:o}=entry,{t}=context.i18n;
  const done=q.recurrence==='none'?q.status==='completed':o?.status==='completed';
  const blocked=requiredSubquestsOpen(q,game.quests);
  const progress=q.questType==='main'?mainQuestProgress(q,game.quests):null;
  return Panel({className:`journey-card journey-card--${q.questType}`,children:[
    el('div',{className:'row'},[link(context,questTitle(q,t),`/quest/${encodeURIComponent(q.id)}`),Badge({label:t(`quests.difficulties.${q.difficulty}`)})]),
    el('div',{className:'row'},[Badge({label:t(`quests.types.${q.questType}`)}),Badge({label:t(`quests.categories.${q.category}`)})]),
    text(t('quests.reward',{exp:n(o?.experienceReward??q.experienceReward),gold:n(o?.goldReward??q.goldReward),goldLabel:t('common.gold')})),
    progress?[ProgressBar({value:progress.requiredDone,max:Math.max(1,progress.requiredTotal)}),text(t('quests.progress',{done:progress.requiredDone,total:progress.requiredTotal}))]:null,
    done?text(t(q.recurrence==='none'?'quests.recorded':'quests.periodDone')):blocked?text(t('quests.blocked')):
      showComplete&&!q.archivedAt&&q.status==='active'?action(ui,`complete:${q.id}`,t(ui.pending===`complete:${q.id}`?'quests.completing':'quests.complete'),()=>context.commands.completeQuest(q.id)):null]});
}
export function history(records,game,context){const {t}=context.i18n;return records.map(c=>{const q=game.quests.find(q=>q.id===c.questId);return Panel({children:[q?text(questTitle(q,t),'heading'):null,text(c.recordedPeriodKey?.replace(/^(day|week):/,'')??c.completedAt.slice(0,10)),text(t('quests.rewardBase',{exp:n(c.baseExperience)})),c.bonusLines.map(l=>text(t('quests.rewardSkill',{name:t(`skills.${l.skillId}.name`),exp:n(l.experience)}))),text(t('quests.rewardTotal',{exp:n(c.experienceAwarded)}),'body'),text(t('quests.rewardGold',{gold:n(c.goldAwarded)}))]});});}
export function achievementViews(game,now=new Date()){const e=game.inventory.equipment;return achievementProgress({facts:game.completions.map(c=>({questId:c.questId,questType:c.recordedQuestType,category:c.recordedCategory,periodKey:c.recordedPeriodKey})),level:game.character.level,lifetimeGoldEarned:game.player.lifetimeGoldEarned,pointsSpent:pointsSpent(game.character.stats),skillsUnlocked:game.skills.length,ownedItemIds:game.inventory.entries.map(e=>e.itemId),equippedSlots:occupiedSlotCount([e.weaponItemId,e.armorItemId,e.accessoryItemId]),today:now},game.unlockedAchievements);}
