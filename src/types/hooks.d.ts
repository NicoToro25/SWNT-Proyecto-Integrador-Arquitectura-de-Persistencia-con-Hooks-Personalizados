export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
export interface AsyncState<TData> {
    status: AsyncStatus;
    data: TData | null;
    error: string | null;
}
export interface MutationState<TData> {
    status: AsyncStatus;
    data: TData | null;
    error: string | null;
}
export interface AsyncControls {
    reset: () => void;
    refetch: () => Promise<void>;
}
