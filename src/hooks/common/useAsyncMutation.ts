import { useCallback, useRef, useState } from 'react'
import { getErrorMessage } from '@/utils'
import type { MutationState } from '@/types'

export interface UseAsyncMutationResult<TData, TVariables> extends MutationState<TData> {
  execute: (variables: TVariables) => Promise<TData | undefined>
  reset: () => void
}

export function useAsyncMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
): UseAsyncMutationResult<TData, TVariables> {
  const mountedRef = useRef(true)
  const [state, setState] = useState<MutationState<TData>>({
    status: 'idle',
    data: null,
    error: null,
  })

  const reset = useCallback(() => {
    if (!mountedRef.current) {
      return
    }

    setState({
      status: 'idle',
      data: null,
      error: null,
    })
  }, [])

  const execute = useCallback(
    async (variables: TVariables) => {
      if (!mountedRef.current) {
        return undefined
      }

      setState((currentState) => ({
        ...currentState,
        status: 'loading',
        error: null,
      }))

      try {
        const result = await mutationFn(variables)

        if (mountedRef.current) {
          setState({
            status: 'success',
            data: result,
            error: null,
          })
        }

        return result
      } catch (error) {
        const message = getErrorMessage(error)

        if (mountedRef.current) {
          setState({
            status: 'error',
            data: null,
            error: message,
          })
        }

        throw error
      }
    },
    [mutationFn],
  )

  return {
    ...state,
    execute,
    reset,
  }
}
