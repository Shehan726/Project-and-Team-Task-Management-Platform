import { Router } from 'express';
import { Role } from '@prisma/client';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createCommentSchema,
  createTaskSchema,
  idParamSchema,
  listTasksQuerySchema,
  projectIdParamSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../validators/task.validator';

/**
 * Nested under /api/projects/:id/tasks — GET /api/projects/:id/tasks
 * mergeParams so req.params.id (the project id) is available.
 */
const nestedUnderProject = Router({ mergeParams: true });
nestedUnderProject.use(authenticate);
nestedUnderProject.get(
  '/',
  validate({ params: projectIdParamSchema, query: listTasksQuerySchema }),
  taskController.listForProject
);

/** Top-level /api/tasks/* routes. */
const router = Router();
router.use(authenticate);

router.get('/:id', validate({ params: idParamSchema }), taskController.getById);

router.post(
  '/',
  authorize(Role.admin, Role.project_manager),
  validate({ body: createTaskSchema }),
  taskController.create
);

router.put(
  '/:id',
  authorize(Role.admin, Role.project_manager),
  validate({ params: idParamSchema, body: updateTaskSchema }),
  taskController.update
);

// Team members update only their own task's status; PM/Admin may also use this.
router.patch(
  '/:id/status',
  validate({ params: idParamSchema, body: updateTaskStatusSchema }),
  taskController.updateStatus
);

router.delete(
  '/:id',
  authorize(Role.admin, Role.project_manager),
  validate({ params: idParamSchema }),
  taskController.remove
);

router.get('/:id/comments', validate({ params: idParamSchema }), taskController.listComments);
router.post(
  '/:id/comments',
  validate({ params: idParamSchema, body: createCommentSchema }),
  taskController.addComment
);

export default { router, nestedUnderProject };
