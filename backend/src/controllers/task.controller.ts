import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { taskService } from '../services/task.service';

export const taskController = {
  listForProject: asyncHandler(async (req: Request, res: Response) => {
    const result = await taskService.listForProject(req.params.id, req.user!, req.query as any);
    res.status(200).json(result);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const task = await taskService.getById(req.params.id, req.user!);
    res.status(200).json({ data: task });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const task = await taskService.create(req.user!, req.body);
    res.status(201).json({ data: task });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const task = await taskService.update(req.params.id, req.user!, req.body);
    res.status(200).json({ data: task });
  }),

  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const task = await taskService.updateStatus(req.params.id, req.user!, req.body.status);
    res.status(200).json({ data: task });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await taskService.remove(req.params.id, req.user!);
    res.status(204).send();
  }),

  listComments: asyncHandler(async (req: Request, res: Response) => {
    const comments = await taskService.listComments(req.params.id, req.user!);
    res.status(200).json({ data: comments });
  }),

  addComment: asyncHandler(async (req: Request, res: Response) => {
    const comment = await taskService.addComment(req.params.id, req.user!, req.body.comment);
    res.status(201).json({ data: comment });
  }),
};
