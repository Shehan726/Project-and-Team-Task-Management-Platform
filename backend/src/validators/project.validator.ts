import { z } from 'zod';
import { ProjectStatus } from '@prisma/client';

export const idParamSchema = z.object({ id: z.string().uuid() });

export const memberParamSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
});

export const listProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(ProjectStatus).optional(),
  search: z.string().optional(),
});

export const createProjectSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(5000).optional(),
  status: z.nativeEnum(ProjectStatus).default(ProjectStatus.planned),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  managerId: z.string().uuid().optional(), // Admin may assign a PM; PMs default to themselves
});

export const updateProjectSchema = z
  .object({
    name: z.string().min(2).max(200).optional(),
    description: z.string().max(5000).optional(),
    status: z.nativeEnum(ProjectStatus).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    managerId: z.string().uuid().optional(),
    isArchived: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' });

export const addMemberSchema = z.object({
  userId: z.string().uuid(),
});
