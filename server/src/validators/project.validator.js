const Joi = require('joi');
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('Invalid ID format');

const createProject = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    description: Joi.string().trim().max(500).allow('').optional(),
  }),
};

const updateProject = {
  params: Joi.object({
    id: objectId.required(),
  }),
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).optional(),
    description: Joi.string().trim().max(500).allow('').optional(),
  }).min(1),
};

const inviteMember = {
  params: Joi.object({
    id: objectId.required(),
  }),
  body: Joi.object({
    email: Joi.string().email().trim().lowercase().required(),
    role: Joi.string().valid('admin', 'member', 'viewer').default('viewer'),
  }),
};

const updateMemberRole = {
  params: Joi.object({
    id: objectId.required(),
    userId: objectId.required(),
  }),
  body: Joi.object({
    role: Joi.string().valid('admin', 'member', 'viewer').required(),
  }),
};

const projectIdParam = {
  params: Joi.object({
    id: objectId.required(),
  }),
};

const removeMember = {
  params: Joi.object({
    id: objectId.required(),
    userId: objectId.required(),
  }),
};

module.exports = {
  createProject,
  updateProject,
  inviteMember,
  updateMemberRole,
  projectIdParam,
  removeMember,
};
