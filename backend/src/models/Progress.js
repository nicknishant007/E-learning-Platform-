import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  // References
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student reference is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course reference is required']
  },
  
  // Enrollment Information
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  enrollmentType: {
    type: String,
    enum: ['free', 'paid', 'trial'],
    default: 'free'
  },
  
  // Overall Progress
  overallProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['enrolled', 'in-progress', 'completed', 'dropped', 'paused'],
    default: 'enrolled'
  },
  completedAt: Date,
  
  // Lesson Progress
  lessons: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      required: true
    },
    started: { type: Boolean, default: false },
    completed: { type: Boolean, default: false },
    startedAt: Date,
    completedAt: Date,
    timeSpent: { type: Number, default: 0 }, // in minutes
    attempts: { type: Number, default: 0 },
    
    // Video-specific progress
    videoProgress: {
      watchedDuration: { type: Number, default: 0 }, // in seconds
      totalDuration: Number,
      watchedPercentage: { type: Number, default: 0 },
      lastWatchedPosition: { type: Number, default: 0 },
      playbackSpeed: { type: Number, default: 1.0 },
      watchSessions: [{
        startTime: Date,
        endTime: Date,
        duration: Number,
        startPosition: Number,
        endPosition: Number
      }]
    },
    
    // Quiz/Assessment progress
    quizProgress: {
      attempts: [{ 
        attemptNumber: Number,
        score: Number,
        maxScore: Number,
        percentage: Number,
        answers: [{
          questionId: String,
          answer: mongoose.Schema.Types.Mixed,
          correct: Boolean,
          timeSpent: Number
        }],
        timeSpent: Number,
        completedAt: Date,
        passed: Boolean
      }],
      bestScore: { type: Number, default: 0 },
      bestPercentage: { type: Number, default: 0 },
      totalAttempts: { type: Number, default: 0 },
      passed: { type: Boolean, default: false }
    },
    
    // Assignment progress
    assignmentProgress: {
      submissions: [{
        submissionDate: Date,
        content: mongoose.Schema.Types.Mixed,
        fileUrls: [String],
        feedback: String,
        grade: Number,
        maxGrade: Number,
        gradedAt: Date,
        gradedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        rubricScores: [{
          criteria: String,
          score: Number,
          maxScore: Number,
          comment: String
        }]
      }],
      currentSubmission: mongoose.Schema.Types.Mixed,
      bestGrade: Number,
      submitted: { type: Boolean, default: false },
      graded: { type: Boolean, default: false }
    },
    
    // Notes and bookmarks
    notes: [String],
    bookmarks: [{
      timestamp: Number, // for videos
      note: String,
      createdAt: { type: Date, default: Date.now }
    }],
    
    // AI-Enhanced tracking
    aiInsights: {
      strugglingConcepts: [String],
      masteredConcepts: [String],
      recommendedReview: [String],
      difficultyLevel: Number, // 1-10
      engagementScore: Number, // 1-100
      predictedCompletion: Date
    }
  }],
  
  // Study Statistics
  studyStats: {
    totalTimeSpent: { type: Number, default: 0 }, // in minutes
    averageSessionTime: { type: Number, default: 0 },
    longestSession: { type: Number, default: 0 },
    studyStreak: { type: Number, default: 0 },
    lastStudyDate: Date,
    weeklyGoal: { type: Number, default: 0 }, // minutes per week
    weeklyProgress: { type: Number, default: 0 },
    
    // Study patterns
    preferredStudyTimes: [String], // ['morning', 'afternoon', 'evening']
    averageSessionsPerWeek: Number,
    mostActiveDay: String,
    
    // Performance metrics
    averageQuizScore: { type: Number, default: 0 },
    improvementRate: Number, // percentage improvement over time
    consistencyScore: Number, // how consistent the learning pattern is
  },
  
  // Gamification
  points: {
    total: { type: Number, default: 0 },
    breakdown: {
      lessonCompletion: { type: Number, default: 0 },
      quizScore: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      earlyCompletion: { type: Number, default: 0 },
      perfectScore: { type: Number, default: 0 }
    }
  },
  achievements: [{
    type: String,
    unlockedAt: { type: Date, default: Date.now },
    description: String
  }],
  
  // AI Personalization Data
  personalizedData: {
    learningPace: {
      type: String,
      enum: ['slow', 'normal', 'fast'],
      default: 'normal'
    },
    difficultyPreference: {
      type: String,
      enum: ['easier', 'standard', 'challenging'],
      default: 'standard'
    },
    contentPreferences: [{
      type: String,
      enum: ['video', 'text', 'interactive', 'quiz']
    }],
    weakAreas: [String],
    strongAreas: [String],
    recommendedPath: [String],
    nextSuggestedLesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    }
  },
  
  // Social Features
  studyGroups: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudyGroup'
  }],
  
  // Certificate Information
  certificate: {
    eligible: { type: Boolean, default: false },
    issued: { type: Boolean, default: false },
    issuedAt: Date,
    certificateId: String,
    downloadUrl: String,
    verificationCode: String
  },
  
  // Course Rating and Feedback
  rating: {
    value: Number,
    review: String,
    ratedAt: Date
  },
  
  // Settings and Preferences
  settings: {
    notifications: { type: Boolean, default: true },
    autoplay: { type: Boolean, default: false },
    subtitles: { type: Boolean, default: false },
    playbackSpeed: { type: Number, default: 1.0 },
    qualityPreference: String
  }
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
progressSchema.index({ student: 1, course: 1 }, { unique: true });
progressSchema.index({ student: 1 });
progressSchema.index({ course: 1 });
progressSchema.index({ status: 1 });
progressSchema.index({ enrolledAt: -1 });
progressSchema.index({ overallProgress: -1 });

