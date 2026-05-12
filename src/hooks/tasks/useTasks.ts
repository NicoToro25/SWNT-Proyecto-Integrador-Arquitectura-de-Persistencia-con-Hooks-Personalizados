import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PostgrestError } from '@supabase/supabase-js'
import { supabase } from '@/services/supabase'
import { AppError } from '@/utils/error'
import { AppErrorCode, getErrorMessage } from '@/utils/error'
import type { CreateTaskDTO, UpdateTaskDTO } from '@/types/api'
import type { Task } from '@/types/entities'
import { TaskPriority, TaskStatus } from '@/types/enums'
import type { Database } from '@/types/supabase'

type TaskRow = Database['public']['Tables']['tasks']['Row']
type TaskInsert = Database['public']['Tables']['tasks']['Insert']
type TaskUpdate = Database['public']['Tables']['tasks']['Update']
type SupabaseChannel = ReturnType<typeof supabase.channel>

export interface TaskQueryFilters {
  status?: TaskStatus
  priority?: TaskPriority
  assignedTo?: string | null
  search?: string
}

export interface UseTasksOptions {
  projectId: string
  pageSize?: number
  initialFilters?: TaskQueryFilters
}

export interface UseTasksPagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface UseTasksReturn {
  tasks: Task[]
  isLoading: boolean
  isRefreshing: boolean
  error: AppError | null
  pagination: UseTasksPagination
  refresh: () => Promise<void>
  loadNextPage: () => Promise<void>
  loadPreviousPage: () => Promise<void>
  setFilters: (filters: TaskQueryFilters) => Promise<void>
  createTask: (input: Omit<CreateTaskDTO, 'projectId'>) => Promise<Task>
  updateTask: (taskId: string, input: UpdateTaskDTO) => Promise<Task>
  deleteTask: (taskId: string) => Promise<void>
  hasRealtime: boolean
}

interface TaskRealtimePayload {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: TaskRow | null
  old: TaskRow | null
}

interface TaskListState {
  tasks: Task[]
  isLoading: boolean
  isRefreshing: boolean
  error: AppError | null
  pagination: UseTasksPagination
  hasRealtime: boolean
  filters: TaskQueryFilters
}

interface TaskQueryResult {
  tasks: Task[]
  total: number
}

const DEFAULT_PAGE_SIZE = 20

function toAppError(error: PostgrestError | Error | unknown): AppError {
  if (error instanceof AppError) {
    return error
  }

  if (error instanceof Error) {
    return new AppError(error.message, AppErrorCode.SUPABASE, error)
  }

  if (typeof error === 'object' && error !== null && 'message' in error && typeof (error as { message?: unknown }).message === 'string') {
    const supabaseError = error as PostgrestError
    return new AppError(supabaseError.message, AppErrorCode.SUPABASE, supabaseError)
  }

  return new AppError(getErrorMessage(error), AppErrorCode.SUPABASE, error)
}

function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
    title: row.title,
    description: row.description,
    projectId: row.project_id,
    createdBy: row.created_by,
    assignedTo: row.assigned_to,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    completedAt: row.completed_at,
    tags: row.tags ?? [],
  }
}

function buildPagination(page: number, pageSize: number, total: number): UseTasksPagination {
  return {
    page,
    pageSize,
    total,
    totalPages: total > 0 ? Math.ceil(total / pageSize) : 0,
  }
}

function normalizeSearchValue(search?: string): string | null {
  const normalized = search?.trim()

  if (!normalized) {
    return null
  }

  return normalized.replace(/[,*]/g, '').replace(/%/g, '')
}

function matchesTaskFilters(task: Task, projectId: string, filters: TaskQueryFilters): boolean {
  if (task.projectId !== projectId) {
    return false
  }

  if (filters.status && task.status !== filters.status) {
    return false
  }

  if (filters.priority && task.priority !== filters.priority) {
    return false
  }

  if (filters.assignedTo !== undefined) {
    if (filters.assignedTo === null) {
      if (task.assignedTo !== null && task.assignedTo !== undefined) {
        return false
      }
    } else if (task.assignedTo !== filters.assignedTo) {
      return false
    }
  }

  const searchValue = normalizeSearchValue(filters.search)

  if (searchValue) {
    const haystack = [task.title, task.description ?? '', ...(task.tags ?? [])].join(' ').toLowerCase()
    if (!haystack.includes(searchValue.toLowerCase())) {
      return false
    }
  }

  return true
}

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((leftTask, rightTask) => {
    const rightCreatedAt = new Date(rightTask.createdAt).getTime()
    const leftCreatedAt = new Date(leftTask.createdAt).getTime()

    if (rightCreatedAt !== leftCreatedAt) {
      return rightCreatedAt - leftCreatedAt
    }

    return rightTask.updatedAt.localeCompare(leftTask.updatedAt)
  })
}

