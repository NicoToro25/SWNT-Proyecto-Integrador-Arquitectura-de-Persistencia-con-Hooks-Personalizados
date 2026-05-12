# 💻 Patrones de Implementación - TaskMaster AI

Ejemplos de código para cada capa arquitectónica, siguiendo buenas prácticas.

---

## 📋 Tabla de Contenidos

1. [Capas de Tipos](#capas-de-tipos)
2. [Servicios](#servicios)
3. [Hooks Personalizados](#hooks-personalizados)
4. [Componentes](#componentes)
5. [Manejo de Errores](#manejo-de-errores)
6. [Patrones Avanzados](#patrones-avanzados)

---

## 🎯 Capas de Tipos

### 1. Definir Entities (tipos/entities.ts)

```typescript
// types/entities.ts

// Base interfaces
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// Entity: Task
export interface Task extends BaseEntity {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assignedTo?: string;      // User ID
  createdBy: string;         // User ID
  dueDate?: Date;
  completedAt?: Date;
  tags?: string[];
}

// Entity: User
export interface User extends BaseEntity {
  email: string;
  fullName: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: Date;
}

// Entity: Project
export interface Project extends BaseEntity {
  name: string;
  description?: string;
  ownerId: string;           // User ID
  members: string[];         // User IDs
  isActive: boolean;
}

// Entity: Comment
export interface Comment extends BaseEntity {
  taskId: string;
  authorId: string;          // User ID
  content: string;
  isPinned: boolean;
}

// Enums
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  USER = 'USER',
}
```

### 2. DTOs (tipos/api.ts)

```typescript
// types/api.ts

// DTOs: Crear Task
export interface CreateTaskDTO {
  title: string;
  description?: string;
  projectId: string;
  priority?: TaskPriority;
  assignedTo?: string;
  dueDate?: Date;
  tags?: string[];
}

// DTOs: Actualizar Task
export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedTo?: string;
  dueDate?: Date;
  tags?: string[];
}

// DTOs: Filtros
export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId?: string;
  assignedTo?: string;
  dueDate?: {
    from?: Date;
    to?: Date;
  };
  search?: string;
  sortBy?: 'createdAt' | 'dueDate' | 'priority';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Response Envelopes
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}
```

### 3. Error Types (tipos/errors.ts)

```typescript
// types/errors.ts

export type ErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export interface AppErrorOptions {
  code: ErrorCode;
  message: string;
  statusCode?: number;
  originalError?: Error;
  context?: Record<string, any>;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly context?: Record<string, any>;

  constructor(options: AppErrorOptions) {
    const {
      code,
      message,
      statusCode = 500,
      originalError,
      context,
    } = options;

    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.context = context;

    // Mantener stack original si existe
    if (originalError?.stack) {
      this.stack = originalError.stack;
    }

    // Logging automático en desarrollo
    if (process.env.NODE_ENV === 'development') {
      console.error(`[${code}] ${message}`, {
        originalError,
        context,
      });
    }
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      context: this.context,
    };
  }
}

// Type guards
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
```

### 4. Hook Returns (tipos/hooks.ts)

```typescript
// types/hooks.ts

export interface UseAsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: AppError | null;
}

export interface UseAsyncMutationState<T> extends UseAsyncState<T> {
  execute: (...args: any[]) => Promise<T>;
  reset: () => void;
}

export interface UseTasks {
  tasks: Task[];
  isLoading: boolean;
  error: AppError | null;
  
  // Operaciones
  fetchTasks: (filters?: TaskFilters) => Promise<Task[]>;
  createTask: (dto: CreateTaskDTO) => Promise<Task>;
  updateTask: (id: string, update: UpdateTaskDTO) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;

  // Realtime
  subscribeToChanges: (callback: (task: Task) => void) => string;
  unsubscribeFromChanges: (subscriptionKey: string) => void;
}

export interface UseTaskById {
  task: Task | null;
  isLoading: boolean;
  error: AppError | null;
  refresh: () => Promise<void>;
  isRefreshing: boolean;
}

export interface UseTaskForm {
  formData: CreateTaskDTO;
  errors: Record<string, string>;
  isDirty: boolean;
  isSubmitting: boolean;
  
  // Métodos
  setField: (field: keyof CreateTaskDTO, value: any) => void;
  reset: () => void;
  submit: () => Promise<Task>;
}
```

---

## 🏢 Servicios

### 1. Supabase Client (services/supabase/client.ts)

```typescript
// services/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

// Singleton pattern: Un único cliente en toda la app
class SupabaseClientManager {
  private static instance: ReturnType<typeof createClient> | null = null;

  static getInstance() {
    if (!SupabaseClientManager.instance) {
      const url = import.meta.env.VITE_SUPABASE_URL;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!url || !key) {
        throw new Error('Missing Supabase environment variables');
      }

      SupabaseClientManager.instance = createClient(url, key);
    }

    return SupabaseClientManager.instance;
  }

  static getAuth() {
    return SupabaseClientManager.getInstance().auth;
  }

  static getDatabase() {
    return SupabaseClientManager.getInstance();
  }
}

export const supabase = SupabaseClientManager.getInstance();
export const supabaseAuth = SupabaseClientManager.getAuth();
export const supabaseDb = SupabaseClientManager.getDatabase();
```

### 2. Tasks Service (services/tasks/tasks.service.ts)

```typescript
// services/tasks/tasks.service.ts
import { supabaseDb } from '@/services/supabase/client';
import { AppError } from '@/utils/error.handler';
import { createTaskSchema, updateTaskSchema } from '@/lib/validators/task.validators';
import type {
  Task,
  CreateTaskDTO,
  UpdateTaskDTO,
  TaskFilters,
} from '@/types';

class TasksService {
  /**
   * Obtener todas las tareas con opciones de filtrado
   */
  async getAll(filters?: TaskFilters): Promise<Task[]> {
    try {
      let query = supabaseDb
        .from('tasks')
        .select('*, assigned_user:users(id,fullName,avatar)')
        .order('created_at', { ascending: false });

      // Aplicar filtros
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      if (filters?.projectId) {
        query = query.eq('project_id', filters.projectId);
      }

      if (filters?.assignedTo) {
        query = query.eq('assigned_to', filters.assignedTo);
      }

      if (filters?.priority) {
        query = query.eq('priority', filters.priority);
      }

      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      throw new AppError({
        code: 'SERVER_ERROR',
        message: 'Failed to fetch tasks',
        originalError: error as Error,
      });
    }
  }

  /**
   * Obtener una tarea específica
   */
  async getById(id: string): Promise<Task> {
    try {
      const { data, error } = await supabaseDb
        .from('tasks')
        .select('*, assigned_user:users(id,fullName,avatar)')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          throw new AppError({
            code: 'NOT_FOUND',
            message: `Task with id ${id} not found`,
            statusCode: 404,
          });
        }
        throw error;
      }

      return data;
    } catch (error) {
      if (error instanceof AppError) throw error;

      throw new AppError({
        code: 'SERVER_ERROR',
        message: 'Failed to fetch task',
        originalError: error as Error,
      });
    }
  }

  /**
   * Crear una nueva tarea
   */
  async create(dto: CreateTaskDTO): Promise<Task> {
    try {
      // Validación con Zod
      const validated = createTaskSchema.parse(dto);

      const { data, error } = await supabaseDb
        .from('tasks')
        .insert({
          title: validated.title,
          description: validated.description,
          project_id: validated.projectId,
          priority: validated.priority || 'MEDIUM',
          assigned_to: validated.assignedTo,
          due_date: validated.dueDate,
          status: 'TODO',
          created_by: (await supabaseAuth.getUser()).data.user?.id,
          tags: validated.tags || [],
        })
        .select('*, assigned_user:users(id,fullName,avatar)')
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      if (error instanceof AppError) throw error;

      throw new AppError({
        code: 'SERVER_ERROR',
        message: 'Failed to create task',
        originalError: error as Error,
        context: { dto },
      });
    }
  }

  /**
   * Actualizar una tarea
   */
  async update(id: string, update: UpdateTaskDTO): Promise<Task> {
    try {
      // Validación
      const validated = updateTaskSchema.parse(update);

      const { data, error } = await supabaseDb
        .from('tasks')
        .update({
          ...validated,
          updated_at: new Date(),
        })
        .eq('id', id)
        .select('*, assigned_user:users(id,fullName,avatar)')
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      if (error instanceof AppError) throw error;

      throw new AppError({
        code: 'SERVER_ERROR',
        message: 'Failed to update task',
        originalError: error as Error,
      });
    }
  }

  /**
   * Eliminar una tarea (soft delete)
   */
  async delete(id: string): Promise<void> {
    try {
      const { error } = await supabaseDb
        .from('tasks')
        .update({ deleted_at: new Date() })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      throw new AppError({
        code: 'SERVER_ERROR',
        message: 'Failed to delete task',
        originalError: error as Error,
      });
    }
  }
}

export const tasksService = new TasksService();
```

---

## 🪝 Hooks Personalizados

### 1. Hook Genérico Async (hooks/common/useAsync.ts)

```typescript
// hooks/common/useAsync.ts
import { useState, useEffect, useCallback } from 'react';
import { AppError } from '@/utils/error.handler';

interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: AppError | null;
}

interface UseAsyncOptions {
  immediate?: boolean;      // Ejecutar al montar
  deps?: any[];            // Dependencias
}

/**
 * Hook genérico para operaciones async
 * @param asyncFn - Función async a ejecutar
 * @param options - Opciones
 */
export function useAsync<T>(
  asyncFn: () => Promise<T>,
  options: UseAsyncOptions = {}
): AsyncState<T> & { execute: () => Promise<void> } {
  const { immediate = true, deps = [] } = options;
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    isLoading: immediate,
    error: null,
  });

  const execute = useCallback(async () => {
    setState({ data: null, isLoading: true, error: null });

    try {
      const result = await asyncFn();
      setState({ data: result, isLoading: false, error: null });
    } catch (err) {
      const appError = err instanceof AppError ? err : new AppError({
        code: 'UNKNOWN_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
        originalError: err as Error,
      });

      setState({ data: null, isLoading: false, error: appError });
    }
  }, [asyncFn]);

  useEffect(() => {
    let isMounted = true;

    if (immediate) {
      execute().then(() => {
        // Mount check para prevenir memory leak
        if (!isMounted) {
          setState(prev => prev);
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, deps);

  return { ...state, execute };
}
```

### 2. Hook de Mutación (hooks/common/useAsyncMutation.ts)

```typescript
// hooks/common/useAsyncMutation.ts
import { useState, useCallback } from 'react';
import { AppError } from '@/utils/error.handler';

interface AsyncMutationState<T> {
  data: T | null;
  isLoading: boolean;
  error: AppError | null;
}

/**
 * Hook para operaciones que modifican datos (CREATE, UPDATE, DELETE)
 */
export function useAsyncMutation<TArgs, TResult>(
  mutationFn: (args: TArgs) => Promise<TResult>
): AsyncMutationState<TResult> & {
  execute: (args: TArgs) => Promise<TResult>;
  reset: () => void;
} {
  const [state, setState] = useState<AsyncMutationState<TResult>>({
    data: null,
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (args: TArgs): Promise<TResult> => {
      setState({ data: null, isLoading: true, error: null });

      try {
        const result = await mutationFn(args);
        setState({ data: result, isLoading: false, error: null });
        return result;
      } catch (err) {
        const appError =
          err instanceof AppError
            ? err
            : new AppError({
                code: 'UNKNOWN_ERROR',
                message: err instanceof Error ? err.message : 'Unknown error',
                originalError: err as Error,
              });

        setState({ data: null, isLoading: false, error: appError });
        throw appError;
      }
    },
    [mutationFn]
  );

  const reset = useCallback(() => {
    setState({ data: null, isLoading: false, error: null });
  }, []);

  return { ...state, execute, reset };
}
```

### 3. useTasks Hook (hooks/tasks/useTasks.ts)

```typescript
// hooks/tasks/useTasks.ts
import { useState, useCallback, useRef, useEffect } from 'react';
import { tasksService } from '@/services';
import { subscriptionManager } from '@/utils/subscription.manager';
import { AppError } from '@/utils/error.handler';
import type { Task, CreateTaskDTO, UpdateTaskDTO, TaskFilters, UseTasks } from '@/types';

export function useTasks(): UseTasks {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const subscriptionsRef = useRef<Map<string, string>>(new Map());

  // Obtener tareas
  const fetchTasks = useCallback(async (filters?: TaskFilters) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await tasksService.getAll(filters);
      setTasks(data);
      return data;
    } catch (err) {
      const appError = err instanceof AppError ? err : new AppError({
        code: 'UNKNOWN_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
      setError(appError);
      throw appError;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Crear tarea
  const createTask = useCallback(async (dto: CreateTaskDTO) => {
    try {
      const newTask = await tasksService.create(dto);
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    } catch (err) {
      throw err instanceof AppError ? err : new AppError({
        code: 'UNKNOWN_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }, []);

  // Actualizar tarea
  const updateTask = useCallback(async (id: string, update: UpdateTaskDTO) => {
    try {
      const updated = await tasksService.update(id, update);
      setTasks(prev =>
        prev.map(task => (task.id === id ? updated : task))
      );
      return updated;
    } catch (err) {
      throw err instanceof AppError ? err : new AppError({
        code: 'UNKNOWN_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }, []);

  // Eliminar tarea
  const deleteTask = useCallback(async (id: string) => {
    try {
      await tasksService.delete(id);
      setTasks(prev => prev.filter(task => task.id !== id));
    } catch (err) {
      throw err instanceof AppError ? err : new AppError({
        code: 'UNKNOWN_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }, []);

  // Suscribirse a cambios realtime
  const subscribeToChanges = useCallback((callback: (task: Task) => void) => {
    const key = subscriptionManager.subscribe('tasks', 'UPDATE', (payload) => {
      const updatedTask = payload.new as Task;
      callback(updatedTask);
      // Actualizar estado local también
      setTasks(prev =>
        prev.map(task => (task.id === updatedTask.id ? updatedTask : task))
      );
    });

    subscriptionsRef.current.set(key, key);
    return key;
  }, []);

  // Desuscribirse
  const unsubscribeFromChanges = useCallback((key: string) => {
    subscriptionManager.unsubscribe(key);
    subscriptionsRef.current.delete(key);
  }, []);

  // Cleanup: Limpiar suscripciones al desmontar
  useEffect(() => {
    return () => {
      subscriptionsRef.current.forEach(key => {
        subscriptionManager.unsubscribe(key);
      });
      subscriptionsRef.current.clear();
    };
  }, []);

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    subscribeToChanges,
    unsubscribeFromChanges,
  };
}
```

### 4. useTaskById Hook (hooks/tasks/useTaskById.ts)

```typescript
// hooks/tasks/useTaskById.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { tasksService } from '@/services';
import { subscriptionManager } from '@/utils/subscription.manager';
import { AppError } from '@/utils/error.handler';
import type { Task, UseTaskById } from '@/types';

export function useTaskById(taskId: string): UseTaskById {
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const subscriptionKeyRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const data = await tasksService.getById(taskId);
      setTask(data);
      setError(null);
    } catch (err) {
      const appError = err instanceof AppError ? err : new AppError({
        code: 'UNKNOWN_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
      setError(appError);
    } finally {
      setIsRefreshing(false);
    }
  }, [taskId]);

  // Fetch inicial + Realtime
  useEffect(() => {
    setIsLoading(true);

    // Fetch inicial
    refresh().then(() => setIsLoading(false));

    // Realtime subscription
    subscriptionKeyRef.current = subscriptionManager.subscribe(
      `tasks:${taskId}`,
      'UPDATE',
      (payload) => {
        const updatedTask = payload.new as Task;
        setTask(updatedTask);
      }
    ) as string;

    // Cleanup
    return () => {
      if (subscriptionKeyRef.current) {
        subscriptionManager.unsubscribe(subscriptionKeyRef.current);
        subscriptionKeyRef.current = null;
      }
    };
  }, [taskId, refresh]);

  return {
    task,
    isLoading,
    isRefreshing,
    error,
    refresh,
  };
}
```

---

## 🎨 Componentes

### 1. Componente UI Puro (components/ui/Button.tsx)

```typescript
// components/ui/Button.tsx
import React, { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'medium',
      isLoading = false,
      fullWidth = false,
      disabled,
      children,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={`
          ${styles.button}
          ${styles[variant]}
          ${styles[size]}
          ${fullWidth ? styles.fullWidth : ''}
          ${className || ''}
        `}
        {...props}
      >
        {isLoading ? (
          <>
            <span className={styles.spinner} />
            {children}
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

### 2. Componente Funcional (components/tasks/TaskCard.tsx)

```typescript
// components/tasks/TaskCard.tsx
import React from 'react';
import { Task, TaskStatus, TaskPriority } from '@/types';
import { formatDate } from '@/lib/formatters';
import { Button } from '@/components/ui';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: TaskStatus) => void;
  isLoading?: boolean;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  isLoading = false,
}: TaskCardProps) {
  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      await onStatusChange?.(task.id, newStatus);
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const getPriorityColor = (priority: TaskPriority): string => {
    const colors: Record<TaskPriority, string> = {
      LOW: '#4CAF50',
      MEDIUM: '#FF9800',
      HIGH: '#F44336',
      CRITICAL: '#8B0000',
    };
    return colors[priority];
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3>{task.title}</h3>
        <span
          className={styles.priority}
          style={{ borderLeftColor: getPriorityColor(task.priority) }}
        >
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className={styles.description}>{task.description}</p>
      )}

      <div className={styles.metadata}>
        <span>Due: {task.dueDate ? formatDate(task.dueDate) : 'No date'}</span>
        <span>Status: {task.status}</span>
      </div>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          size="small"
          onClick={() => onEdit?.(task)}
          disabled={isLoading}
        >
          Edit
        </Button>
        <Button
          variant="danger"
          size="small"
          onClick={() => onDelete?.(task.id)}
          disabled={isLoading}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
```

### 3. Componente Container con Hooks (pages/TasksPage.tsx)

```typescript
// pages/TasksPage.tsx
import React, { useEffect, useState } from 'react';
import { useTasks } from '@/hooks';
import {
  TaskList,
  TaskForm,
  TaskFilters,
  ErrorFallback,
  Loading,
} from '@/components';
import { TaskFilters as TaskFiltersType, CreateTaskDTO } from '@/types';
import styles from './TasksPage.module.css';

export function TasksPage() {
  const [filters, setFilters] = useState<TaskFiltersType>({});
  const { tasks, isLoading, error, fetchTasks, createTask, deleteTask } =
    useTasks();

  // Cargar tareas al montar y cuando filtros cambian
  useEffect(() => {
    fetchTasks(filters).catch(console.error);
  }, [filters, fetchTasks]);

  const handleCreateTask = async (dto: CreateTaskDTO) => {
    try {
      await createTask(dto);
      // Toast de éxito
    } catch (error) {
      // Toast de error
      console.error('Failed to create task', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure?')) return;

    try {
      await deleteTask(id);
      // Toast de éxito
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  if (isLoading && tasks.length === 0) {
    return <Loading />;
  }

  if (error && tasks.length === 0) {
    return <ErrorFallback error={error} />;
  }

  return (
    <div className={styles.container}>
      <h1>My Tasks</h1>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <TaskFilters
            filters={filters}
            onChange={setFilters}
          />
        </aside>

        <main className={styles.main}>
          <TaskForm onSubmit={handleCreateTask} />

          <TaskList
            tasks={tasks}
            onDelete={handleDeleteTask}
            isLoading={isLoading}
          />

          {tasks.length === 0 && !isLoading && (
            <div className={styles.empty}>
              No tasks found. Create one to get started!
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
```

---

## 🚨 Manejo de Errores

### Utilidad Centralizada (utils/error.handler.ts)

```typescript
// utils/error.handler.ts
import { AppError } from '@/types';

const ERROR_MESSAGES: Record<string, string> = {
  UNAUTHORIZED: 'You must log in first',
  FORBIDDEN: 'You do not have permission for this action',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Please check your input',
  CONFLICT: 'This resource already exists',
  SERVER_ERROR: 'Server error. Please try again later',
  NETWORK_ERROR: 'Network error. Check your connection',
  UNKNOWN_ERROR: 'An unexpected error occurred',
};

/**
 * Crear AppError desde cualquier tipo de error
 */
export function createAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    // Detectar tipo de error de Supabase
    if (error.message.includes('PGRST')) {
      return new AppError({
        code: 'NOT_FOUND',
        message: 'Resource not found',
        statusCode: 404,
        originalError: error,
      });
    }

    if (error.message.includes('RLS')) {
      return new AppError({
        code: 'FORBIDDEN',
        message: 'Access denied',
        statusCode: 403,
        originalError: error,
      });
    }

    if (error.message.includes('UNIQUE')) {
      return new AppError({
        code: 'CONFLICT',
        message: 'This item already exists',
        statusCode: 409,
        originalError: error,
      });
    }

    return new AppError({
      code: 'UNKNOWN_ERROR',
      message: error.message,
      originalError: error,
    });
  }

  return new AppError({
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred',
  });
}

/**
 * Obtener mensaje de usuario para un error
 */
export function getErrorMessage(error: AppError): string {
  return ERROR_MESSAGES[error.code] || error.message;
}

/**
 * Logging centralizado
 */
export function logError(
  error: AppError,
  context?: Record<string, any>
): void {
  if (process.env.NODE_ENV === 'production') {
    // Enviar a servicio de logging (Sentry, etc)
    console.error('[ERROR LOG]', {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
      context,
      timestamp: new Date().toISOString(),
    });
  } else {
    console.error(`[${error.code}]`, error.message, context);
  }
}
```

### Componente Error Boundary (components/common/ErrorBoundary.tsx)

```typescript
// components/common/ErrorBoundary.tsx
import React, { ReactNode, Component, ErrorInfo } from 'react';
import { AppError } from '@/types';
import { logError, getErrorMessage } from '@/utils/error.handler';
import styles from './ErrorBoundary.module.css';

interface Props {
  children: ReactNode;
  fallback?: (error: AppError) => ReactNode;
}

interface State {
  error: AppError | null;
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null, hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      error:
        error instanceof AppError
          ? error
          : new AppError({
              code: 'UNKNOWN_ERROR',
              message: error.message,
            }),
      hasError: true,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Logging
    logError(this.state.error as AppError, {
      componentStack: errorInfo.componentStack,
    });
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const { fallback } = this.props;

      if (fallback) {
        return fallback(this.state.error);
      }

      return (
        <div className={styles.container}>
          <h2>Oops! Something went wrong</h2>
          <p>{getErrorMessage(this.state.error)}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## 🎯 Patrones Avanzados

### 1. Gestor de Suscripciones (utils/subscription.manager.ts)

```typescript
// utils/subscription.manager.ts
import { supabase } from '@/services/supabase/client';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';

type Event = 'INSERT' | 'UPDATE' | 'DELETE' | '*';
type Callback = (payload: RealtimePostgresChangesPayload<any>) => void;

class SubscriptionManager {
  private subscriptions: Map<string, RealtimeChannel> = new Map();
  private listeners: Map<string, Callback[]> = new Map();
  private maxConcurrent = 20;
  private activeCount = 0;

  /**
   * Suscribirse a cambios en una tabla
   */
  subscribe(
    table: string,
    event: Event,
    callback: Callback
  ): string {
    const key = `${table}:${event}:${Date.now()}`;

    try {
      // Gestionar límite de conexiones
      if (this.activeCount >= this.maxConcurrent) {
        console.warn('Max concurrent connections reached');
      }

      const channel = supabase
        .channel(`${table}:${event}`)
        .on(
          'postgres_changes',
          {
            event,
            schema: 'public',
            table,
          },
          callback
        )
        .subscribe(status => {
          if (status === 'SUBSCRIBED') {
            this.activeCount++;
          } else if (status === 'CLOSED') {
            this.activeCount--;
          }
        });

      this.subscriptions.set(key, channel);

      // Guardar callbacks para cleanup
      if (!this.listeners.has(table)) {
        this.listeners.set(table, []);
      }
      this.listeners.get(table)!.push(callback);

      return key;
    } catch (error) {
      console.error('Failed to subscribe', error);
      throw error;
    }
  }

  /**
   * Desuscribirse
   */
  unsubscribe(subscriptionKey: string): void {
    const subscription = this.subscriptions.get(subscriptionKey);
    if (subscription) {
      supabase.removeChannel(subscription);
      this.subscriptions.delete(subscriptionKey);
      this.activeCount--;
    }
  }

  /**
   * Limpiar todas las suscripciones
   */
  unsubscribeAll(): void {
    this.subscriptions.forEach(sub => supabase.removeChannel(sub));
    this.subscriptions.clear();
    this.listeners.clear();
    this.activeCount = 0;
  }

  /**
   * Verificar si existe suscripción
   */
  isSubscribed(subscriptionKey: string): boolean {
    return this.subscriptions.has(subscriptionKey);
  }

  /**
   * Obtener estado actual
   */
  getStatus() {
    return {
      totalSubscriptions: this.subscriptions.size,
      activeConnections: this.activeCount,
      listeners: Array.from(this.listeners.entries()).map(([table, cbs]) => ({
        table,
        callbackCount: cbs.length,
      })),
    };
  }
}

export const subscriptionManager = new SubscriptionManager();
```

### 2. Hook Custom Debounce (hooks/common/useDebounce.ts)

```typescript
// hooks/common/useDebounce.ts
import { useState, useEffect } from 'react';

/**
 * Hook para debounce de valores
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Uso en hook
export function useTasksSearch(query: string) {
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    tasksService
      .search(debouncedQuery)
      .then(setResults)
      .finally(() => setIsSearching(false));
  }, [debouncedQuery]);

  return { results, isSearching };
}
```

---

**Generado:** 2026-05-12  
**Versión:** 1.0

