import { el, Panel, InlineFeedback, Icon, AppText } from '../../ui/index.js';
import { loadStyle } from '../shared/view.js';
import { renderWardrobePanel } from '../../../character/WardrobePanel.js';
import { renderPresetPortrait } from '../../../character/PresetPortrait.js';
import { characterPresets } from '../../../character/characterPresets.js';
import { characterUi } from '../../../character/characterPresetStore.js';
import { appearanceOptions } from '../../../character/appearanceOptions.js';
import { findOutfit, withOutfit } from '../../../character/outfitCatalog.js';
import { outfitAccess } from '../../domain/catalog/wardrobeShop.js';
import { appearanceNormalizers, availableAppearance, normalizeAppearance } from '../../../character/appearanceSave.js';
import { getProgramDefaultColor, resetCharacterColor } from '../../../character/DefaultAppearanceColors.js';
import { findPet, petGroups } from '../../../character/petCatalog.js';
import { teamCatalog } from '../../../character/teamCatalog.js';
import { characterEffects, findCharacterEffect } from '../../../character/effectCatalog.js';
import { showCharacterEffect } from '../../ui/characterEffect.js';

const profiles = { cat: 'catAppearance', witch: 'witchAppearance', candyMaid: 'maidAppearance', broomMaid: 'cinderellaAppearance' };
const doctorFields = { hair: 'doctorHair', skin: 'doctorSkin', glasses: 'doctorGlasses', hat: 'doctorHat', outfit: 'doctorOutfit', background: 'characterBackground' };
const lockIcon = 'https://cdn-icons-png.flaticon.com/512/63/63541.png';
const lockCredit = 'https://www.flaticon.com/free-icon/locked-padlock_63541';

function lockedOutfitBadge() {
  const fallback = el('span', { className: 'wardrobe-lock-fallback', text: '🔒︎' });
  const image = el('img', { alt: '', width: 15, height: 15, hidden: true,
    referrerPolicy: 'no-referrer',
    on: { load: () => { image.hidden = false; fallback.hidden = true; } } });
  image.src = lockIcon;
  return el('span', { className: 'wardrobe-lock-badge', 'aria-hidden': 'true' }, [fallback, image]);
}

function renderPetCatalog(game, equippedPetId, language) {
  const owned = new Set(game.settings?.ownedPets ?? []);
  const en = language === 'en';
  return el('div', { className: 'wardrobe-pet-catalog stack' }, petGroups.map(group => el('section', { className: 'stack' }, [
    AppText({ text: group.name[en ? 'en' : 'vi'], variant: 'heading', tag: 'h3' }),
    el('div', { className: 'wardrobe-pet-grid' }, group.pets.map(pet => {
      const isOwned = owned.has(pet.id);
      const isEquipped = equippedPetId === pet.id;
      const name = pet.name[en ? 'en' : 'vi'];
      return el('button', { type: 'button', className: `wardrobe-pet-choice${isOwned ? '' : ' wardrobe-pet-choice--locked'}`,
        'data-pet-id': pet.id, 'aria-pressed': String(isEquipped), 'aria-label': name }, [
        el('span', { className: `wardrobe-pet-art${isOwned ? '' : ' wardrobe-pet-art--locked'}` }, [
          el('img', { src: pet.source, alt: '', loading: 'lazy', decoding: 'async' }),
          isOwned ? null : lockedOutfitBadge(),
        ]),
        AppText({ text: name, variant: 'caption' }),
        AppText({ text: isEquipped ? (en ? 'Following' : 'Đang đồng hành')
          : isOwned ? (en ? 'Owned' : 'Đã sở hữu')
            : (en ? 'Not unlocked · 2,000 Gold / 100 Ruby' : 'Chưa mở · 2.000 Gold / 100 Ruby'), variant: 'caption' }),
      ]);
    })),
  ])));
}

