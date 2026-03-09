const TaskService = require('../services/task.service');
const ApiResponse = require('../utils/apiResponse.util');
const asyncHandler = require('../utils/asyncHandler.util');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task management within projects
 */

const createTask = asyncHandler(async (req, res) => {
  const task = await TaskService.create(req.params.projectId, req.user.userId, req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Task created successfully',
    data: { task },
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const { tasks, total, page, limit } = await TaskService.list(
    req.params.projectId,
    req.query
  );
  ApiResponse.paginated(res, {
    message: 'Tasks retrieved successfully',
    data: tasks,
    page,
    limit,
    total,
  });
});

const getTask = asyncHandler(async (req, res) => {
  const task = await TaskService.getById(req.params.id, req.params.projectId);
  ApiResponse.success(res, {
    message: 'Task retrieved successfully',
    data: { task },
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await TaskService.update(
    req.params.id,
    req.params.projectId,
    req.user.userId,
    req.body
  );
  ApiResponse.success(res, {
    message: 'Task updated successfully',
    data: { task },
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await TaskService.updateStatus(
    req.params.id,
    req.params.projectId,
    req.user.userId,
    req.body
  );
  ApiResponse.success(res, {
    message: 'Task status updated successfully',
    data: { task },
  });
});

const assignTask = asyncHandler(async (req, res) => {
  const task = await TaskService.assign(
    req.params.id,
    req.params.projectId,
    req.user.userId,
    req.body.assignee
  );
  ApiResponse.success(res, {
    message: 'Task assigned successfully',
    data: { task },
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const result = await TaskService.delete(req.params.id, req.params.projectId);
  ApiResponse.success(res, {
    message: 'Task deleted successfully',
    data: result,
  });
});

const reorderTasks = asyncHandler(async (req, res) => {
  await TaskService.reorder(req.params.projectId, req.body.tasks);
  ApiResponse.success(res, {
    message: 'Tasks reordered successfully',
  });
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  updateTaskStatus,
  assignTask,
  deleteTask,
  reorderTasks,
};
