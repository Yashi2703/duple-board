const BoardService = require('../services/board.service');
const ApiResponse = require('../utils/apiResponse.util');
const asyncHandler = require('../utils/asyncHandler.util');

/**
 * @swagger
 * tags:
 *   name: Boards
 *   description: Board management within projects
 */

const createBoard = asyncHandler(async (req, res) => {
  const board = await BoardService.create(req.params.projectId, req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Board created successfully',
    data: { board },
  });
});

const getBoards = asyncHandler(async (req, res) => {
  const boards = await BoardService.listByProject(req.params.projectId);
  ApiResponse.success(res, {
    message: 'Boards retrieved successfully',
    data: { boards },
  });
});

const getBoard = asyncHandler(async (req, res) => {
  const result = await BoardService.getById(req.params.id, req.params.projectId);
  ApiResponse.success(res, {
    message: 'Board retrieved successfully',
    data: result,
  });
});

const updateBoard = asyncHandler(async (req, res) => {
  const board = await BoardService.update(req.params.id, req.params.projectId, req.body);
  ApiResponse.success(res, {
    message: 'Board updated successfully',
    data: { board },
  });
});

const deleteBoard = asyncHandler(async (req, res) => {
  const result = await BoardService.delete(req.params.id, req.params.projectId);
  ApiResponse.success(res, {
    message: 'Board deleted successfully',
    data: result,
  });
});

const reorderBoards = asyncHandler(async (req, res) => {
  const boards = await BoardService.reorder(req.params.projectId, req.body.boardIds);
  ApiResponse.success(res, {
    message: 'Boards reordered successfully',
    data: { boards },
  });
});

module.exports = {
  createBoard,
  getBoards,
  getBoard,
  updateBoard,
  deleteBoard,
  reorderBoards,
};
