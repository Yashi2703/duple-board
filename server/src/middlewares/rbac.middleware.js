const ApiError = require('../utils/apiError.util');
const Project = require('../models/Project.model');

/**
 * Role-based access control middleware for project-level permissions.
 * Must be used after authenticate middleware.
 * 
 * @param {...string} roles - Required minimum role(s): 'owner', 'admin', 'member'
 * Hierarchy: owner > admin > member
 */
const requireProjectRole = (...roles) => {
  return async (req, _res, next) => {
    try {
      const projectId = req.params.projectId || req.params.id;
      const userId = req.user.userId;

      if (!projectId) {
        throw ApiError.badRequest('Project ID is required');
      }

      // GLOBAL ADMIN BYPASS
      // If user has app-level 'admin' role, they have full access to everything
      if (req.user.role === 'admin') {
        const project = await Project.findById(projectId);
        if (!project) {
          throw ApiError.notFound('Project not found');
        }
        req.project = project;
        return next();
      }

      const project = await Project.findById(projectId);

      if (!project) {
        throw ApiError.notFound('Project not found');
      }

      // Check if user is a member
      if (!project.isMember(userId)) {
        throw ApiError.forbidden('You are not a member of this project');
      }

      // Check role hierarchy
      const hasPermission = roles.some((role) => project.hasRole(userId, role));

      if (!hasPermission) {
        throw ApiError.forbidden('Insufficient permissions for this action');
      }

      // Attach project to request for downstream use
      req.project = project;

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { requireProjectRole };
