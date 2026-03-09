const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const authenticate = require('../middlewares/auth.middleware');
const { requireProjectRole } = require('../middlewares/rbac.middleware');
const validate = require('../middlewares/validator.middleware');
const taskValidator = require('../validators/task.validator');

// All routes require authentication
router.use(authenticate);

router.post(
  '/:projectId/tasks',
  validate(taskValidator.createTask),
  requireProjectRole('admin'),
  taskController.createTask
);

router.get(
  '/:projectId/tasks',
  validate(taskValidator.listTasks),
  requireProjectRole('viewer'),
  taskController.getTasks
);

router.get(
  '/:projectId/tasks/:id',
  validate(taskValidator.taskParams),
  requireProjectRole('viewer'),
  taskController.getTask
);

router.put(
  '/:projectId/tasks/:id',
  validate(taskValidator.updateTask),
  requireProjectRole('admin'),
  taskController.updateTask
);

router.patch(
  '/:projectId/tasks/:id/status',
  validate(taskValidator.updateTaskStatus),
  requireProjectRole('member'),
  taskController.updateTaskStatus
);

router.patch(
  '/:projectId/tasks/:id/assign',
  validate(taskValidator.assignTask),
  requireProjectRole('admin'),
  taskController.assignTask
);

router.delete(
  '/:projectId/tasks/:id',
  validate(taskValidator.taskParams),
  requireProjectRole('admin'),
  taskController.deleteTask
);

router.patch(
  '/:projectId/tasks/reorder',
  validate(taskValidator.reorderTasks),
  requireProjectRole('member'),
  taskController.reorderTasks
);

module.exports = router;
