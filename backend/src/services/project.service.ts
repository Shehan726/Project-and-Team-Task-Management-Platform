import { Prisma, ProjectStatus, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/apiError';
import { AuthUser } from '../middleware/auth.middleware';

const projectInclude = {
  manager: { select: { id: true, name: true, email: true } },
  members: { include: { user: { select: { id: true, name: true, email: true } } } },
  _count: { select: { tasks: true } },
};

/** Builds the Prisma `where` clause that scopes projects to what this user is allowed to see. */
function scopeWhere(user: AuthUser): Prisma.ProjectWhereInput {
  if (user.role === Role.admin) return { isDeleted: false };
  if (user.role === Role.project_manager) {
    return { isDeleted: false, OR: [{ managerId: user.id }, { members: { some: { userId: user.id } } }] };
  }
  // team_member
  return { isDeleted: false, members: { some: { userId: user.id } } };
}

async function assertCanManage(projectId: string, user: AuthUser) {
  const project = await prisma.project.findFirst({ where: { id: projectId, isDeleted: false } });
  if (!project) throw ApiError.notFound('Project not found');
  if (user.role === Role.admin) return project;
  if (user.role === Role.project_manager && project.managerId === user.id) return project;
  throw ApiError.forbidden('You do not have permission to manage this project');
}

/** Any project a user can *view*: admin, the owning PM, or an assigned member. */
async function assertCanView(projectId: string, user: AuthUser) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, isDeleted: false },
    include: { members: true },
  });
  if (!project) throw ApiError.notFound('Project not found');
  if (user.role === Role.admin) return project;
  if (project.managerId === user.id) return project;
  if (project.members.some((m: { userId: string }) => m.userId === user.id)) return project;
  throw ApiError.forbidden('You do not have access to this project');
}

export const projectService = {
  async list(
    user: AuthUser,
    query: { page: number; limit: number; status?: ProjectStatus; search?: string }
  ) {
    const where: Prisma.ProjectWhereInput = {
      ...scopeWhere(user),
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { name: { contains: query.search, mode: 'insensitive' } } : {}),
    };

    const [data, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: projectInclude,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.project.count({ where }),
    ]);

    return {
      data,
      pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
    };
  },

  async getById(id: string, user: AuthUser) {
    await assertCanView(id, user);
    const project = await prisma.project.findUnique({ where: { id }, include: projectInclude });
    if (!project) throw ApiError.notFound('Project not found');

    const [total, done] = await Promise.all([
      prisma.task.count({ where: { projectId: id, isDeleted: false } }),
      prisma.task.count({ where: { projectId: id, isDeleted: false, status: 'done' } }),
    ]);

    return { ...project, progress: total === 0 ? 0 : Math.round((done / total) * 100) };
  },

  async create(
    user: AuthUser,
    input: {
      name: string;
      description?: string;
      status: ProjectStatus;
      startDate?: Date;
      endDate?: Date;
      managerId?: string;
    }
  ) {
    // A Project Manager always owns the projects they create; only Admin may assign a different PM.
    const managerId = user.role === Role.admin && input.managerId ? input.managerId : user.id;

    if (user.role === Role.admin) {
      const manager = await prisma.user.findUnique({ where: { id: managerId } });
      if (!manager) throw ApiError.badRequest('managerId does not reference an existing user');
    }

    return prisma.project.create({
      data: {
        name: input.name,
        description: input.description,
        status: input.status,
        startDate: input.startDate,
        endDate: input.endDate,
        managerId,
      },
      include: projectInclude,
    });
  },

  async update(
    id: string,
    user: AuthUser,
    input: Partial<{
      name: string;
      description: string;
      status: ProjectStatus;
      startDate: Date;
      endDate: Date;
      managerId: string;
      isArchived: boolean;
    }>
  ) {
    await assertCanManage(id, user);

    if (input.managerId && user.role !== Role.admin) {
      throw ApiError.forbidden('Only an Admin can reassign a project manager');
    }

    return prisma.project.update({ where: { id }, data: input, include: projectInclude });
  },

  /** Soft delete. */
  async remove(id: string, user: AuthUser) {
    await assertCanManage(id, user);
    await prisma.project.update({ where: { id }, data: { isDeleted: true } });
  },

  async addMember(id: string, user: AuthUser, userId: string) {
    await assertCanManage(id, user);

    const member = await prisma.user.findUnique({ where: { id: userId } });
    if (!member || !member.isActive) throw ApiError.badRequest('User not found or inactive');

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: id, userId } },
    });
    if (existing) throw ApiError.conflict('User is already a member of this project');

    return prisma.projectMember.create({
      data: { projectId: id, userId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  },

  async removeMember(id: string, user: AuthUser, userId: string) {
    await assertCanManage(id, user);
    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: id, userId } },
    });
    if (!existing) throw ApiError.notFound('User is not a member of this project');

    await prisma.projectMember.delete({ where: { projectId_userId: { projectId: id, userId } } });
  },

  // exported for reuse by the task service
  assertCanView,
  assertCanManage,
};
