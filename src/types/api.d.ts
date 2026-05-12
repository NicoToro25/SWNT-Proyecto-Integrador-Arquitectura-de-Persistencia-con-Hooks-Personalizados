import type { ProjectMemberRole, TaskPriority, TaskStatus, UserRole } from './enums';
export interface CreateUserProfileDTO {
    authId: string;
    email: string;
    fullName: string;
    avatarUrl?: string | null;
    bio?: string | null;
    role?: UserRole;
}
export interface UpdateUserProfileDTO {
    fullName?: string;
    avatarUrl?: string | null;
    bio?: string | null;
    isActive?: boolean;
    role?: UserRole;
}
export interface CreateProjectDTO {
    name: string;
    description?: string | null;
    ownerId: string;
}
export interface UpdateProjectDTO {
    name?: string;
    description?: string | null;
    isActive?: boolean;
}
export interface CreateTaskDTO {
    title: string;
    description?: string | null;
    projectId: string;
    createdBy: string;
    assignedTo?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    tags?: string[];
}
export interface UpdateTaskDTO {
    title?: string;
    description?: string | null;
    assignedTo?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    completedAt?: string | null;
    tags?: string[];
}
export interface CreateCommentDTO {
    taskId: string;
    authorId: string;
    content: string;
    isPinned?: boolean;
}
export interface UpdateCommentDTO {
    content?: string;
    isPinned?: boolean;
}
export interface CreateProjectMemberDTO {
    projectId: string;
    userId: string;
    role?: ProjectMemberRole;
}
export interface UpdateProjectMemberDTO {
    role?: ProjectMemberRole;
}
export interface PaginationParams {
    page: number;
    pageSize: number;
}
export interface TaskFilters extends PaginationParams {
    projectId: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignedTo?: string | null;
    search?: string;
}
export interface ListResponse<T> {
    data: T[];
    count: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
}
