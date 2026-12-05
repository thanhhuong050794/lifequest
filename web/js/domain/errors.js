export class DomainError extends Error {
    /** @param {string} message */
    constructor(message) {
        super(message);
        this.name = 'DomainError';
        this.kind = 'domain';
        this.code = message;
    }
}
/**
 * @param {never} value
 * @returns {never}
 */
export function assertNever(value) {
    throw new DomainError(`Unexpected value: ${String(value)}`);
}
