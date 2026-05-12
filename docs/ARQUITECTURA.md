# 🏗️ TaskMaster AI - Arquitectura Frontend

**Documento de Diseño Arquitectónico**  
**Especialización:** React + TypeScript + Supabase  
**Patrón:** Custom Hooks + Clean Architecture

---

## 📋 Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Estructura de Carpetas](#estructura-de-carpetas)
3. [Capas Arquitectónicas](#capas-arquitectónicas)
4. [Flujo de Datos](#flujo-de-datos)
5. [Patrones y Estrategias](#patrones-y-estrategias)
6. [Custom Hooks](#custom-hooks)
7. [Tipos TypeScript](#tipos-typescript)
8. [Manejo de Realtime](#manejo-de-realtime)
9. [Manejo de Errores](#manejo-de-errores)
10. [Prevención de Memory Leaks](#prevención-de-memory-leaks)
11. [RLS Strategy](#rls-strategy)
12. [Diagramas](#diagramas)

---

## 🎯 Visión General

### Principios Rectores

```
┌─────────────────────────────────────────────────────┐
│                  PRINCIPIOS CLAVE                   │
├─────────────────────────────────────────────────────┤
│ 1. Single Responsibility: Cada capa una tarea      │
│ 2. Dependency Inversion: UI depende de abstracciones│
│ 3. Open/Closed: Extensible, no modificable        │
│ 4. Encapsulación: Supabase nunca en componentes    │
│ 5. React Patterns: Hooks como abstracción principal│
└─────────────────────────────────────────────────────┘
```

### Stack Tecnológico

| Componente | Tecnología | Versión Recomendada |
|-----------|-----------|-------------------|
| **Framework** | React | 18.2+ |
| **Tipado** | TypeScript | 5.0+ |
| **Backend** | Supabase | Latest |
| **Realtime** | Supabase Realtime | Built-in |
| **State Mgmt** | useState + Context | Nativa |
| **Validación** | Zod | 3.22+ |
| **HTTP/Sync** | @supabase/supabase-js | 2.38+ |
| **Testing** | Vitest + React Testing Library | Latest |

---

## 📂 Estructura de Carpetas

```
src/
├── app/                           # Punto de entrada de la aplicación
│   ├── App.tsx                   # Componente raíz
│   └── main.tsx                  # Index de React
│
├── types/                         # Tipos e interfaces TypeScript
│   ├── index.ts                  # Exports centralizados
│   ├── entities.ts               # Task, User, Comment, Project
│   ├── api.ts                    # Request/Response tipos
│   ├── errors.ts                 # Tipos de errores personalizados
│   └── hooks.ts                  # Tipos retorno de hooks
│
├── services/                      # Lógica de negocio (sin React)
│   ├── index.ts                  # Exports centralizados
│   ├── supabase/
│   │   ├── client.ts             # Instancia Supabase singleton
│   │   ├── auth.service.ts       # Autenticación
│   │   └── config.ts             # Configuración Supabase
│   ├── tasks/
│   │   ├── tasks.service.ts      # CRUD Tasks
│   │   ├── tasks.queries.ts      # Queries predefinidas
│   │   └── tasks.subscriptions.ts# Realtime subscriptions
│   ├── users/
│   │   ├── users.service.ts
│   │   └── users.queries.ts
│   ├── comments/
│   │   ├── comments.service.ts
│   │   └── comments.subscriptions.ts
│   ├── projects/
│   │   └── projects.service.ts
│   └── cache/
│       └── cache.service.ts      # Estrategia de caché
│
├── hooks/                         # Custom Hooks (abstracción React)
│   ├── index.ts                  # Exports centralizados
│   ├── auth/
│   │   ├── useAuth.ts            # Auth hook
│   │   └── useAuthContext.ts     # Auth context consumer
│   ├── tasks/
│   │   ├── useTasks.ts           # CRUD de tareas
│   │   ├── useTaskById.ts        # Obtener tarea específica
│   │   ├── useTasksRealtime.ts   # Escuchar cambios realtime
│   │   └── useTaskMutations.ts   # Mutaciones (create/update/delete)
│   ├── users/
│   │   ├── useUsers.ts
│   │   ├── useCurrentUser.ts
│   │   └── useUserById.ts
│   ├── comments/
│   │   ├── useComments.ts
│   │   └── useCommentsRealtime.ts
│   ├── projects/
│   │   ├── useProjects.ts
│   │   └── useProjectById.ts
│   ├── common/
│   │   ├── useAsync.ts           # Hook genérico async
│   │   ├── useAsyncMutation.ts   # Hook genérico mutaciones
│   │   ├── useLocalStorage.ts    # Persistencia local
│   │   ├── useDebounce.ts        # Debouncing
│   │   └── useMount.ts           # Lifecycle patterns
│   └── context/
│       └── useAppContext.ts      # Context provider app
│
├── context/                       # React Context (estado global)
│   ├── AppContext.tsx            # Context definition
│   ├── AuthProvider.tsx          # Auth provider
│   ├── NotificationProvider.tsx  # Notificaciones
│   └── AppProvider.tsx           # Wrapper de todos
│
├── components/                    # Componentes React (UI puro)
│   ├── index.ts
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── MainLayout.tsx
│   │   └── PageContainer.tsx
│   ├── tasks/
│   │   ├── TaskCard.tsx          # Componente visual
│   │   ├── TaskForm.tsx          # Formulario
│   │   ├── TaskList.tsx          # Lista de tareas
│   │   └── TaskFilters.tsx       # Filtros
│   ├── users/
│   │   ├── UserCard.tsx
│   │   ├── UserAvatar.tsx
│   │   └── UserProfile.tsx
│   ├── comments/
│   │   ├── CommentCard.tsx
│   │   └── CommentForm.tsx
│   ├── projects/
│   │   ├── ProjectCard.tsx
│   │   └── ProjectHeader.tsx
│   ├── ui/                        # Componentes base/atómicos
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Loading.tsx
│   │   ├── ErrorFallback.tsx
│   │   └── Toast.tsx
│   └── common/
│       ├── EmptyState.tsx
│       └── ErrorBoundary.tsx
│
├── pages/                         # Páginas/Vistas
│   ├── Dashboard.tsx
│   ├── TasksPage.tsx
│   ├── ProjectsPage.tsx
│   ├── ProjectDetails.tsx
│   ├── UserProfile.tsx
│   ├── Settings.tsx
│   └── NotFound.tsx
│
├── lib/                           # Utilidades de bajo nivel
│   ├── index.ts
│   ├── validators/
│   │   ├── task.validators.ts    # Validaciones con Zod
│   │   ├── user.validators.ts
│   │   └── validators.ts         # Validators centralizados
│   ├── formatters/
│   │   ├── date.formatter.ts
│   │   └── string.formatter.ts
│   ├── helpers/
│   │   ├── array.helpers.ts
│   │   └── object.helpers.ts
│   └── constants/
│       ├── config.ts             # Configuración de app
│       ├── routes.ts             # Rutas de la app
│       └── messages.ts           # Mensajes de error/éxito
│
├── utils/                         # Funciones auxiliares
│   ├── index.ts
│   ├── error.handler.ts          # Manejo centralizado de errores
│   ├── logger.ts                 # Sistema de logging
│   ├── retry.strategy.ts         # Estrategia de reintentos
│   └── subscription.manager.ts   # Gestor de suscripciones
│
└── config/
    ├── env.ts                     # Variables de entorno
    └── vite.config.ts            # (si aplica)
```

⚠️ **Nota:** Este árbol refleja una arquitectura escalable. Proyectos pequeños pueden consolidar algunas carpetas.

---

## 🏗️ Capas Arquitectónicas

### 1️⃣ **Capa de Presentación (UI Layer)**

**Loc:** `/components` + `/pages`

**Responsabilidades:**
- Renderizar UI
- Manejar interacción del usuario (clicks, inputs)
- Llamar hooks (nunca servicios ni Supabase)
- Mostrar estado de carga/error
- No tiene lógica de negocio

**Características:**
- Componentes puros (Presentational)
- Props tipadas con TypeScript
- Uso de hooks personalizados
- Sin side effects directos

**Ejemplo Conceptual:**
```typescript
// ✅ CORRECTO
<TaskCard 
  task={task}
  onDelete={handleDelete}  // Del hook
  onUpdate={handleUpdate}  // Del hook
/>

// ❌ INCORRECTO
const supabase = createClient(...);
const response = await supabase.from('tasks').delete();
```

---

### 2️⃣ **Capa de Hooks (Abstracción React)**

**Loc:** `/hooks`

**Responsabilidades:**
- Encapsular lógica de datos
- Manejar estado con `useState` + `useEffect`
- Gestionar suscripciones realtime
- Exponer interfaz limpia a componentes
- Abstraer detalles de servicios
- Prevenir memory leaks

**Características:**
- Hooks personalizados reutilizables
- Retornan datos + métodos + estado
- Manejo de loading/error integrado
- Auto cleanup de suscripciones

**Patrón de Hook:**
```typescript
// Estructura estándar de hook
interface UseTasksReturn {
  data: Task[];
  isLoading: boolean;
  error: AppError | null;
  create: (task: CreateTaskDTO) => Promise<Task>;
  update: (id: string, update: Partial<Task>) => Promise<void>;
  delete: (id: string) => Promise<void>;
}

export function useTasks(): UseTasksReturn {
  // Implementación
}
```

---

### 3️⃣ **Capa de Servicios (Business Logic)**

**Loc:** `/services`

**Responsabilidades:**
- Lógica de negocio pura (sin React)
- Interacción con Supabase
- Validaciones de datos
- Transformación de datos
- Manejo de caché
- Operaciones complejas (transacciones, batch)

**Características:**
- Funciones puras (cuando posible)
- Tipadas con TypeScript
- Sin dependencias React
- Reutilizable en cualquier contexto

**División por Dominio:**
- `tasks.service.ts` - Operaciones sobre tareas
- `users.service.ts` - Operaciones sobre usuarios
- `comments.service.ts` - Operaciones sobre comentarios
- `projects.service.ts` - Operaciones sobre proyectos

---

### 4️⃣ **Capa de Acceso a Datos (Data Access)**

**Loc:** `/services/supabase`

**Responsabilidades:**
- Cliente Supabase (singleton)
- Queries SQL dinámicas
- Suscripciones Realtime
- Manejo de autenticación
- Configuración de conexión

**Características:**
- Un único cliente Supabase
- Métodos encapsulados por entidad
- Tipos de respuesta definidos
- Manejo de errores a bajo nivel

---

### 5️⃣ **Capa de Tipos (Type System)**

**Loc:** `/types`

**Responsabilidades:**
- Definir interfaces y tipos
- Validación con Zod (opcional)
- DTOs para requests/responses
- Tipos de errores personalizados
- Enums de dominio

**Características:**
- Single source of truth
- Compartidos entre capas
- Estrictamente tipados
- Validables en runtime

---

## 🔄 Flujo de Datos

### Flujo Unidireccional: Componente → Hook → Servicio → Supabase

```
┌──────────────────────────────────────────────────────┐
│ COMPONENTE REACT (TaskList.tsx)                      │
│ - Renderiza UI                                       │
│ - Llama hooks al montar                              │
│ - Maneja eventos del usuario                         │
└──────────────────────────────────────────────────────┘
                        ↓
                (Usa hook)
                        ↓
┌──────────────────────────────────────────────────────┐
│ CUSTOM HOOK (useTasks.ts)                           │
│ - useState para estado local                         │
│ - useEffect para ciclo de vida                       │
│ - Llama servicios                                    │
│ - Configura suscripciones realtime                   │
│ - Retorna: datos + métodos + estado                  │
└──────────────────────────────────────────────────────┘
                        ↓
            (Delega responsabilidad)
                        ↓
┌──────────────────────────────────────────────────────┐
│ SERVICIO (tasks.service.ts)                          │
│ - Lógica de negocio                                  │
│ - Validaciones                                       │
│ - Transformación datos                               │
│ - Llamadas a Data Access                             │
└──────────────────────────────────────────────────────┘
                        ↓
            (Ejecuta operación)
                        ↓
┌──────────────────────────────────────────────────────┐
│ DATOS (Supabase)                                     │
│ - PostgreSQL                                         │
│ - Almacenamientos de archivos                        │
├─ Tablas RLS protegidas                              │
└──────────────────────────────────────────────────────┘
```

### Ejemplo: Crear una Tarea

```typescript
// 1. Usuario interactúa con componente
<TaskForm onSubmit={createTask} />

// 2. Componente llama hook
const { create } = useTasks();
await create(formData);

// 3. Hook delega a servicio
const task = await tasksService.create(createDTO);

// 4. Servicio valida y prepara, llama cliente Supabase
const response = await supabase
  .from('tasks')
  .insert(validated)
  .select()
  .single();

// 5. Supabse retorna dato
// 6. Hook actualiza estado local
// 7. Componente se re-renderiza con nuevo dato
```

---

## 🎨 Patrones y Estrategias

### Patrón 1: Custom Hook Genérico Async

**Problema:** Repetir loading/error/data en todos los hooks

**Solución:** Hook genérico que encapsula la lógica

```typescript
// hooks/common/useAsync.ts
interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: AppError | null;
}

export function useAsync<T>(
  asyncFn: () => Promise<T>,
  dependencies: any[] = []
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    const execute = async () => {
      try {
        setState({ data: null, isLoading: true, error: null });
        const result = await asyncFn();
        if (isMounted) {
          setState({ data: result, isLoading: false, error: null });
        }
      } catch (err) {
        if (isMounted) {
          setState({
            data: null,
            isLoading: false,
            error: createAppError(err),
          });
        }
      }
    };

    execute();

    return () => {
      isMounted = false; // Prevenir memory leaks
    };
  }, dependencies);

  return state;
}
```

**Reutilización:**
```typescript
const { data: user, isLoading, error } = useAsync(
  () => usersService.getById(userId),
  [userId]
);
```

---

### Patrón 2: Hook de Mutación Async

**Problema:** Diferenciar fetch de datos vs cambios de datos

**Solución:** Hook específico para mutaciones

```typescript
// hooks/common/useAsyncMutation.ts
interface AsyncMutationState<T> {
  data: T | null;
  isLoading: boolean;
  error: AppError | null;
  execute: (args: any) => Promise<T>;
}

export function useAsyncMutation<T>(
  mutationFn: (args: any) => Promise<T>
): AsyncMutationState<T> {
  const [state, setState] = useState<AsyncMutationState<T>>({
    data: null,
    isLoading: false,
    error: null,
    execute: async () => null as any,
  });

  const execute = useCallback(async (args: any) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await mutationFn(args);
      setState(prev => ({ ...prev, data: result, isLoading: false }));
      return result;
    } catch (err) {
      const error = createAppError(err);
      setState(prev => ({ ...prev, error, isLoading: false }));
      throw error;
    }
  }, []);

  return { ...state, execute };
}
```

---

### Patrón 3: Gestor de Suscripciones Realtime

**Problema:** Prevenir memory leaks y múltiples suscripciones

**Solución:** Gestor centralizado

```typescript
// utils/subscription.manager.ts
export class SubscriptionManager {
  private subscriptions: Map<string, Subscription> = new Map();

  subscribe(
    channel: string,
    event: string,
    callback: (payload: any) => void
  ): string {
    const key = `${channel}:${event}`;
    
    if (this.subscriptions.has(key)) {
      return key;
    }

    const subscription = supabase
      .channel(channel)
      .on(event, {}, callback)
      .subscribe();

    this.subscriptions.set(key, subscription);
    return key;
  }

  unsubscribe(subscriptionKey: string): void {
    const sub = this.subscriptions.get(subscriptionKey);
    if (sub) {
      supabase.removeChannel(sub);
      this.subscriptions.delete(subscriptionKey);
    }
  }

  unsubscribeAll(): void {
    this.subscriptions.forEach(sub => supabase.removeChannel(sub));
    this.subscriptions.clear();
  }

  isSubscribed(subscriptionKey: string): boolean {
    return this.subscriptions.has(subscriptionKey);
  }
}

export const subscriptionManager = new SubscriptionManager();
```

---

### Patrón 4: Context + Hooks para Estado Global

**Problema:** Necesidad de estado global sin depender de Redux

**Solución:** Context API con hooks personalizados

```typescript
// context/AppContext.tsx
interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  return (
    <AppContext.Provider value={{ user, isAuthenticated: !!user, setUser, logout }}>
      {children}
    </AppContext.Provider>
  );
}

// hooks/context/useAppContext.ts
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext fuera de AppProvider');
  return context;
}
```

---

## 🪝 Custom Hooks Principales

### Hook 1: `useTasks`

**Responsabilidad:** Gestionar CRUD de tareas + realtime

```typescript
export interface UseTasks {
  // Estado
  tasks: Task[];
  isLoading: boolean;
  error: AppError | null;

  // Operaciones
  fetchTasks: (filters?: TaskFilters) => Promise<void>;
  createTask: (dto: CreateTaskDTO) => Promise<Task>;
  updateTask: (id: string, update: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Realtime
  subscribeToChanges: (callback: (task: Task) => void) => void;
  unsubscribeFromChanges: () => void;
}

export function useTasks(): UseTasks {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const subscriptionRef = useRef<Subscription | null>(null);

  const fetchTasks = useCallback(async (filters?: TaskFilters) => {
    setIsLoading(true);
    try {
      const data = await tasksService.getAll(filters);
      setTasks(data);
      setError(null);
    } catch (err) {
      setError(createAppError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTask = useCallback(async (dto: CreateTaskDTO) => {
    try {
      const newTask = await tasksService.create(dto);
      setTasks(prev => [...prev, newTask]);
      return newTask;
    } catch (err) {
      throw createAppError(err);
    }
  }, []);

  // ... otros métodos

  const subscribeToChanges = useCallback((callback: (task: Task) => void) => {
    subscriptionRef.current = subscriptionManager.subscribeToTasks(callback);
  }, []);

  const unsubscribeFromChanges = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionManager.unsubscribe(subscriptionRef.current as string);
      subscriptionRef.current = null;
    }
  }, []);

  // Cleanup hook
  useEffect(() => {
    return () => unsubscribeFromChanges();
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

### Hook 2: `useTaskById`

**Responsabilidad:** Obtener tarea específica con realtime

```typescript
export interface UseTaskById {
  task: Task | null;
  isLoading: boolean;
  error: AppError | null;
  refresh: () => Promise<void>;
}

export function useTaskById(taskId: string): UseTaskById {
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const subscriptionRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await tasksService.getById(taskId);
      setTask(data);
      setError(null);
    } catch (err) {
      setError(createAppError(err));
    } finally {
      setIsLoading(false);
    }
  }, [taskId]);

  // Fetch inicial y realtime
  useEffect(() => {
    refresh();

    // Realtime
    subscriptionRef.current = subscriptionManager.subscribeToTask(
      taskId,
      (updatedTask) => setTask(updatedTask)
    ) as string;

    return () => {
      if (subscriptionRef.current) {
        subscriptionManager.unsubscribe(subscriptionRef.current);
      }
    };
  }, [taskId, refresh]);

  return { task, isLoading, error, refresh };
}
```

### Hook 3: `useTaskMutations`

**Responsabilidad:** Operaciones que modifican tareas

```typescript
export interface UseTaskMutations {
  createTask: {
    execute: (dto: CreateTaskDTO) => Promise<Task>;
    isLoading: boolean;
    error: AppError | null;
  };
  updateTask: {
    execute: (id: string, update: Partial<Task>) => Promise<void>;
    isLoading: boolean;
    error: AppError | null;
  };
  deleteTask: {
    execute: (id: string) => Promise<void>;
    isLoading: boolean;
    error: AppError | null;
  };
}

export function useTaskMutations(): UseTaskMutations {
  const createMutation = useAsyncMutation(tasksService.create);
  const updateMutation = useAsyncMutation(tasksService.update);
  const deleteMutation = useAsyncMutation(tasksService.delete);

  return {
    createTask: {
      execute: createMutation.execute,
      isLoading: createMutation.isLoading,
      error: createMutation.error,
    },
    updateTask: {
      execute: updateMutation.execute,
      isLoading: updateMutation.isLoading,
      error: updateMutation.error,
    },
    deleteTask: {
      execute: deleteMutation.execute,
      isLoading: deleteMutation.isLoading,
      error: deleteMutation.error,
    },
  };
}
```

---

## 📝 Tipos TypeScript

### Estructura de Tipos

```typescript
// types/entities.ts - Modelos de dominio
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assignedTo: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  completedAt?: Date;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  taskId: string;
  author: User;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

// types/api.ts - DTOs
export interface CreateTaskDTO {
  title: string;
  description?: string;
  projectId: string;
  assignedTo?: string;
  dueDate?: Date;
  priority?: TaskPriority;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedTo?: string;
  dueDate?: Date;
}

// types/errors.ts - Errores
export type ErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public originalError?: Error
  ) {
    super(message);
  }
}

// types/enums.ts - Enumerados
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

### Ventajas de esta Estructura

✅ **Single Source of Truth:** Tipos en ubicación centralizada  
✅ **Reutilización:** DTOs compartidos entre hooks y servicios  
✅ **Validación:** Sincronización entre tipos e interfaces  
✅ **Experiencia de Desarrollador:** Autocompletado mejorado  
✅ **Mantenimiento:** Cambios centralizados  

---

## 🔌 Manejo de Realtime

### Estrategia de Realtime Broadcast

```
Cambio en Supabase
        ↓
Realtime Broadcast (PostgreSQL)
        ↓
Cliente Supabase recibe evento
        ↓
Subscription Hook actualiza estado
        ↓
Componente re-renderiza
```

### Implementación Realtime

```typescript
// services/tasks/tasks.subscriptions.ts
import { subscriptionManager } from '@/utils/subscription.manager';

export function subscribeToTaskChanges(
  taskId: string,
  callback: (task: Task) => void
): string {
  return subscriptionManager.subscribe(
    `tasks:${taskId}`,
    'UPDATE',
    (payload: RealtimePayload) => {
      callback(payload.new as Task);
    }
  ) as string;
}

export function subscribeToAllTasks(
  callback: (event: 'INSERT' | 'UPDATE' | 'DELETE', task: Task) => void
): string {
  return subscriptionManager.subscribe(
    'tasks',
    '*',
    (payload: RealtimePayload) => {
      callback(payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE', payload.new as Task);
    }
  ) as string;
}
```

### Uso en Hooks

```typescript
useEffect(() => {
  const subscriptionKey = subscribeToTaskChanges(taskId, (updatedTask) => {
    setTask(updatedTask);
  });

  return () => subscriptionManager.unsubscribe(subscriptionKey);
}, [taskId]);
```

### Configuración Supabase (RLS)

```sql
-- Habilitar realtime en tablas
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE projects;

-- Asegurar que solo usuarios autenticados reciben actualizaciones
-- (Esto se valida en servicios, luego en RLS)
```

---

## 🚨 Manejo de Errores

### Jerarquía de Errores

```
Error (JS)
└── AppError
    ├── ValidationError
    ├── AuthenticationError
    ├── AuthorizationError
    ├── NotFoundError
    └── ServerError
```

### Error Handler Centralizado

```typescript
// utils/error.handler.ts
export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode: number = 500,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function createAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    // Mapear errores de Supabase
    if (error.message.includes('PGRST116')) {
      return new AppError('NOT_FOUND', 'Recurso no encontrado', 404, error);
    }
    if (error.message.includes('RLS')) {
      return new AppError('FORBIDDEN', 'Acceso denegado por RLS', 403, error);
    }
    return new AppError('UNKNOWN_ERROR', error.message, 500, error);
  }

  return new AppError('UNKNOWN_ERROR', 'Error desconocido', 500);
}

export function getErrorMessage(error: AppError): string {
  const messages: Record<ErrorCode, string> = {
    UNAUTHORIZED: 'Debes iniciar sesión',
    FORBIDDEN: 'No tienes permisos para esta acción',
    NOT_FOUND: 'Recurso no encontrado',
    VALIDATION_ERROR: 'Datos inválidos',
    SERVER_ERROR: 'Error del servidor',
    NETWORK_ERROR: 'Error de conexión',
    UNKNOWN_ERROR: 'Error desconocido',
  };
  return messages[error.code];
}
```

### Uso en Servicios

```typescript
export async function createTask(dto: CreateTaskDTO): Promise<Task> {
  try {
    // Validación
    const validated = createTaskSchema.parse(dto);

    // Llamada a Supabase
    const { data, error } = await supabase
      .from('tasks')
      .insert(validated)
      .select()
      .single();

    if (error) throw createAppError(error);
    return data;
  } catch (err) {
    const appError = createAppError(err);
    logger.error('Error creando tarea', appError);
    throw appError;
  }
}
```

### Uso en Componentes

```typescript
function TaskForm() {
  const { createTask } = useTaskMutations();

  const handleSubmit = async (formData: CreateTaskDTO) => {
    try {
      await createTask.execute(formData);
      showToast('Tarea creada exitosamente', 'success');
    } catch (err) {
      const error = err as AppError;
      showToast(getErrorMessage(error), 'error');
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      handleSubmit(formData);
    }}>
      {/* Form fields */}
      {createTask.error && (
        <ErrorFallback error={createTask.error} />
      )}
    </form>
  );
}
```

---

## 🧹 Prevención de Memory Leaks

### 1. Cleanup en useEffect

```typescript
useEffect(() => {
  let isMounted = true;

  const fetchData = async () => {
    const result = await service.fetch();
    if (isMounted) {
      setState(result); // Solo si montado
    }
  };

  fetchData();

  // Cleanup
  return () => {
    isMounted = false; // Marcar como desmontado
  };
}, []);
```

### 2. Limpieza de Suscripciones

```typescript
useEffect(() => {
  const subscriptionKey = subscriptionManager.subscribe(...);

  return () => {
    subscriptionManager.unsubscribe(subscriptionKey);
  };
}, []);
```

### 3. Limpieza de Timers

```typescript
useEffect(() => {
  const timer = setTimeout(() => {
    // ...
  }, 1000);

  return () => clearTimeout(timer);
}, []);
```

### 4. AbortController para Requests

```typescript
useEffect(() => {
  const controller = new AbortController();

  fetch(url, { signal: controller.signal })
    .then(res => res.json())
    .then(data => setState(data))
    .catch(err => {
      if (err.name !== 'AbortError') {
        setError(err);
      }
    });

  return () => controller.abort();
}, []);
```

### 5. Pool de Conexiones Realtime

```typescript
class SubscriptionManager {
  private activeCount = 0;
  private maxConcurrent = 10;

  subscribe(...) {
    if (this.activeCount >= this.maxConcurrent) {
      // Implementar queue
    }
    this.activeCount++;
  }

  unsubscribe(...) {
    this.activeCount--;
  }
}
```

---

## 🔐 RLS (Row-Level Security) Strategy

### Principios de RLS

```
┌─────────────────────────────────────┐
│ Política RLS en Supabase            │
├─────────────────────────────────────┤
│ ✅ Usuario solo ve sus datos        │
│ ✅ Managers ven equipo              │
│ ✅ Admins ven todo                  │
│ ✅ Backend valida permisos          │
└─────────────────────────────────────┘
```

### Configuración RLS

```sql
-- Tabla tasks con RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Política: Usuario ve tareas asignadas
CREATE POLICY task_select_policy ON tasks
  FOR SELECT USING (
    auth.uid() = assigned_to
    OR auth.uid() = created_by
    OR auth.uid() IN (
      SELECT user_id FROM project_members WHERE project_id = tasks.project_id
    )
  );

-- Política: Usuario solo puede actualizar sus tareas
CREATE POLICY task_update_policy ON tasks
  FOR UPDATE USING (auth.uid() = assigned_to OR auth.uid() = created_by)
  WITH CHECK (auth.uid() = assigned_to OR auth.uid() = created_by);

-- Política: Soft delete (solo owner)
CREATE POLICY task_delete_policy ON tasks
  FOR DELETE USING (auth.uid() = created_by);
```

### Implementación en Servicios

```typescript
// services/tasks/tasks.service.ts
export async function getTasks(filters?: TaskFilters): Promise<Task[]> {
  let query = supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  // RLS automáticamente filtra por usuario actual
  const { data, error } = await query;

  if (error) throw createAppError(error);
  return data;
}

// Supabase RLS valida automáticamente
// No necesitamos checks manualmente
```

### Ventajas

✅ **Seguridad:** Validación en base de datos  
✅ **Performance:** Filtra antes de retornar datos  
✅ **Consistencia:** No depende de lógica app  
✅ **Transparente:** Funciona automáticamente  

---

## 📊 Diagramas Arquitectónicos

### Diagrama 1: Flujo de Datos Completo

```
┌─────────────────┐
│  Componente UI  │
│  (TaskCard)     │
└────────┬────────┘
         │
         │ Llama Hook
         ↓
┌──────────────────┐
│  Custom Hook     │
│  (useTasks)      │
├──────────────────┤
│ • useState       │
│ • useEffect      │
│ • useCallback    │
│ • useRef (RTS)   │
└────────┬─────────┘
         │
         │ Delega
         ↓
┌──────────────────┐
│   Servicios      │
│ (tasks.service)  │
├──────────────────┤
│ • Validación     │
│ • Lógica negocio │
│ • Caché          │
├──────────────────┤
│ Subscriptions    │
│ (RTS manager)    │
└────────┬─────────┘
         │
         │ Ejecuta
         ↓
┌──────────────────┐
│   Supabase       │
├──────────────────┤
│ • PostgreSQL     │
│ • Realtime       │
│ • Auth           │
│ • RLS            │
└──────────────────┘
```

### Diagrama 2: Ciclo de Vida de un Hook

```
Mount
  │
  ├─→ useState (data: null, loading: true)
  │
  ├─→ useEffect
  │   └─→ callService()
  │       ├─→ setState(data, loading: false)
  │       └─→ subscribe(realtime)
  │
  └─→ return (data, methods, cleanup)
       │
       Update
       │ useCallback
       │ (handleCreate, handleUpdate, etc)
       │
       Realtime Event
       │ Subscription triggers
       │ setState(updatedData)
       │
       Unmount
       └─→ Cleanup (unsubscribe, isMounted = false)
```

### Diagrama 3: RLS y Seguridad

```
Solicitud
  │
  ├─→ Auth (token valid?)
  │   └─→ No → 401 UNAUTHORIZED
  │
  ├─→ RLS (policy permite?)
  │   └─→ No → 403 FORBIDDEN
  │
  ├─→ Query (datos existen?)
  │   └─→ No → 404 NOT_FOUND
  │
  └─→ ✅ Return Datos
```

---

## 📋 Checklist de Implementación

### Fase 1: Setup Inicial
- [ ] Crear estructura de carpetas
- [ ] Configurar TypeScript estricto
- [ ] Setup Supabase client
- [ ] Configurar variables de entorno

### Fase 2: Tipos y Validaciones
- [ ] Definir tipos entities
- [ ] Definir DTOs
- [ ] Crear validators Zod
- [ ] Crear error types

### Fase 3: Servicios
- [ ] Implementar supabase client
- [ ] Implementar tasks.service
- [ ] Implementar users.service
- [ ] Implementar comments.service
- [ ] Implementar projects.service
- [ ] Implementar subscription manager

### Fase 4: Hooks
- [ ] useAsync genérico
- [ ] useAsyncMutation genérico
- [ ] useTasks
- [ ] useTaskById
- [ ] useTaskMutations
- [ ] useTasksRealtime
- [ ] useUsers
- [ ] useAuth

### Fase 5: Componentes UI
- [ ] Componentes atómicos (Button, Input, etc)
- [ ] TaskCard
- [ ] TaskForm
- [ ] TaskList
- [ ] Layout components
- [ ] Error handling components

### Fase 6: Páginas
- [ ] Dashboard
- [ ] TasksPage
- [ ] ProjectsPage
- [ ] UserProfile

### Fase 7: Testing
- [ ] Tests para servicios
- [ ] Tests para hooks
- [ ] Tests para componentes
- [ ] Integration tests

### Fase 8: Documentación
- [ ] README con setup
- [ ] Guía de hooks
- [ ] Ejemplos de uso
- [ ] Troubleshooting

---

## 🎓 Conclusiones y Justificación

### Por qué esta Arquitectura

| Aspecto | Solución | Beneficio |
|--------|----------|-----------|
| **Separación UI/Datos** | Hooks como abstracción | Componentes reutilizables |
| **Escalabilidad** | Servicios por dominio | Fácil mantener >1000 archivos |
| **Tipado** | TypeScript estricto | Menos bugs en tiempo de compilación |
| **Realtime** | Subscription manager | Previene memory leaks |
| **RLS** | Validación en BD | Seguridad redundante |
| **Errores** | Custom AppError class | Manejo predecible |
| **Cleanup** | useEffect deps + isMounted | Estable en producción |

### Principios Aplicados

1. **SOLID:**
   - Single Responsibility: Cada capa una responsabilidad
   - Open/Closed: Extensible via hooks
   - Liskov: Interfaces consistentes
   - Interface Segregation: Hooks específicos
   - Dependency Inversion: UI depende de abstracciones

2. **Clean Code:**
   - Nombres significativos
   - Funciones pequeñas y enfocadas
   - Sin comentarios innecesarios
   - Código autodocumentado

3. **React Best Practices:**
   - Hooks personalizados para lógica
   - Context para estado global (minimizado)
   - Componentes puros
   - UseCallback para optimización

4. **TypeScript:**
   - Stricter mode habilitado
   - Tipos inferidos cuando posible
   - DTOs para contracts
   - Validación con Zod

---

## 📚 Referencias Recomendadas

- React Hooks Patterns: https://react.dev/reference/react
- Supabase Realtime: https://supabase.com/docs/guides/realtime
- TypeScript Handbook: https://www.typescriptlang.org/docs/
- Clean Architecture: "Clean Architecture" de Robert C. Martin
- SOLID Principles: https://en.wikipedia.org/wiki/SOLID

---

**Generado:** 2026-05-12  
**Autor:** Arquitecto de Software Senior  
**Versión:** 1.0