function renderTeamCatalog(game, equippedTeamId, previewId, language) {
  const owned = new Set(game.settings?.ownedTeams ?? []);
  const en = language === 'en';
  return el('section', { className: 'wardrobe-team-catalog stack' }, [
    AppText({ text: en ? 'National team jerseys' : 'Áo đội tuyển quốc gia', variant: 'heading', tag: 'h3' }),
    el('div', { className: 'wardrobe-team-grid' }, teamCatalog.map(team => {
      const isOwned = owned.has(team.id);
      const isEquipped = equippedTeamId === team.id;
      const isPreview = previewId === team.id;
      const name = team.name[en ? 'en' : 'vi'];
      return el('button', { type: 'button', className: `wardrobe-team-choice${isOwned ? '' : ' wardrobe-team-choice--locked'}`,
        'data-team-id': team.id, 'aria-pressed': String(isPreview || (!previewId && isEquipped)), 'aria-label': name }, [
        el('span', { className: `wardrobe-team-art${isOwned ? '' : ' wardrobe-team-art--locked'}` }, [
          el('img', { src: team.source, alt: '', loading: 'lazy', decoding: 'async' }),
          isOwned ? null : lockedOutfitBadge(),
        ]),
        AppText({ text: name, variant: 'caption' }),
        AppText({ text: isEquipped ? (en ? 'Equipped' : 'Đang mặc')
          : isOwned ? (en ? 'Owned' : 'Đã sở hữu')
            : (en ? 'Not unlocked · 2,000 Gold / 100 Ruby' : 'Chưa mở · 2.000 Gold / 100 Ruby'), variant: 'caption' }),
      ]);
    })),
  ]);
}

function renderEffectCatalog(game, draft, previewId, en) {
  const owned = new Set(game.settings?.ownedEffects ?? []);
  return el('section', { className: 'stack' }, [
    AppText({ text: en ? 'Character effects' : 'Hiệu ứng nhân vật', variant: 'heading', tag: 'h3' }),
    el('div', { className: 'wardrobe-pet-grid' }, characterEffects.map(effect => {
      const unlocked = owned.has(effect.id);
      const active = (previewId ?? draft.effectId) === effect.id;
      return el('button', {
        type: 'button', className: `wardrobe-pet-choice${unlocked ? '' : ' wardrobe-effect-locked'}`,
        'data-effect-id': effect.id, 'data-focus': `effect-${effect.id}`, 'aria-pressed': String(active),
      }, [
        el('span', { className: 'wardrobe-effect-icon', text: effect.icon, 'aria-hidden': 'true' }),
        AppText({ text: effect[en ? 'en' : 'vi'], variant: 'caption' }),
        el('span', { className: 'row wardrobe-effect-status' }, [
          unlocked ? null : lockedOutfitBadge(),
          AppText({ text: unlocked ? (draft.effectId === effect.id ? (en ? 'Selected' : 'Đang chọn') : (en ? 'Owned' : 'Đã sở hữu'))
            : (en ? 'Not unlocked · Preview' : 'Chưa mở · Xem demo'), variant: 'caption' }),
        ]),
      ]);
    })),
    previewId ? el('button', { type: 'button', className: 'button button--secondary', 'data-stop-effect-preview': '',
      text: en ? 'Close preview' : 'Tắt xem demo' }) : null,
    draft.effectId ? el('button', { type: 'button', className: 'button button--secondary', 'data-effect-id': '',
      text: en ? 'Remove effect' : 'Bỏ hiệu ứng' }) : null,
  ]);
}

