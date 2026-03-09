const Board = require('../models/Board.model');
const Task = require('../models/Task.model');
const Comment = require('../models/Comment.model');
const ApiError = require('../utils/apiError.util');

class BoardService {
  /**
   * Create board in a project
   */
  static async create(projectId, { name, description }) {
    // Get max position for ordering
    const maxPositionBoard = await Board.findOne({ project: projectId })
      .sort({ position: -1 })
      .select('position');

    const position = maxPositionBoard ? maxPositionBoard.position + 1 : 0;

    const board = await Board.create({
      name,
      description: description || '',
      project: projectId,
      position,
    });

    return board;
  }

  /**
   * List boards for a project
   */
  static async listByProject(projectId) {
    const boards = await Board.find({ project: projectId })
      .populate('taskCount')
      .sort({ position: 1 });

    return boards;
  }

  /**
   * Get board by ID with tasks
   */
  static async getById(boardId, projectId) {
    const board = await Board.findOne({ _id: boardId, project: projectId });

    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    const tasks = await Task.find({ board: boardId })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email')
      .sort({ status: 1, position: 1 });

    return { board, tasks };
  }

  /**
   * Update board
   */
  static async update(boardId, projectId, updates) {
    const board = await Board.findOneAndUpdate(
      { _id: boardId, project: projectId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    return board;
  }

  /**
   * Delete board (cascade tasks and comments)
   */
  static async delete(boardId, projectId) {
    const board = await Board.findOne({ _id: boardId, project: projectId });
    if (!board) {
      throw ApiError.notFound('Board not found');
    }

    const tasks = await Task.find({ board: boardId }).select('_id');
    const taskIds = tasks.map((t) => t._id);

    await Promise.all([
      Comment.deleteMany({ task: { $in: taskIds } }),
      Task.deleteMany({ board: boardId }),
      Board.findByIdAndDelete(boardId),
    ]);

    return { deletedTasks: taskIds.length };
  }

  /**
   * Reorder boards
   */
  static async reorder(projectId, boardIds) {
    const operations = boardIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id, project: projectId },
        update: { $set: { position: index } },
      },
    }));

    await Board.bulkWrite(operations);

    return this.listByProject(projectId);
  }
}

module.exports = BoardService;
