const Joi = require('joi');
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('Invalid ID format');

const createComment = {
  params: Joi.object({
    projectId: objectId.required(),
    taskId: objectId.required(),
  }),
  body: Joi.object({
    content: Joi.string().trim().min(1).max(2000).required(),
  }),
};

const updateComment = {
  params: Joi.object({
    projectId: objectId.required(),
    taskId: objectId.required(),
    id: objectId.required(),
  }),
  body: Joi.object({
    content: Joi.string().trim().min(1).max(2000).required(),
  }),
};

const listComments = {
  params: Joi.object({
    projectId: objectId.required(),
    taskId: objectId.required(),
  }),
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
  }),
};

const commentParams = {
  params: Joi.object({
    projectId: objectId.required(),
    taskId: objectId.required(),
    id: objectId.required(),
  }),
};

module.exports = {
  createComment,
  updateComment,
  listComments,
  commentParams,
};
