const numberFormat = new Intl.NumberFormat('en-US');
/**
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
    return numberFormat.format(value);
}
