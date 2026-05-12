import { isRecord } from './guards'

export enum AppErrorCode {
  UNKNOWN = 'UNKNOWN',
  VALIDATION = 'VALIDATION',
  AUTH = 'AUTH',
  PERMISSION = 'PERMISSION',
  NOT_FOUND = 'NOT_FOUND',
  NETWORK = 'NETWORK',
  SUPABASE = 'SUPABASE',
}

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly details?: unknown

  constructor(message: string, code: AppErrorCode = AppErrorCode.UNKNOWN, details?: unknown) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.details = details
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  if (isRecord(error) && typeof error.message === 'string') {
    return error.message
  }

  return 'Unexpected error'
}
