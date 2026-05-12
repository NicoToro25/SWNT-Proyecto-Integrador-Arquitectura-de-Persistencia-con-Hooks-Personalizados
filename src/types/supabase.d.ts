import type { ProjectMemberRole, TaskPriority, TaskStatus, UserRole } from './enums';
export type Json = string | number | boolean | null | {
    [key: string]: Json | undefined;
} | Json[];
export interface Database {
    public: {
        Tables: {
            users: {
                Row: UsersRow;
                Insert: UsersInsert;
                Update: UsersUpdate;
                Relationships: [];
            };
            projects: {
                Row: ProjectsRow;
                Insert: ProjectsInsert;
                Update: ProjectsUpdate;
                Relationships: [];
            };
            project_members: {
                Row: ProjectMembersRow;
                Insert: ProjectMembersInsert;
                Update: ProjectMembersUpdate;
                Relationships: [];
            };
            tasks: {
                Row: TasksRow;
                Insert: TasksInsert;
                Update: TasksUpdate;
                Relationships: [];
            };
            comments: {
                Row: CommentsRow;
                Insert: CommentsInsert;
                Update: CommentsUpdate;
                Relationships: [];
            };
        };
        Views: Record<string, never>;
        Functions: Record<string, never>;
        Enums: {
            user_role: UserRole;
            project_member_role: ProjectMemberRole;
            task_status: TaskStatus;
            task_priority: TaskPriority;
        };
        CompositeTypes: Record<string, never>;
    };
}
export interface UsersRow {
    id: string;
    auth_id: string;
    email: string;
    full_name: string;
    avatar_url: string | null;
    bio: string | null;
    is_active: boolean;
    role: UserRole;
    created_at: string;
    updated_at: string;
    last_login_at: string | null;
    deleted_at: string | null;
}
export interface UsersInsert {
    id?: string;
    auth_id: string;
    email: string;
    full_name: string;
    avatar_url?: string | null;
    bio?: string | null;
    is_active?: boolean;
    role?: UserRole;
    created_at?: string;
    updated_at?: string;
    last_login_at?: string | null;
    deleted_at?: string | null;
}
export interface UsersUpdate {
    id?: string;
    auth_id?: string;
    email?: string;
    full_name?: string;
    avatar_url?: string | null;
    bio?: string | null;
    is_active?: boolean;
    role?: UserRole;
    created_at?: string;
    updated_at?: string;
    last_login_at?: string | null;
    deleted_at?: string | null;
}
export interface ProjectsRow {
    id: string;
    name: string;
    description: string | null;
    owner_id: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}
export interface ProjectsInsert {
    id?: string;
    name: string;
    description?: string | null;
    owner_id: string;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}
export interface ProjectsUpdate {
    id?: string;
    name?: string;
    description?: string | null;
    owner_id?: string;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}
export interface ProjectMembersRow {
    project_id: string;
    user_id: string;
    role: ProjectMemberRole;
    created_at: string;
    updated_at: string;
}
export interface ProjectMembersInsert {
    project_id: string;
    user_id: string;
    role?: ProjectMemberRole;
    created_at?: string;
    updated_at?: string;
}
export interface ProjectMembersUpdate {
    project_id?: string;
    user_id?: string;
    role?: ProjectMemberRole;
    created_at?: string;
    updated_at?: string;
}
export interface TasksRow {
    id: string;
    title: string;
    description: string | null;
    project_id: string;
    created_by: string;
    assigned_to: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    due_date: string | null;
    completed_at: string | null;
    tags: string[];
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}
export interface TasksInsert {
    id?: string;
    title: string;
    description?: string | null;
    project_id: string;
    created_by: string;
    assigned_to?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
    completed_at?: string | null;
    tags?: string[];
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}
export interface TasksUpdate {
    id?: string;
    title?: string;
    description?: string | null;
    project_id?: string;
    created_by?: string;
    assigned_to?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
    completed_at?: string | null;
    tags?: string[];
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}
export interface CommentsRow {
    id: string;
    task_id: string;
    author_id: string;
    content: string;
    is_pinned: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}
export interface CommentsInsert {
    id?: string;
    task_id: string;
    author_id: string;
    content: string;
    is_pinned?: boolean;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}
export interface CommentsUpdate {
    id?: string;
    task_id?: string;
    author_id?: string;
    content?: string;
    is_pinned?: boolean;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}
