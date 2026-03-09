const express = require('express');
const router = express.Router();
const boardController = require('../controllers/board.controller');
const authenticate = require('../middlewares/auth.middleware');
const { requireProjectRole } = require('../middlewares/rbac.middleware');
const validate = require('../middlewares/validator.middleware');
const boardValidator = require('../validators/board.validator');

// All routes require authentication
router.use(authenticate);

router.post(
  '/:projectId/boards',
  validate(boardValidator.createBoard),
  requireProjectRole('admin'),
  boardController.createBoard
);

router.get(
  '/:projectId/boards',
  validate(boardValidator.listBoards),
  requireProjectRole('viewer'),
  boardController.getBoards
);

router.get(
  '/:projectId/boards/:id',
  validate(boardValidator.boardParams),
  requireProjectRole('viewer'),
  boardController.getBoard
);

router.put(
  '/:projectId/boards/:id',
  validate(boardValidator.updateBoard),
  requireProjectRole('admin'),
  boardController.updateBoard
);

router.delete(
  '/:projectId/boards/:id',
  validate(boardValidator.boardParams),
  requireProjectRole('admin'),
  boardController.deleteBoard
);

router.patch(
  '/:projectId/boards/reorder',
  validate(boardValidator.reorderBoards),
  requireProjectRole('admin'),
  boardController.reorderBoards
);

module.exports = router;