function upsertTask(tasks: Task[], nextTask: Task, pageSize: number): Task[] {
  const nextTasks = tasks.filter((task) => task.id !== nextTask.id)
  nextTasks.push(nextTask)

  return sortTasks(nextTasks).slice(0, pageSize)
}

function removeTask(tasks: Task[], taskId: string): Task[] {
  return tasks.filter((task) => task.id !== taskId)
}

function createTaskPayloadFromRow(row: TaskRow, eventType: TaskRealtimePayload['eventType']): TaskRealtimePayload {
  return {
    eventType,
    new: eventType === 'DELETE' ? null : row,
    old: eventType === 'INSERT' ? null : row,
  }
}

function buildTaskQuery(
  projectId: string,
  page: number,
  pageSize: number,
  filters: TaskQueryFilters,
) {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('tasks')
    .select('*', { count: 'exact' })
    .eq('project_id', projectId)

  if (filters.status) {
    query = query.eq('status', filters.status)
  }

  if (filters.priority) {
    query = query.eq('priority', filters.priority)
  }

  if (filters.assignedTo !== undefined) {
    if (filters.assignedTo === null) {
      query = query.is('assigned_to', null)
    } else {
      query = query.eq('assigned_to', filters.assignedTo)
    }
  }

  const searchValue = normalizeSearchValue(filters.search)

  if (searchValue) {
    const searchPattern = `%${searchValue}%`
    query = query.or(`title.ilike.${searchPattern},description.ilike.${searchPattern}`)
  }

  return query.order('created_at', { ascending: false }).range(from, to)
}

function createBaseState(pageSize: number, initialFilters: TaskQueryFilters): TaskListState {
  return {
    tasks: [],
    isLoading: false,
    isRefreshing: false,
    error: null,
    pagination: buildPagination(1, pageSize, 0),
    hasRealtime: false,
    filters: initialFilters,
  }
}

