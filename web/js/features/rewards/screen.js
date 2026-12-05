import { el, AppText, Screen, Panel, SectionHeader, Button, Badge, InlineFeedback, CoinMark, formatNumber as n } from '../../ui/index.js';
import { mountFeature, createView, featureHeader, commandError, rarityColor, statBonuses } from '../shared/view.js';

export function mountScreen(container, context) {
  return mountFeature(container, context, (domain) => {
    const { t } = context.i18n;
    let busy = null, message = null, error = null, view;
    const buy = async (id) => {
      if (busy) return;
      busy = id; message = null; error = null; view.render();
      try { await context.commands.purchaseItem(id); message = t('equipment.purchased', { name: t(`items.${id}.name`) }); }
      catch (caught) { error = commandError(caught, t); }
      finally { busy = null; view.render(); }
    };
    view = createView(container, context, (state) => {
      const game = state.game;
      if (!game?.player || !game.inventory) return Screen({ children: featureHeader(context, 'rewards', { subtitle: t('character.saveNotReady') }) });
      const vault = Panel({ children: [AppText({ text: t('rewards.gold'), variant: 'label' }), el('div', { className: 'row', 'aria-label': t('rewards.goldLabel', { amount: game.player.gold }) }, [CoinMark(), AppText({ text: n(game.player.gold), variant: 'display' })]), AppText({ text: t('rewards.earned', { amount: n(game.player.lifetimeGoldEarned) }), variant: 'caption' })] });
      const groups = domain.types.EQUIPMENT_SLOTS.map((slot) => el('section', { className: 'stack' }, [AppText({ text: t(`character.slots.${slot}`), variant: 'label' }), domain.items.EQUIPMENT_CATALOG.filter((item) => item.slot === slot).map((item) => {
        const owned = domain.equipment.ownsItem(game.inventory, item.id), short = game.player.gold < item.price;
        const button = Button({ label: t('equipment.buy', { price: n(item.price) }), disabled: busy !== null || short, onPress: () => buy(item.id) }); button.dataset.focus = `buy-${item.id}`;
        return Panel({ children: [el('div', { className: 'row' }, [AppText({ text: t(`items.${item.id}.name`), variant: 'heading', className: 'grow' }), Badge({ label: t(`rewards.rarities.${item.rarity}`), color: rarityColor(item.rarity) })]),
          AppText({ text: t(`items.${item.id}.description`), variant: 'caption' }), AppText({ text: statBonuses(item.statBonuses, t, domain.types.STAT_KEYS), color: 'var(--color-gold-bright)' }),
          owned ? AppText({ text: t('equipment.owned'), variant: 'label', color: 'var(--color-sage)' }) : [short ? AppText({ text: t('equipment.errors.gold_short'), variant: 'caption', color: 'var(--color-danger)' }) : null, button]] });
      })]));
      return Screen({ children: [featureHeader(context, 'rewards'), vault, SectionHeader({ title: t('equipment.shopTitle'), aside: t('equipment.shopCount', { count: n(domain.items.EQUIPMENT_CATALOG.length) }) }), AppText({ text: t('equipment.shopCaption'), variant: 'caption' }), InlineFeedback({ message }), InlineFeedback({ message: error, tone: 'danger' }), groups] });
    });
    return view.dispose;
  });
}
