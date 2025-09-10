import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include in queries by default
  },
  
  // User Profile
  avatar: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters'],
    default: ''
  },
  dateOfBirth: {
    type: Date,
    default: null
  },
  phone: {
    type: String,
    default: null
  },
  
  // Role and Permissions
  role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },
  permissions: [{
    type: String,
    enum: ['create_course', 'edit_course', 'delete_course', 'manage_users', 'view_analytics']
  }],
  
  // Learning Preferences (for AI personalization)
  learningStyle: {
    type: String,
    enum: ['visual', 'auditory', 'kinesthetic', 'reading'],
    default: null
  },
  preferredLanguage: {
    type: String,
    default: 'en'
  },
  interests: [String],
  skillLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  
  // Password Reset
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  
  // Activity Tracking
  lastLogin: Date,
  loginStreak: {
    type: Number,
    default: 0
  },
  totalStudyTime: {
    type: Number,
    default: 0 // in minutes
  },
  
  // Gamification
  points: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  badges: [{
    name: String,
    description: String,
    iconUrl: String,
    earnedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Social Features
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Notifications Preferences
  notificationSettings: {
    email: {
      courseUpdates: { type: Boolean, default: true },
      assignments: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true }
    },
    push: {
      courseUpdates: { type: Boolean, default: true },
      assignments: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true }
    }
  },
  
  // AI Learning Data
  aiProfile: {
    strengths: [String],
    weaknesses: [String],
    recommendedTopics: [String],
    learningPace: {
      type: String,
      enum: ['slow', 'normal', 'fast'],
      default: 'normal'
    },
    preferredContentTypes: [{
      type: String,
      enum: ['video', 'text', 'interactive', 'quiz', 'project']
    }]
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for enrolled courses count
userSchema.virtual('enrolledCoursesCount', {
  ref: 'Progress',
  localField: '_id',
  foreignField: 'student',
  count: true
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Instance method to generate auth token payload
userSchema.methods.getTokenPayload = function() {
  return {
    id: this._id,
    email: this.email,
    role: this.role,
    firstName: this.firstName,
    lastName: this.lastName
  };
};

// Instance method to add points and check for level up
userSchema.methods.addPoints = function(points) {
  this.points += points;
  
  // Simple level calculation (could be more sophisticated)
  const newLevel = Math.floor(this.points / 1000) + 1;
  if (newLevel > this.level) {
    this.level = newLevel;
    return { leveledUp: true, newLevel };
  }
  
  return { leveledUp: false, newLevel: this.level };
};

// Instance method to add badge
userSchema.methods.addBadge = function(badge) {
  // Check if badge already exists
  const existingBadge = this.badges.find(b => b.name === badge.name);
  if (!existingBadge) {
    this.badges.push({
      name: badge.name,
      description: badge.description,
      iconUrl: badge.iconUrl
    });
    return true;
  }
  return false;
};

// Static method to find active users
userSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Static method to get user stats
userSchema.statics.getUserStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: {
          $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
        },
        verifiedUsers: {
          $sum: { $cond: [{ $eq: ['$isEmailVerified', true] }, 1, 0] }
        },
        studentCount: {
          $sum: { $cond: [{ $eq: ['$role', 'student'] }, 1, 0] }
        },
        instructorCount: {
          $sum: { $cond: [{ $eq: ['$role', 'instructor'] }, 1, 0] }
        },
        adminCount: {
          $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalUsers: 0,
    activeUsers: 0,
    verifiedUsers: 0,
    studentCount: 0,
    instructorCount: 0,
    adminCount: 0
  };
};

const User = mongoose.model('User', userSchema);

export default User;