// Virtual for completed lessons count
progressSchema.virtual('completedLessonsCount').get(function() {
  return this.lessons.filter(lesson => lesson.completed).length;
});

// Virtual for total lessons count
progressSchema.virtual('totalLessonsCount').get(function() {
  return this.lessons.length;
});

// Virtual for completion percentage
progressSchema.virtual('completionPercentage').get(function() {
  if (this.lessons.length === 0) return 0;
  return Math.round((this.completedLessonsCount / this.totalLessonsCount) * 100);
});

// Pre-save middleware to update overall progress
progressSchema.pre('save', function(next) {
  if (this.lessons && this.lessons.length > 0) {
    const completedCount = this.lessons.filter(lesson => lesson.completed).length;
    this.overallProgress = Math.round((completedCount / this.lessons.length) * 100);
    
    // Update status based on progress
    if (this.overallProgress === 100 && this.status !== 'completed') {
      this.status = 'completed';
      this.completedAt = new Date();
    } else if (this.overallProgress > 0 && this.status === 'enrolled') {
      this.status = 'in-progress';
    }
  }
  next();
});

// Instance method to start a lesson
progressSchema.methods.startLesson = function(lessonId) {
  let lessonProgress = this.lessons.find(l => l.lesson.toString() === lessonId.toString());
  
  if (!lessonProgress) {
    lessonProgress = {
      lesson: lessonId,
      started: true,
      startedAt: new Date(),
      attempts: 1,
      videoProgress: {},
      quizProgress: { attempts: [], totalAttempts: 0 },
      assignmentProgress: { submissions: [] },
      notes: [],
      bookmarks: []
    };
    this.lessons.push(lessonProgress);
  } else if (!lessonProgress.started) {
    lessonProgress.started = true;
    lessonProgress.startedAt = new Date();
    lessonProgress.attempts++;
  }
  
  return this.save();
};

// Instance method to complete a lesson
progressSchema.methods.completeLesson = function(lessonId) {
  const lessonProgress = this.lessons.find(l => l.lesson.toString() === lessonId.toString());
  
  if (lessonProgress && !lessonProgress.completed) {
    lessonProgress.completed = true;
    lessonProgress.completedAt = new Date();
    
    // Award points for completion
    this.points.breakdown.lessonCompletion += 10;
    this.points.total += 10;
  }
  
  return this.save();
};

// Instance method to update video progress
progressSchema.methods.updateVideoProgress = function(lessonId, watchedDuration, totalDuration, position) {
  const lessonProgress = this.lessons.find(l => l.lesson.toString() === lessonId.toString());
  
  if (lessonProgress) {
    lessonProgress.videoProgress.watchedDuration = Math.max(
      lessonProgress.videoProgress.watchedDuration || 0, 
      watchedDuration
    );
    lessonProgress.videoProgress.totalDuration = totalDuration;
    lessonProgress.videoProgress.watchedPercentage = 
      Math.round((watchedDuration / totalDuration) * 100);
    lessonProgress.videoProgress.lastWatchedPosition = position;
    
    // Auto-complete if watched 90% or more
    if (lessonProgress.videoProgress.watchedPercentage >= 90 && !lessonProgress.completed) {
      this.completeLesson(lessonId);
    }
  }
  
  return this.save();
};

