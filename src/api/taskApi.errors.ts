import type { TaskErrors } from '../utils/validation';

export type ErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND' | 'STORAGE_ERROR';

/** Galat dari lapisan data (localStorage maupun server). Kode sama dengan kontrak 8c. */
export class TaskApiError extends Error {
  code: ErrorCode;
  fields?: TaskErrors;

  constructor(code: ErrorCode, message: string, fields?: TaskErrors) {
    super(message);
    this.code = code;
    this.fields = fields;
  }
}
