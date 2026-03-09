const Project = require('../models/Project.model');
const Board = require('../models/Board.model');
const Task = require('../models/Task.model');
const Comment = require('../models/Comment.model');
const User = require('../models/User.model');
const ApiError = require('../utils/apiError.util');

class ProjectService {
  /**
   * Create a new project
   */
  static async create(userId, { name, description }) {
    const project = await Project.create({
      name,
      description: description || '',
      owner: userId,
      members: [{ user: userId, role: 'owner' }],
    });

    return project.populate('members.user', 'name email avatar');
  }

  /**
   * Get user's projects (paginated)
   */
  static async getUserProjects(user, { page = 1, limit = 20 }) {
    const skip = (page - 1) * limit;
    const userId = user.userId;
    const isAdmin = user.role === 'admin';

    const query = isAdmin ? {} : { 'members.user': userId };

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('members.user', 'name email avatar')
        .populate('boards')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(query),
    ]);

    return { projects, total, page, limit };
  }

  /**
   * Get project by ID
   */
  static async getById(projectId) {
    const project = await Project.findById(projectId)
      .populate('members.user', 'name email avatar');

    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    return project;
  }

  /**
   * Update project
   */
  static async update(projectId, updates) {
    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('members.user', 'name email avatar');

    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    return project;
  }

  /**
   * Delete project (cascade delete boards, tasks, comments)
   */
  static async delete(projectId) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    // Cascade delete
    const boards = await Board.find({ project: projectId }).select('_id');
    const boardIds = boards.map((b) => b._id);
    const tasks = await Task.find({ project: projectId }).select('_id');
    const taskIds = tasks.map((t) => t._id);

    await Promise.all([
      Comment.deleteMany({ task: { $in: taskIds } }),
      Task.deleteMany({ project: projectId }),
      Board.deleteMany({ project: projectId }),
      Project.findByIdAndDelete(projectId),
    ]);

    return { deletedBoards: boardIds.length, deletedTasks: taskIds.length };
  }

  /**
   * Invite a user to the project by email
   */
  static async inviteMember(projectId, { email, role = 'member' }) {
    const user = await User.findOne({ email });
    if (!user) {
      throw ApiError.notFound('User with this email not found');
    }

    const project = await Project.findById(projectId);
    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    if (project.isMember(user._id)) {
      throw ApiError.conflict('User is already a member of this project');
    }

    project.members.push({ user: user._id, role });
    await project.save();

    return project.populate('members.user', 'name email avatar');
  }

  /**
   * Get project members
   */
  static async getMembers(projectId) {
    const project = await Project.findById(projectId)
      .populate('members.user', 'name email avatar');

    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    return project.members;
  }

  /**
   * Update member role
   */
  static async updateMemberRole(projectId, targetUserId, newRole) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    const member = project.members.find(
      (m) => m.user.toString() === targetUserId
    );

    if (!member) {
      throw ApiError.notFound('Member not found in project');
    }

    if (member.role === 'owner') {
      throw ApiError.forbidden('Cannot change the owner\'s role');
    }

    member.role = newRole;
    await project.save();

    return project.populate('members.user', 'name email avatar');
  }

  /**
   * Remove member from project
   */
  static async removeMember(projectId, targetUserId) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw ApiError.notFound('Project not found');
    }

    const memberIndex = project.members.findIndex(
      (m) => m.user.toString() === targetUserId
    );

    if (memberIndex === -1) {
      throw ApiError.notFound('Member not found in project');
    }

    if (project.members[memberIndex].role === 'owner') {
      throw ApiError.forbidden('Cannot remove the project owner');
    }

    project.members.splice(memberIndex, 1);
    await project.save();

    // Unassign tasks from removed member
    await Task.updateMany(
      { project: projectId, assignee: targetUserId },
      { $set: { assignee: null } }
    );

    return project.populate('members.user', 'name email avatar');
  }
}

module.exports = ProjectService;