export function useTasks(options: UseTasksOptions): UseTasksReturn {
  const { projectId, pageSize = DEFAULT_PAGE_SIZE, initialFilters = {} } = options
  const initialFiltersRef = useRef(initialFilters)
  const [state, setState] = useState<TaskListState>(() => createBaseState(pageSize, initialFiltersRef.current))
  const mountedRef = useRef(false)
  const fetchVersionRef = useRef(0)
  const realtimeVersionRef = useRef(0)
  const channelRef = useRef<SupabaseChannel | null>(null)

  const applyTaskEventToState = useCallback(
    (payload: TaskRealtimePayload) => {
      if (!mountedRef.current) {
        return
      }

      setState((currentState) => {
        const nextPageSize = currentState.pagination.pageSize
        const nextTasks = [...currentState.tasks]
        const previousTask = payload.old ? mapTaskRow(payload.old) : null
        const nextTask = payload.new ? mapTaskRow(payload.new) : null
        const previousMatches = previousTask ? matchesTaskFilters(previousTask, projectId, currentState.filters) : false
        const nextMatches = nextTask ? matchesTaskFilters(nextTask, projectId, currentState.filters) : false

        let totalDelta = 0

        if (payload.eventType === 'INSERT' && nextTask) {
          if (nextMatches) {
            totalDelta = 1
            return {
              ...currentState,
              tasks: upsertTask(nextTasks, nextTask, nextPageSize),
              pagination: buildPagination(
                currentState.pagination.page,
                nextPageSize,
                currentState.pagination.total + totalDelta,
              ),
              error: null,
            }
          }

          return currentState
        }

        if (payload.eventType === 'UPDATE' && previousTask && nextTask) {
          if (previousMatches && !nextMatches) {
            totalDelta = -1
            return {
              ...currentState,
              tasks: removeTask(nextTasks, previousTask.id),
              pagination: buildPagination(
                currentState.pagination.page,
                nextPageSize,
                Math.max(0, currentState.pagination.total + totalDelta),
              ),
              error: null,
            }
          }

          if (!previousMatches && nextMatches) {
            totalDelta = 1
          }

          if (previousMatches || nextMatches) {
            return {
              ...currentState,
              tasks: upsertTask(nextTasks, nextTask, nextPageSize),
              pagination: buildPagination(
                currentState.pagination.page,
                nextPageSize,
                Math.max(0, currentState.pagination.total + totalDelta),
              ),
              error: null,
            }
          }

          return currentState
        }

        if (payload.eventType === 'DELETE' && previousTask) {
          if (!previousMatches) {
            return currentState
          }

          return {
            ...currentState,
            tasks: removeTask(nextTasks, previousTask.id),
            pagination: buildPagination(
              currentState.pagination.page,
              nextPageSize,
              Math.max(0, currentState.pagination.total - 1),
            ),
            error: null,
          }
        }

        return currentState
      })
    },
    [projectId],
  )

  const fetchTaskPage = useCallback(
    async ({
      page,
      filters,
      mode,
    }: {
      page: number
      filters: TaskQueryFilters
      mode: 'initial' | 'refresh'
    }) => {
      if (!projectId) {
        setState((currentState) => ({
          ...currentState,
          tasks: [],
          isLoading: false,
          isRefreshing: false,
          error: null,
          pagination: buildPagination(1, pageSize, 0),
          hasRealtime: false,
          filters,
        }))

        return
      }

      const currentFetchVersion = ++fetchVersionRef.current
      const syncVersionAtStart = realtimeVersionRef.current

      setState((currentState) => ({
        ...currentState,
        isLoading: mode === 'initial',
        isRefreshing: mode === 'refresh',
        error: null,
        filters,
        pagination: {
          ...currentState.pagination,
          page,
          pageSize,
        },
      }))

      const response = await buildTaskQuery(projectId, page, pageSize, filters)

      if (!mountedRef.current || currentFetchVersion !== fetchVersionRef.current) {
        return
      }

      if (realtimeVersionRef.current !== syncVersionAtStart) {
        void fetchTaskPage({ page, filters, mode })
        return
      }

      const error = response.error

      if (error) {
        setState((currentState) => ({
          ...currentState,
          isLoading: false,
          isRefreshing: false,
          error: toAppError(error),
        }))

        return
      }

      const total = response.count ?? 0
      const totalPages = total > 0 ? Math.ceil(total / pageSize) : 0
      const safePage = totalPages > 0 ? Math.min(page, totalPages) : 1

      if (safePage !== page) {
        void fetchTaskPage({ page: safePage, filters, mode })
        return
      }

      const nextTasks = (response.data ?? []).map(mapTaskRow)

      setState((currentState) => ({
        ...currentState,
        tasks: nextTasks,
        isLoading: false,
        isRefreshing: false,
        error: null,
        filters,
        pagination: buildPagination(page, pageSize, total),
      }))
    },
    [pageSize, projectId],
  )

  const refresh = useCallback(async () => {
    await fetchTaskPage({
      page: state.pagination.page,
      filters: state.filters,
      mode: 'refresh',
    })
  }, [fetchTaskPage, state.filters, state.pagination.page])

  const loadNextPage = useCallback(async () => {
    const nextPage = state.pagination.page + 1

    if (state.pagination.totalPages > 0 && nextPage > state.pagination.totalPages) {
      return
    }

    await fetchTaskPage({
      page: nextPage,
      filters: state.filters,
      mode: 'refresh',
    })
  }, [fetchTaskPage, state.filters, state.pagination.page, state.pagination.totalPages])

  const loadPreviousPage = useCallback(async () => {
    const previousPage = Math.max(1, state.pagination.page - 1)

    if (previousPage === state.pagination.page) {
      return
    }

    await fetchTaskPage({
      page: previousPage,
      filters: state.filters,
      mode: 'refresh',
    })
  }, [fetchTaskPage, state.filters, state.pagination.page])

  const setFilters = useCallback(
    async (filters: TaskQueryFilters) => {
      await fetchTaskPage({
        page: 1,
        filters,
        mode: 'refresh',
      })
    },
    [fetchTaskPage],
  )

  const createTask = useCallback(
    async (input: Omit<CreateTaskDTO, 'projectId'>) => {
      const taskPayload: TaskInsert = {
        project_id: projectId,
        title: input.title,
        description: input.description ?? null,
        created_by: input.createdBy,
        assigned_to: input.assignedTo ?? null,
        status: input.status ?? TaskStatus.TODO,
        priority: input.priority ?? TaskPriority.MEDIUM,
        due_date: input.dueDate ?? null,
        tags: input.tags ?? [],
      }

      const { data, error } = await supabase.from('tasks').insert(taskPayload as never).select('*').single()

      if (error || !data) {
        throw toAppError(error ?? new Error('Unable to create task'))
      }

      realtimeVersionRef.current += 1
      applyTaskEventToState(createTaskPayloadFromRow(data, 'INSERT'))

      return mapTaskRow(data)
    },
    [applyTaskEventToState, projectId],
  )

  const updateTask = useCallback(
    async (taskId: string, input: UpdateTaskDTO) => {
      const taskPayload: TaskUpdate = {
        title: input.title,
        description: input.description ?? undefined,
        assigned_to: input.assignedTo,
        status: input.status,
        priority: input.priority,
        due_date: input.dueDate ?? undefined,
        completed_at: input.completedAt ?? undefined,
        tags: input.tags,
      }

      const { data, error } = await supabase.from('tasks').update(taskPayload as never).eq('id', taskId).select('*').single()

      if (error || !data) {
        throw toAppError(error ?? new Error('Unable to update task'))
      }

      realtimeVersionRef.current += 1
      applyTaskEventToState(createTaskPayloadFromRow(data, 'UPDATE'))

      return mapTaskRow(data)
    },
    [applyTaskEventToState],
  )

  const deleteTask = useCallback(
    async (taskId: string) => {
      const taskToDelete = state.tasks.find((task) => task.id === taskId)

      const { error } = await supabase.from('tasks').delete().eq('id', taskId)

      if (error) {
        throw toAppError(error)
      }

      if (taskToDelete) {
        realtimeVersionRef.current += 1
        const taskRow: TaskRow = {
          id: taskToDelete.id,
          title: taskToDelete.title,
          description: taskToDelete.description ?? null,
          project_id: taskToDelete.projectId,
          created_by: taskToDelete.createdBy,
          assigned_to: taskToDelete.assignedTo ?? null,
          status: taskToDelete.status,
          priority: taskToDelete.priority,
          due_date: taskToDelete.dueDate ?? null,
          completed_at: taskToDelete.completedAt ?? null,
          tags: taskToDelete.tags,
          created_at: taskToDelete.createdAt,
          updated_at: taskToDelete.updatedAt,
          deleted_at: taskToDelete.deletedAt ?? new Date().toISOString(),
        }

        applyTaskEventToState(createTaskPayloadFromRow(taskRow, 'DELETE'))
      }
    },
    [applyTaskEventToState, state.tasks],
  )

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!projectId) {
      setState(createBaseState(pageSize, initialFiltersRef.current))
      return undefined
    }

    fetchVersionRef.current += 1
    realtimeVersionRef.current += 1
    setState(createBaseState(pageSize, initialFiltersRef.current))

    const channel = supabase
      .channel(`tasks:${projectId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          const taskPayload: TaskRealtimePayload = {
            eventType: payload.eventType as TaskRealtimePayload['eventType'],
            new: (payload.new as TaskRow | null) ?? null,
            old: (payload.old as TaskRow | null) ?? null,
          }

          realtimeVersionRef.current += 1
          applyTaskEventToState(taskPayload)
        },
      )
      .subscribe((status) => {
        if (!mountedRef.current) {
          return
        }

        setState((currentState) => ({
          ...currentState,
          hasRealtime: status === 'SUBSCRIBED',
        }))
      })

    channelRef.current = channel

    void fetchTaskPage({
      page: 1,
      filters: initialFiltersRef.current,
      mode: 'initial',
    })

    return () => {
      if (channelRef.current) {
        void supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [applyTaskEventToState, fetchTaskPage, pageSize, projectId])

  const pagination = useMemo(() => state.pagination, [state.pagination])

  return {
    tasks: state.tasks,
    isLoading: state.isLoading,
    isRefreshing: state.isRefreshing,
    error: state.error,
    pagination,
    refresh,
    loadNextPage,
    loadPreviousPage,
    setFilters,
    createTask,
    updateTask,
    deleteTask,
    hasRealtime: state.hasRealtime,
  }
}