// Instance method to submit quiz attempt
progressSchema.methods.submitQuizAttempt = function(lessonId, answers, score, maxScore) {
  const lessonProgress = this.lessons.find(l => l.lesson.toString() === lessonId.toString());
  
  if (lessonProgress) {
    const percentage = Math.round((score / maxScore) * 100);
    const attempt = {
      attemptNumber: lessonProgress.quizProgress.totalAttempts + 1,
      score,
      maxScore,
      percentage,
      answers,
      completedAt: new Date(),
      passed: percentage >= 70 // Default passing score
    };
    
    lessonProgress.quizProgress.attempts.push(attempt);
    lessonProgress.quizProgress.totalAttempts++;
    lessonProgress.quizProgress.bestScore = Math.max(
      lessonProgress.quizProgress.bestScore, 
      score
    );
    lessonProgress.quizProgress.bestPercentage = Math.max(
      lessonProgress.quizProgress.bestPercentage, 
      percentage
    );
    
    if (attempt.passed) {
      lessonProgress.quizProgress.passed = true;
      this.completeLesson(lessonId);
      
      // Award points based on performance
      if (percentage === 100) {
        this.points.breakdown.perfectScore += 20;
        this.points.total += 20;
      } else {
        this.points.breakdown.quizScore += Math.round(percentage / 10);
        this.points.total += Math.round(percentage / 10);
      }
    }
  }
  
  return this.save();
};

// Instance method to calculate AI insights
progressSchema.methods.generateAIInsights = function() {
  // This would typically call an AI service
  // For now, we'll do basic calculations
  
  const completedLessons = this.lessons.filter(l => l.completed);
  const averageTime = completedLessons.reduce((sum, lesson) => 
    sum + (lesson.timeSpent || 0), 0) / Math.max(completedLessons.length, 1);
  
  const averageQuizScore = this.lessons
    .filter(l => l.quizProgress && l.quizProgress.bestPercentage > 0)
    .reduce((sum, lesson) => sum + lesson.quizProgress.bestPercentage, 0) / 
    Math.max(this.lessons.filter(l => l.quizProgress && l.quizProgress.bestPercentage > 0).length, 1);
  
  // Update study stats
  this.studyStats.averageQuizScore = averageQuizScore || 0;
  this.studyStats.averageSessionTime = averageTime;
  
  // Basic engagement score calculation
  const engagementScore = Math.min(100, 
    (this.overallProgress * 0.4) + 
    (averageQuizScore * 0.3) + 
    (this.studyStats.studyStreak * 2) + 
    (this.lessons.filter(l => l.notes && l.notes.length > 0).length * 5)
  );
  
  // Update AI insights for lessons
  this.lessons.forEach(lesson => {
    if (!lesson.aiInsights) lesson.aiInsights = {};
    lesson.aiInsights.engagementScore = engagementScore;
  });
  
  return this.save();
};

// Static method to get progress statistics
progressSchema.statics.getProgressStats = async function(courseId) {
  const stats = await this.aggregate([
    { $match: { course: mongoose.Types.ObjectId(courseId) } },
    {
      $group: {
        _id: null,
        totalEnrollments: { $sum: 1 },
        completedCourses: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        averageProgress: { $avg: '$overallProgress' },
        averageTimeSpent: { $avg: '$studyStats.totalTimeSpent' },
        dropoutRate: {
          $sum: { $cond: [{ $eq: ['$status', 'dropped'] }, 1, 0] }
        }
      }
    }
  ]);
  
  const result = stats[0] || {
    totalEnrollments: 0,
    completedCourses: 0,
    averageProgress: 0,
    averageTimeSpent: 0,
    dropoutRate: 0
  };
  
  if (result.totalEnrollments > 0) {
    result.completionRate = (result.completedCourses / result.totalEnrollments) * 100;
    result.dropoutRate = (result.dropoutRate / result.totalEnrollments) * 100;
  }
  
  return result;
};

const Progress = mongoose.model('Progress', progressSchema);

export default Progress;
