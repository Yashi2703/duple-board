const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const authenticate = require('../middlewares/auth.middleware');
const { requireProjectRole } = require('../middlewares/rbac.middleware');
const validate = require('../middlewares/validator.middleware');
const projectValidator = require('../validators/project.validator');

// All routes require authentication
router.use(authenticate);

router.post(
  '/',
  validate(projectValidator.createProject),
  projectController.createProject
);

router.get('/', projectController.getProjects);

router.get(
  '/:id',
  validate(projectValidator.projectIdParam),
  requireProjectRole('viewer'),
  projectController.getProject
);

router.put(
  '/:id',
  validate(projectValidator.updateProject),
  requireProjectRole('admin'),
  projectController.updateProject
);

router.delete(
  '/:id',
  validate(projectValidator.projectIdParam),
  requireProjectRole('owner'),
  projectController.deleteProject
);

router.post(
  '/:id/invite',
  validate(projectValidator.inviteMember),
  requireProjectRole('admin'),
  projectController.inviteMember
);

router.get(
  '/:id/members',
  validate(projectValidator.projectIdParam),
  requireProjectRole('viewer'),
  projectController.getMembers
);

router.patch(
  '/:id/members/:userId',
  validate(projectValidator.updateMemberRole),
  requireProjectRole('owner'),
  projectController.updateMemberRole
);

router.delete(
  '/:id/members/:userId',
  validate(projectValidator.removeMember),
  requireProjectRole('admin'),
  projectController.removeMember
);

module.exports = router;
