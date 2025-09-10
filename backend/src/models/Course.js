import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  // Basic Course Information
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [200, 'Course title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    trim: true,
    maxlength: [2000, 'Course description cannot exceed 2000 characters']
  },
  shortDescription: {
    type: String,
    required: [true, 'Short description is required'],
    trim: true,
    maxlength: [300, 'Short description cannot exceed 300 characters']
  },
  
  // Course Media
  thumbnail: {
    type: String,
    default: null
  },
  trailer: {
    type: String,
    default: null // Video URL for course trailer
  },
  
  // Course Metadata
  category: {
    type: String,
    required: [true, 'Course category is required'],
    enum: [
      'programming',
      'design',
      'business',
      'marketing',
      'photography',
      'music',
      'fitness',
      'cooking',
      'language',
      'science',
      'mathematics',
      'art',
      'other'
    ]
  },
  subcategory: {
    type: String,
    default: null
  },
  tags: [String],
  language: {
    type: String,
    default: 'en',
    required: true
  },
  
  // Instructor Information
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Course instructor is required']
  },
  coInstructors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Course Structure
  totalLessons: {
    type: Number,
    default: 0
  },
  estimatedDuration: {
    type: Number, // in hours
    required: [true, 'Estimated duration is required']
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: [true, 'Difficulty level is required']
  },
  
  // Learning Objectives and Prerequisites
  learningObjectives: [{
    type: String,
    required: true
  }],
  prerequisites: [String],
  targetAudience: [String],
  
  // Pricing and Access
  price: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD'
  },
  discountPrice: {
    type: Number,
    default: null
  },
  isFree: {
    type: Boolean,
    default: false
  },
  accessType: {
    type: String,
    enum: ['free', 'paid', 'subscription'],
    default: 'free'
  },
  
  // Course Status and Visibility
  status: {
    type: String,
    enum: ['draft', 'review', 'published', 'archived'],
    default: 'draft'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: Date,
  
  // Enrollment and Ratings
  totalEnrollments: {
    type: Number,
    default: 0
  },
  totalCompletions: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  ratingsBreakdown: {
    fiveStar: { type: Number, default: 0 },
    fourStar: { type: Number, default: 0 },
    threeStar: { type: Number, default: 0 },
    twoStar: { type: Number, default: 0 },
    oneStar: { type: Number, default: 0 }
  },
  
  // AI-Enhanced Features
  aiGenerated: {
    summary: String,
    keywords: [String],
    estimatedReadingTime: Number, // in minutes
    conceptsMap: [{
      concept: String,
      difficulty: Number, // 1-10 scale
      dependencies: [String]
    }]
  },
  
  // Course Analytics
  analytics: {
    views: { type: Number, default: 0 },
    uniqueViews: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    averageTimeSpent: { type: Number, default: 0 }, // in minutes
    dropOffPoints: [{
      lessonId: mongoose.Schema.Types.ObjectId,
      dropOffRate: Number
    }]
  },
  
  // Certificate Information
  certificate: {
    enabled: { type: Boolean, default: false },
    template: String,
    passingScore: { type: Number, default: 70 },
    skills: [String]
  },
  
  // Course Settings
  settings: {
    allowDownloads: { type: Boolean, default: false },
    allowComments: { type: Boolean, default: true },
    allowRatings: { type: Boolean, default: true },
    autoStart: { type: Boolean, default: false },
    showProgress: { type: Boolean, default: true },
    requireSequentialProgress: { type: Boolean, default: false }
  },
  
  // Course Resources
  resources: [{
    title: String,
    description: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number
  }],
  
  // Course Announcements
  announcements: [{
    title: String,
    content: String,
    createdAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
  }],
  
  // SEO and Marketing
  seo: {
    metaTitle: String,
    metaDescription: String,
    slug: { 
      type: String, 
      unique: true,
      sparse: true // allows null values to not be unique
    }
  },
  
  // Course Expiry
  expiryDate: Date,
  
  // Featured Course
  isFeatured: {
    type: Boolean,
    default: false
  },
  featuredUntil: Date
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
courseSchema.index({ instructor: 1 });
courseSchema.index({ category: 1 });
courseSchema.index({ status: 1, isPublished: 1 });
courseSchema.index({ title: 'text', description: 'text' });
courseSchema.index({ averageRating: -1 });
courseSchema.index({ totalEnrollments: -1 });
courseSchema.index({ createdAt: -1 });
courseSchema.index({ 'seo.slug': 1 });
courseSchema.index({ tags: 1 });

// Virtual for lessons
courseSchema.virtual('lessons', {
  ref: 'Lesson',
  localField: '_id',
  foreignField: 'course'
});

// Virtual for reviews
courseSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'course'
});

// Virtual for enrollments
courseSchema.virtual('enrollments', {
  ref: 'Progress',
  localField: '_id',
  foreignField: 'course'
});

