# 🗄️ Especificación Técnica Supabase - TaskMaster AI

**Integración PostgreSQL + Realtime + RLS**

---

## 📋 Tabla de Contenidos

1. [Modelo de Datos](#modelo-de-datos)
2. [Relaciones](#relaciones)
3. [Contratos de Acceso](#contratos-de-acceso)
4. [Tipos TypeScript](#tipos-typescript)
5. [Políticas RLS](#políticas-rls)
6. [Queries Necesarias](#queries-necesarias)
7. [Especificación de Hooks](#especificación-de-hooks)
8. [Realtime & Subscriptions](#realtime--subscriptions)

---

## 🗄️ Modelo de Datos

### Tabla: `users`

**Propósito:** Gestión de usuarios de la plataforma

```sql
CREATE TABLE users (
  -- PK
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Auth (Sincronizado con auth.users)
  auth_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  
  -- Datos de perfil
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  role TEXT NOT NULL DEFAULT 'USER' 
    CHECK (role IN ('ADMIN', 'MANAGER', 'USER')),
  
  -- Auditoría
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP WITH TIME ZONE,
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_auth_id ON users(auth_id);
CREATE INDEX idx_users_is_active ON users(is_active);
```

**Columnas Detalladas:**

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UUID | NO | PK - Identificador único |
| auth_id | UUID | NO | FK - Referencia a auth.users |
| email | TEXT | NO | Email único del usuario |
| full_name | TEXT | NO | Nombre completo |
| avatar_url | TEXT | SÍ | URL del avatar |
| bio | TEXT | SÍ | Biografía corta |
| is_active | BOOLEAN | NO | Flag de usuario activo |
| role | TEXT | NO | ADMIN/'MANAGER/USER |
| created_at | TIMESTAMP | NO | Fecha creación |
| updated_at | TIMESTAMP | NO | Fecha última actualización |
| last_login_at | TIMESTAMP | SÍ | Última actividad |
| deleted_at | TIMESTAMP | SÍ | Soft delete |

---

### Tabla: `projects`

**Propósito:** Proyectos contenedores de tareas

```sql
CREATE TABLE projects (
  -- PK
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Datos
  name TEXT NOT NULL,
  description TEXT,
  
  -- Relación
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  
  -- Auditoría
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_projects_is_active ON projects(is_active);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
```

**Columnas Detalladas:**

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UUID | NO | PK - Identificador único |
| name | TEXT | NO | Nombre del proyecto |
| description | TEXT | SÍ | Descripción del proyecto |
| owner_id | UUID | NO | FK - Usuario propietario |
| is_active | BOOLEAN | NO | Flag de activo |
| created_at | TIMESTAMP | NO | Fecha creación |
| updated_at | TIMESTAMP | NO | Fecha última actualización |
| deleted_at | TIMESTAMP | SÍ | Soft delete |

---

### Tabla: `project_members`

**Propósito:** Membresía de usuarios en proyectos

```sql
CREATE TABLE project_members (
  -- PKs compuesta
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, user_id),
  
  -- Rol en proyecto
  role TEXT NOT NULL DEFAULT 'MEMBER' 
    CHECK (role IN ('OWNER', 'MANAGER', 'MEMBER')),
  
  -- Auditoría
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX idx_project_members_user_id ON project_members(user_id);
CREATE INDEX idx_project_members_project_id ON project_members(project_id);
```

---

### Tabla: `tasks`

**Propósito:** Tareas individuales dentro de proyectos

```sql
CREATE TABLE tasks (
  -- PK
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Datos
  title TEXT NOT NULL,
  description TEXT,
  
  -- Relaciones
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Estado
  status TEXT NOT NULL DEFAULT 'TODO'
    CHECK (status IN ('TODO', 'IN_PROGRESS', 'REVIEW', 'DONE')),
  priority TEXT NOT NULL DEFAULT 'MEDIUM'
    CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  
  -- Fechas
  due_date DATE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Meta
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  
  -- Auditoría
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_created_at ON tasks(created_at DESC);
```

**Columnas Detalladas:**

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UUID | NO | PK - Identificador único |
| title | TEXT | NO | Título de la tarea |
| description | TEXT | SÍ | Descripción detallada |
| project_id | UUID | NO | FK - Proyecto contenedor |
| created_by | UUID | NO | FK - Usuario creador |
| assigned_to | UUID | SÍ | FK - Usuario asignado |
| status | TEXT | NO | TODO/IN_PROGRESS/REVIEW/DONE |
| priority | TEXT | NO | LOW/MEDIUM/HIGH/CRITICAL |
| due_date | DATE | SÍ | Fecha límite |
| completed_at | TIMESTAMP | SÍ | Fecha de completado |
| tags | TEXT[] | NO | Tags para categorizar |
| created_at | TIMESTAMP | NO | Fecha creación |
| updated_at | TIMESTAMP | NO | Fecha última actualización |
| deleted_at | TIMESTAMP | SÍ | Soft delete |

---

### Tabla: `comments`

**Propósito:** Comentarios en tareas

```sql
CREATE TABLE comments (
  -- PK
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Relación
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  
  -- Contenido
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  
  -- Auditoría
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX idx_comments_task_id ON comments(task_id);
CREATE INDEX idx_comments_author_id ON comments(author_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);
```

**Columnas Detalladas:**

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UUID | NO | PK - Identificador único |
| task_id | UUID | NO | FK - Tarea comentada |
| author_id | UUID | NO | FK - Usuario autor |
| content | TEXT | NO | Contenido del comentario |
| is_pinned | BOOLEAN | NO | Flag comentario importante |
| created_at | TIMESTAMP | NO | Fecha creación |
| updated_at | TIMESTAMP | NO | Fecha última actualización |
| deleted_at | TIMESTAMP | SÍ | Soft delete |

---

## 🔗 Relaciones

### Diagrama de Entidades

```
┌─────────────┐
│   users     │
└──────┬──────┘
       │
       │ is referenced by
       ├─────────────────────────┬──────────────┐
       │                         │              │
       │ owner_id                │ created_by   │ assigned_to
       ▼                         ▼              ▼
┌─────────────┐          ┌──────────────┐
│  projects   │          │    tasks     │
└──────┬──────┘          └──────┬───────┘
       │                        │
       │ has members            │ has comments
       │                        │
       ▼                        ▼
┌─────────────────────┐   ┌─────────────┐
│  project_members    │   │  comments   │
└─────────────────────┘   └─────────────┘
```

### Matriz de Relaciones

| Tabla Origen | FK | Tabla Destino | Comportamiento |
|--------------|-----|----------------|----------------|
| users | auth_id | auth.users | ON DELETE CASCADE |
| projects | owner_id | users | ON DELETE RESTRICT |
| project_members | project_id | projects | ON DELETE CASCADE |
| project_members | user_id | users | ON DELETE CASCADE |
| tasks | project_id | projects | ON DELETE CASCADE |
| tasks | created_by | users | ON DELETE RESTRICT |
| tasks | assigned_to | users | ON DELETE SET NULL |
| comments | task_id | tasks | ON DELETE CASCADE |
| comments | author_id | users | ON DELETE RESTRICT |

### Cardinalidades

```
users (1) ────────── (M) projects       (owner)
users (1) ────────── (M) project_members
users (1) ────────── (M) tasks          (created_by)
users (1) ────────── (M) tasks          (assigned_to)
users (1) ────────── (M) comments       (author)

projects (1) ────────── (M) project_members
projects (1) ────────── (M) tasks

tasks (1) ────────── (M) comments
```

---

## 📜 Contratos de Acceso

### Contrato: User

**Identificación:** `userId: UUID`

**Acciones permitidas:**
- Ver perfil propio
- Ver perfil de miembros de proyectos compartidos
- Actualizar perfil propio
- Listar proyectos en los que es miembro

**Restricciones (RLS):**
- No puede ver usuarios que no sean de proyectos compartidos
- Solo puede actualizar su propio perfil

---

### Contrato: Project

**Identificación:** `projectId: UUID`

**Acciones permitidas (por rol):**
```
OWNER:
  ✓ Crear proyecto
  ✓ Actualizar proyecto
  ✓ Eliminar proyecto (hard/soft)
  ✓ Agregar/remover miembros
  ✓ Ver proyecto

MANAGER:
  ✓ Actualizar descripción
  ✓ Ver proyecto
  ✓ Agregar miembros (restricción)

MEMBER:
  ✓ Ver proyecto
  ✓ Acceder a tareas
```

**Restricciones (RLS):**
- Solo propietario puede eliminar
- Solo admins pueden cambiar owner
- Managers pueden agregar miembros

---

### Contrato: Task

**Identificación:** `taskId: UUID`

**Acciones permitidas (por rol):**
```
CREATOR:
  ✓ Ver tarea
  ✓ Actualizar tarea
  ✓ Cambiar asignado
  ✓ Eliminar tarea

ASSIGNED_TO:
  ✓ Ver tarea
  ✓ Actualizar estado
  ✓ Actualizar descripción

PROJECT_MEMBER:
  ✓ Ver tarea
  ✓ Comentar

NON_MEMBER:
  ✗ No acceso
```

**Restricciones (RLS):**
- Solo miembros de proyecto que contiene
- Creator controla actualización general
- Status puede cambiar solo creador o asignado

---

### Contrato: Comment

**Identificación:** `commentId: UUID`

**Acciones permitidas:**
```
AUTHOR:
  ✓ Ver comentario
  ✓ Actualizar comentario
  ✓ Eliminar comentario
  ✓ Pin comentario

TASK_ASSIGNEE:
  ✓ Ver comentario
  ✓ Pin comentario

PROJECT_MEMBER:
  ✓ Ver comentario
```

**Restricciones (RLS):**
- Solo miembros del proyecto pueden ver
- Solo autor puede editar/eliminar
- Solo autor o asignado pueden pinear

---

## 📝 Tipos TypeScript

### Tipos Base (Entities)

```typescript
// ============================================
// USERS
// ============================================

export interface User {
  id: string;                    // UUID
  authId: string;               // UUID de auth.users
  email: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  isActive: boolean;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  deletedAt?: Date;
}

export interface UserProfile extends User {
  // Alias: para cuando se retorna como perfil
  projectsCount: number;
  tasksAssignedCount: number;
}

// DTOs
export interface CreateUserDTO {
  email: string;
  fullName: string;
  authId: string;
}

export interface UpdateUserDTO {
  fullName?: string;
  avatarUrl?: string;
  bio?: string;
  role?: UserRole;
}

export type UserInsert = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
export type UserUpdate = Partial<Omit<User, 'id' | 'authId' | 'createdAt'>>;

// ============================================
// PROJECTS
// ============================================

export interface Project {
  id: string;                    // UUID
  name: string;
  description?: string;
  ownerId: string;              // FK users.id
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface ProjectWithMembers extends Project {
  members: ProjectMember[];
  owner?: User;
}

export interface ProjectWithDetails extends ProjectWithMembers {
  taskCount: number;
  memberCount: number;
}

// DTOs
export interface CreateProjectDTO {
  name: string;
  description?: string;
}

export interface UpdateProjectDTO {
  name?: string;
  description?: string;
}

export type ProjectInsert = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;
export type ProjectUpdate = Partial<Omit<Project, 'id' | 'ownerId' | 'createdAt'>>;

// ============================================
// PROJECT MEMBERS
// ============================================

export interface ProjectMember {
  projectId: string;            // FK
  userId: string;               // FK
  role: ProjectMemberRole;      // OWNER | MANAGER | MEMBER
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectMemberWithUser extends ProjectMember {
  user: User;
}

// DTOs
export interface AddProjectMemberDTO {
  userId: string;
  role: ProjectMemberRole;
}

export interface UpdateProjectMemberDTO {
  role: ProjectMemberRole;
}

// ============================================
// TASKS
// ============================================

export interface Task {
  id: string;                    // UUID
  title: string;
  description?: string;
  projectId: string;            // FK
  createdBy: string;            // FK users.id
  assignedTo?: string;          // FK users.id (nullable)
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  completedAt?: Date;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface TaskWithRelations extends Task {
  creator: User;
  assignee?: User;
}

export interface TaskWithComments extends TaskWithRelations {
  comments: Comment[];
  commentCount: number;
}

// DTOs
export interface CreateTaskDTO {
  title: string;
  description?: string;
  projectId: string;
  priority?: TaskPriority;
  assignedTo?: string;
  dueDate?: Date;
  tags?: string[];
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedTo?: string;
  dueDate?: Date;
  tags?: string[];
}

export interface UpdateTaskStatusDTO {
  status: TaskStatus;
}

export type TaskInsert = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;
export type TaskUpdate = Partial<Omit<Task, 'id' | 'projectId' | 'createdBy' | 'createdAt'>>;

// ============================================
// COMMENTS
// ============================================

export interface Comment {
  id: string;                    // UUID
  taskId: string;               // FK
  authorId: string;             // FK users.id
  content: string;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface CommentWithAuthor extends Comment {
  author: User;
}

// DTOs
export interface CreateCommentDTO {
  taskId: string;
  content: string;
}

export interface UpdateCommentDTO {
  content?: string;
  isPinned?: boolean;
}

export type CommentInsert = Omit<Comment, 'id' | 'createdAt' | 'updatedAt'>;
export type CommentUpdate = Partial<Omit<Comment, 'id' | 'taskId' | 'authorId' | 'createdAt'>>;

// ============================================
// ENUMS
// ============================================

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  USER = 'USER',
}

export enum ProjectMemberRole {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  MEMBER = 'MEMBER',
}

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
```

---

## 🔐 Políticas RLS

### Policy: Users (Lectura)

```sql
-- Usuarios ven su propio perfil
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid()::text = id::text);

-- Usuarios ven todos en proyecto compartido
CREATE POLICY "Users can view project members"
  ON users FOR SELECT
  USING (
    id IN (
      SELECT DISTINCT u.id
      FROM users u
      JOIN project_members pm ON u.id = pm.user_id
      WHERE pm.project_id IN (
        SELECT pm2.project_id
        FROM project_members pm2
        WHERE pm2.user_id = auth.uid()::text::uuid
      )
    )
  );
```

### Policy: Projects (Lectura)

```sql
-- Usuarios ven proyectos donde son miembros
CREATE POLICY "Users can view their projects"
  ON projects FOR SELECT
  USING (
    owner_id = auth.uid()::uuid
    OR id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()::uuid
    )
  );
```

### Policy: Projects (Actualización)

```sql
-- Solo owner puede actualizar
CREATE POLICY "Only owner can update project"
  ON projects FOR UPDATE
  USING (owner_id = auth.uid()::uuid)
  WITH CHECK (owner_id = auth.uid()::uuid);

-- Solo owner puede eliminar
CREATE POLICY "Only owner can delete project"
  ON projects FOR DELETE
  USING (owner_id = auth.uid()::uuid);
```

### Policy: ProjectMembers

```sql
-- Ver miembros si eres del proyecto
CREATE POLICY "View project members if in project"
  ON project_members FOR SELECT
  USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()::uuid
    )
  );

-- Agregar miembros (solo manager+admin)
CREATE POLICY "Add members if manager+"
  ON project_members FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()::uuid
      AND role IN ('OWNER', 'MANAGER')
    )
  );
```

### Policy: Tasks (Lectura)

```sql
-- Ver tareas si eres del proyecto
CREATE POLICY "View tasks if project member"
  ON tasks FOR SELECT
  USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()::uuid
    )
  );
```

### Policy: Tasks (Actualización)

```sql
-- Actualizar si eres creator o asignado
CREATE POLICY "Update if creator or assignee"
  ON tasks FOR UPDATE
  USING (
    created_by = auth.uid()::uuid
    OR assigned_to = auth.uid()::uuid
  )
  WITH CHECK (
    created_by = auth.uid()::uuid
    OR assigned_to = auth.uid()::uuid
  );

-- Cambiar estado: solo creator
CREATE POLICY "Creator can change status"
  ON tasks FOR UPDATE
  USING (created_by = auth.uid()::uuid)
  WITH CHECK (created_by = auth.uid()::uuid);
```

### Policy: Comments

```sql
-- Ver comentarios si acceso a tarea
CREATE POLICY "View comments if task accessible"
  ON comments FOR SELECT
  USING (
    task_id IN (
      SELECT id FROM tasks
      WHERE project_id IN (
        SELECT project_id FROM project_members
        WHERE user_id = auth.uid()::uuid
      )
    )
  );

-- Crear comentarios si acceso a tarea
CREATE POLICY "Create comment if task accessible"
  ON comments FOR INSERT
  WITH CHECK (
    author_id = auth.uid()::uuid
    AND task_id IN (
      SELECT id FROM tasks
      WHERE project_id IN (
        SELECT project_id FROM project_members
        WHERE user_id = auth.uid()::uuid
      )
    )
  );

-- Actualizar solo si autor
CREATE POLICY "Update comment if author"
  ON comments FOR UPDATE
  USING (author_id = auth.uid()::uuid)
  WITH CHECK (author_id = auth.uid()::uuid);
```

---

## 💾 Queries Necesarias

### Query 1: Listar proyectos del usuario

```typescript
interface ListProjectsQuery {
  filter?: {
    isActive?: boolean;
    search?: string;
  };
  sort?: {
    by: 'created_at' | 'name' | 'updated_at';
    order: 'asc' | 'desc';
  };
  pagination?: {
    page: number;
    pageSize: number;
  };
}

// SQL esperado:
// SELECT p.* FROM projects p
// JOIN project_members pm ON p.id = pm.project_id
// WHERE pm.user_id = $1 AND p.deleted_at IS NULL
// [+ filters]
// ORDER BY [sort]
// LIMIT $2 OFFSET $3
```

### Query 2: Obtener proyecto con miembros y detalles

```typescript
interface GetProjectWithDetailsQuery {
  projectId: string;
}

// SQL esperado:
// SELECT
//   p.*,
//   (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND deleted_at IS NULL) as task_count,
//   (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as member_count,
//   json_agg(
//     json_build_object(
//       'projectId', pm.project_id,
//       'userId', pm.user_id,
//       'role', pm.role,
//       'user', json_build_object(
//         'id', u.id,
//         'email', u.email,
//         'fullName', u.full_name,
//         'avatarUrl', u.avatar_url
//       )
//     )
//   ) as members
// FROM projects p
// LEFT JOIN project_members pm ON p.id = pm.project_id
// LEFT JOIN users u ON pm.user_id = u.id
// WHERE p.id = $1 AND p.deleted_at IS NULL
// GROUP BY p.id
```

### Query 3: Listar tareas con filtros

```typescript
interface ListTasksQuery {
  projectId: string;
  filter?: {
    status?: TaskStatus;
    priority?: TaskPriority;
    assignedTo?: string;
    search?: string;
    dueDateRange?: { from: Date; to: Date };
  };
  sort?: {
    by: 'created_at' | 'due_date' | 'priority';
    order: 'asc' | 'desc';
  };
}

// SQL esperado:
// SELECT
//   t.*,
//   json_build_object(
//     'id', creator.id,
//     'email', creator.email,
//     'fullName', creator.full_name,
//     'avatarUrl', creator.avatar_url
//   ) as creator,
//   CASE WHEN t.assigned_to IS NOT NULL THEN
//     json_build_object(
//       'id', assignee.id,
//       'email', assignee.email,
//       'fullName', assignee.full_name,
//       'avatarUrl', assignee.avatar_url
//     )
//   ELSE NULL END as assignee
// FROM tasks t
// LEFT JOIN users creator ON t.created_by = creator.id
// LEFT JOIN users assignee ON t.assigned_to = assignee.id
// WHERE t.project_id = $1
//   AND t.deleted_at IS NULL
//   [+ filters]
// ORDER BY [sort]
```

### Query 4: Obtener tarea con comentarios

```typescript
interface GetTaskWithCommentsQuery {
  taskId: string;
}

// SQL esperado:
// SELECT
//   t.*,
//   json_build_object(...) as creator,
//   json_build_object(...) as assignee,
//   COALESCE(json_agg(
//     CASE WHEN c.id IS NOT NULL THEN
//       json_build_object(
//         'id', c.id,
//         'taskId', c.task_id,
//         'content', c.content,
//         'isPinned', c.is_pinned,
//         'createdAt', c.created_at,
//         'updatedAt', c.updated_at,
//         'author', json_build_object(
//           'id', c_author.id,
//           'email', c_author.email,
//           'fullName', c_author.full_name
//         )
//       )
//     ELSE NULL END
//   ) FILTER (WHERE c.id IS NOT NULL), '[]'::json) as comments,
//   (SELECT COUNT(*) FROM comments WHERE task_id = t.id AND deleted_at IS NULL) as comment_count
// FROM tasks t
// LEFT JOIN users creator ON t.created_by = creator.id
// LEFT JOIN users assignee ON t.assigned_to = assignee.id
// LEFT JOIN comments c ON t.id = c.task_id AND c.deleted_at IS NULL
// LEFT JOIN users c_author ON c.author_id = c_author.id
// WHERE t.id = $1 AND t.deleted_at IS NULL
// GROUP BY t.id, creator.id, assignee.id
```

### Query 5: Estadísticas del proyecto

```typescript
interface ProjectStatisticsQuery {
  projectId: string;
}

// SQL esperado:
// SELECT
//   COUNT(CASE WHEN status = 'TODO' THEN 1 END)::int as todo_count,
//   COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END)::int as in_progress_count,
//   COUNT(CASE WHEN status = 'REVIEW' THEN 1 END)::int as review_count,
//   COUNT(CASE WHEN status = 'DONE' THEN 1 END)::int as done_count,
//   COUNT(CASE WHEN priority = 'CRITICAL' THEN 1 END)::int as critical_count,
//   COUNT(CASE WHEN priority = 'HIGH' THEN 1 END)::int as high_count,
//   COUNT(CASE WHEN due_date < CURRENT_DATE AND status != 'DONE' THEN 1 END)::int as overdue_count,
//   COUNT(*)::int as total_count
// FROM tasks
// WHERE project_id = $1 AND deleted_at IS NULL
```

---

## 🪝 Especificación de Hooks

### Hook 1: `useTasks(projectId, filters?)`

**Responsabilidad:** Listar tareas de un proyecto con filtros, realtime

**Firma:**
```typescript
interface UseTasksOptions {
  projectId: string;
  filters?: TaskFilters;
  pagination?: {
    page: number;
    pageSize: number;
  };
}

interface UseTasksReturn {
  // Estado
  tasks: Task[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: AppError | null;
  
  // Navegación
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  
  // Métodos
  refresh: () => Promise<void>;
  loadNextPage: () => Promise<void>;
  loadPreviousPage: () => Promise<void>;
  setFilters: (filters: TaskFilters) => Promise<void>;
  
  // Realtime
  hasRealtime: boolean;
}

export function useTasks(options: UseTasksOptions): UseTasksReturn
```

**Comportamiento:**

| Aspecto | Detalle |
|---------|---------|
| **Fetch inicial** | Al montar, ejecuta listado con filtros |
| **Loading** | `isLoading` true durante fetch, `isRefreshing` para reload |
| **Error** | Captura y retorna AppError |
| **Filtros** | Changes disparan nuevo fetch |
| **Realtime** | Suscripción a INSERT/UPDATE/DELETE en tasks tabla |
| **Sync** | Actualiza estado local cuando realtime evento recibido |
| **Pagination** | Carga de página manejado internamente |
| **Cleanup** | Unsubscribe en unmount |

**Casos de Uso:**

```typescript
// Caso 1: Cargar tareas iniciales
const { tasks, isLoading } = useTasks({ 
  projectId: 'proj-123',
});

// Caso 2: Con filtros
const { tasks, setFilters } = useTasks({
  projectId: 'proj-123',
  filters: { status: 'IN_PROGRESS' }
});

// Caso 3: Cambiar filtros (re-fetch)
await setFilters({ status: 'DONE' });

// Caso 4: Realtime updates
// Usuario A crea task
// Usuario B recibe automatic update en tasks array
```

---

### Hook 2: `useCreateTask()`

**Responsabilidad:** Crear nueva tarea

**Firma:**
```typescript
interface UseCreateTaskReturn {
  // Estado
  isLoading: boolean;
  error: AppError | null;
  newTask: Task | null;
  
  // Método
  create: (dto: CreateTaskDTO) => Promise<Task>;
  
  // Manejo
  reset: () => void;
}

export function useCreateTask(): UseCreateTaskReturn
```

**Comportamiento:**

| Aspecto | Detalle |
|---------|---------|
| **Input** | CreateTaskDTO (title, description, projectId, etc) |
| **Validación** | Zod schema en servicio |
| **Mutation** | INSERT en tasks tabla |
| **Response** | Tarea creada con relaciones resueltas |
| **Realtime** | Broadcast a otros usuarios (INSERT evento) |
| **Error** | RLS, validación, DB errores capturados |
| **Reset** | Limpia estado para reutilizar |

**Casos de Uso:**

```typescript
// Caso 1: Crear tarea simple
const { create, isLoading } = useCreateTask();
const newTask = await create({
  title: 'Nueva tarea',
  projectId: 'proj-123'
});

// Caso 2: Con más detalles
await create({
  title: 'Bug crítico',
  description: 'El login no funciona',
  projectId: 'proj-123',
  priority: 'CRITICAL',
  dueDate: new Date('2026-05-15'),
  assignedTo: 'user-456'
});

// Caso 3: Manejo de errores
try {
  await create(dto);
} catch (err) {
  // AppError con code, message, etc
}
```

---

### Hook 3: `useUpdateTask(taskId)`

**Responsabilidad:** Actualizar tarea existente

**Firma:**
```typescript
interface UseUpdateTaskReturn {
  // Estado
  isLoading: boolean;
  error: AppError | null;
  updatedTask: Task | null;
  
  // Métodos
  update: (dto: UpdateTaskDTO) => Promise<Task>;
  updateStatus: (status: TaskStatus) => Promise<Task>;
  
  // Manejo
  reset: () => void;
}

export function useUpdateTask(taskId: string): UseUpdateTaskReturn
```

**Comportamiento:**

| Aspecto | Detalle |
|---------|---------|
| **Prerequisito** | taskId debe ser válido |
| **Campos editables** | title, description, status, priority, assignedTo, dueDate, tags |
| **Validación** | Zod schema |
| **RLS** | Solo creator o assignee pueden actualizar |
| **Status update** | Solo creator puede cambiar status |
| **Response** | Tarea actualizada |
| **Realtime** | Broadcast UPDATE evento |
| **Error** | 403 si no autorizado, 404 si no existe |

**Casos de Uso:**

```typescript
// Caso 1: Actualizar descripción
const { update } = useUpdateTask(taskId);
await update({
  description: 'Nueva descripción'
});

// Caso 2: Cambiar estado (por creator)
const { updateStatus } = useUpdateTask(taskId);
await updateStatus('IN_PROGRESS');

// Caso 3: Reasignar (por creator)
await update({
  assignedTo: 'new-user-id'
});

// Caso 4: Completar tarea
await update({
  status: 'DONE'
});
```

---

### Hook 4: `useDeleteTask(taskId)`

**Responsabilidad:** Eliminar tarea (soft delete)

**Firma:**
```typescript
interface UseDeleteTaskReturn {
  // Estado
  isLoading: boolean;
  error: AppError | null;
  isDeleted: boolean;
  
  // Método
  delete: () => Promise<void>;
  
  // Manejo
  reset: () => void;
}

export function useDeleteTask(taskId: string): UseDeleteTaskReturn
```

**Comportamiento:**

| Aspecto | Detalle |
|---------|---------|
| **Operación** | Soft delete (set deleted_at = NOW()) |
| **Autorización** | Solo creator puede eliminar |
| **Confirmación** | UI debe confirmar antes de llamar |
| **Realtime** | Broadcast DELETE evento |
| **Orphans** | Comments se eliminan en cascada |
| **Error** | 403 si no creator, 404 si no existe |
| **Recovery** | Comentarios se eliminan permanentemente |

**Casos de Uso:**

```typescript
// Caso 1: Eliminar con confirmación
const { delete: deleteTask, isLoading } = useDeleteTask(taskId);

if (confirm('¿Eliminar esta tarea?')) {
  await deleteTask();
}

// Caso 2: Después de eliminar
if (isDeleted) {
  redirectTo('/tasks');
}
```

---

## 🔄 Realtime & Subscriptions

### Subscription: Tasks Insert

**Canal:** `tasks:INSERT`  
**Evento:** Nueva tarea creada  
**Payload:**

```typescript
{
  eventType: 'INSERT',
  new: Task,
  old: null,
  schema: 'public',
  table: 'tasks'
}
```

**Comportamiento esperado:**
- Hook agrega tarea a lista
- UI re-renderiza
- Notificación al usuario

---

### Subscription: Tasks Update

**Canal:** `tasks:UPDATE`  
**Evento:** Tarea actualizada  
**Payload:**

```typescript
{
  eventType: 'UPDATE',
  new: Task,
  old: Task (antes),
  schema: 'public',
  table: 'tasks'
}
```

**Comportamiento esperado:**
- Hook reemplaza tarea en lista
- UI re-renderiza
- Si es detalle, actualiza valores

---

### Subscription: Tasks Delete

**Canal:** `tasks:DELETE`  
**Evento:** Tarea eliminada  
**Payload:**

```typescript
{
  eventType: 'DELETE',
  new: null,
  old: Task (antes),
  schema: 'public',
  table: 'tasks'
}
```

**Comportamiento esperado:**
- Hook remueve tarea de lista
- UI re-renderiza
- Si es detalle, redirige

---

### Subscription: Comments Insert

**Canal:** `comments:INSERT`  
**Evento:** Nuevo comentario  
**Payload:**

```typescript
{
  eventType: 'INSERT',
  new: Comment,
  old: null,
  schema: 'public',
  table: 'comments'
}
```

**Comportamiento esperado:**
- Hook agrega comentario
- UI muestra nuevo comentario
- Scroll al último

---

### Cleanup Strategy

```typescript
// En cada hook useEffect:

useEffect(() => {
  // Suscripción al montar
  const subscriptionKeys = [];
  
  subscriptionKeys.push(
    subscriptionManager.subscribe('tasks', 'INSERT', callback)
  );
  
  // Cleanup al desmontar
  return () => {
    subscriptionKeys.forEach(key => {
      subscriptionManager.unsubscribe(key);
    });
  };
}, [taskId, projectId]);
```

---

## 📋 Resumen de Especificación

### Tablas
- ✅ users (12 columnas)
- ✅ projects (7 columnas)
- ✅ project_members (4 columnas)
- ✅ tasks (15 columnas)
- ✅ comments (7 columnas)

### Relaciones
- ✅ 9 FK documentadas
- ✅ Cardinalidades claras
- ✅ Comportamiento ON DELETE especificado

### Contratos
- ✅ 4 entidades con permisos
- ✅ RLS policies definidas
- ✅ Restricciones de acceso

### Tipos TypeScript
- ✅ 15+ interfaces de dominio
- ✅ DTOs para mutations
- ✅ Insert/Update types
- ✅ Enums completados

### Queries
- ✅ 5 queries principales definidas
- ✅ Joins y aggregations especificados
- ✅ Filtros y ordenamiento

### Hooks
- ✅ 4 hooks core especificados
- ✅ Firma, parámetros, retorno
- ✅ Casos de uso definidos

### Realtime
- ✅ 4 canales de subscription
- ✅ Payload structures
- ✅ Cleanup strategy

**Estado:** ✅ ESPECIFICACIÓN COMPLETA - LISTA PARA IMPLEMENTACIÓN
