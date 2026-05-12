# 📁 Estructura de Carpetas - TaskMaster AI

## Vista Completa con Descripción

```
📦 TaskMaster AI (Frontend)
│
├── 📄 README.md
├── 📄 ARQUITECTURA.md (Documento de diseño)
├── 📄 package.json
├── 📄 tsconfig.json
├── 📄 vite.config.ts
├── 📄 .env.example
│
├── 📂 public/
│   ├── index.html
│   └── assets/
│
├── 📂 src/
│   │
│   ├── 📂 app/
│   │   ├── App.tsx                    # Componente raíz
│   │   ├── main.tsx                   # Punto de entrada React
│   │   └── styles/
│   │       └── globals.css
│   │
│   ├── 📂 types/                      ⭐ TIPOS TYPESCRIPT
│   │   ├── index.ts                   # Barrel export
│   │   ├── entities.ts                # Task | User | Comment | Project
│   │   ├── api.ts                     # DTO (Create/Update)
│   │   ├── errors.ts                  # AppError, ErrorCode
│   │   ├── hooks.ts                   # Return types de hooks
│   │   ├── enums.ts                   # TaskStatus | Priority | Role
│   │   └── supabase.ts                # Tipos Supabase (schemas)
│   │
│   ├── 📂 services/                   ⭐ LÓGICA DE NEGOCIO
│   │   ├── index.ts
│   │   │
│   │   ├── 📂 supabase/
│   │   │   ├── client.ts              # Singleton Supabase
│   │   │   ├── config.ts              # Configuración
│   │   │   └── auth.service.ts        # Auth logic
│   │   │
│   │   ├── 📂 tasks/
│   │   │   ├── tasks.service.ts       # CRUD tasks
│   │   │   ├── tasks.queries.ts       # Query builders
│   │   │   └── tasks.subscriptions.ts # Realtime setup
│   │   │
│   │   ├── 📂 users/
│   │   │   ├── users.service.ts       # CRUD users
│   │   │   ├── users.queries.ts
│   │   │   └── users.subscriptions.ts
│   │   │
│   │   ├── 📂 comments/
│   │   │   ├── comments.service.ts
│   │   │   └── comments.subscriptions.ts
│   │   │
│   │   ├── 📂 projects/
│   │   │   └── projects.service.ts
│   │   │
│   │   └── 📂 cache/
│   │       └── cache.service.ts       # Estrategia caché
│   │
│   ├── 📂 hooks/                      ⭐ ABSTRACCIÓN REACT
│   │   ├── index.ts
│   │   │
│   │   ├── 📂 common/
│   │   │   ├── useAsync.ts            # Genérico async hook
│   │   │   ├── useAsyncMutation.ts    # Genérico mutación
│   │   │   ├── useLocalStorage.ts     # Persistencia local
│   │   │   ├── useDebounce.ts
│   │   │   ├── useThrottle.ts
│   │   │   ├── useMount.ts            # Lifecycle helpers
│   │   │   ├── usePrevious.ts
│   │   │   └── useCallback.ts         # Memoization
│   │   │
│   │   ├── 📂 auth/
│   │   │   ├── useAuth.ts             # Auth principal
│   │   │   ├── useAuthContext.ts      # Context consumer
│   │   │   ├── useLogin.ts
│   │   │   ├── useLogout.ts
│   │   │   └── useSignUp.ts
│   │   │
│   │   ├── 📂 tasks/
│   │   │   ├── useTasks.ts            # Listar + CRUD
│   │   │   ├── useTaskById.ts         # Single task
│   │   │   ├── useTaskMutations.ts    # Create/Update/Delete
│   │   │   ├── useTasksRealtime.ts    # Escuchar cambios
│   │   │   ├── useTaskFilters.ts
│   │   │   ├── useTasksSearch.ts
│   │   │   └── useTaskForm.ts         # Form management
│   │   │
│   │   ├── 📂 users/
│   │   │   ├── useUsers.ts
│   │   │   ├── useCurrentUser.ts
│   │   │   ├── useUserById.ts
│   │   │   ├── useUserProfile.ts
│   │   │   └── useUsersRealtime.ts
│   │   │
│   │   ├── 📂 comments/
│   │   │   ├── useComments.ts
│   │   │   ├── useCommentById.ts
│   │   │   ├── useCommentMutations.ts
│   │   │   └── useCommentsRealtime.ts
│   │   │
│   │   ├── 📂 projects/
│   │   │   ├── useProjects.ts
│   │   │   ├── useProjectById.ts
│   │   │   ├── useProjectMembers.ts
│   │   │   └── useProjectMutations.ts
│   │   │
│   │   └── 📂 context/
│   │       └── useAppContext.ts       # Access global state
│   │
│   ├── 📂 context/                    ⭐ ESTADO GLOBAL
│   │   ├── AppContext.tsx             # Definición context
│   │   ├── AppProvider.tsx            # Provider wrapper
│   │   ├── AuthProvider.tsx           # Auth context
│   │   ├── NotificationProvider.tsx   # Notificaciones
│   │   └── DialogProvider.tsx         # Modales/Diálogos
│   │
│   ├── 📂 components/                 ⭐ COMPONENTES UI
│   │   ├── index.ts
│   │   │
│   │   ├── 📂 layout/
│   │   │   ├── Header.tsx             # Navbar
│   │   │   ├── Sidebar.tsx            # Panel lateral
│   │   │   ├── MainLayout.tsx         # Layout principal
│   │   │   ├── PageContainer.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── styles.module.css
│   │   │
│   │   ├── 📂 ui/                     # Componentes atómicos
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Checkbox.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Loading.tsx
│   │   │   ├── Spinner.tsx
│   │   │   ├── ErrorFallback.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Tooltip.tsx
│   │   │
│   │   ├── 📂 tasks/                  # Componentes específicos
│   │   │   ├── TaskCard.tsx           # Tarjeta individual
│   │   │   ├── TaskList.tsx           # Lista completa
│   │   │   ├── TaskGrid.tsx           # Vista grid
│   │   │   ├── TaskForm.tsx           # Crear/editar
│   │   │   ├── TaskDetail.tsx         # Vista detallada
│   │   │   ├── TaskFilters.tsx        # Panel de filtros
│   │   │   ├── TaskSearch.tsx         # Búsqueda
│   │   │   ├── TaskStatusBadge.tsx
│   │   │   ├── TaskPriorityIcon.tsx
│   │   │   └── styles.module.css
│   │   │
│   │   ├── 📂 users/
│   │   │   ├── UserCard.tsx
│   │   │   ├── UserAvatar.tsx
│   │   │   ├── UserProfile.tsx
│   │   │   ├── UsersList.tsx
│   │   │   ├── UserForm.tsx
│   │   │   └── styles.module.css
│   │   │
│   │   ├── 📂 comments/
│   │   │   ├── CommentCard.tsx
│   │   │   ├── CommentForm.tsx
│   │   │   ├── CommentList.tsx
│   │   │   ├── CommentThread.tsx
│   │   │   └── styles.module.css
│   │   │
│   │   ├── 📂 projects/
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── ProjectList.tsx
│   │   │   ├── ProjectForm.tsx
│   │   │   ├── ProjectHeader.tsx
│   │   │   ├── ProjectMembers.tsx
│   │   │   └── styles.module.css
│   │   │
│   │   └── 📂 common/
│   │       ├── ErrorBoundary.tsx      # Error handling
│   │       ├── EmptyState.tsx         # Sin datos
│   │       ├── Pagination.tsx
│   │       ├── ConfirmDialog.tsx
│   │       └── LoadingOverlay.tsx
│   │
│   ├── 📂 pages/                      ⭐ VISTAS (Ruteadas)
│   │   ├── Dashboard.tsx              # /dashboard
│   │   ├── TasksPage.tsx              # /tasks
│   │   ├── TaskDetailPage.tsx         # /tasks/:id
│   │   ├── ProjectsPage.tsx           # /projects
│   │   ├── ProjectDetailsPage.tsx     # /projects/:id
│   │   ├── UserProfilePage.tsx        # /profile
│   │   ├── SettingsPage.tsx           # /settings
│   │   ├── NotFound.tsx               # 404
│   │   └── UnauthorizedPage.tsx       # 401
│   │
│   ├── 📂 lib/                        ⭐ UTILIDADES CORE
│   │   ├── index.ts
│   │   │
│   │   ├── 📂 validators/
│   │   │   ├── task.validators.ts     # Zod schemas
│   │   │   ├── user.validators.ts
│   │   │   ├── comment.validators.ts
│   │   │   ├── project.validators.ts
│   │   │   └── validators.ts          # Exports centralizados
│   │   │
│   │   ├── 📂 formatters/
│   │   │   ├── date.formatter.ts      # Formateo fechas
│   │   │   ├── string.formatter.ts
│   │   │   ├── number.formatter.ts
│   │   │   └── formatters.ts
│   │   │
│   │   ├── 📂 helpers/
│   │   │   ├── array.helpers.ts       # Utilerías arrays
│   │   │   ├── object.helpers.ts
│   │   │   ├── string.helpers.ts
│   │   │   └── helpers.ts
│   │   │
│   │   └── 📂 constants/
│   │       ├── config.ts              # Configuración app
│   │       ├── routes.ts              # Rutas definidas
│   │       ├── messages.ts            # Mensajes predefinidos
│   │       └── constants.ts           # Constantes globales
│   │
│   ├── 📂 utils/                      ⭐ UTILIDADES ALTAS
│   │   ├── index.ts
│   │   ├── error.handler.ts           # AppError, createAppError
│   │   ├── logger.ts                  # Sistema logging
│   │   ├── retry.strategy.ts          # Reintentos
│   │   ├── subscription.manager.ts    # Gestor realtime
│   │   └── performance.monitor.ts     # Monitoreo
│   │
│   ├── 📂 config/
│   │   ├── env.ts                     # Variables entorno
│   │   ├── vite.config.ts             # Config Vite (si aplica)
│   │   └── logger.config.ts
│   │
│   └── 📂 __tests__/                  🧪 TESTING
│       ├── unit/
│       │   ├── services/
│       │   ├── hooks/
│       │   └── lib/
│       ├── integration/
│       │   ├── tasks.integration.test.ts
│       │   └── users.integration.test.ts
│       └── fixtures/
│           └── mocks.ts
```

