import { useState } from 'react'
import { AppShell } from '@/components'
import { TaskPriority, TaskStatus } from '@/types/enums'
import { useTasks, type TaskQueryFilters } from '@/hooks'

interface TaskBoardDemoProps {
  projectId: string
  currentUserId: string
}

interface TaskFormState {
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  assignedTo: string
  tags: string
}

const DEFAULT_FORM_STATE: TaskFormState = {
  title: '',
  description: '',
  priority: TaskPriority.MEDIUM,
  status: TaskStatus.TODO,
  dueDate: '',
  assignedTo: '',
  tags: '',
}


function nextTaskStatus(currentStatus: TaskStatus): TaskStatus {
  switch (currentStatus) {
    case TaskStatus.TODO:
      return TaskStatus.IN_PROGRESS
    case TaskStatus.IN_PROGRESS:
      return TaskStatus.REVIEW
    case TaskStatus.REVIEW:
      return TaskStatus.DONE
    case TaskStatus.DONE:
      return TaskStatus.TODO
    default:
      return TaskStatus.TODO
  }
}

function nextTaskPriority(currentPriority: TaskPriority): TaskPriority {
  switch (currentPriority) {
    case TaskPriority.LOW:
      return TaskPriority.MEDIUM
    case TaskPriority.MEDIUM:
      return TaskPriority.HIGH
    case TaskPriority.HIGH:
      return TaskPriority.CRITICAL
    case TaskPriority.CRITICAL:
      return TaskPriority.LOW
    default:
      return TaskPriority.MEDIUM
  }
}

function formatTaskCount(total: number): string {
  return total.toLocaleString('es-ES')
}

function TaskCard({
  title,
  description,
  statusLabel,
  priorityLabel,
  dueDateLabel,
  assignedToLabel,
  onAdvanceStatus,
  onAdvancePriority,
  onDelete,
  disabled,
}: {
  title: string
  description?: string | null
  statusLabel: string
  priorityLabel: string
  dueDateLabel: string
  assignedToLabel: string
  onAdvanceStatus: () => void
  onAdvancePriority: () => void
  onDelete: () => void
  disabled: boolean
}) {
  return (
    <article className="task-card">
      <div className="task-card__header">
        <div>
          <p className="task-card__meta">{statusLabel} · {priorityLabel}</p>
          <h3 className="task-card__title">{title}</h3>
        </div>
        <button type="button" className="task-card__delete" onClick={onDelete} disabled={disabled}>
          Eliminar
        </button>
      </div>

      {description ? <p className="task-card__description">{description}</p> : null}

      <dl className="task-card__details">
        <div>
          <dt>Vence</dt>
          <dd>{dueDateLabel}</dd>
        </div>
        <div>
          <dt>Asignada a</dt>
          <dd>{assignedToLabel}</dd>
        </div>
      </dl>

      <div className="task-card__actions">
        <button type="button" onClick={onAdvanceStatus} disabled={disabled}>
          Avanzar estado
        </button>
        <button type="button" onClick={onAdvancePriority} disabled={disabled}>
          Rotar prioridad
        </button>
      </div>
    </article>
  )
}

