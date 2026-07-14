import { Prisma, TaskPriority, TaskStatus, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/apiError';
import { AuthUser } from '../middleware/auth.middleware';
import { projectService } from './project.service';

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true } },
  creator: { select: { id: true, name: true, email: true } },
  project: { select: { id: true, name: true, managerId: true } },
};

async function getTaskOrThrow(id: string) {
  const task = await prisma.task.findFirst({ where: { id, isDeleted: false }, include: taskInclude });
  if (!task) throw ApiError.notFound('Task not found');
  return task;
}

/** Confirms the user may view this task: admin, the owning PM, the assignee, or any project member. */
async function assertCanView(taskId: string, user: AuthUser) {
  const task = await getTaskOrThrow(taskId);
  await projectService.assertCanView(task.projectId, user);
  return task;
}

/** Confirms the user may fully edit this task: Admin, or the PM who owns the parent project. */
async function assertCanManage(taskId: string, user: AuthUser) {
  const task = await getTaskOrThrow(taskId);
  await projectService.assertCanManage(task.projectId, user);
  return task;
}

export const taskService = {
  async listForProject(
    projectId: string,
    user: AuthUser,
    query: {
      page: number;
      limit: number;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      sortBy: 'dueDate' | 'priority' | 'status' | 'createdAt';
      sortOrder: 'asc' | 'desc';
    }
  ) {
    await projectService.assertCanView(projectId, user);

    const where: Prisma.TaskWhereInput = {
      projectId,
      isDeleted: false,
      ...(query.status ? { status: query.status } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.assigneeId ? { assigneeId: query.assigneeId } : {}),
    };

    const [data, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: taskInclude,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { [query.sortBy]: query.sortOrder },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      data,
      pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
    };
  },

  async getById(id: string, user: AuthUser) {
    return assertCanView(id, user);
  },

  async create(
    user: AuthUser,
    input: {
      projectId: string;
      title: string;
      description?: string;
      status: TaskStatus;
      priority: TaskPriority;
      assigneeId?: string;
      dueDate?: Date;
    }
  ) {
    await projectService.assertCanManage(input.projectId, user);

    if (input.assigneeId) {
      const isMember = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: input.projectId, userId: input.assigneeId } },
      });
      const isManager = await prisma.project.findFirst({
        where: { id: input.projectId, managerId: input.assigneeId },
      });
      if (!isMember && !isManager) {
        throw ApiError.badRequest('assigneeId must be a member of this project');
      }
    }

    return prisma.task.create({
      data: {
        projectId: input.projectId,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        assigneeId: input.assigneeId,
        dueDate: input.dueDate,
        createdBy: user.id,
      },
      include: taskInclude,
    });
  },

  /** Full edit — Project Manager (owner) / Admin only. */
  async update(
    id: string,
    user: AuthUser,
    input: Partial<{
      title: string;
      description: string;
      status: TaskStatus;
      priority: TaskPriority;
      assigneeId: string | null;
      dueDate: Date;
    }>
  ) {
    await assertCanManage(id, user);
    return prisma.task.update({ where: { id }, data: input, include: taskInclude });
  },

  /** Status-only update — restricted to the assignee updating their own task. */
  async updateStatus(id: string, user: AuthUser, status: TaskStatus) {
    const task = await getTaskOrThrow(id);

    const isPrivileged =
      user.role === Role.admin || (await isProjectManagerOwner(task.projectId, user));
    const isOwnTask = task.assigneeId === user.id;

    if (!isPrivileged && !isOwnTask) {
      throw ApiError.forbidden('You can only update the status of tasks assigned to you');
    }

    return prisma.task.update({ where: { id }, data: { status }, include: taskInclude });
  },

  async remove(id: string, user: AuthUser) {
    await assertCanManage(id, user);
    await prisma.task.update({ where: { id }, data: { isDeleted: true } });
  },

  async addComment(taskId: string, user: AuthUser, comment: string) {
    await assertCanView(taskId, user);
    return prisma.taskComment.create({
      data: { taskId, userId: user.id, comment },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  },

  async listComments(taskId: string, user: AuthUser) {
    await assertCanView(taskId, user);
    return prisma.taskComment.findMany({
      where: { taskId },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'asc' },
    });
  },
};

async function isProjectManagerOwner(projectId: string, user: AuthUser): Promise<boolean> {
  if (user.role !== Role.project_manager) return false;
  const project = await prisma.project.findFirst({ where: { id: projectId, managerId: user.id } });
  return !!project;
}
