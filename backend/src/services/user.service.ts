import { Prisma, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/apiError';
import { hashPassword } from '../utils/password';

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export const userService = {
  async list(query: {
    page: number;
    limit: number;
    search?: string;
    role?: Role;
    isActive?: boolean;
  }) {
    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { email: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: userSelect,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  async getById(id: string) {
    const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
    if (!user) throw ApiError.notFound('User not found');
    return user;
  },

  async create(input: { name: string; email: string; password: string; role: Role }) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw ApiError.conflict('A user with this email already exists');

    const passwordHash = await hashPassword(input.password);
    return prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash, role: input.role },
      select: userSelect,
    });
  },

  async update(
    id: string,
    input: { name?: string; email?: string; role?: Role; isActive?: boolean; password?: string }
  ) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw ApiError.notFound('User not found');

    const data: Prisma.UserUpdateInput = {
      ...(input.name ? { name: input.name } : {}),
      ...(input.email ? { email: input.email } : {}),
      ...(input.role ? { role: input.role } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.password ? { passwordHash: await hashPassword(input.password) } : {}),
    };

    return prisma.user.update({ where: { id }, data, select: userSelect });
  },

  /** Soft delete: deactivate rather than physically remove the row. */
  async deactivate(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw ApiError.notFound('User not found');

    return prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: userSelect,
    });
  },
};
