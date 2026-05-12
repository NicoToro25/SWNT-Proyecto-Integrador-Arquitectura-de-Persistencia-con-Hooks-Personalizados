# 🛠️ SQL & Validación - TaskMaster AI Supabase

**Queries SQL completas + Guía de validación de especificación**

---

## 📋 Tabla de Contenidos

1. [Script de Creación de BD](#script-de-creación-de-bd)
2. [Queries SQL Completas](#queries-sql-completas)
3. [Validación de Especificación](#validación-de-especificación)
4. [Checklist de Implementación](#checklist-de-implementación)

---

## 🗄️ Script de Creación de BD

### 1. Crear extensiones

```sql
-- UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Para funciones avanzadas
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

### 2. Crear tablas

```sql
-- ========================================
-- TABLE: users
-- ========================================

CREATE TABLE IF NOT EXISTS public.users (
  -- PK
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Auth
  auth_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  
  -- Profile
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  
  -- Status
  is_active BOOLEAN NOT NULL DEFAULT true,
  role TEXT NOT NULL DEFAULT 'USER'
    CHECK (role IN ('ADMIN', 'MANAGER', 'USER')),
  
  -- Audit
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP WITH TIME ZONE,
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT email_not_deleted CHECK (deleted_at IS NULL OR email IS NOT NULL)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON public.users(auth_id);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON public.users(is_active);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at DESC);

-- ========================================
-- TABLE: projects
-- ========================================

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Data
  name TEXT NOT NULL,
  description TEXT,
  
  -- Relations
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  
  -- Status
  is_active BOOLEAN NOT NULL DEFAULT true,
  
  -- Audit
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON public.projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_is_active ON public.projects(is_active);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);

-- ========================================
-- TABLE: project_members
-- ========================================

CREATE TABLE IF NOT EXISTS public.project_members (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  
  PRIMARY KEY (project_id, user_id),
  
  -- Role
  role TEXT NOT NULL DEFAULT 'MEMBER'
    CHECK (role IN ('OWNER', 'MANAGER', 'MEMBER')),
  
  -- Audit
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_project_members_user_id ON public.project_members(user_id);
CREATE INDEX IF NOT EXISTS idx_project_members_project_id ON public.project_members(project_id);

-- ========================================
-- TABLE: tasks
-- ========================================

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Data
  title TEXT NOT NULL,
  description TEXT,
  
  -- Relations
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'TODO'
    CHECK (status IN ('TODO', 'IN_PROGRESS', 'REVIEW', 'DONE')),
  priority TEXT NOT NULL DEFAULT 'MEDIUM'
    CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  
  -- Dates
  due_date DATE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Meta
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  
  -- Audit
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT completed_implies_done CHECK (
    (completed_at IS NULL) OR (status = 'DONE')
  )
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON public.tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_created_by ON public.tasks(created_by);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON public.tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON public.tasks(created_at DESC);

-- ========================================
-- TABLE: comments
-- ========================================

CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Relations
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  
  -- Content
  content TEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  
  -- Audit
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT content_not_empty CHECK (length(trim(content)) > 0)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_comments_task_id ON public.comments(task_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON public.comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON public.comments(created_at DESC);
```

### 3. Crear triggers de auditoría

```sql
-- ========================================
-- TRIGGER: updated_at
-- ========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Para users
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Para projects
CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Para project_members
CREATE TRIGGER project_members_updated_at
  BEFORE UPDATE ON public.project_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Para tasks
CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Para comments
CREATE TRIGGER comments_updated_at
  BEFORE UPDATE ON public.comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 4. Enable RLS

```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
```

### 5. Crear RLS Policies

```sql
-- ========================================
-- POLICIES: users
-- ========================================

-- Ver propio perfil
CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = auth_id);

-- Ver usuarios de proyectos compartidos
CREATE POLICY "Users can view project members"
  ON public.users FOR SELECT
  USING (
    id IN (
      SELECT DISTINCT pm.user_id
      FROM public.project_members pm
      WHERE pm.project_id IN (
        SELECT pm2.project_id
        FROM public.project_members pm2
        WHERE pm2.user_id = auth.uid()
      )
    )
  );

-- Actualizar solo propio perfil
CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = auth_id)
  WITH CHECK (auth.uid() = auth_id);

-- Crear (solo para sign up, manejado por trigger)
CREATE POLICY "Service role can create users"
  ON public.users FOR INSERT
  WITH CHECK (true);

-- ========================================
-- POLICIES: projects
-- ========================================

-- Ver proyectos donde es miembro
CREATE POLICY "Users can view their projects"
  ON public.projects FOR SELECT
  USING (
    owner_id = auth.uid()
    OR id IN (
      SELECT project_id
      FROM public.project_members
      WHERE user_id = auth.uid()
    )
  );

-- Crear proyecto
CREATE POLICY "Authenticated users can create projects"
  ON public.projects FOR INSERT
  WITH CHECK (owner_id = auth.uid());

-- Actualizar si es owner
CREATE POLICY "Owner can update project"
  ON public.projects FOR UPDATE
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Eliminar si es owner
CREATE POLICY "Owner can delete project"
  ON public.projects FOR DELETE
  USING (owner_id = auth.uid());

-- ========================================
-- POLICIES: project_members
-- ========================================

-- Ver miembros del proyecto
CREATE POLICY "View project members if in project"
  ON public.project_members FOR SELECT
  USING (
    project_id IN (
      SELECT project_id
      FROM public.project_members pm2
      WHERE pm2.user_id = auth.uid()
    )
  );

-- Agregar miembros (solo owner/manager)
CREATE POLICY "Add members if manager+"
  ON public.project_members FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT project_id
      FROM public.project_members pm2
      WHERE pm2.user_id = auth.uid()
      AND pm2.role IN ('OWNER', 'MANAGER')
    )
  );

-- Actualizar miembros (solo owner/manager)
CREATE POLICY "Update members if manager+"
  ON public.project_members FOR UPDATE
  USING (
    project_id IN (
      SELECT project_id
      FROM public.project_members pm2
      WHERE pm2.user_id = auth.uid()
      AND pm2.role IN ('OWNER', 'MANAGER')
    )
  );

-- Eliminar miembros (solo owner)
CREATE POLICY "Remove members if owner"
  ON public.project_members FOR DELETE
  USING (
    project_id IN (
      SELECT project_id
      FROM public.project_members pm2
      WHERE pm2.user_id = auth.uid()
      AND pm2.role = 'OWNER'
    )
  );

-- ========================================
-- POLICIES: tasks
-- ========================================

-- Ver tareas del proyecto
CREATE POLICY "View tasks if project member"
  ON public.tasks FOR SELECT
  USING (
    project_id IN (
      SELECT project_id
      FROM public.project_members
      WHERE user_id = auth.uid()
    )
  );

-- Crear tarea en proyecto
CREATE POLICY "Create task if project member"
  ON public.tasks FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT project_id
      FROM public.project_members
      WHERE user_id = auth.uid()
    )
    AND created_by = auth.uid()
  );

-- Actualizar si creator o asignado
CREATE POLICY "Update task if creator or assignee"
  ON public.tasks FOR UPDATE
  USING (
    created_by = auth.uid()
    OR assigned_to = auth.uid()
  );

-- Eliminar si creator
CREATE POLICY "Delete task if creator"
  ON public.tasks FOR DELETE
  USING (created_by = auth.uid());

-- ========================================
-- POLICIES: comments
-- ========================================

-- Ver comentarios de tareas accesibles
CREATE POLICY "View comments if task accessible"
  ON public.comments FOR SELECT
  USING (
    task_id IN (
      SELECT id
      FROM public.tasks
      WHERE project_id IN (
        SELECT project_id
        FROM public.project_members
        WHERE user_id = auth.uid()
      )
    )
  );

-- Crear comentario
CREATE POLICY "Create comment if task accessible"
  ON public.comments FOR INSERT
  WITH CHECK (
    author_id = auth.uid()
    AND task_id IN (
      SELECT id
      FROM public.tasks
      WHERE project_id IN (
        SELECT project_id
        FROM public.project_members
        WHERE user_id = auth.uid()
      )
    )
  );

-- Actualizar si autor
CREATE POLICY "Update comment if author"
  ON public.comments FOR UPDATE
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

-- Eliminar si autor
CREATE POLICY "Delete comment if author"
  ON public.comments FOR DELETE
  USING (author_id = auth.uid());
```

### 6. Enable Realtime

```sql
-- Enable realtime para tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.comments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;
ALTER PUBLICATION supabase_realtime ADD TABLE public.project_members;
```

---

## 💾 Queries SQL Completas

### Query: Listar Proyectos del Usuario Paginado

```sql
-- Parámetros:
-- $1: auth.uid() (UUID)
-- $2: pageSize (INT)
-- $3: offset (INT)

SELECT
  p.id,
  p.name,
  p.description,
  p.owner_id,
  p.is_active,
  p.created_at,
  p.updated_at,
  p.deleted_at,
  -- Count tareas
  (SELECT COUNT(*)::INT FROM public.tasks t
   WHERE t.project_id = p.id AND t.deleted_at IS NULL) as task_count,
  -- Count miembros
  (SELECT COUNT(*)::INT FROM public.project_members pm
   WHERE pm.project_id = p.id) as member_count,
  -- Owner info
  json_build_object(
    'id', u.id,
    'email', u.email,
    'fullName', u.full_name,
    'avatarUrl', u.avatar_url
  ) as owner
FROM public.projects p
JOIN public.project_members pm ON p.id = pm.project_id
JOIN public.users u ON p.owner_id = u.id
WHERE pm.user_id = $1
  AND p.deleted_at IS NULL
  AND p.is_active = true
ORDER BY p.created_at DESC
LIMIT $2 OFFSET $3;
```

---

### Query: Obtener Proyecto Con Miembros Y Detalles

```sql
-- Parámetros:
-- $1: projectId (UUID)
-- $2: auth.uid() (UUID)

SELECT
  p.*,
  -- Count tareas por estado
  json_build_object(
    'todo', COALESCE((SELECT COUNT(*)::INT FROM public.tasks t
      WHERE t.project_id = p.id AND t.status = 'TODO' AND t.deleted_at IS NULL), 0),
    'inProgress', COALESCE((SELECT COUNT(*)::INT FROM public.tasks t
      WHERE t.project_id = p.id AND t.status = 'IN_PROGRESS' AND t.deleted_at IS NULL), 0),
    'review', COALESCE((SELECT COUNT(*)::INT FROM public.tasks t
      WHERE t.project_id = p.id AND t.status = 'REVIEW' AND t.deleted_at IS NULL), 0),
    'done', COALESCE((SELECT COUNT(*)::INT FROM public.tasks t
      WHERE t.project_id = p.id AND t.status = 'DONE' AND t.deleted_at IS NULL), 0)
  ) as task_counts,
  -- Miembros con usuarios
  COALESCE(
    json_agg(
      json_build_object(
        'projectId', pm.project_id,
        'userId', pm.user_id,
        'role', pm.role,
        'user', json_build_object(
          'id', u.id,
          'email', u.email,
          'fullName', u.full_name,
          'avatarUrl', u.avatar_url
        )
      )
      ORDER BY pm.role DESC
    ) FILTER (WHERE pm.project_id IS NOT NULL),
    '[]'::json
  ) as members
FROM public.projects p
LEFT JOIN public.project_members pm ON p.id = pm.project_id
LEFT JOIN public.users u ON pm.user_id = u.id
WHERE p.id = $1
  AND p.deleted_at IS NULL
  -- RLS: Usuario es miembro
  AND p.id IN (
    SELECT project_id FROM public.project_members
    WHERE user_id = $2
  )
GROUP BY p.id;
```

---

### Query: Listar Tareas Con Filtros y Relaciones

```sql
-- Parámetros:
-- $1: projectId (UUID)
-- $2: status (TEXT, opcional)
-- $3: priority (TEXT, opcional)
-- $4: pageSize (INT)
-- $5: offset (INT)

SELECT
  t.id,
  t.title,
  t.description,
  t.project_id,
  t.created_by,
  t.assigned_to,
  t.status,
  t.priority,
  t.due_date,
  t.completed_at,
  t.tags,
  t.created_at,
  t.updated_at,
  t.deleted_at,
  -- Creator info
  json_build_object(
    'id', creator.id,
    'email', creator.email,
    'fullName', creator.full_name,
    'avatarUrl', creator.avatar_url
  ) as creator,
  -- Assignee info (puede ser null)
  CASE WHEN t.assigned_to IS NOT NULL THEN
    json_build_object(
      'id', assignee.id,
      'email', assignee.email,
      'fullName', assignee.full_name,
      'avatarUrl', assignee.avatar_url
    )
  ELSE NULL END as assignee,
  -- Comment count
  (SELECT COUNT(*)::INT FROM public.comments c
   WHERE c.task_id = t.id AND c.deleted_at IS NULL) as comment_count
FROM public.tasks t
LEFT JOIN public.users creator ON t.created_by = creator.id
LEFT JOIN public.users assignee ON t.assigned_to = assignee.id
WHERE t.project_id = $1
  AND t.deleted_at IS NULL
  AND (CASE WHEN $2::TEXT IS NOT NULL THEN t.status = $2 ELSE TRUE END)
  AND (CASE WHEN $3::TEXT IS NOT NULL THEN t.priority = $3 ELSE TRUE END)
ORDER BY
  CASE WHEN t.status = 'TODO' THEN 1
       WHEN t.status = 'IN_PROGRESS' THEN 2
       WHEN t.status = 'REVIEW' THEN 3
       ELSE 4
  END,
  t.priority DESC,
  t.created_at DESC
LIMIT $4 OFFSET $5;
```

---

### Query: Obtener Tarea Con Comentarios

```sql
-- Parámetros:
-- $1: taskId (UUID)
-- $2: auth.uid() (UUID)

SELECT
  t.id,
  t.title,
  t.description,
  t.project_id,
  t.created_by,
  t.assigned_to,
  t.status,
  t.priority,
  t.due_date,
  t.completed_at,
  t.tags,
  t.created_at,
  t.updated_at,
  t.deleted_at,
  -- Creator
  json_build_object(
    'id', creator.id,
    'email', creator.email,
    'fullName', creator.full_name,
    'avatarUrl', creator.avatar_url
  ) as creator,
  -- Assignee
  CASE WHEN t.assigned_to IS NOT NULL THEN
    json_build_object(
      'id', assignee.id,
      'email', assignee.email,
      'fullName', assignee.full_name,
      'avatarUrl', assignee.avatar_url
    )
  ELSE NULL END as assignee,
  -- Comments con autores
  COALESCE(
    json_agg(
      json_build_object(
        'id', c.id,
        'taskId', c.task_id,
        'content', c.content,
        'isPinned', c.is_pinned,
        'createdAt', c.created_at,
        'updatedAt', c.updated_at,
        'author', json_build_object(
          'id', c_author.id,
          'email', c_author.email,
          'fullName', c_author.full_name,
          'avatarUrl', c_author.avatar_url
        )
      )
      ORDER BY c.is_pinned DESC, c.created_at DESC
    ) FILTER (WHERE c.id IS NOT NULL),
    '[]'::json
  ) as comments
FROM public.tasks t
LEFT JOIN public.users creator ON t.created_by = creator.id
LEFT JOIN public.users assignee ON t.assigned_to = assignee.id
LEFT JOIN public.comments c ON t.id = c.task_id AND c.deleted_at IS NULL
LEFT JOIN public.users c_author ON c.author_id = c_author.id
WHERE t.id = $1
  AND t.deleted_at IS NULL
GROUP BY t.id, creator.id, assignee.id;
```

---

## ✅ Validación de Especificación

### Checklist: Modelo de Datos

```
Tablas Creadas:
  ☐ users (12 columnas)
  ☐ projects (7 columnas)
  ☐ project_members (4 columnas)
  ☐ tasks (15 columnas)
  ☐ comments (7 columnas)

Índices Creados:
  ☐ idx_users_* (email, auth_id, is_active, created_at)
  ☐ idx_projects_* (owner_id, is_active, created_at)
  ☐ idx_project_members_* (user_id, project_id)
  ☐ idx_tasks_* (project_id, assigned_to, created_by, status, priority, due_date, created_at)
  ☐ idx_comments_* (task_id, author_id, created_at)

Triggers Creados:
  ☐ users_updated_at
  ☐ projects_updated_at
  ☐ project_members_updated_at
  ☐ tasks_updated_at
  ☐ comments_updated_at
```

### Checklist: Relaciones

```
Foreign Keys:
  ☐ users -> auth.users (auth_id)
  ☐ projects -> users (owner_id)
  ☐ project_members -> projects (project_id)
  ☐ project_members -> users (user_id)
  ☐ tasks -> projects (project_id)
  ☐ tasks -> users (created_by)
  ☐ tasks -> users (assigned_to - nullable)
  ☐ comments -> tasks (task_id)
  ☐ comments -> users (author_id)

Delete Behaviors:
  ☐ auth_id: ON DELETE CASCADE
  ☐ owner_id: ON DELETE RESTRICT
  ☐ project_members: ON DELETE CASCADE
  ☐ tasks: ON DELETE CASCADE
  ☐ assigned_to: ON DELETE SET NULL
  ☐ comments: ON DELETE CASCADE
```

### Checklist: RLS Policies

```
Users (4 policies):
  ☐ SELECT - Ver propio perfil
  ☐ SELECT - Ver usuarios de proyectos
  ☐ UPDATE - Actualizar propio perfil
  ☐ INSERT - Service role

Projects (4 policies):
  ☐ SELECT - Ver proyectos propios
  ☐ INSERT - Crear proyecto
  ☐ UPDATE - Owner updates
  ☐ DELETE - Owner deletes

ProjectMembers (4 policies):
  ☐ SELECT - Ver miembros si en proyecto
  ☐ INSERT - Agregar si manager+
  ☐ UPDATE - Actualizar si manager+
  ☐ DELETE - Remover si owner

Tasks (4 policies):
  ☐ SELECT - Ver si miembro proyecto
  ☐ INSERT - Crear si miembro
  ☐ UPDATE - Si creator o asignado
  ☐ DELETE - Si creator

Comments (4 policies):
  ☐ SELECT - Ver si acceso a tarea
  ☐ INSERT - Crear si acceso
  ☐ UPDATE - Si autor
  ☐ DELETE - Si autor
```

### Checklist: Realtime

```
Publicaciones Habilitadas:
  ☐ public.tasks
  ☐ public.comments
  ☐ public.projects
  ☐ public.project_members
```

---

## 📋 Checklist de Implementación

### Paso 1: Validar Especificación
```
  ☐ Lei ESPECIFICACION_SUPABASE.md completo
  ☐ Entiendo modelo de datos
  ☐ Entiendo relaciones
  ☐ Entiendo RLS policies
  ☐ Entiendo tipos TypeScript
  ☐ Entiendo hooks requeridos
```

### Paso 2: Crear BD
```
  ☐ Ejecutar script de creación de tablas
  ☐ Ejecutar script de triggers
  ☐ Ejecutar script de RLS policies
  ☐ Habilitar realtime
  ☐ Validar con queries de test
```

### Paso 3: Validar Integridad
```
  ☐ Todas las FK funcionan
  ☐ Todos los índices creados
  ☐ Todos los triggers activos
  ☐ RLS policies activas
  ☐ Realtime habilitado
```

### Paso 4: Tipos TypeScript
```
  ☐ Copiar tipos de especificación a types/entities.ts
  ☐ Copiar DTOs
  ☐ Copiar enums
  ☐ Validar exportación en types/index.ts
```

### Paso 5: Servicios (Sin implementar aún)
```
  ☐ Diseño de servicios completado
  ☐ Responsabilidades claras
  ☐ Queries mapeadas a servicios
  ☐ Error handling definido
```

### Paso 6: Hooks (Sin implementar aún)
```
  ☐ Firmas de hooks finalizadas
  ☐ Parámetros y retorno especificados
  ☐ Realtime behavior definido
  ☐ Cleanup strategy clara
```

---

**Estado:** ✅ ESPECIFICACIÓN Y SQL COMPLETADOS - LISTO PARA CREAR BD

