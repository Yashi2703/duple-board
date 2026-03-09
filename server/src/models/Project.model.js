const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member', 'viewer'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [100, 'Project name must be at most 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must be at most 500 characters'],
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [memberSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
projectSchema.index({ owner: 1 });
projectSchema.index({ 'members.user': 1 });
projectSchema.index({ name: 'text' });

// Virtual to get boards count
projectSchema.virtual('boards', {
  ref: 'Board',
  localField: '_id',
  foreignField: 'project',
  count: true,
});

/**
 * Check if a user is a member of this project
 */
projectSchema.methods.isMember = function (userId) {
  return this.members.some((m) => m.user.toString() === userId.toString());
};

/**
 * Get user's role in this project
 */
projectSchema.methods.getMemberRole = function (userId) {
  const member = this.members.find((m) => m.user.toString() === userId.toString());
  return member ? member.role : null;
};

/**
 * Check if a user has a specific role or higher
 */
projectSchema.methods.hasRole = function (userId, requiredRole) {
  const hierarchy = { owner: 4, admin: 3, member: 2, viewer: 1 };
  const memberRole = this.getMemberRole(userId);
  if (!memberRole) return false;
  return hierarchy[memberRole] >= hierarchy[requiredRole];
};

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
