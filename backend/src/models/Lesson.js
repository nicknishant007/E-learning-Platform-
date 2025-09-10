import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  // Basic Lesson Information
  title: {
    type: String,
    required: [true, 'Lesson title is required'],
    trim: true,
    maxlength: [200, 'Lesson title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Lesson description cannot exceed 1000 characters']
  },
  
  // Course Reference
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course reference is required']
  },
  
  // Lesson Structure
  order: {
    type: Number,
    required: [true, 'Lesson order is required'],
    min: 1
  },
  section: {
    type: String,
    default: 'Introduction'
  },
  
  // Content Types
  contentType: {
    type: String,
    enum: ['video', 'text', 'quiz', 'assignment', 'interactive', 'live', 'download'],
    required: [true, 'Content type is required']
  },
  
  // Video Content
  video: {
    url: String,
    duration: Number, // in seconds
    thumbnail: String,
    quality: [{
      resolution: String, // 720p, 1080p, etc.
      url: String,
      size: Number // in bytes
    }],
    captions: [{
      language: String,
      url: String
    }],
    transcripts: [{
      language: String,
      content: String
    }]
  },
  
  // Text Content
  textContent: {
    type: String,
    default: ''
  },
  
  // Interactive Content
  interactive: {
    type: {
      type: String,
      enum: ['simulation', 'coding', 'whiteboard', 'game']
    },
    config: mongoose.Schema.Types.Mixed,
    embeddedUrl: String
  },
  
  // Quiz/Assessment
  quiz: {
    questions: [{
      type: {
        type: String,
        enum: ['multiple-choice', 'true-false', 'short-answer', 'essay', 'code']
      },
      question: String,
      options: [String], // for multiple choice
      correctAnswer: mongoose.Schema.Types.Mixed,
      explanation: String,
      points: { type: Number, default: 1 },
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
      }
    }],
    passingScore: { type: Number, default: 70 },
    timeLimit: Number, // in minutes
    attempts: { type: Number, default: 3 },
    showCorrectAnswers: { type: Boolean, default: true }
  },
  
  // Assignment
  assignment: {
    instructions: String,
    submissionType: {
      type: String,
      enum: ['file', 'text', 'url', 'code']
    },
    maxFileSize: Number,
    allowedFileTypes: [String],
    dueDate: Date,
    maxPoints: { type: Number, default: 100 },
    rubric: [{
      criteria: String,
      maxPoints: Number,
      description: String
    }]
  },
  
  // Downloadable Resources
  resources: [{
    title: String,
    description: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number,
    downloadCount: { type: Number, default: 0 }
  }],
  
  // Lesson Settings
  settings: {
    isPreview: { type: Boolean, default: false },
    allowComments: { type: Boolean, default: true },
    allowNotes: { type: Boolean, default: true },
    autoNext: { type: Boolean, default: false },
    skipEnabled: { type: Boolean, default: true }
  },
  
  // Prerequisites
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  
  // Learning Objectives
  objectives: [String],
  
  // AI-Enhanced Features
  aiEnhanced: {
    summary: String,
    keyPoints: [String],
    suggestedNotes: [String],
    conceptsIntroduced: [String],
    difficulty: { type: Number, min: 1, max: 10 },
    estimatedTime: Number, // in minutes
    personalizedTips: mongoose.Schema.Types.Mixed
  },
  
  // Analytics
  analytics: {
    views: { type: Number, default: 0 },
    averageWatchTime: Number,
    completionRate: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    dropOffPoints: [{
      timestamp: Number, // video timestamp in seconds
      dropOffCount: Number
    }]
  },
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: Date
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
lessonSchema.index({ course: 1, order: 1 });
lessonSchema.index({ course: 1, section: 1 });
lessonSchema.index({ contentType: 1 });
lessonSchema.index({ status: 1, isPublished: 1 });

// Compound unique index to prevent duplicate order within a course
lessonSchema.index({ course: 1, order: 1 }, { unique: true });

// Virtual for comments
lessonSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'lesson'
});

// Virtual for user progress
lessonSchema.virtual('userProgress', {
  ref: 'LessonProgress',
  localField: '_id',
  foreignField: 'lesson'
});

// Pre-save middleware to set published date
lessonSchema.pre('save', function(next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Instance method to increment view count
lessonSchema.methods.incrementView = function() {
  this.analytics.views++;
  return this.save();
};

// Instance method to update completion rate
lessonSchema.methods.updateCompletionRate = async function() {
  const Progress = mongoose.model('Progress');
  const totalEnrollments = await Progress.countDocuments({ 
    course: this.course 
  });
  
  const completedCount = await Progress.countDocuments({ 
    course: this.course,
    'lessons.lesson': this._id,
    'lessons.completed': true
  });
  
  this.analytics.completionRate = totalEnrollments > 0 ? 
    (completedCount / totalEnrollments) * 100 : 0;
  
  return this.save();
};

// Static method to get lessons by course
lessonSchema.statics.getByCourse = function(courseId, includeUnpublished = false) {
  const filter = { course: courseId };
  if (!includeUnpublished) {
    filter.isPublished = true;
    filter.status = 'published';
  }
  
  return this.find(filter)
    .sort({ order: 1 })
    .select('-__v');
};

// Static method to get lesson statistics
lessonSchema.statics.getLessonStats = async function(courseId) {
  const stats = await this.aggregate([
    { $match: { course: mongoose.Types.ObjectId(courseId) } },
    {
      $group: {
        _id: '$contentType',
        count: { $sum: 1 },
        totalDuration: { $sum: '$video.duration' },
        averageViews: { $avg: '$analytics.views' }
      }
    }
  ]);
  
  return stats;
};

// Static method to reorder lessons
lessonSchema.statics.reorderLessons = async function(courseId, lessonOrders) {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    for (let i = 0; i < lessonOrders.length; i++) {
      await this.findByIdAndUpdate(
        lessonOrders[i].id,
        { order: lessonOrders[i].order },
        { session }
      );
    }
    
    await session.commitTransaction();
    return true;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const Lesson = mongoose.model('Lesson', lessonSchema);

export default Lesson;
