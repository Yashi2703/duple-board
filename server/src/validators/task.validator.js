const Joi = require('joi');
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('Invalid ID format');

const createTask = {
  params: Joi.object({
    projectId: objectId.required(),
  }),
  body: Joi.object({
    title: Joi.string().trim().min(1).max(200).required(),
    description: Joi.string().trim().max(5000).allow('').optional(),
    status: Joi.string().valid('backlog', 'todo', 'in_progress', 'done').default('backlog'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
    dueDate: Joi.date().iso().allow(null).optional(),
    assignee: objectId.allow(null).optional(),
    board: objectId.required(),
  }),
};

const updateTask = {
  params: Joi.object({
    projectId: objectId.required(),
    id: objectId.required(),
  }),
  body: Joi.object({
    title: Joi.string().trim().min(1).max(200).optional(),
    description: Joi.string().trim().max(5000).allow('').optional(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
    dueDate: Joi.date().iso().allow(null).optional(),
  }).min(1),
};

const updateTaskStatus = {
  params: Joi.object({
    projectId: objectId.required(),
    id: objectId.required(),
  }),
  body: Joi.object({
    status: Joi.string().valid('backlog', 'todo', 'in_progress', 'done').required(),
    position: Joi.number().integer().min(0).optional(),
  }),
};

const assignTask = {
  params: Joi.object({
    projectId: objectId.required(),
    id: objectId.required(),
  }),
  body: Joi.object({
    assignee: objectId.allow(null).required(),
  }),
};

const reorderTasks = {
  params: Joi.object({
    projectId: objectId.required(),
  }),
  body: Joi.object({
    tasks: Joi.array().items(
      Joi.object({
        taskId: objectId.required(),
        status: Joi.string().valid('backlog', 'todo', 'in_progress', 'done').required(),
        position: Joi.number().integer().min(0).required(),
      })
    ).min(1).required(),
  }),
};

const listTasks = {
  params: Joi.object({
    projectId: objectId.required(),
  }),
  query: Joi.object({
    status: Joi.string().valid('backlog', 'todo', 'in_progress', 'done').optional(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
    assignee: objectId.optional(),
    board: objectId.optional(),
    dueDateFrom: Joi.date().iso().optional(),
    dueDateTo: Joi.date().iso().optional(),
    search: Joi.string().trim().max(200).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().valid('createdAt', 'updatedAt', 'dueDate', 'priority', 'position').default('position'),
    sortOrder: Joi.string().valid('asc', 'desc').default('asc'),
  }),
};

const taskParams = {
  params: Joi.object({
    projectId: objectId.required(),
    id: objectId.required(),
  }),
};

module.exports = {
  createTask,
  updateTask,
  updateTaskStatus,
  assignTask,
  reorderTasks,
  listTasks,
  taskParams,
};
