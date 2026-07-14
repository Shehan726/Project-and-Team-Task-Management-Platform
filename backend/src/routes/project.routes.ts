import { Router } from 'express';
import { Role } from '@prisma/client';
import { projectController } from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  addMemberSchema,
  createProjectSchema,
  idParamSchema,
  listProjectsQuerySchema,
  memberParamSchema,
  updateProjectSchema,
} from '../validators/project.validator';
import taskRouter from './task.routes';

const router = Router();

router.use(authenticate);

router.get('/', validate({ query: listProjectsQuerySchema }), projectController.list);
router.get('/:id', validate({ params: idParamSchema }), projectController.getById);

router.post(
  '/',
  authorize(Role.admin, Role.project_manager),
  validate({ body: createProjectSchema }),
  projectController.create
);

router.put(
  '/:id',
  authorize(Role.admin, Role.project_manager),
  validate({ params: idParamSchema, body: updateProjectSchema }),
  projectController.update
);

router.delete(
  '/:id',
  authorize(Role.admin, Role.project_manager),
  validate({ params: idParamSchema }),
  projectController.remove
);

router.post(
  '/:id/members',
  authorize(Role.admin, Role.project_manager),
  validate({ params: idParamSchema, body: addMemberSchema }),
  projectController.addMember
);

router.delete(
  '/:id/members/:userId',
  authorize(Role.admin, Role.project_manager),
  validate({ params: memberParamSchema }),
  projectController.removeMember
);

// Nested: /api/projects/:id/tasks
router.use('/:id/tasks', taskRouter.nestedUnderProject);

export default router;
