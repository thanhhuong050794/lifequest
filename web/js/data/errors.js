export class AppError extends Error {
  constructor(code, { kind = 'persistence', operation = '', retryable = false,
    commitStatus = 'not_committed', cause, field } = {}) {
    super(code, cause ? { cause } : undefined);
    this.name = 'AppError';
    Object.assign(this, { code, kind, operation, retryable, commitStatus });
    if (field) this.field = field;
  }
}

export function normalizeError(error, operation) {
  if (error instanceof AppError) {
    if (!error.operation) error.operation = operation;
    return error;
  }
  if (error?.name === 'DomainError') {
    return new AppError(error.code ?? error.message, { kind: 'domain', operation, cause: error });
  }
  const source = String(error?.code ?? '');
  const raw = source.replace(/^(auth|firestore)\//, '');
  const code = ({ 'permission-denied': 'permission_denied', 'network-request-failed': 'unavailable',
    'failed-precondition': 'unavailable', aborted: 'conflict', 'deadline-exceeded': 'unavailable',
    'email-already-in-use': 'account_exists', 'invalid-email': 'invalid-email',
    'invalid-credential': 'invalid-credential', 'wrong-password': 'invalid-credential',
    'user-not-found': 'invalid-credential', 'weak-password': 'weak-password',
    'too-many-requests': 'too_many_requests', 'operation-not-allowed': 'operation_not_allowed'
  })[raw] ?? raw.replaceAll('-', '_');
  return new AppError(code || 'unexpected', { operation,
    kind: source.startsWith('auth/') ? 'auth' : 'persistence',
    retryable: ['offline', 'unavailable', 'conflict'].includes(code), cause: error });
}
