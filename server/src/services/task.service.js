const Task = require('../models/Task.model');
const Board = require('../models/Board.model');
const Project = require('../models/Project.model');
const ApiError = require('../utils/apiError.util');

class TaskService {
  /**
   * Create a new task
   */
  static async create(projectId, userId, taskData) {
    // Verify board belongs to the project
    const board = await Board.findOne({ _id: taskData.board, project: projectId });
    if (!board) {
      throw ApiError.notFound('Board not found in this project');
    }

    // Verify assignee is a project member (if specified)
    if (taskData.assignee) {
      const project = await Project.findById(projectId);
      if (!project.isMember(taskData.assignee)) {
        throw ApiError.badRequest('Assignee must be a project member');
      }
    }

    // Get max position in the status column
    const maxPosTask = await Task.findOne({
      board: taskData.board,
      status: taskData.status || 'todo',
    })
      .sort({ position: -1 })
      .select('position');

    const position = maxPosTask ? maxPosTask.position + 1 : 0;

    const task = await Task.create({
      ...taskData,
      project: projectId,
      createdBy: userId,
      position,
      activityLog: [
        {
          action: 'created',
          performedBy: userId,
          timestamp: new Date(),
          details: { title: taskData.title },
        },
      ],
    });

    return task.populate([
      { path: 'assignee', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email' },
    ]);
  }

  /**
   * List tasks with filtering, search, and pagination
   */
  static async list(projectId, filters) {
    const {
      status,
      priority,
      assignee,
      board,
      dueDateFrom,
      dueDateTo,
      search,
      page = 1,
      limit = 20,
      sortBy = 'position',
      sortOrder = 'asc',
    } = filters;

    const query = { project: projectId };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignee) query.assignee = assignee;
    if (board) query.board = board;

    if (dueDateFrom || dueDateTo) {
      query.dueDate = {};
      if (dueDateFrom) query.dueDate.$gte = new Date(dueDateFrom);
      if (dueDateTo) query.dueDate.$lte = new Date(dueDateTo);
    }

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .populate('assignee', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('commentCount')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Task.countDocuments(query),
    ]);

    return { tasks, total, page, limit };
  }

  /**
   * Get task by ID with full details
   */
  static async getById(taskId, projectId) {
    const task = await Task.findOne({ _id: taskId, project: projectId })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('activityLog.performedBy', 'name email avatar')
      .populate('commentCount');

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    return task;
  }

  /**
   * Update task fields
   */
  static async update(taskId, projectId, userId, updates) {
    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const changedFields = {};
    for (const [key, value] of Object.entries(updates)) {
      if (task[key] !== undefined && task[key]?.toString() !== value?.toString()) {
        changedFields[key] = { from: task[key], to: value };
        task[key] = value;
      }
    }

    if (Object.keys(changedFields).length > 0) {
      task.addActivity('updated', userId, changedFields);
    }

    await task.save();

    return task.populate([
      { path: 'assignee', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email' },
    ]);
  }

  /**
   * Update task status (for Kanban drag-and-drop)
   */
  static async updateStatus(taskId, projectId, userId, { status, position }) {
    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const oldStatus = task.status;
    task.status = status;

    if (position !== undefined) {
      task.position = position;
    }

    task.addActivity('status_changed', userId, {
      from: oldStatus,
      to: status,
    });

    await task.save();

    return task.populate([
      { path: 'assignee', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email' },
    ]);
  }

  /**
   * Assign task to a user
   */
  static async assign(taskId, projectId, userId, assigneeId) {
    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    // If assigning, verify assignee is a project member
    if (assigneeId) {
      const project = await Project.findById(projectId);
      if (!project.isMember(assigneeId)) {
        throw ApiError.badRequest('Assignee must be a project member');
      }
    }

    const oldAssignee = task.assignee;
    task.assignee = assigneeId;

    const action = assigneeId ? 'assigned' : 'unassigned';
    task.addActivity(action, userId, {
      from: oldAssignee,
      to: assigneeId,
    });

    await task.save();

    return task.populate([
      { path: 'assignee', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email' },
    ]);
  }

  /**
   * Delete task
   */
  static async delete(taskId, projectId) {
    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    // Delete associated comments
    const { deletedCount } = await require('../models/Comment.model').deleteMany({ task: taskId });

    await Task.findByIdAndDelete(taskId);

    return { deletedComments: deletedCount };
  }

  /**
   * Reorder tasks (bulk update for drag-and-drop)
   */
  static async reorder(projectId, tasks) {
    const operations = tasks.map(({ taskId, status, position }) => ({
      updateOne: {
        filter: { _id: taskId, project: projectId },
        update: { $set: { status, position } },
      },
    }));

    await Task.bulkWrite(operations);
  }
}

module.exports = TaskService;
