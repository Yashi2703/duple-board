const ProjectService = require('../services/project.service');
const ApiResponse = require('../utils/apiResponse.util');
const asyncHandler = require('../utils/asyncHandler.util');

/**
 * @swagger
 * tags:
 *   name: Projects
 *   description: Project management endpoints
 */

/**
 * @swagger
 * /projects:
 *   post:
 *     tags: [Projects]
 *     summary: Create a new project
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Project created
 */
const createProject = asyncHandler(async (req, res) => {
  const project = await ProjectService.create(req.user.userId, req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Project created successfully',
    data: { project },
  });
});

/**
 * @swagger
 * /projects:
 *   get:
 *     tags: [Projects]
 *     summary: List user's projects
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Projects list
 */
const getProjects = asyncHandler(async (req, res) => {
  const { projects, total, page, limit } = await ProjectService.getUserProjects(
    req.user,
    req.query
  );
  ApiResponse.paginated(res, {
    message: 'Projects retrieved successfully',
    data: projects,
    page,
    limit,
    total,
  });
});

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     tags: [Projects]
 *     summary: Get project details
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project details
 */
const getProject = asyncHandler(async (req, res) => {
  const project = await ProjectService.getById(req.params.id);
  ApiResponse.success(res, {
    message: 'Project retrieved successfully',
    data: { project },
  });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await ProjectService.update(req.params.id, req.body);
  ApiResponse.success(res, {
    message: 'Project updated successfully',
    data: { project },
  });
});

const deleteProject = asyncHandler(async (req, res) => {
  const result = await ProjectService.delete(req.params.id);
  ApiResponse.success(res, {
    message: 'Project deleted successfully',
    data: result,
  });
});

const inviteMember = asyncHandler(async (req, res) => {
  const project = await ProjectService.inviteMember(req.params.id, req.body);
  ApiResponse.success(res, {
    message: 'Member invited successfully',
    data: { project },
  });
});

const getMembers = asyncHandler(async (req, res) => {
  const members = await ProjectService.getMembers(req.params.id);
  ApiResponse.success(res, {
    message: 'Members retrieved successfully',
    data: { members },
  });
});

const updateMemberRole = asyncHandler(async (req, res) => {
  const project = await ProjectService.updateMemberRole(
    req.params.id,
    req.params.userId,
    req.body.role
  );
  ApiResponse.success(res, {
    message: 'Member role updated successfully',
    data: { project },
  });
});

const removeMember = asyncHandler(async (req, res) => {
  const project = await ProjectService.removeMember(req.params.id, req.params.userId);
  ApiResponse.success(res, {
    message: 'Member removed successfully',
    data: { project },
  });
});

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  inviteMember,
  getMembers,
  updateMemberRole,
  removeMember,
};
