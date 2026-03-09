const Comment = require('../models/Comment.model');
const Task = require('../models/Task.model');
const ApiError = require('../utils/apiError.util');

class CommentService {
  /**
   * Add a comment to a task
   */
  static async create(taskId, projectId, userId, { content }) {
    // Verify task belongs to project
    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const comment = await Comment.create({
      content,
      task: taskId,
      author: userId,
    });

    // Add activity to task
    task.addActivity('comment_added', userId, { commentId: comment._id });
    await task.save();

    return comment.populate('author', 'name email avatar');
  }

  /**
   * List comments for a task (paginated, newest first)
   */
  static async listByTask(taskId, { page = 1, limit = 20 }) {
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      Comment.find({ task: taskId })
        .populate('author', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ task: taskId }),
    ]);

    return { comments, total, page, limit };
  }

  /**
   * Update a comment (author only)
   */
  static async update(commentId, userId, { content }) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw ApiError.notFound('Comment not found');
    }

    if (comment.author.toString() !== userId) {
      throw ApiError.forbidden('Only the author can edit this comment');
    }

    comment.content = content;
    await comment.save();

    return comment.populate('author', 'name email avatar');
  }

  /**
   * Delete a comment (author or project admin+)
   */
  static async delete(commentId, userId, project) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw ApiError.notFound('Comment not found');
    }

    const isAuthor = comment.author.toString() === userId;
    const isAdmin = project.hasRole(userId, 'admin');

    if (!isAuthor && !isAdmin) {
      throw ApiError.forbidden('Only the author or a project admin can delete this comment');
    }

    await Comment.findByIdAndDelete(commentId);
  }
}

module.exports = CommentService;
