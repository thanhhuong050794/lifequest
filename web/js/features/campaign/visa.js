import { el } from '../../ui/index.js';

const visaSource = new URL('../../../assets/shop/visa.png', import.meta.url).href;

export function campaignVisaMark(i18n) {
  return el('img', {
    className: 'campaign-visa-mark',
    src: visaSource,
    alt: i18n.getLanguage() === 'en' ? 'Visa approved' : 'Con dấu phê duyệt Visa',
    decoding: 'async',
  });
}
