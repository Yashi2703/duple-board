const CommentService = require('../services/comment.service');
const ApiResponse = require('../utils/apiResponse.util');
const asyncHandler = require('../utils/asyncHandler.util');

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Comments on tasks
 */

const createComment = asyncHandler(async (req, res) => {
  const comment = await CommentService.create(
    req.params.taskId,
    req.params.projectId,
    req.user.userId,
    req.body
  );
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Comment added successfully',
    data: { comment },
  });
});

const getComments = asyncHandler(async (req, res) => {
  const { comments, total, page, limit } = await CommentService.listByTask(
    req.params.taskId,
    req.query
  );
  ApiResponse.paginated(res, {
    message: 'Comments retrieved successfully',
    data: comments,
    page,
    limit,
    total,
  });
});

const updateComment = asyncHandler(async (req, res) => {
  const comment = await CommentService.update(
    req.params.id,
    req.user.userId,
    req.body
  );
  ApiResponse.success(res, {
    message: 'Comment updated successfully',
    data: { comment },
  });
});

const deleteComment = asyncHandler(async (req, res) => {
  await CommentService.delete(req.params.id, req.user.userId, req.project);
  ApiResponse.success(res, {
    message: 'Comment deleted successfully',
  });
});

module.exports = {
  createComment,
  getComments,
  updateComment,
  deleteComment,
};