// Virtual for completion rate percentage
courseSchema.virtual('completionRatePercentage').get(function() {
  if (this.totalEnrollments === 0) return 0;
  return Math.round((this.totalCompletions / this.totalEnrollments) * 100);
});

// Virtual for discount percentage
courseSchema.virtual('discountPercentage').get(function() {
  if (!this.discountPrice || this.price === 0) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

// Virtual for effective price
courseSchema.virtual('effectivePrice').get(function() {
  return this.discountPrice || this.price;
});

// Pre-save middleware to generate slug
courseSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.seo.slug) {
    this.seo.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

// Pre-save middleware to set published date
courseSchema.pre('save', function(next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Instance method to add rating
courseSchema.methods.addRating = function(rating) {
  const ratingValue = Math.max(1, Math.min(5, Math.round(rating)));
  
  // Update ratings breakdown
  switch (ratingValue) {
    case 5: this.ratingsBreakdown.fiveStar++; break;
    case 4: this.ratingsBreakdown.fourStar++; break;
    case 3: this.ratingsBreakdown.threeStar++; break;
    case 2: this.ratingsBreakdown.twoStar++; break;
    case 1: this.ratingsBreakdown.oneStar++; break;
  }
  
  // Update total ratings and average
  this.totalRatings++;
  const totalPoints = 
    (this.ratingsBreakdown.fiveStar * 5) +
    (this.ratingsBreakdown.fourStar * 4) +
    (this.ratingsBreakdown.threeStar * 3) +
    (this.ratingsBreakdown.twoStar * 2) +
    (this.ratingsBreakdown.oneStar * 1);
  
  this.averageRating = Number((totalPoints / this.totalRatings).toFixed(2));
  
  return this.save();
};

// Instance method to increment enrollment
courseSchema.methods.incrementEnrollment = function() {
  this.totalEnrollments++;
  return this.save();
};

// Instance method to increment completion
courseSchema.methods.incrementCompletion = function() {
  this.totalCompletions++;
  this.analytics.completionRate = 
    this.totalEnrollments > 0 ? (this.totalCompletions / this.totalEnrollments) * 100 : 0;
  return this.save();
};

// Static method to find published courses
courseSchema.statics.findPublished = function() {
  return this.find({ 
    status: 'published', 
    isPublished: true 
  }).populate('instructor', 'firstName lastName avatar bio');
};

// Static method to get course statistics
courseSchema.statics.getCourseStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalCourses: { $sum: 1 },
        publishedCourses: {
          $sum: { $cond: [{ $eq: ['$isPublished', true] }, 1, 0] }
        },
        draftCourses: {
          $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] }
        },
        totalEnrollments: { $sum: '$totalEnrollments' },
        averageRating: { $avg: '$averageRating' },
        freeCourses: {
          $sum: { $cond: [{ $eq: ['$isFree', true] }, 1, 0] }
        },
        paidCourses: {
          $sum: { $cond: [{ $eq: ['$isFree', false] }, 1, 0] }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalCourses: 0,
    publishedCourses: 0,
    draftCourses: 0,
    totalEnrollments: 0,
    averageRating: 0,
    freeCourses: 0,
    paidCourses: 0
  };
};

// Static method for course search with filters
courseSchema.statics.searchCourses = function(searchParams) {
  const {
    query,
    category,
    difficulty,
    price,
    rating,
    duration,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    limit = 20,
    skip = 0
  } = searchParams;
  
  let filter = { isPublished: true, status: 'published' };
  
  // Text search
  if (query) {
    filter.$text = { $search: query };
  }
  
  // Category filter
  if (category && category !== 'all') {
    filter.category = category;
  }
  
  // Difficulty filter
  if (difficulty && difficulty !== 'all') {
    filter.difficulty = difficulty;
  }
  
  // Price filter
  if (price) {
    switch (price) {
      case 'free':
        filter.isFree = true;
        break;
      case 'paid':
        filter.isFree = false;
        break;
      case 'under_50':
        filter.effectivePrice = { $lt: 50 };
        break;
      case 'under_100':
        filter.effectivePrice = { $lt: 100 };
        break;
    }
  }
  
  // Rating filter
  if (rating) {
    filter.averageRating = { $gte: parseFloat(rating) };
  }
  
  // Duration filter (in hours)
  if (duration) {
    switch (duration) {
      case 'short':
        filter.estimatedDuration = { $lt: 3 };
        break;
      case 'medium':
        filter.estimatedDuration = { $gte: 3, $lt: 10 };
        break;
      case 'long':
        filter.estimatedDuration = { $gte: 10 };
        break;
    }
  }
  
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
  
  return this.find(filter)
    .sort(sortOptions)
    .limit(parseInt(limit))
    .skip(parseInt(skip))
    .populate('instructor', 'firstName lastName avatar bio')
    .select('-__v');
};

const Course = mongoose.model('Course', courseSchema);

export default Course;
