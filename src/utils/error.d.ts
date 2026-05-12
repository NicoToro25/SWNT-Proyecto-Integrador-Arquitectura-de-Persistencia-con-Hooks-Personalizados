export declare enum AppErrorCode {
    UNKNOWN = "UNKNOWN",
    VALIDATION = "VALIDATION",
    AUTH = "AUTH",
    PERMISSION = "PERMISSION",
    NOT_FOUND = "NOT_FOUND",
    NETWORK = "NETWORK",
    SUPABASE = "SUPABASE"
}
export declare class AppError extends Error {
    readonly code: AppErrorCode;
    readonly details?: unknown;
    constructor(message: string, code?: AppErrorCode, details?: unknown);
}
export declare function getErrorMessage(error: unknown): string;
