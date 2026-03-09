const Joi = require('joi');
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('Invalid ID format');

const createBoard = {
  params: Joi.object({
    projectId: objectId.required(),
  }),
  body: Joi.object({
    name: Joi.string().trim().min(1).max(100).required(),
    description: Joi.string().trim().max(300).allow('').optional(),
  }),
};

const updateBoard = {
  params: Joi.object({
    projectId: objectId.required(),
    id: objectId.required(),
  }),
  body: Joi.object({
    name: Joi.string().trim().min(1).max(100).optional(),
    description: Joi.string().trim().max(300).allow('').optional(),
  }).min(1),
};

const reorderBoards = {
  params: Joi.object({
    projectId: objectId.required(),
  }),
  body: Joi.object({
    boardIds: Joi.array().items(objectId).min(1).required(),
  }),
};

const boardParams = {
  params: Joi.object({
    projectId: objectId.required(),
    id: objectId.required(),
  }),
};

const listBoards = {
  params: Joi.object({
    projectId: objectId.required(),
  }),
};

module.exports = {
  createBoard,
  updateBoard,
  reorderBoards,
  boardParams,
  listBoards,
};
