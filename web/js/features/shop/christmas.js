import { AppText, Badge, Button, CharacterMark, InlineFeedback, Panel, Screen, ScreenHeader, SectionHeader, el } from '../../ui/index.js';
import { createView } from '../shared/view.js';
import { availableAppearance } from '../../../character/appearanceSave.js';
import { christmasCharacters, christmasItems } from '../../../character/christmasCollection.js';
import { renderAppearancePortrait } from '../../../character/PresetPortrait.js';
import { renderChristmasGarmentCard } from '../../../character/ChristmasGarments.js';
import { getShopSave, hasChristmasPass } from '../../domain/catalog/wardrobeShop.js';
import { findCharacterEffect } from '../../../character/effectCatalog.js';
import { showCharacterEffect } from '../../ui/characterEffect.js';

const snowfall = findCharacterEffect('snowfall');

export function mountScreen(container, context) {
  const l = (vi, en) => context.i18n.getLanguage() === 'en' ? en : vi;
  const initial = availableAppearance(context.stores.getState().game?.settings);
  let preset = initial.preset, outfitId = initial.christmasOutfitId, frameId = initial.christmasFrameId;
  let busy = false, message = '', error = '';
  const select = (nextPreset, nextOutfit, nextFrame) => {
    preset = nextPreset; outfitId = nextOutfit; frameId = nextFrame;
    message = ''; error = ''; view.render();
  };
  const save = async appearance => {
    if (busy) return;
    busy = true; message = ''; error = ''; view.render();
    try {
      await context.commands.saveCharacterAppearance(appearance);
      message = l('Đã lưu trang phục và khung vào Nhân vật.', 'Outfit and frame saved to Character.');
    } catch (caught) {
      error = caught?.code === 'shop_christmas_pass_required'
        ? l('Cần Thẻ mùa giải còn hiệu lực để lưu.', 'An active Season Pass is needed to save.')
        : l('Chưa lưu được. Vui lòng thử lại.', 'Could not save. Please try again.');
    } finally { busy = false; view.render(); }
  };
  const view = createView(container, context, ({ game }) => {
    const header = ScreenHeader({ eyebrow: 'LifeQuest', title: l('Mùa Giáng sinh', 'Christmas Season') });
    const back = Button({ label: l('Về Cửa hàng', 'Back to Shop'), tone: 'secondary',
      onPress: () => context.router.navigate('/shop') });
    if (!game) return Screen({ children: [header, back] });
    if (!hasChristmasPass(game.settings)) {
      const purchased = getShopSave(game.settings).plans?.christmas;
      return Screen({ children: [header, Panel({ children: [
        AppText({ text: purchased ? l('Thẻ mùa giải đã hết hiệu lực', 'Your Season Pass has expired')
          : l('Bạn cần mua Thẻ mùa giải', 'You need a Season Pass'), variant: 'heading', tag: 'h2' }),
        AppText({ text: purchased
          ? l('Mua lại Thẻ mùa giải trong mục Nhận ưu đãi để mở bộ sưu tập Giáng sinh.', 'Buy a new Season Pass in Offers to reopen the Christmas Collection.')
          : l('Mua Thẻ mùa giải trong mục Nhận ưu đãi để mở trang phục và khung Giáng sinh cho cả 5 nhân vật.', 'Buy the Season Pass in Offers to unlock Christmas outfits and frames for all 5 characters.') }),
        Button({ label: l('Đến Nhận ưu đãi · Thẻ mùa giải', 'View Season Pass in Offers'),
          onPress: () => context.router.navigate('/shop?offer=christmas') }),
      ] }), back] });
    }
    const saved = availableAppearance(game.settings);
    const appearance = { ...saved, preset, christmasOutfitId: outfitId, christmasFrameId: frameId,
      teamId: outfitId ? null : saved.teamId };
    const collection = christmasItems(preset);
    const portrait = (look, height) => el('div', { className: 'christmas-portrait', innerHTML: renderAppearancePortrait(look, height) });
    const options = (isFrame) => el('section', { className: 'stack' }, [
      SectionHeader({ title: isFrame ? l('Khung Giáng sinh', 'Christmas Frames') : l('Trang phục Noel', 'Christmas Outfits') }),
      el('div', { className: 'christmas-options' }, collection.map(item => {
        const id = isFrame ? item.frameId : item.outfitId;
        const selected = id === (isFrame ? frameId : outfitId);
        return el('button', { type: 'button', className: 'choice christmas-option', 'aria-pressed': String(selected),
          'data-focus': id, disabled: busy,
          on: { click: () => select(preset, isFrame ? outfitId : id, isFrame ? id : frameId) } }, [
          isFrame ? CharacterMark({ characterAppearance: { ...appearance, christmasFrameId: id, effectId: null } })
            : el('span', { className: 'christmas-portrait', innerHTML: renderChristmasGarmentCard(item) }),
          AppText({ text: isFrame ? l(item.frameVi, item.frameEn) : l(item.vi, item.en), variant: 'caption' }),
        ]);
      })),
    ]);
    return Screen({ children: [header, Panel({ className: 'christmas-studio', children: [
      Badge({ label: l('Thẻ mùa giải đang hiệu lực', 'Season Pass active') }),
      el('div', { className: 'shop-filters' }, [
        el('label', { htmlFor: 'christmas-character', text: l('Nhân vật', 'Character') }),
        el('select', { id: 'christmas-character', 'data-focus': 'christmas-character', disabled: busy,
          on: { change: event => {
            const value = event.target.value;
            select(value, outfitId,
              value === saved.preset ? saved.christmasFrameId : null);
          } } }, christmasCharacters.map(character => el('option', { value: character.id,
            selected: preset === character.id, text: l(character.vi, character.en) }))),
      ]),
      showCharacterEffect(el('div', { className: 'christmas-preview' }, [
        el('span', { className: 'christmas-preview__decor', 'aria-hidden': 'true' }),
        el('div', { className: 'christmas-preview__character' }, [
          portrait(appearance, 240),
          frameId ? CharacterMark({ characterAppearance: { ...appearance, effectId: null } }) : null,
        ]),
        el('span', { className: 'christmas-preview__decor christmas-preview__decor--right', 'aria-hidden': 'true' }),
      ]), snowfall, 30),
      options(false), options(true),
      InlineFeedback({ message, tone: 'success' }), InlineFeedback({ message: error, tone: 'danger' }),
      el('div', { className: 'shop-actions' }, [
        Button({ label: l('Lưu vào Nhân vật', 'Save to Character'), disabled: busy || !outfitId || !frameId,
          onPress: () => save(appearance) }),
        message ? Button({ label: l('Mở Nhân vật', 'Open Character'), tone: 'secondary',
          onPress: () => context.router.navigate('/character') }) : null,
        back,
      ]),
    ] })] });
  });
  return () => view.dispose();
}
