import { el, AppText, Screen, Panel, SectionHeader, Button, Badge, InlineFeedback, CoinMark, Icon, CharacterMark } from '../../ui/index.js';
import { createView, featureHeader, loadStyle, commandError } from '../shared/view.js';
import { outfitCatalog, outfitFields, withOutfit } from '../../../character/outfitCatalog.js';
import { availableAppearance, normalizeAppearance } from '../../../character/appearanceSave.js';
import { renderPresetPortrait } from '../../../character/PresetPortrait.js';
import { petGroups } from '../../../character/petCatalog.js';
import { characterEffects, effectPrice } from '../../../character/effectCatalog.js';
import { showCharacterEffect } from '../../ui/characterEffect.js';
import { teamCatalog } from '../../../character/teamCatalog.js';
import { elementBadgeSource } from '../../../character/ElementBadge.js';
import { getShopSave, outfitAccess, planIsActive, planPurchaseBlock, shopPlans, rubyPacks, SHOP_SIMULATION_ENABLED } from '../../domain/catalog/wardrobeShop.js';
import { backgroundGroups, backgroundSource } from '../../domain/catalog/backgrounds.js';
import { shopCosmetic } from '../../domain/catalog/shopCosmetics.js';
import { avatarFrameCharacters, avatarFrameTiers, equippedAvatarFrame } from '../../domain/catalog/avatarFrames.js';
import { memeCatalog } from '../../domain/catalog/memes.js';
import { shopIcons } from './icons.js';

const asset = name => new URL(`../../../assets/shop/${name}`, import.meta.url).href;
const subscriptionDiscount = 70;
const subscriptions = ['plusMonth', 'plusHalfYear', 'lifetime'];
const backgroundIcons = {
  health: 'heart-outline', fitness: 'barbell-outline', learning: 'book-outline',
  work: 'bag-outline', mindfulness: 'leaf-outline', social: 'person-outline',
  creative: 'color-palette-outline', exploration: 'compass-outline', home: 'home-outline',
};

function benefitIcon(kind) {
  const [id, , , fallbackName] = shopIcons[kind];
  const fallback = Icon({ name: fallbackName, size: 16 });
  const image = el('img', { alt: '', width: 16, height: 16, hidden: true, referrerPolicy: 'no-referrer',
    on: { load: () => { image.hidden = false; fallback.hidden = true; } } });
  image.src = `https://cdn-icons-png.flaticon.com/512/${id.slice(0, -3)}/${id}.png`;
  return el('span', { className: 'shop-benefit-icon', 'aria-hidden': 'true' }, [fallback, image]);
}

function benefitList(rows) {
  return el('ul', { className: 'shop-benefits' }, rows.map(([kind, text]) =>
    el('li', {}, [benefitIcon(kind), el('span', { text })])));
}

function rubySimulationHeader(title) {
  const header = SectionHeader({ title });
  header.querySelector('h2').append(' ', benefitIcon('simulation'));
  return header;
}
const names = {
  scientist: ['Bác sĩ', 'Doctor'], broomMaid: ['Lọ Lem', 'Cinderella'], candyMaid: ['Hầu gái', 'Maid'],
  witch: ['Phù thủy tím', 'Purple Witch'], cat: ['Mèo đen', 'Black Cat'],
};

function portrait(game, item, large = false) {
  const a = withOutfit(normalizeAppearance(game.settings?.characterAppearance), item.preset, item.id);
  const node = el('div', { className: `shop-preview${large ? ' shop-preview--large' : ''}`, 'aria-hidden': 'true' });
  node.innerHTML = renderPresetPortrait(item.preset, large ? 295 : 150, a.doctorHair, a.doctorHairColor,
    a.doctorSkin, a.doctorGlasses, a.doctorGlassesColor, a.doctorHat, a.doctorHatColor,
    a.doctorOutfit, a.cinderellaAppearance, a.maidAppearance, a.witchAppearance, a.catAppearance);
  const badgeSource = elementBadgeSource(item.preset);
  if (badgeSource) node.append(el('img', { className: 'shop-element-badge', src: badgeSource, alt: '', 'aria-hidden': 'true' }));
  return node;
}

