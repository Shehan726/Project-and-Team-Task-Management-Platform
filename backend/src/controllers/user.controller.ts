import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { userService } from '../services/user.service';

export const userController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await userService.list(req.query as any);
    res.status(200).json(result);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.getById(req.params.id);
    res.status(200).json({ data: user });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.create(req.body);
    res.status(201).json({ data: user });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.update(req.params.id, req.body);
    res.status(200).json({ data: user });
  }),

  deactivate: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.deactivate(req.params.id);
    res.status(200).json({ data: user, message: 'User deactivated' });
  }),
};
