const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  title: String,
  description: String,
  videoUrl: String,
  duration: Number, // minutes
  order: Number,
  resources: [{ title: String, url: String }]
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['technology', 'healthcare', 'finance', 'business', 'life-skills', 'vocational', 'other'],
    required: true
  },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  instructorName: String,
  thumbnail: String,
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  lessons: [LessonSchema],
  totalDuration: Number, // minutes
  enrolledCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  tags: [String],
  isPublished: { type: Boolean, default: false },
  isFree: { type: Boolean, default: true },
  price: { type: Number, default: 0 },
  certificate: { type: Boolean, default: true },
  prerequisites: [String],
  // Enrollments
  enrollments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    enrolledAt: { type: Date, default: Date.now },
    completedLessons: [Number],
    progress: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    completedAt: Date,
    certificateIssued: { type: Boolean, default: false }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);