import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '@/utils'
import type { AsyncState } from '@/types'

export interface UseAsyncOptions {
  immediate?: boolean
}

export interface UseAsyncResult<TData> extends AsyncState<TData> {
  execute: () => Promise<TData | undefined>
  reset: () => void
}

export function useAsync<TData>(asyncFunction: () => Promise<TData>, options: UseAsyncOptions = {}): UseAsyncResult<TData> {
  const { immediate = true } = options
  const mountedRef = useRef(true)
  const [state, setState] = useState<AsyncState<TData>>({
    status: 'idle',
    data: null,
    error: null,
  })

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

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

  const execute = useCallback(async () => {
    if (!mountedRef.current) {
      return undefined
    }

    setState((currentState) => ({
      ...currentState,
      status: 'loading',
      error: null,
    }))

    try {
      const result = await asyncFunction()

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
  }, [asyncFunction])

  useEffect(() => {
    if (immediate) {
      void execute()
    }
  }, [execute, immediate])

  return {
    ...state,
    execute,
    reset,
  }
}
