import { Router } from 'express';
import { Role } from '@prisma/client';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createUserSchema,
  idParamSchema,
  listUsersQuerySchema,
  updateUserSchema,
} from '../validators/user.validator';

const router = Router();

router.use(authenticate, authorize(Role.admin));

router.get('/', validate({ query: listUsersQuerySchema }), userController.list);
router.get('/:id', validate({ params: idParamSchema }), userController.getById);
router.post('/', validate({ body: createUserSchema }), userController.create);
router.put('/:id', validate({ params: idParamSchema, body: updateUserSchema }), userController.update);
router.delete('/:id', validate({ params: idParamSchema }), userController.deactivate);

export default router;