---

## 📊 Matriz de Dependencias

```
COMPONENTES (No importan nada abajo)
    ↓ usa
PAGES
    ↓ usa
HOOKS (Personalizados)
    ↓ usa
SERVICIOS
    ↓ usa
SUPABASE CLIENT
    ↓ usa
TIPOS + UTILIDADES (No importan arriba)
```

### Reglas de Importación

| De → A | ✅ OK | ❌ NO |
|---------|-------|--------|
| Components | Hooks, Types, Utils | Services, Supabase |
| Hooks | Services, Types, Utils | Components*, Supabase |
| Services | Types, Utils | Hooks*, Components |
| Utils | Types | Hooks, Services, Components |
| Types | Types | Todo lo demás |

*Excepción: Hooks en contexto de eventos

---

## 🎯 Responsabilidades por Carpeta

### `/types` - Contrato de Datos
```
✓ Interfaces: Task, User, Comment, Project
✓ DTOs: CreateTaskDTO, UpdateTaskDTO
✓ Enums: TaskStatus, Priority, Role
✓ Error Types: AppError, ErrorCode
✓ Hook Returns: UseTasksReturn, UseTasks...
```

### `/services` - Lógica Negocio Pura
```
✓ CRUD operations
✓ Validaciones (usando Zod)
✓ Transformaciones datos
✓ Queries complejas
✓ Subscriptions realtime setup
✓ NO React, NO componentes
```