export function createWardrobe(context, rerender) {
  loadStyle('../../../character/character.css');
  const query = context.route?.query;
  const requestedItem = findOutfit(query?.get('preset'), query?.get('outfit'));
  let linkPending = !!requestedItem;
  const requestedCategory = query?.get('category');
  let requestedEffect = requestedCategory === 'effects' ? findCharacterEffect(query.get('effect')) : null;
  const validCategories = new Set(appearanceOptions.map(option => option.id));
  let draft, savedKey, owner, lockedPreview, lockedPetPreview, lockedTeamPreview, lockedEffectPreview;
  let category = linkPending ? 'outfit' : validCategories.has(requestedCategory) ? requestedCategory : 'hair';
  let saving = false, message = '', error = '';
  const uid = () => context.stores.getState().user?.uid ?? context.stores.getState().game?.uid;
  function render(game) {
    const saved = availableAppearance(game.settings);
    const key = JSON.stringify(saved);
    if (owner !== uid() || !draft || (key !== savedKey && !saving)) {
      lockedPreview = null;
      lockedPetPreview = null;
      lockedTeamPreview = null;
      lockedEffectPreview = null;
      owner = uid(); draft = structuredClone(saved); savedKey = key; message = ''; error = '';
    }
    if (linkPending) {
      linkPending = false;
      if (outfitAccess(game.settings, requestedItem.preset, requestedItem.id) !== 'locked') {
        draft = withOutfit({ ...draft, preset: requestedItem.preset, christmasOutfitId: null, teamId: null }, requestedItem.preset, requestedItem.id);
      }
    }
    if (requestedEffect) {
      if ((game.settings?.ownedEffects ?? []).includes(requestedEffect.id)) {
        draft.effectId = requestedEffect.id;
      }
      requestedEffect = null;
    }
    draft = availableAppearance(game.settings, draft);
    if (lockedPreview && (lockedPreview.preset !== draft.preset
      || outfitAccess(game.settings, lockedPreview.preset, lockedPreview.id) !== 'locked')) lockedPreview = null;
    const preview = lockedPreview ? withOutfit({ ...draft, christmasOutfitId: null, teamId: null }, lockedPreview.preset, lockedPreview.id)
      : lockedTeamPreview ? { ...draft, christmasOutfitId: null, teamId: lockedTeamPreview } : draft;
    Object.assign(characterUi, preview, { appearanceCategory: category });
    const en = context.i18n.getLanguage() === 'en';
    const root = el('section', { className: 'character-wardrobe stack' });
    const panel = el('div');
    // All markup comes from the branch's fixed catalogs and normalized appearance values.
    panel.innerHTML = renderWardrobePanel({ presets: characterPresets, selected: draft.preset, saving, data: saved,
      session: owner ? { user: { id: owner } } : null, language: en ? 'en' : 'vi', portrait: renderPresetPortrait,
      panel: (title, body) => `<h2>${title}</h2>${body}` });
    const petOnStage = lockedPetPreview ?? draft.petId;
    const stagePet = petOnStage ? findPet(petOnStage) : null;
    if (stagePet) for (const stage of panel.querySelectorAll('#preview, #wardrobe-appearance-preview')) {
      stage.append(el('img', { className: 'wardrobe-pet-companion', src: stagePet.source,
        alt: stagePet.name[en ? 'en' : 'vi'], 'aria-hidden': 'true' }));
    }
    const stageEffect = findCharacterEffect(lockedEffectPreview ?? draft.effectId);
    if (stageEffect) for (const stage of panel.querySelectorAll('#preview, #wardrobe-appearance-preview')) {
      showCharacterEffect(stage, stageEffect);
    }
    const outfitButtons = 'button[data-outfit], button[data-cinderella-category="outfit"]';
    let hasLockedOutfits = false;
    for (const button of panel.querySelectorAll(outfitButtons)) {
      const id = button.dataset.outfit ?? button.dataset.cinderellaChoice;
      const item = findOutfit(draft.preset, id);
      if (!item || outfitAccess(game.settings, draft.preset, id) !== 'locked') continue;
      button.dataset.lockedOutfit = id;
      hasLockedOutfits = true;
      button.append(el('span', { className: 'wardrobe-lock', text: en
        ? `Not unlocked · ${item.price.gold.toLocaleString('en')} Gold / ${item.price.ruby} Ruby`
        : `Chưa mở · ${item.price.gold.toLocaleString('vi')} Gold / ${item.price.ruby} Ruby` }),
      lockedOutfitBadge());
    }
    if (lockedPreview) {
      const query = new URLSearchParams({ preset: lockedPreview.preset, outfit: lockedPreview.id });
      panel.querySelector('.wardrobe-preview-column').append(el('a', {
        className: 'button button--primary wardrobe-shop-link',
        href: context.router.href(`/shop?${query}`),
        text: en ? 'Go to Shop' : 'Đi đến cửa hàng',
      }));
    }
    if (lockedPetPreview) {
      const petQuery = new URLSearchParams({ category: 'pets', pet: lockedPetPreview });
      panel.querySelector('.wardrobe-preview-column')?.append(el('a', {
        className: 'button button--primary wardrobe-shop-link',
        href: context.router.href(`/shop?${petQuery}`),
        text: en ? 'Go to Shop' : 'Đi đến cửa hàng',
      }));
    }
    if (lockedTeamPreview) {
      const teamQuery = new URLSearchParams({ category: 'teams', team: lockedTeamPreview });
      panel.querySelector('.wardrobe-preview-column')?.append(el('a', {
        className: 'button button--primary wardrobe-shop-link',
        href: context.router.href(`/shop?${teamQuery}`),
        text: en ? 'Go to Shop' : 'Đi đến cửa hàng',
      }));
    }
    if (lockedEffectPreview) {
      const effectQuery = new URLSearchParams({ category: 'effects', effect: lockedEffectPreview });
      panel.querySelector('.wardrobe-preview-column')?.append(el('a', {
        className: 'button button--primary wardrobe-shop-link', href: context.router.href(`/shop?${effectQuery}`),
        text: en ? 'Buy effect in Shop' : 'Mua hiệu ứng trong Cửa hàng',
      }));
    }
    if (category === 'pets') panel.querySelector('.wardrobe-appearance-options')?.append(renderPetCatalog(game, draft.petId, en ? 'en' : 'vi'));
    if (category === 'teams') {
      panel.querySelector('.wardrobe-appearance-options')?.append(renderTeamCatalog(game, draft.teamId, lockedTeamPreview, en ? 'en' : 'vi'));
    }
    if (category === 'effects') panel.querySelector('.wardrobe-appearance-options')?.append(renderEffectCatalog(game, draft, lockedEffectPreview, en));
    if (hasLockedOutfits) panel.append(el('a', { className: 'wardrobe-lock-credit', href: lockCredit,
      target: '_blank', rel: 'noopener noreferrer',
      text: en ? 'Lock icon by Freepik · Flaticon' : 'Biểu tượng khóa của Freepik · Flaticon' }));
    const save = panel.querySelector('#save-preset');
    if (save) save.disabled = saving || !!lockedPreview || !!lockedPetPreview || !!lockedTeamPreview || !!lockedEffectPreview || JSON.stringify(normalizeAppearance(draft)) === key;
    root.append(Panel({ children: [panel, InlineFeedback({ message }), InlineFeedback({ message: error, tone: 'danger' })] }));
    root.addEventListener('click', event => {
      if (saving) return;
      const target = event.target.closest('button'); if (!target) return;
      if (target.hasAttribute('data-stop-effect-preview')) {
        lockedEffectPreview = null; rerender(); return;
      }
      if (target.dataset.effectId !== undefined) {
        const id = target.dataset.effectId;
        if (!id || (game.settings?.ownedEffects ?? []).includes(id)) {
          draft.effectId = id || null;
          lockedEffectPreview = null;
        } else lockedEffectPreview = id;
        message = ''; error = ''; rerender(); return;
      }
      if (target.dataset.lockedOutfit) {
        lockedPreview = findOutfit(draft.preset, target.dataset.lockedOutfit);
        message = ''; error = ''; rerender();
        return;
      }
      if (target.dataset.petId) {
        const petId = target.dataset.petId;
        if ((game.settings?.ownedPets ?? []).includes(petId)) {
          draft.petId = petId;
          lockedPetPreview = null;
        } else lockedPetPreview = petId;
        message = ''; error = ''; rerender();
        return;
      }
      if (target.dataset.teamId) {
        lockedPreview = null;
        const teamId = target.dataset.teamId;
        if ((game.settings?.ownedTeams ?? []).includes(teamId)) {
          draft.teamId = teamId;
          draft.christmasOutfitId = null;
          lockedTeamPreview = null;
        } else lockedTeamPreview = teamId;
        message = ''; error = ''; rerender();
        return;
      }
      if (target.id === 'save-preset') { void persist(); return; }
      if (target.dataset.preset || target.dataset.outfit !== undefined
        || target.dataset.cinderellaCategory === 'outfit') lockedPreview = null;
      if (target.dataset.outfit !== undefined || target.dataset.cinderellaCategory === 'outfit') {
        draft.christmasOutfitId = null;
        draft.teamId = null;
        lockedTeamPreview = null;
      }
      if (target.dataset.preset) { lockedPetPreview = null; lockedTeamPreview = null; lockedEffectPreview = null; }
      if (target.dataset.preset) draft.preset = target.dataset.preset;
      const profile = profiles[draft.preset];
      if (target.dataset.cinderellaChoice && profile) {
        draft[profile] = appearanceNormalizers[profile]({ ...draft[profile], [target.dataset.cinderellaCategory]: target.dataset.cinderellaChoice });
      }
      for (const [attribute, field] of Object.entries(doctorFields)) {
        if (target.dataset[attribute] !== undefined && (draft.preset === 'scientist' || attribute === 'background')) draft[field] = appearanceNormalizers[field](target.dataset[attribute]);
      }
      const color = target.dataset.defaultColor;
      if (color && getProgramDefaultColor(draft.preset, color)) {
        if (profile) draft[profile] = appearanceNormalizers[profile](resetCharacterColor(draft.preset, draft[profile], color));
        else { const field = { hairColor: 'doctorHairColor', glassesColor: 'doctorGlassesColor', hatColor: 'doctorHatColor' }[color]; if (field) draft[field] = getProgramDefaultColor(draft.preset, color); }
      }
      message = ''; error = ''; rerender();
    });
    root.addEventListener('change', event => {
      if (saving) return;
      const input = event.target, profile = profiles[draft.preset];
      if (input.dataset.cinderellaColor && profile) {
        draft[profile] = appearanceNormalizers[profile]({ ...draft[profile], [input.dataset.cinderellaColor]: input.value });
      }
      const field = { 'doctor-hair-color': 'doctorHairColor', 'doctor-glasses-color': 'doctorGlassesColor', 'doctor-hat-color': 'doctorHatColor' }[input.id];
      if (field && draft.preset === 'scientist') draft[field] = appearanceNormalizers[field](input.value);
      rerender();
    });
    return root;
  }
  async function persist() {
    if (lockedPreview || lockedPetPreview || lockedTeamPreview || lockedEffectPreview) return;
    const account = owner, requested = normalizeAppearance(draft);
    if (!account || account !== uid()) return;
    saving = true; error = ''; message = ''; rerender();
    try {
      await context.commands.saveCharacterAppearance(requested);
      if (context.signal.aborted || account !== uid()) return;
      savedKey = JSON.stringify(requested);
      const en = context.i18n.getLanguage() === 'en';
      message = document.querySelector('.fixture-label') ? (en ? 'Preview saved in the demo only.' : 'Đã lưu trong bản xem thử, chưa lưu vào hệ thống.')
        : (en ? 'Character saved to your LifeQuest account.' : 'Đã lưu nhân vật vào tài khoản LifeQuest.');
    } catch (caught) {
      if (account === uid() && caught?.code === 'shop_outfit_locked') {
        error = context.i18n.getLanguage() === 'en' ? 'Access to this outfit has expired.' : 'Quyền sử dụng bộ đồ này đã hết hạn.';
      } else if (account === uid() && caught?.code === 'shop_team_locked') {
        error = context.i18n.getLanguage() === 'en' ? 'Purchase this team jersey before equipping it.' : 'Hãy mua áo đội tuyển trước khi trang bị.';
      } else if (account === uid()) error = context.i18n.getLanguage() === 'en' ? 'Could not save. Please retry.' : 'Chưa lưu được nhân vật. Vui lòng thử lại.';
    } finally { saving = false; if (!context.signal.aborted && account === uid()) rerender(); }
  }
  function renderCategories(disabled, showOptions) {
    const en = context.i18n.getLanguage() === 'en';
    const icons = { hair: 'cut-outline', skin: 'color-palette-outline', glasses: 'glasses-outline', hat: 'hat-outline', outfit: 'shirt-outline', background: 'paint-bucket-outline', effects: 'sparkles-outline', pets: 'paw-outline', teams: 'football-outline' };
    return el('div', { className: 'profile-appearance-categories' }, appearanceOptions.map(option =>
      el('button', { type: 'button', className: 'choice profile-appearance-choice', 'aria-label': option.labels[en ? 'en' : 'vi'], 'aria-pressed': String(category === option.id), disabled: disabled || saving, 'data-focus': `appearance-${option.id}`,
        on: { click: () => {
          category = option.id;
          if (category !== 'outfit') lockedPreview = null;
          if (category !== 'pets') lockedPetPreview = null;
          if (category !== 'teams') lockedTeamPreview = null;
          if (category !== 'effects') lockedEffectPreview = null;
          rerender();
          showOptions();
        } } }, [Icon({ name: icons[option.id], size: 22 }), AppText({ text: option.labels[en ? 'en' : 'vi'], variant: 'caption' })])));
  }
  return { render, renderCategories };
}
