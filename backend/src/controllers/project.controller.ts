import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { projectService } from '../services/project.service';
import { ApiError } from '../utils/apiError';

export const projectController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await projectService.list(req.user!, req.query as any);
    res.status(200).json(result);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.getById(req.params.id, req.user!);
    res.status(200).json({ data: project });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.create(req.user!, req.body);
    res.status(201).json({ data: project });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectService.update(req.params.id, req.user!, req.body);
    res.status(200).json({ data: project });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await projectService.remove(req.params.id, req.user!);
    res.status(204).send();
  }),

  addMember: asyncHandler(async (req: Request, res: Response) => {
    const member = await projectService.addMember(req.params.id, req.user!, req.body.userId);
    res.status(201).json({ data: member });
  }),

  removeMember: asyncHandler(async (req: Request, res: Response) => {
    if (!req.params.userId) throw ApiError.badRequest('userId is required');
    await projectService.removeMember(req.params.id, req.user!, req.params.userId);
    res.status(204).send();
  }),
};