### `/hooks` - Abstracción React
```
✓ useState + useEffect
✓ Llamar servicios
✓ Actualizar estado local
✓ Exponer interfaz limpia
✓ Manejar errores + loading
✓ Limpiar suscripciones
```

### `/components` - UI Pura
```
✓ Renderizar JSX
✓ Recibir props
✓ Llamar hooks
✓ Manejar eventos usuario
✓ Mostrar estado loading/error
✓ NO lógica de negocio
```

### `/pages` - Vistas Ruteadas
```
✓ Componentes que ocupan pantalla completa
✓ Usan múltiples componentes + hooks
✓ Manejan routing logic
✓ Coordinan estado de página
```

### `/lib` - Utilidades Bajas
```
✓ Validadores (Zod schemas)
✓ Formateadores (dates, strings)
✓ Helpers puros (array, object)
✓ Constantes (routes, messages)
```

### `/utils` - Utilidades Altas
```
✓ Error handling centralizado
✓ Logger
✓ Retry logic
✓ Subscription manager
✓ Performance monitoring
```

### `/context` - Estado Global
```
✓ Auth context (usuario actual)
✓ App context (settings globales)
✓ Notification context (toasts)
✓ Dialog context (modales)
✓ Minimizar: Use Context para estado global MÍNIMO
```

