import type { ProjectMemberRole, TaskPriority, TaskStatus, UserRole } from './enums';
export interface BaseEntity {
    id: string;
    createdAt: string;
    updatedAt: string;
    deletedAt?: string | null;
}
export interface UserProfile extends BaseEntity {
    authId: string;
    email: string;
    fullName: string;
    avatarUrl?: string | null;
    bio?: string | null;
    isActive: boolean;
    role: UserRole;
    lastLoginAt?: string | null;
}
export interface Project extends BaseEntity {
    name: string;
    description?: string | null;
    ownerId: string;
    isActive: boolean;
    memberCount?: number;
    taskCount?: number;
}
export interface ProjectMember extends BaseEntity {
    projectId: string;
    userId: string;
    role: ProjectMemberRole;
}
export interface Task extends BaseEntity {
    title: string;
    description?: string | null;
    projectId: string;
    createdBy: string;
    assignedTo?: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: string | null;
    completedAt?: string | null;
    tags: string[];
}
export interface Comment extends BaseEntity {
    taskId: string;
    authorId: string;
    content: string;
    isPinned: boolean;
}
