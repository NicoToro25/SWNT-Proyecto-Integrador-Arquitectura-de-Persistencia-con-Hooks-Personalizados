import type { AsyncState } from '@/types';
export interface UseAsyncOptions {
    immediate?: boolean;
}
export interface UseAsyncResult<TData> extends AsyncState<TData> {
    execute: () => Promise<TData | undefined>;
    reset: () => void;
}
export declare function useAsync<TData>(asyncFunction: () => Promise<TData>, options?: UseAsyncOptions): UseAsyncResult<TData>;