export function TaskBoardDemo({ projectId, currentUserId }: TaskBoardDemoProps) {
  const [taskFormValues, setTaskFormValues] = useState<TaskFormState>(DEFAULT_FORM_STATE)
  const [filterValues, setFilterValues] = useState<TaskQueryFilters>({})
  const [pendingAction, setPendingAction] = useState<string | null>(null)

  const {
    tasks,
    isLoading,
    isRefreshing,
    error,
    pagination,
    refresh,
    loadNextPage,
    loadPreviousPage,
    setFilters,
    createTask,
    updateTask,
    deleteTask,
    hasRealtime,
  } = useTasks({
    projectId,
    pageSize: 8,
    initialFilters: filterValues,
  })

  const isBusy = isLoading || isRefreshing

  async function handleCreateTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const tags = taskFormValues.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)

    setPendingAction('create')

    try {
      await createTask({
        title: taskFormValues.title,
        description: taskFormValues.description || undefined,
        createdBy: currentUserId,
        assignedTo: taskFormValues.assignedTo || undefined,
        status: taskFormValues.status,
        priority: taskFormValues.priority,
        dueDate: taskFormValues.dueDate || undefined,
        tags,
      })

      setTaskFormValues(DEFAULT_FORM_STATE)
    } finally {
      setPendingAction(null)
    }
  }

  async function handleApplyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    await setFilters(filterValues)
  }

  async function handleAdvanceStatus(taskId: string, currentStatus: TaskStatus) {
    setPendingAction(taskId)
    try {
      await updateTask(taskId, { status: nextTaskStatus(currentStatus) })
    } finally {
      setPendingAction(null)
    }
  }

  async function handleAdvancePriority(taskId: string, currentPriority: TaskPriority) {
    setPendingAction(taskId)
    try {
      await updateTask(taskId, { priority: nextTaskPriority(currentPriority) })
    } finally {
      setPendingAction(null)
    }
  }

  async function handleDeleteTask(taskId: string) {
    setPendingAction(taskId)
    try {
      await deleteTask(taskId)
    } finally {
      setPendingAction(null)
    }
  }

  return (
    <AppShell>
      <section className="task-board">
        <header className="task-board__hero">
          <div>
            <p className="task-board__eyebrow">TaskMaster AI</p>
            <h2 className="task-board__title">Ejemplo profesional de consumo de useTasks</h2>
            <p className="task-board__subtitle">
              El componente sólo coordina presentación. El acceso a datos, realtime y sincronización viven dentro del hook.
            </p>
          </div>

          <div className="task-board__badges">
            <span>{hasRealtime ? 'Realtime activo' : 'Realtime pendiente'}</span>
            <span>{formatTaskCount(pagination.total)} tareas</span>
            <span>Página {pagination.page} de {pagination.totalPages || 1}</span>
          </div>
        </header>

        <div className="task-board__layout">
          <section className="task-board__panel">
            <div className="task-board__panel-header">
              <h3>Crear y filtrar tareas</h3>
              <button type="button" onClick={() => void refresh()} disabled={isBusy}>
                Refrescar
              </button>
            </div>

            <form className="task-form" onSubmit={handleCreateTask}>
              <div className="task-form__grid">
                <label>
                  <span>Título</span>
                  <input
                    type="text"
                    value={taskFormValues.title}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, title: event.target.value }))}
                    placeholder="Ej. Revisar arquitectura de persistencia"
                    required
                  />
                </label>

                <label>
                  <span>Asignado a</span>
                  <input
                    type="text"
                    value={taskFormValues.assignedTo}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, assignedTo: event.target.value }))}
                    placeholder="UUID del usuario"
                  />
                </label>

                <label>
                  <span>Prioridad</span>
                  <select
                    value={taskFormValues.priority}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, priority: event.target.value as TaskPriority }))}
                  >
                    {Object.values(TaskPriority).map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Estado</span>
                  <select
                    value={taskFormValues.status}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, status: event.target.value as TaskStatus }))}
                  >
                    {Object.values(TaskStatus).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Fecha límite</span>
                  <input
                    type="date"
                    value={taskFormValues.dueDate}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, dueDate: event.target.value }))}
                  />
                </label>

                <label className="task-form__full-width">
                  <span>Tags separadas por coma</span>
                  <input
                    type="text"
                    value={taskFormValues.tags}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, tags: event.target.value }))}
                    placeholder="frontend, supabase, realtime"
                  />
                </label>

                <label className="task-form__full-width">
                  <span>Descripción</span>
                  <textarea
                    value={taskFormValues.description}
                    onChange={(event) => setTaskFormValues((current) => ({ ...current, description: event.target.value }))}
                    placeholder="Describe el trabajo sin agregar lógica en el componente"
                    rows={4}
                  />
                </label>
              </div>

              <div className="task-form__actions">
                <button type="submit" disabled={pendingAction === 'create'}>
                  Crear tarea
                </button>
              </div>
            </form>

            <form className="task-filters" onSubmit={handleApplyFilters}>
              <div className="task-form__grid">
                <label>
                  <span>Filtro de estado</span>
                  <select
                    value={filterValues.status ?? ''}
                    onChange={(event) => setFilterValues((current) => ({
                      ...current,
                      status: event.target.value ? (event.target.value as TaskStatus) : undefined,
                    }))}
                  >
                    <option value="">Todos</option>
                    {Object.values(TaskStatus).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Filtro de prioridad</span>
                  <select
                    value={filterValues.priority ?? ''}
                    onChange={(event) => setFilterValues((current) => ({
                      ...current,
                      priority: event.target.value ? (event.target.value as TaskPriority) : undefined,
                    }))}
                  >
                    <option value="">Todas</option>
                    {Object.values(TaskPriority).map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="task-form__actions">
                <button type="submit" disabled={isBusy}>
                  Aplicar filtros
                </button>
              </div>
            </form>
          </section>

          <section className="task-board__panel">
            <div className="task-board__panel-header">
              <h3>Tareas del proyecto</h3>
              <p>{isLoading ? 'Cargando...' : isRefreshing ? 'Sincronizando...' : 'Lista preparada por el hook'}</p>
            </div>

            {error ? <div className="task-board__error">{error.message}</div> : null}

            {!isLoading && tasks.length === 0 ? (
              <div className="task-board__empty">
                <p>No hay tareas para mostrar.</p>
                <span>El hook ya filtró por projectId y mantiene la UI sincronizada.</span>
              </div>
            ) : null}

            <div className="task-board__list">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  title={task.title}
                  description={task.description}
                  statusLabel={task.status}
                  priorityLabel={task.priority}
                  dueDateLabel={task.dueDate ?? 'Sin fecha'}
                  assignedToLabel={task.assignedTo ?? 'Sin asignar'}
                  disabled={pendingAction === task.id || isBusy}
                  onAdvanceStatus={() => void handleAdvanceStatus(task.id, task.status)}
                  onAdvancePriority={() => void handleAdvancePriority(task.id, task.priority)}
                  onDelete={() => void handleDeleteTask(task.id)}
                />
              ))}
            </div>

            <footer className="task-board__pagination">
              <button type="button" onClick={() => void loadPreviousPage()} disabled={isBusy || pagination.page <= 1}>
                Anterior
              </button>
              <span>
                Página {pagination.page} de {pagination.totalPages || 1}
              </span>
              <button
                type="button"
                onClick={() => void loadNextPage()}
                disabled={isBusy || (pagination.totalPages > 0 && pagination.page >= pagination.totalPages)}
              >
                Siguiente
              </button>
            </footer>
          </section>
        </div>
      </section>
    </AppShell>
  )
}