export function mountScreen(container, context) {
  void loadStyle('../shop/style.css');
  const { query } = context.route;
  const requestedTeam = query.get('team');
  const presetIds = Object.keys(outfitFields);
  let preset = presetIds.includes(query.get('preset')) ? query.get('preset')
    : normalizeAppearance(context.stores.getState().game?.settings?.characterAppearance).preset;
  let preview = outfitCatalog.find(item => item.preset === preset && item.id === query.get('outfit'));
  const shopCategories = ['outfits', 'frames', 'backgrounds', 'special', 'effects', 'pets', 'teams'];
  let category = shopCategories.includes(query.get('category')) ? query.get('category') : 'outfits';
  const linkedSeasonOffer = query.get('offer') === 'christmas';
  let tab = linkedSeasonOffer ? 'offers' : 'catalog', order, busy = false, uncertain = false;
  let framePreset = preset;
  const initialBackground = context.getContentBackground();
  let backgroundGroup = backgroundGroups.find(({ items }) => items.some(({ id }) => id === initialBackground)) ?? backgroundGroups[0];
  let notice = '', error = '';
  const en = () => context.i18n.getLanguage() === 'en';
  const l = (vi, english) => en() ? english : vi;
  const n = amount => new Intl.NumberFormat(l('vi-VN', 'en-US')).format(amount);
  const dong = amount => `${n(amount)}₫`;
  const caption = text => AppText({ text, variant: 'caption' });
  const grid = (children, extra = '') => el('div', { className: `shop-grid ${extra}` }, children);
  const actions = (...children) => el('div', { className: 'shop-actions' }, children);
  const image = (filename, width, className) => el('img', { className, src: asset(filename), alt: '', width, height: width });
  const ruby = amount => el('span', { className: 'shop-price' }, [image('Ruby.png', 24, 'shop-ruby'), `${n(amount)} Ruby`]);
  const button = (label, onPress, disabled = false, tone = 'secondary') => Button({ label, onPress, disabled, tone });
  const itemName = item => item[l('vi', 'en')] ?? item.vi ?? item.id;
  const focus = id => {
    view.render();
    const node = container.querySelector(`#${id}`);
    node?.scrollIntoView({ block: 'nearest' });
    node?.focus({ preventScroll: true });
  };
  const show = next => {
    if (busy || uncertain) return;
    tab = next; order = null; notice = ''; error = '';
    focus('shop-content');
  };
  const review = next => {
    if (busy || uncertain) return;
    order = next; notice = ''; error = '';
    focus('shop-confirm');
  };
  const dismiss = () => { order = null; error = ''; view.render(); };
  const messages = () => ({
    shop_gold_short: l('Bạn chưa có đủ Gold.', 'You do not have enough Gold.'),
    shop_ruby_short: l('Bạn chưa có đủ Ruby.', 'You do not have enough Ruby.'),
    shop_already_owned: l('Bạn đã sở hữu vật phẩm này.', 'You already own this item.'),
    shop_plan_unavailable: l('Tài khoản đã mua gói này hoặc gói vẫn còn hiệu lực.', 'This plan was already purchased or is still active.'),
    shop_simulation_unavailable: l('Thanh toán mô phỏng đang tắt.', 'Simulated payment is disabled.'),
    shop_item_not_found: l('Không tìm thấy vật phẩm hoặc gói.', 'Item or offer not found.'),
  });
  async function confirm() {
    if (!order || busy || uncertain) return;
    const current = order;
    busy = true; error = ''; view.render();
    try {
      if (current.kind === 'outfit') {
        await context.commands.purchaseOutfit(current.item.preset, current.item.id, current.currency);
      } else if (current.kind === 'cosmetic') {
        await context.commands.purchaseShopCosmetic(current.category, current.id, current.currency);
      } else {
        await context.commands.checkoutShop(current.kind, current.id);
      }
      notice = current.kind === 'outfit' ? l('Đã mua trang phục. Bạn có thể mặc và lưu trong Nhân vật.',
        'Outfit purchased. Equip and save it in Character.')
        : l('Thanh toán mô phỏng thành công.', 'Simulated payment successful.');
      if (current.kind === 'cosmetic') {
        notice = current.category === 'frame'
          ? l('Đã mua và trang bị khung avatar.', 'Avatar frame purchased and equipped.')
          : l('Đã mua vật phẩm.', 'Item purchased.');
      }
      order = null;
    } catch (caught) {
      uncertain = ['unknown', 'committed'].includes(caught?.commitStatus);
      error = uncertain ? l('Hãy tải lại trang để xem kết quả giao dịch.', 'Reload to see the transaction result.')
        : messages()[caught?.code] ?? commandError(caught, context.i18n.t);
    } finally {
      busy = false; view.render();
    }
  }

  function buyButtons(game, shop, item, access) {
    if (access === 'owned' || access === 'free') return null;
    return actions(
      button(l('Mua bằng Gold', 'Buy with Gold'), () => review({ kind: 'outfit', item, currency: 'gold' }),
        busy || uncertain || game.player.gold < item.price.gold, 'primary'),
      button(l('Mua bằng Ruby', 'Buy with Ruby'), () => review({ kind: 'outfit', item, currency: 'ruby' }),
        busy || uncertain || shop.ruby < item.price.ruby));
  }

  function cosmeticBuyButtons(game, shop, category, id, owned, name) {
    if (owned) return Badge({ label: l('Đã sở hữu', 'Owned') });
    const cosmetic = shopCosmetic(category, id);
    if (!cosmetic) return null;
    return actions(
      button(l('Mua bằng vàng', 'Buy with Gold'), () =>
        review({ kind: 'cosmetic', category, id, currency: 'gold', item: { ...cosmetic, name } }),
      busy || uncertain || game.player.gold < cosmetic.price.gold, 'primary'),
      button(l('Mua bằng Ruby', 'Buy with Ruby'), () =>
        review({ kind: 'cosmetic', category, id, currency: 'ruby', item: { ...cosmetic, name } }),
      busy || uncertain || shop.ruby < cosmetic.price.ruby),
    );
  }

  function outfitCard(game, shop, item, large = false) {
    const access = outfitAccess(game.settings, item.preset, item.id);
    const status = {
      free: l('Có sẵn', 'Included'), locked: l('Đang khóa', 'Locked'),
      owned: l('Đã sở hữu', 'Owned'), plan: l('Đang mở theo gói', 'Available with plan'),
    }[access];
    return Panel({ className: 'shop-card', children: [
      portrait(game, item, large),
      AppText({ text: itemName(item), variant: 'heading', tag: 'h3' }),
      Badge({ label: status }),
      item.free ? null : el('div', { className: 'shop-price' }, [CoinMark(), `${n(item.price.gold)} Gold`, ruby(item.price.ruby)]),
      large ? actions(
        access !== 'locked' ? el('a', { href: context.router.href(`/character?${new URLSearchParams({ preset: item.preset, outfit: item.id })}`),
          text: l('Mở trong Nhân vật', 'Open in Character') }) : null,
        button(l('Đóng xem thử', 'Close preview'), () => { preview = null; view.render(); }, busy))
        : button(l('Mặc thử', 'Try on'), () => { preview = item; focus('shop-fitting'); }, busy),
      buyButtons(game, shop, item, access),
    ] });
  }

  const planName = id => ({
    plusMonth: l('LifeQuest Plus 1 tháng', 'LifeQuest Plus 1 month'),
    plusHalfYear: l('LifeQuest Plus 6 tháng', 'LifeQuest Plus 6 months'),
    lifetime: l('Gói Trọn đời', 'Lifetime'),
    starter: l('Gói Tân thủ', 'Starter Pack'),
    christmas: l('Thẻ mùa giải', 'Season Pass'),
  })[id];

  function benefits(id) {
    const plan = shopPlans[id];
    const starterOrMonthly = id === 'starter' || id === 'plusMonth';
    const outfit = starterOrMonthly ? l('Toàn bộ trang phục Cơ bản và 3 trang phục Nổi bật đầu nhóm cho mỗi nhân vật.', 'All Basic outfits and the first 3 Standout outfits for each character.')
      : id === 'christmas' ? l('5 trang phục Noel riêng cho mỗi nhân vật.', '5 Christmas outfits for each character.')
        : l('Toàn bộ trang phục Cơ bản, toàn bộ trang phục Nổi bật và 3 trang phục Bản giới hạn đầu nhóm cho mỗi nhân vật.',
          'All Basic and Standout outfits, plus the first 3 Limited outfits for each character.');
    const frame = starterOrMonthly ? l('Toàn bộ khung cơ bản và 3 khung nổi bật.', 'All Basic frames and 3 Standout frames.')
      : id === 'christmas' ? l('5 khung Giáng sinh riêng cho mỗi nhân vật.', '5 Christmas frames for each character.')
        : l(`Toàn bộ khung cơ bản, khung nổi bật và ${id === 'lifetime' ? '3' : '1'} khung bản giới hạn.`,
          `All Basic frames, all Standout frames, and ${id === 'lifetime' ? '3 Limited frames' : '1 Limited frame'}.`);
    const duration = id === 'lifetime' ? l('Quyền dùng trang phục vĩnh viễn.', 'Permanent outfit access.')
      : id === 'christmas' ? l('Quyền lợi mùa giải có hạn 8 tuần từ lúc mua.', 'Season benefits last 8 weeks from purchase.')
        : l(`Quyền dùng trang phục trong ${plan.months} tháng.`, `Outfit access for ${plan.months} month(s).`);
    return benefitList([
      [id === 'christmas' ? 'christmas' : 'outfit', outfit], ['frame', frame], ['duration', duration],
      ['ruby', l(`${plan.ruby} Ruby giữ vĩnh viễn.`, `${plan.ruby} Ruby with no expiry.`)],
    ]);
  }

  function freeCard(shop, baseline = false) {
    const comparison = baseline ? ['starter', 'christmas'] : subscriptions;
    const current = !comparison.some(id => planIsActive(shop.plans[id]));
    return Panel({ className: 'shop-card', children: [
      el('div', { className: 'shop-plan-heading' }, AppText({ text: l('Miễn phí', 'Free'), variant: 'heading', tag: 'h3' })),
      AppText({ text: dong(0), variant: 'display' }),
      current ? Badge({ label: l('Gói hiện tại', 'Current plan') }) : null,
      benefitList([
        ['outfit', l('Trang phục nguyên bản và 2 trang phục cơ bản cho mỗi nhân vật.', 'Original outfit and 2 Basic outfits for each character.')],
        ['frame', l('2 khung cơ bản.', '2 Basic frames.')],
      ]),
    ] });
  }

  function planCard(shop, id) {
    const entry = shop.plans[id], plan = shopPlans[id], active = planIsActive(entry);
    const blocked = planPurchaseBlock(shop.plans, id);
    const discountPercent = subscriptions.includes(id) ? subscriptionDiscount
      : ['starter', 'christmas'].includes(id) ? 90 : null;
    const referencePrice = discountPercent ? Math.round(plan.price * 100 / (100 - discountPercent)) : null;
    const priceNote = {
      plusMonth: l('Kỳ hạn 1 tháng.', '1-month term.'),
      plusHalfYear: l('Kỳ hạn 6 tháng.', '6-month term.'),
      lifetime: l('Thanh toán một lần.', 'One-time payment.'),
      starter: l('Mỗi tài khoản mua một lần.', 'One purchase per account.'),
    }[id];
    const priceCaption = priceNote ? caption(priceNote) : null;
    if (id === 'starter') {
      priceCaption.classList.add('shop-icon-caption');
      priceCaption.prepend(benefitIcon('starter'));
    }
    return Panel({ className: 'shop-card', children: [
      referencePrice ? el('span', { className: 'shop-sale', text: l(`GIẢM ${discountPercent}%`, `SAVE ${discountPercent}%`) }) : null,
      el('div', { className: 'shop-plan-heading' }, AppText({ text: planName(id), variant: 'heading', tag: 'h3' })),
      el('div', { className: 'shop-plan-pricing' }, [
        referencePrice ? el('del', { text: dong(referencePrice) }) : null,
        AppText({ text: dong(plan.price), variant: 'display' }),
        priceCaption,
      ]),
      benefits(id),
      !active && entry && plan.once ? Badge({ label: l('Đã mua', 'Already purchased') }) : null,
      active ? Badge({ label: entry.expiresAt
        ? l(`Hiệu lực đến ngày ${new Date(entry.expiresAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
          `Active until ${new Date(entry.expiresAt).toLocaleDateString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' })}`)
        : l('Đã kích hoạt', 'Active') }) : null,
      actions(active && id === 'christmas'
        ? button(l('Mở bộ sưu tập Giáng sinh', 'Open Christmas Collection'), () => context.router.navigate('/shop/christmas'), busy)
        : el('button', { type: 'button', className: 'button button--primary',
          id: id === 'christmas' ? 'shop-season-pass-buy' : null,
          text: id === 'christmas' ? l('Mua Thẻ mùa giải', 'Buy Season Pass') : l('Đăng ký', 'Subscribe'),
          disabled: !SHOP_SIMULATION_ENABLED || busy || uncertain || !!blocked,
          on: { click: () => review({ kind: 'plan', id }) },
        })),
    ] });
  }

  function confirmation() {
    if (!order) return null;
    const { kind, item, id, currency } = order;
    let title, detail, perks;
    if (kind === 'outfit') {
      title = itemName(item);
      detail = currency === 'ruby' ? ruby(item.price.ruby) : `${n(item.price.gold)} Gold`;
    } else if (kind === 'cosmetic') {
      title = item.name;
      detail = currency === 'ruby' ? ruby(item.price.ruby) : `${n(item.price.gold)} Gold`;
    } else if (kind === 'ruby') {
      title = l('Nạp Ruby', 'Top up Ruby');
      detail = actions(dong(rubyPacks[id].price), ruby(rubyPacks[id].ruby));
    } else {
      title = planName(id); detail = dong(shopPlans[id].price); perks = benefits(id);
    }
    return el('section', { id: 'shop-confirm', tabIndex: -1, className: 'shop-confirm' }, Panel({ children: [
      kind === 'ruby' ? rubySimulationHeader(l('Thanh toán mô phỏng', 'Simulated payment'))
        : SectionHeader({ title: ['outfit', 'cosmetic'].includes(kind) ? l('Xác nhận mua', 'Confirm purchase') : l('Thanh toán mô phỏng', 'Simulated payment') }),
      AppText({ text: title, variant: 'heading' }), detail, perks,
      actions(button(l('Xác nhận', 'Confirm'), confirm, busy || uncertain, 'primary'),
        button(l('Quay lại', 'Back'), dismiss, busy)),
    ] }));
  }

  function backgrounds(game, shop) {
    const heading = l('Hình nền', 'Backgrounds');
    const groupLabel = l('Nhóm', 'Group');
    const categoryName = group => context.i18n.t(`quests.categories.${group}`);
    const selected = context.getContentBackground();
    const ownedBackgrounds = game.settings?.ownedBackgrounds ?? [];
    const choose = id => {
      if (id && !ownedBackgrounds.includes(id)) return;
      context.setContentBackground(id);
      view.render();
    };
    const backgroundButton = ({ label, key, active, onPress, icon }) => el('button', {
      type: 'button', className: `button button--${active ? 'primary' : 'secondary'} shop-background-button`,
      'aria-pressed': String(active), 'data-focus': key, on: { click: onPress },
    }, [icon ? el('span', { className: 'shop-background-button__icon' }, Icon({ name: icon, size: 16 })) : null,
      el('span', { className: 'shop-background-button__label', text: label })]);
    return Panel({ className: 'stack', children: [
      el('div', { className: 'row' }, [
        el('div', { className: 'grow' }, SectionHeader({ title: heading })),
        backgroundButton({
          label: l('Nền mặc định', 'Default background'), key: 'background-default',
          active: !selected, onPress: () => choose(''),
        }),
      ]),
      AppText({ text: groupLabel, variant: 'label' }),
      el('div', { className: 'shop-actions', role: 'group', 'aria-label': groupLabel },
        backgroundGroups.map(entry => backgroundButton({
          label: categoryName(entry.group), key: `background-group-${entry.group}`,
          active: entry === backgroundGroup, icon: backgroundIcons[entry.group],
          onPress: () => { backgroundGroup = entry; view.render(); },
        }))),
      grid(backgroundGroup.items.map(({ id, number }) => {
        const name = `${categoryName(backgroundGroup.group)} ${number}`;
        return Panel({ className: 'shop-card', children: [
          el('div', { className: 'shop-background-preview' },
            el('img', { src: backgroundSource(id), alt: name, loading: 'lazy', decoding: 'async' })),
          AppText({ text: name, variant: 'heading', tag: 'h3' }),
          cosmeticBuyButtons(game, shop, 'background', id, ownedBackgrounds.includes(id), name),
          ownedBackgrounds.includes(id) ? backgroundButton({
            label: selected === id ? l('Đang dùng', 'In use') : l('Dùng hình nền', 'Apply background'),
            key: id, active: selected === id, onPress: () => choose(id),
          }) : null,
        ] });
      }), 'shop-backgrounds'),
    ] });
  }

  function specialCatalog(game, shop) {
    const items = [
      ...memeCatalog.map(meme => ({
        ...meme, description: l('Meme sưu tầm', 'Collectible meme'),
      })),
      { id: 'visa', name: l('Con dấu phê duyệt', 'Visa Approved'), src: asset('visa.png'), description: l('Vật phẩm sưu tầm', 'Collectible item') },
    ];
    return Panel({ className: 'stack', children: [
      SectionHeader({ title: l('Đặc biệt', 'Special') }),
      caption(l('Meme và vật phẩm hình ảnh đặc biệt.', 'Memes and special image collectibles.')),
      grid(items.map(item => Panel({ className: 'shop-card shop-special-card', children: [
        el('div', { className: 'shop-special-preview' },
          el('img', { src: item.src, alt: item.name, loading: 'lazy', decoding: 'async' })),
        AppText({ text: item.name, variant: 'heading', tag: 'h3' }),
        caption(item.description),
        cosmeticBuyButtons(game, shop, 'special', item.id, (game.settings?.ownedSpecials ?? []).includes(item.id), item.name),
      ] })), 'shop-special-grid'),
    ] });
  }

  function frameCatalog(game, shop) {
    const seasonalFrame = availableAppearance(game.settings).christmasFrameId;
    const equipped = seasonalFrame ? null : equippedAvatarFrame(game.settings);
    const characterLabel = l('Chọn nhân vật', 'Choose a character');
    const equip = async frameId => {
      if (busy || uncertain) return;
      busy = true; error = ''; notice = ''; order = null; view.render();
      try {
        await context.commands.equipAvatarFrame(frameId);
      } catch (caught) {
        uncertain = ['unknown', 'committed'].includes(caught?.commitStatus);
        error = uncertain ? l('Hãy tải lại trang để xem khung đang dùng.', 'Reload to see the equipped frame.')
          : messages()[caught?.code] ?? commandError(caught, context.i18n.t);
      } finally {
        busy = false; view.render();
      }
    };
    const appearance = normalizeAppearance(game.settings?.characterAppearance);
    function renderTier(tier) {
      return Panel({ className: 'stack', children: [
        SectionHeader({ title: itemName(tier) }),
        grid(tier.frames.filter(frame => frame.preset === framePreset).map(frame => {
          const owned = game.settings?.ownedFrames?.includes(frame.id);
          const inUse = equipped?.id === frame.id;
          const frameName = `${itemName(tier)} ${frame.number}`;
          return Panel({ className: 'shop-card', children: [
            el('div', { className: 'shop-frame-preview' }, CharacterMark({
              characterAppearance: { ...appearance, preset: frame.preset, effectId: null, christmasFrameId: null }, frame,
            })),
            AppText({ text: frameName, variant: 'heading', tag: 'h3' }),
            el('div', { className: 'shop-price' }, [CoinMark(), l(`${n(frame.price.gold)} vàng`, `${n(frame.price.gold)} Gold`), ruby(frame.price.ruby)]),
            inUse ? Badge({ label: l('Đang dùng', 'In use') })
              : owned ? button(l('Dùng khung này', 'Equip frame'), () => equip(frame.id), busy || uncertain)
                : cosmeticBuyButtons(game, shop, 'frame', frame.id, false, `${itemName(frame)} · ${frameName}`),
          ] });
        }), 'shop-avatar-frames'),
      ] });
    }
    return el('div', { className: 'stack' }, [
      AppText({ text: characterLabel, variant: 'label' }),
      el('div', { className: 'shop-actions', role: 'group', 'aria-label': characterLabel },
        avatarFrameCharacters.map(character => {
          const active = character.preset === framePreset;
          return el('button', {
            type: 'button',
            className: `button button--${active ? 'primary' : 'secondary'}`,
            text: itemName(character),
            'aria-pressed': String(active),
            'data-focus': `frame-preset-${character.preset}`,
            disabled: busy || uncertain,
            on: { click: () => {
              framePreset = character.preset;
              order = null; notice = ''; error = '';
              view.render();
            } },
          });
        })),
      equipped || seasonalFrame ? actions(button(l('Về khung mặc định', 'Use default frame'), () => equip(null), busy || uncertain)) : null,
      avatarFrameTiers.map(renderTier),
    ]);
  }

  function petCatalog(game, shop) {
    const owned = new Set(game.settings?.ownedPets ?? []);
    return el('div', { className: 'stack shop-pet-groups' }, petGroups.map(group => el('section', { className: 'stack' }, [
      SectionHeader({ title: group.name[en() ? 'en' : 'vi'] }),
      grid(group.pets.map(pet => {
        const name = pet.name[en() ? 'en' : 'vi'];
        return Panel({ className: 'shop-card shop-pet-card', children: [
          el('div', { className: 'shop-pet-preview' }, el('img', { src: pet.source, alt: name, loading: 'lazy', decoding: 'async' })),
          AppText({ text: name, variant: 'heading', tag: 'h3' }),
          el('div', { className: 'shop-price' }, [CoinMark(), l('2.000 Gold', '2,000 Gold'), ruby(100)]),
          cosmeticBuyButtons(game, shop, 'pet', pet.id, owned.has(pet.id), name),
          owned.has(pet.id) ? el('a', { className: 'shop-pet-equip-link', href: context.router.href('/character?category=pets'),
            text: l('Chọn trong Nhân vật', 'Choose in Character') }) : null,
        ] });
      }), 'shop-pets'),
    ])));
  }

  function teamJerseyCatalog(game, shop) {
    const owned = new Set(game.settings?.ownedTeams ?? []);
    return grid(teamCatalog.map(team => {
      const name = team.name[en() ? 'en' : 'vi'];
      return Panel({ className: `shop-card shop-team-card${requestedTeam === team.id ? ' shop-team-card--requested' : ''}`, children: [
        el('div', { className: 'shop-team-preview' }, el('img', { src: team.source, alt: name, loading: 'lazy', decoding: 'async' })),
        AppText({ text: name, variant: 'heading', tag: 'h3' }),
        el('div', { className: 'shop-price' }, [CoinMark(), l('2.000 Gold', '2,000 Gold'), ruby(100)]),
        cosmeticBuyButtons(game, shop, 'team', team.id, owned.has(team.id), name),
        owned.has(team.id) ? el('a', { className: 'shop-pet-equip-link', href: context.router.href('/character?category=teams'),
          text: l('Mặc trong Nhân vật', 'Equip in Character') }) : null,
      ] });
    }), 'shop-teams');
  }

  function characterEffectCatalog(game, shop) {
    const owned = new Set(game.settings?.ownedEffects ?? []);
    const appearance = normalizeAppearance(game.settings?.characterAppearance);
    return grid(characterEffects.map(effect => {
      const name = itemName(effect);
      const stage = portrait(game, { preset: appearance.preset, id: 'original' });
      const ownedEffect = owned.has(effect.id);
      return Panel({ className: `shop-card${query.get('effect') === effect.id ? ' shop-effect-requested' : ''}`, children: [
        showCharacterEffect(stage, effect),
        AppText({ text: name, variant: 'heading', tag: 'h3' }),
        el('div', { className: 'shop-price' }, [CoinMark(), l(`${n(effectPrice.gold)} vàng`, `${n(effectPrice.gold)} Gold`), ruby(effectPrice.ruby)]),
        cosmeticBuyButtons(game, shop, 'effect', effect.id, ownedEffect, name),
        ownedEffect ? el('a', { className: 'shop-pet-equip-link',
          href: context.router.href(`/character?${new URLSearchParams({ category: 'effects', effect: effect.id })}`),
          text: l('Trang bị trong Nhân vật', 'Equip in Character') }) : null,
      ] });
    }), 'shop-character-effects');
  }

  function catalog(game, shop) {
    const tabs = { outfits: l('Trang phục', 'Outfits'), frames: l('Khung', 'Frames'), backgrounds: l('Hình nền', 'Backgrounds'), special: l('Đặc biệt', 'Special') };
    Object.assign(tabs, {
      effects: l('Hiệu ứng nhân vật', 'Character effects'),
      pets: l('Thú cưng', 'Pets'),
      teams: l('Đội tuyển yêu thích', 'Favorite team'),
    });
    const items = outfitCatalog.filter(item => item.preset === preset);
    return [
      el('div', { className: 'shop-filters shop-catalog-tabs' }, Object.entries(tabs).map(([key, label]) => button(label, () => {
        category = key; preview = null; view.render();
      }, busy, category === key ? 'primary' : 'secondary'))),
      category === 'outfits' ? [
        el('div', { className: 'shop-filters' }, [
          el('label', { htmlFor: 'shop-character', text: l('Nhân vật', 'Character') }),
          el('select', { id: 'shop-character', 'data-focus': 'shop-character', disabled: busy,
            on: { change: event => { preset = event.target.value; preview = null; view.render(); } } },
            presetIds.map(key => el('option', { value: key, selected: key === preset, text: names[key][en() ? 1 : 0] }))),
        ]),
        preview ? el('section', { id: 'shop-fitting', tabIndex: -1 }, [
          SectionHeader({ title: l('Mặc thử', 'Try on') }), outfitCard(game, shop, preview, true),
        ]) : null,
        [0, 1, 2].map(tier => {
          const selection = items.filter(item => item.tier === tier);
          return el('section', { className: 'stack' }, [
            SectionHeader({ title: selection[0]?.group[l('vi', 'en')] }),
            grid(selection.map(item => outfitCard(game, shop, item))),
          ]);
        }),
      ] : category === 'backgrounds' ? backgrounds(game, shop)
        : category === 'special' ? specialCatalog(game, shop)
          : category === 'frames' ? frameCatalog(game, shop)
            : category === 'pets' ? petCatalog(game, shop)
              : category === 'teams' ? teamJerseyCatalog(game, shop) : characterEffectCatalog(game, shop),
    ];
  }

  const view = createView(container, context, ({ game }) => {
    const header = featureHeader(context, 'shop', { subtitle: l('Ướm thử diện mạo – Mở khóa khí chất', 'Try on and unlock character outfits.') });
    if (!game?.player) return Screen({ children: header });
    const shop = getShopSave(game.settings);
    return Screen({ children: el('div', { className: 'wardrobe-shop stack' }, [
      el('div', { className: 'shop-header' }, [header, el('a', { className: 'shop-santa', href: context.router.href('/shop/christmas') }, [
        image('santa-claus.png', 84), l('Mùa Giáng sinh', 'Christmas Season'),
      ])]),
      Panel({ children: el('div', { className: 'shop-wallet' }, [
        CoinMark(), `${n(game.player.gold)} Gold`, ruby(shop.ruby),
        button(l('Nạp Ruby', 'Top up Ruby'), () => show('ruby'), busy || uncertain),
        button(l('Đăng ký các gói', 'View plans'), () => show('plans'), busy || uncertain),
        el('button', { type: 'button', className: 'shop-offers-banner', disabled: busy || uncertain,
          on: { click: () => show('offers') } }, [image('gift.png', 32, 'shop-gift'), l('Nhận ưu đãi', 'View offers')]),
        tab !== 'catalog' ? button(l('Về danh mục', 'Back to catalog'), () => show('catalog'), busy || uncertain) : null,
      ]) }),
      InlineFeedback({ message: notice }),
      InlineFeedback({ message: error, tone: 'danger' }),
      confirmation(),
      el('div', { id: 'shop-content', className: 'stack', tabIndex: -1 }, tab === 'plans' ? [
        SectionHeader({ title: l('So sánh gói', 'Compare plans') }),
        el('p', { className: 'shop-plan-tagline' }, [
          l('Nhanh tay, nhanh tay. Chỉ còn ', 'Hurry, hurry. Only '),
          el('strong', { className: 'shop-offer-count', text: '10' }),
          l(' slot cuối cùng để được hưởng giá ưu đãi này!', ' spots left at this promotional price!'),
        ]),
        caption(l('Ưu đãi mô phỏng', 'Simulated offer')),
        grid([freeCard(shop), ...subscriptions.map(id => planCard(shop, id))], 'shop-subscriptions'),
      ] : tab === 'offers' ? [
        SectionHeader({ title: l('Nhận ưu đãi', 'Offers') }),
        el('p', { className: 'shop-plan-tagline' }, [
          l('Khởi đầu ', 'Start with '), el('strong', { text: l('nổi bật', 'style') }),
          l(', rước quà ', ', claim '), el('strong', { text: l('cực chất', 'awesome rewards') }), l('!', '!'),
        ]),
        grid([freeCard(shop, true), planCard(shop, 'starter'), planCard(shop, 'christmas')], 'shop-plans'),
      ] : tab === 'ruby' ? [
        rubySimulationHeader(l('Nạp Ruby · Mô phỏng', 'Ruby top up · Simulation')),
        grid(Object.entries(rubyPacks).map(([id, pack]) => Panel({ className: 'shop-card', children: [
          ruby(pack.ruby), AppText({ text: dong(pack.price), variant: 'heading' }),
          actions(button(l('Chọn gói', 'Select pack'), () => review({ kind: 'ruby', id }), !SHOP_SIMULATION_ENABLED || busy || uncertain, 'primary')),
        ] }))),
      ] : catalog(game, shop)),
    ]) });
  });
  if (linkedSeasonOffer) requestAnimationFrame(() => {
    if (context.signal.aborted) return;
    const buy = container.querySelector('#shop-season-pass-buy');
    buy?.scrollIntoView({ block: 'center' });
    buy?.focus({ preventScroll: true });
  });
  return () => view.dispose();
}
