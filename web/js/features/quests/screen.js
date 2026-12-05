import {mount,Screen,text,section,link,card,feedback,el,Panel,Button} from './common.js';
import {TextField,DestinationHeader} from '../../ui/index.js';
import {questEntries,recentCompletions} from '../../domain/services/questService.js';
import {questLogSections,storyBoard} from '../../domain/services/systemQuestService.js';
import {catalogLabels} from './questText.js';
const filters=['all','today','main','side','weekly','completed'];
export function mountScreen(container,context){return mount(container,context,(game,ui)=>{
  const {t}=context.i18n,filter=filters.includes(context.route.query.get('filter'))?context.route.query.get('filter'):'all';
  const search=TextField({label:t('quests.searchLabel'),value:ui.local.query??'',placeholder:t('quests.searchPlaceholder'),onChangeText:v=>{ui.local.query=v;ui.render();}});search.input.dataset.focus='quest-search';
  const entries=questEntries(game.quests,game.occurrences,filter,ui.local.query??'',new Date(),catalogLabels(t));
  const sections=questLogSections(game.quests,game.occurrences,new Date(),catalogLabels(t));
  const dashboard=filter==='all'&&!ui.local.query?.trim();
  const list=(rows,empty)=>rows.length?rows.map(e=>card(e,game,context,ui)):text(t(empty));
  const story=storyBoard(game.quests).chapters.map(ch=>{
    const details=el('details',{open:ui.local.open?.[ch.templateId]??ch.state==='available'},[el('summary',{text:t(`quests.catalog.${ch.templateId}.title`)}),el('div',{className:'stack'},[text(t('quests.story.progress',{done:ch.requiredDone,total:ch.requiredTotal})),ch.state==='locked'?text(t('quests.story.locked')):ch.questId?link(context,t('quests.story.close'),`/quest/${encodeURIComponent(ch.questId)}`):null,ch.objectives.map(o=>el('div',{className:'journey-objective'},[o.questId&&o.state!=='locked'?link(context,t(`quests.catalog.${o.templateId}.title`),`/quest/${encodeURIComponent(o.questId)}`):text(t(`quests.catalog.${o.templateId}.title`),'body'),text(t(o.state==='locked'?'quests.story.locked':o.state==='completed'?'quests.recorded':o.required?'quests.required':'quests.optional'))]))])]);
    details.addEventListener('toggle',()=>{(ui.local.open??={})[ch.templateId]=details.open;});return Panel({className:'journey-story',children:details});});
  return Screen({children:[DestinationHeader({eyebrow:t('quests.eyebrow'),title:t('quests.title'),subtitle:t('quests.subtitle'),router:context.router,settingsLabel:t('navigation.settings')}),el('div',{className:'journey-actions'},[link(context,t('quests.create'),'/quest/edit'),link(context,t('quests.board.open'),'/quest/board')]),search,el('nav',{className:'journey-filters','aria-label':t('quests.form.type')},filters.map(f=>{const b=Button({label:t(`quests.filters.${f}`),tone:f===filter?'primary':'secondary',onPress:()=>context.router.navigate(`/quests?filter=${f}`)});b.setAttribute('aria-pressed',String(f===filter));return b;})),feedback(ui,t),dashboard?[section(t('quests.dashboard.story'),story),...['dailies','weeklies','acceptedSides','custom'].map((key,i)=>section(t(['quests.dashboard.today','quests.dashboard.weekly','quests.dashboard.accepted','quests.dashboard.custom'][i]),list(sections[key],['quests.empty.today','quests.empty.weekly','quests.empty.accepted','quests.empty.custom'][i]))),section(t('quests.dashboard.recent'),recentCompletions(game.quests,game.occurrences,5).map(e=>card(e,game,context,ui,false)))]:list(entries,`quests.empty.${ui.local.query?'search':filter==='all'?'search':filter}`)]});
});}
