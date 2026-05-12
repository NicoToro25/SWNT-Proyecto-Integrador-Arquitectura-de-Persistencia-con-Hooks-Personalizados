import type { AppErrorCode } from '@/utils/error';
export interface ErrorPayload {
    message: string;
    code?: AppErrorCode;
    details?: unknown;
}
export interface FieldError {
    field: string;
    message: string;
}
export interface ValidationErrorPayload extends ErrorPayload {
    fields?: FieldError[];
}
