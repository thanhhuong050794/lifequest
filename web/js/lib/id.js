/**
 * @returns {string}
 */
export function createId() {
    const cryptoApi = globalThis.crypto;
    if (!cryptoApi?.randomUUID) {
        throw new Error('crypto.randomUUID is unavailable in this runtime.');
    }
    return cryptoApi.randomUUID();
}
