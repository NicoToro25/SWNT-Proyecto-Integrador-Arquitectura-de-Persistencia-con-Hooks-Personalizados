import type { MutationState } from '@/types';
export interface UseAsyncMutationResult<TData, TVariables> extends MutationState<TData> {
    execute: (variables: TVariables) => Promise<TData | undefined>;
    reset: () => void;
}
export declare function useAsyncMutation<TData, TVariables>(mutationFn: (variables: TVariables) => Promise<TData>): UseAsyncMutationResult<TData, TVariables>;
