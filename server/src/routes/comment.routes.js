const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comment.controller');
const authenticate = require('../middlewares/auth.middleware');
const { requireProjectRole } = require('../middlewares/rbac.middleware');
const validate = require('../middlewares/validator.middleware');
const commentValidator = require('../validators/comment.validator');

// All routes require authentication
router.use(authenticate);

router.post(
  '/:projectId/tasks/:taskId/comments',
  validate(commentValidator.createComment),
  requireProjectRole('viewer'),
  commentController.createComment
);

router.get(
  '/:projectId/tasks/:taskId/comments',
  validate(commentValidator.listComments),
  requireProjectRole('viewer'),
  commentController.getComments
);

router.put(
  '/:projectId/tasks/:taskId/comments/:id',
  validate(commentValidator.updateComment),
  requireProjectRole('member'),
  commentController.updateComment
);

router.delete(
  '/:projectId/tasks/:taskId/comments/:id',
  validate(commentValidator.commentParams),
  requireProjectRole('member'),
  commentController.deleteComment
);

module.exports = router;
