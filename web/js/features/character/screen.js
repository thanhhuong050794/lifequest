import { availableAppearance } from '../../../character/appearanceSave.js';
import { getCharacterTitle } from '../../../character/characterTitles.js';
import { findPet } from '../../../character/petCatalog.js';
import { findTeam } from '../../../character/teamCatalog.js';
import { createWardrobe } from './wardrobe.js';
import { el, AppText, Screen, Panel, ProgressBar, ProfileAvatar, SectionHeader, Button, TextField, Badge, EmptyState, InlineFeedback, Rule, formatNumber as n } from '../../ui/index.js';
import { mountFeature, createView, featureHeader, loadStyle, commandError, rarityColor, statBonuses } from '../shared/view.js';

function CharacterTitleFrame({ title = '' } = {}) {
  return el('span', { className: 'character-title-frame', 'aria-hidden': title ? null : 'true' },
    el('span', { className: 'character-title-frame__text', text: title }));
}

export function mountScreen(container, context) {
  loadStyle('../character/style.css');
  return mountFeature(container, context, (domain) => {
    const { t } = context.i18n;
    const local = { busy: false, message: null, error: null, selectedItem: null, staged: {}, profileName: null };
    let view;
    const wardrobe = createWardrobe(context, () => view?.render());
    const run = async (action, success) => {
      if (local.busy) return;
      local.busy = true; local.message = null; local.error = null; view.render();
      try { const result = await action(); if (!context.signal.aborted) success?.(result); }
      catch (error) { local.error = commandError(error, t, domain.rules.MAX_EQUIPPED_ACTIVE_SKILLS); }
      finally { local.busy = false; view.render(); }
    };
    const section = (title, children, aside) => el('section', { className: 'character-section' }, [SectionHeader({ title, aside }), children]);
    function equipment(game) {
      const { inventory } = game;
      const selected = domain.items.findCatalogItem(local.selectedItem);
      const detail = selected && domain.equipment.ownsItem(inventory, selected.id) ? selected : null;
      const occupied = detail ? domain.equipment.equippedItemId(inventory.equipment, detail.slot) : null;
      const slotRows = domain.types.EQUIPMENT_SLOTS.map((slot) => {
        const id = domain.equipment.equippedItemId(inventory.equipment, slot), item = domain.items.findCatalogItem(id);
        return el('div', { className: 'equipment-slot' }, [
          el('button', { type: 'button', className: 'equipment-select stack', 'data-focus': `slot-${slot}`, disabled: !item, on: { click: () => { local.selectedItem = id; view.render(); } } }, [AppText({ text: t(`character.slots.${slot}`), variant: 'label' }), AppText({ text: item ? t(`items.${id}.name`) : t('character.emptySlot'), variant: 'heading' }), item ? AppText({ text: statBonuses(item.statBonuses, t, domain.types.STAT_KEYS), variant: 'caption', color: 'var(--color-gold-bright)' }) : null]),
          item ? el('div', { className: 'row' }, [Badge({ label: t(`rewards.rarities.${item.rarity}`), color: rarityColor(item.rarity) }), Button({ label: t('equipment.unequip'), tone: 'secondary', disabled: local.busy, onPress: () => run(() => context.commands.unequipItem(slot), (result) => { local.message = t('equipment.unequipped', { name: t(`items.${result.itemId}.name`) }); }) })]) : null]);
      });
      const entries = inventory.entries.map((entry) => {
        const item = domain.items.findCatalogItem(entry.itemId), equipped = item && domain.equipment.equippedItemId(inventory.equipment, item.slot) === item.id;
        return el('button', { className: 'equipment-select', type: 'button', 'aria-pressed': String(local.selectedItem === entry.itemId), 'data-focus': `item-${entry.itemId}`, on: { click: () => { local.selectedItem = entry.itemId; view.render(); } } }, Panel({ children: [el('div', { className: 'row' }, [AppText({ text: item ? t(`items.${item.id}.name`) : t('character.unknownItem'), variant: 'heading', className: 'grow' }), item ? Badge({ label: t(`rewards.rarities.${item.rarity}`), color: rarityColor(item.rarity) }) : null]),
          item ? AppText({ text: t(equipped ? 'equipment.slotLineEquipped' : 'equipment.slotLine', { slot: t(`character.slots.${item.slot}`), equipped: t('equipment.equipped') }), variant: 'caption' }) : null,
          item ? AppText({ text: statBonuses(item.statBonuses, t, domain.types.STAT_KEYS), color: 'var(--color-gold-bright)' }) : null] }));
      });
      const detailNodes = detail ? [AppText({ text: t('equipment.detail'), variant: 'label' }), AppText({ text: t(`items.${detail.id}.name`), variant: 'heading' }), AppText({ text: t(`items.${detail.id}.description`), variant: 'caption' }),
        AppText({ text: statBonuses(detail.statBonuses, t, domain.types.STAT_KEYS), color: 'var(--color-gold-bright)' }),
        occupied && occupied !== detail.id ? AppText({ text: t('equipment.replaceHint', { name: t(`items.${occupied}.name`) }), variant: 'caption' }) : null,
        occupied === detail.id ? AppText({ text: t('equipment.equipped'), variant: 'label', color: 'var(--color-sage)' }) : Button({ label: t(occupied ? 'equipment.replace' : 'equipment.equip'), disabled: local.busy, onPress: () => run(() => context.commands.equipItem(detail.id), (result) => { local.selectedItem = result.itemId; local.message = t(result.replacedItemId ? 'equipment.replaced' : 'equipment.equippedFeedback', { name: t(`items.${result.itemId}.name`), previous: result.replacedItemId ? t(`items.${result.replacedItemId}.name`) : '' }); }) })] : AppText({ text: t('equipment.selectHint'), variant: 'caption' });
      return section(t('character.equipment'), [Panel({ children: slotRows }), SectionHeader({ title: t('equipment.inventory'), aside: n(inventory.entries.length) }),
        entries.length ? entries : Panel({ children: EmptyState({ icon: 'bag-outline', title: t('equipment.inventoryEmptyTitle'), message: t('equipment.inventoryEmptyMessage') }) }), Panel({ children: detailNodes })]);
    }
    function loadout(game) {
      const { character, skills, equippedActiveIds } = game;
      const categories = ['adventure', 'passive', 'active', 'stat'].map((category) => {
        const list = category === 'adventure' ? domain.skillService.skillsForClassCategory(character.classId, category) : skills.map((row) => domain.skills.findSkill(row.skillId)).filter((skill) => skill?.category === category).sort((a, b) => a.gridY - b.gridY || a.gridX - b.gridX);
        return el('div', { className: 'stack' }, [AppText({ text: t(`character.skillCategory.${category}`), variant: 'label' }), list.length ? list.map((skill) => {
          const row = domain.skillService.ownedSkill(skills, skill.id), equipped = equippedActiveIds.includes(skill.id);
          return el('div', { className: `skill-loadout-row ${equipped || (category === 'adventure' && row) ? 'skill-loadout-row--equipped' : ''}` }, [el('div', { className: 'grow stack', style: { gap: '4px' } }, [AppText({ text: t(`skills.${skill.id}.name`), variant: 'heading', color: row ? undefined : 'var(--color-muted)' }),
            AppText({ text: category === 'adventure' && !row ? t('character.adventureSealed', { level: n(skill.requiredLevel ?? 1) }) : `${category !== 'adventure' ? `${t('character.skillRankShort', { level: n(row.level) })} · ` : ''}${t(`skills.${skill.id}.effect`)}`, variant: 'caption' })]),
            category === 'active' ? Button({ label: t(equipped ? 'character.skillUnequip' : 'character.skillEquip'), tone: 'secondary', disabled: local.busy, onPress: () => run(() => context.commands.setEquippedActiveSkills(equipped ? domain.skillService.unequipActiveSkill(equippedActiveIds, skill.id) : domain.skillService.equipActiveSkill(skills, equippedActiveIds, skill.id))) }) : AppText({ text: t(category === 'adventure' ? row ? 'character.open' : 'character.skillLocked' : 'character.skillAlwaysOn'), variant: 'caption', color: row ? 'var(--color-sage)' : 'var(--color-faint)' })]);
        }) : AppText({ text: t(category === 'adventure' ? 'character.skillEmpty' : 'character.skillLoadoutEmpty'), variant: 'caption' })]);
      });
      return section(t('character.skillLoadout'), Panel({ children: [AppText({ text: t('character.skillLoadoutHint'), variant: 'caption' }), ...categories, Button({ label: t('character.openSkillTree'), onPress: () => context.router.navigate('/character/skills') })] }), t('character.skillEquippedCount', { count: n(equippedActiveIds.length), max: n(domain.rules.MAX_EQUIPPED_ACTIVE_SKILLS) }));
    }
    function attributes(game) {
      const selected = domain.types.STAT_KEYS.reduce((sum, key) => sum + (local.staged[key] ?? 0), 0), remaining = game.character.unspentStatPoints - selected;
      const equipped = domain.stats.equippedItems(game.inventory, game.items);
      const rows = domain.types.STAT_KEYS.map((key) => {
        const breakdown = domain.stats.attributeBreakdown(game.character, equipped, key, game.skills);
        return el('div', { className: 'stack', style: { gap: '8px' } }, [Rule(), el('div', { className: 'row' }, [el('div', { className: 'grow stack', style: { gap: '4px' } }, [AppText({ text: `${t(`stats.${key}`)} · ${t(`stats.abbr.${key}`)}`, variant: 'heading' }), AppText({ text: t(`stats.meaning.${key}`), variant: 'caption' }),
          AppText({ text: ['Base', 'Grown', 'Class', 'Gear', 'Skills'].map((part, index) => t(`character.breakdown${part}`, { value: n([breakdown.base, breakdown.grown, breakdown.classBonus, breakdown.equipment, breakdown.skills][index]) })).join(' · '), variant: 'caption' })]),
          el('div', { className: 'attribute-value' }, [AppText({ text: n(breakdown.effective), variant: 'stat' }), local.staged[key] ? AppText({ text: t('character.preview', { from: n(breakdown.effective), to: n(breakdown.effective + local.staged[key]) }), variant: 'caption' }) : null])]),
          game.character.unspentStatPoints > 0 ? el('div', { className: 'row' }, [el('button', { type: 'button', className: 'button button--secondary attribute-step', text: '−', 'aria-label': t('character.removeOne', { name: t(`stats.${key}`) }), 'data-focus': `minus-${key}`, disabled: local.busy || !local.staged[key], on: { click: () => { local.staged[key] -= 1; view.render(); } } }),
            AppText({ text: n(local.staged[key] ?? 0), variant: 'label' }), el('button', { type: 'button', className: 'button button--secondary attribute-step', text: '+', 'aria-label': t('character.addOne', { name: t(`stats.${key}`) }), 'data-focus': `plus-${key}`, disabled: local.busy || remaining <= 0, on: { click: () => { local.staged[key] = (local.staged[key] ?? 0) + 1; view.render(); } } })]) : null]);
      });
      return section(t('character.attributes'), Panel({ children: [AppText({ text: t('character.attributesCaption'), variant: 'caption' }), ...rows,
        game.character.unspentStatPoints > 0 ? [AppText({ text: t('character.selection', { selected: n(selected), remaining: n(remaining) }), variant: 'caption' }), Button({ label: t('character.confirmSpend'), disabled: local.busy || selected <= 0, onPress: () => run(() => context.commands.allocateAttributes({ ...local.staged }), () => { local.staged = {}; local.message = t('character.allocationSaved'); }) })] : EmptyState({ icon: 'sparkles-outline', title: t('character.allocationEmptyTitle'), message: t('character.allocationEmptyMessage') })] }), t('character.unspent', { count: n(game.character.unspentStatPoints) }));
    }
    function profile(game) {
      local.profileName ??= game.character.name;
      const isNameDirty = () => local.profileName.trim() !== game.character.name;
      const saveName = Button({ label: context.i18n.getLanguage() === 'en' ? 'Save character name' : 'Lưu tên nhân vật', disabled: local.busy || !isNameDirty(), onPress: () => {
        const code = domain.characterService.validateCharacterName(local.profileName);
        if (code) { local.error = t(`validation.${code}`); view.render(); return; }
        void run(() => context.commands.reviseCharacterProfile({ name: local.profileName.trim() }), () => {
          local.profileName = context.stores.getState().game.character.name;
          local.message = t('character.profileSaved');
        });
      } });
      const name = TextField({ label: t('character.nameLabel'), value: local.profileName, onChangeText: value => {
        local.profileName = value;
        saveName.disabled = local.busy || !isNameDirty();
      } });
      name.input.disabled = local.busy;
      const customizeLabel = context.i18n.getLanguage() === 'en' ? 'Customize character' : 'Tùy chỉnh nhân vật';
      const showOptions = () => {
        const layout = container.querySelector('.character-page');
        if (!layout || getComputedStyle(layout).gridTemplateAreas !== 'none') return;
        const options = layout.querySelector('#wardrobe-appearance');
        options?.focus({ preventScroll: true });
        options?.scrollIntoView({ block: 'start' });
      };
      const card = section(t('character.profileTitle'), Panel({ children: [name, saveName,
        AppText({ text: customizeLabel, variant: 'label' }), wardrobe.renderCategories(local.busy, showOptions)] }));
      card.classList.add('character-profile');
      return card;
    }
    view = createView(container, context, (state) => {
      const game = state.game;
      if (!game?.character || !game.inventory) return Screen({ children: featureHeader(context, 'character', { subtitle: t('character.saveNotReady') }) });
      const character = game.character, required = domain.levelService.experienceToAdvance(character.level);
      const appearance = availableAppearance(game.settings);
      const avatar = ProfileAvatar({ character, settings: game.settings });
      const identity = Panel({ className: 'character-identity-panel', children: [
        el('div', { className: 'character-identity' }, [
          el('div', { className: 'character-identity__profile' }, [
            avatar,
            appearance.petId ? el('img', { className: 'character-companion', src: findPet(appearance.petId)?.source,
              alt: findPet(appearance.petId)?.name[context.i18n.getLanguage() === 'en' ? 'en' : 'vi'] ?? '' }) : null,
            appearance.teamId ? el('img', { className: 'character-team-jersey-mark', src: findTeam(appearance.teamId)?.source,
              alt: findTeam(appearance.teamId)?.name[context.i18n.getLanguage() === 'en' ? 'en' : 'vi'] ?? '' }) : null,
            el('div', { className: 'grow' }, [
              AppText({ text: character.name, variant: 'heading' }),
              AppText({ text: character.classId ? t(`classes.${character.classId}.name`) : t('character.unchosen'), variant: 'caption' }),
            ]),
          ]),
          CharacterTitleFrame({ title: getCharacterTitle(character.classId, appearance.preset) }),
          el('div', { className: 'character-identity__level' }, [
            AppText({ text: t('character.levelShort'), variant: 'label' }),
            AppText({ text: n(character.level), variant: 'stat' }),
          ]),
        ]),
        ProgressBar({ value: character.experience, max: required, label: t('common.exp') }), AppText({ text: t('character.expProgress', { current: n(character.experience), required: n(required) }), variant: 'caption' }),
        AppText({ text: `${t('character.skillPoints', { count: n(character.unspentSkillPoints) })} · ${t('character.unspent', { count: n(character.unspentStatPoints) })}`, variant: 'caption' })] });
      const layout = el('div', { className: 'character-page' }, [
        el('div', { className: 'stack character-page__wardrobe' }, [identity, wardrobe.render(game)]),
        el('aside', { className: 'character-page__profile' }, profile(game)),
        el('div', { className: 'stack character-page__equipment' }, [equipment(game), loadout(game), attributes(game)]),
      ]);
      return Screen({ children: [featureHeader(context, 'character'), InlineFeedback({ message: local.message }), InlineFeedback({ message: local.error, tone: 'danger' }), layout] });
    });
    return view.dispose;
  });
}