---

## 🔄 Patrones de Importación

### ✅ Correcto: Importar desde raíz

```typescript
// En cualquier componente
import { useTasks } from '@/hooks';
import { Task, TaskStatus } from '@/types';
import { formatDate } from '@/lib/formatters';
import { AppError } from '@/utils';
```

### ✅ Correcto: Importar archivo específico (si es público)

```typescript
import { useAsync } from '@/hooks/common/useAsync';
import { createTaskSchema } from '@/lib/validators/task.validators';
```

### ❌ Incorrecto: Rutas relativas profundas

```typescript
// ❌ NO HAGAS ESTO
import useTasks from '../../../../../../hooks/tasks/useTasks';

// ✅ HAZ ESTO
import { useTasks } from '@/hooks';
```

### Index.ts (Barrel Exports)

```typescript
// types/index.ts
export * from './entities';
export * from './api';
export * from './errors';
export * from './hooks';

// hooks/index.ts
export * from './tasks/useTasks';
export * from './tasks/useTaskById';
export * from './users/useUsers';
// ... etc
```

---

## 📈 Escalabilidad

### Proyecto Small (< 50 pages)
Puedes consolidar:
- `/hooks/common` con `/hooks`
- `/lib/helpers` con `/lib`
- `/components/ui` con `/components`

### Proyecto Medium (50-200 pages)
Mantener estructura como está.

### Proyecto Large (> 200 pages)
Expandir con:
```
/services
  ├── /auth
  ├── /tasks
  ├── /users
  ├── /comments
  ├── /projects
  └── /shared          # Servicios compartidos

/hooks
  ├── /auth
  ├── /tasks
  ├── /users
  └── /shared          # Hooks genéricos
```

---

## 📦 Package.json Structure

```json
{
  "name": "taskmaster-ai",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint . --ext .ts,.tsx",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@supabase/supabase-js": "^2.38.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.0.0",
    "eslint": "^8.55.0",
    "@typescript-eslint/parser": "^6.14.0",
    "@typescript-eslint/eslint-plugin": "^6.14.0"
  }
}
```

---

## 🚀 Convenciones de Nombres

### Archivos

| Tipo | Patrón | Ejemplo |
|------|--------|---------|
| Componente | PascalCase.tsx | TaskCard.tsx |
| Hook | camelCase.ts | useTasks.ts |
| Servicio | camelCase.ts | tasks.service.ts |
| Tipo | camelCase.ts | entities.ts |
| Estilo | module.css | Button.module.css |
| Utilidad | camelCase.ts | error.handler.ts |

### Variables

```typescript
// Componentes (PascalCase)
export function TaskCard() { }
export const UserAvatar = () => { }

// Funciones (camelCase)
function handleTaskCreate() { }
const fetchTasksData = async () => { }

// Constantes (UPPER_SNAKE_CASE)
const MAX_TASKS_PER_PAGE = 20;
const DEFAULT_SORT_ORDER = 'created_at';

// Tipos/Interfaces (PascalCase)
interface Task { }
type TaskStatus = 'TODO' | 'DONE';

// Booleanos (starts with is/has/can)
const isLoading = true;
const hasError = false;
const canDelete = true;
```

---

## ⚙️ Configuración Recomendada

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "strict": true,
    "esModuleInterop": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### `vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

---

## 📚 Archivos a Crear (Paso 1)

```
src/
├── app/
│   ├── App.tsx
│   └── main.tsx
├── types/
│   ├── index.ts
│   ├── entities.ts       ← CREATE FIRST
│   ├── api.ts           ← CREATE FIRST
│   ├── errors.ts        ← CREATE FIRST
│   └── enums.ts         ← CREATE FIRST
├── services/
│   └── supabase/
│       └── client.ts    ← CREATE EARLY
├── hooks/
│   └── (create later)
├── components/
│   └── (create later)
└── ... etc
```

**Orden recomendado de creación:**
1. Tipos (Sin dependencias)
2. Utilidades (Sin dependencias)
3. Servicios (Dependen de tipos)
4. Hooks (Dependen de tipos + servicios)
5. Componentes (Dependen de hooks)
6. Páginas (Dependen de componentes)

