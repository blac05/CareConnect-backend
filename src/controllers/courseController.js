const Course = require('../models/Course');
const Notification = require('../models/Notification');
const { asyncHandler, paginate } = require('../middleware/helpers');

// @desc    Get all courses
// @route   GET /api/courses
exports.getCourses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, category, level, search, sort = '-enrolledCount' } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = { isPublished: true };
  if (category) query.category = category;
  if (level) query.level = level;
  if (search) query.$or = [
    { title: { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } },
    { tags: { $regex: search, $options: 'i' } }
  ];
  const [courses, total] = await Promise.all([
    Course.find(query).select('-enrollments -lessons.videoUrl').sort(sort).skip(skip).limit(parseInt(limit)),
    Course.countDocuments(query)
  ]);
  res.json({ success: true, count: courses.length, total, data: courses });
});

// @desc    Get single course
// @route   GET /api/courses/:id
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

  // Check if user is enrolled
  let userProgress = null;
  if (req.user) {
    const enrollment = course.enrollments.find(e => e.user.toString() === req.user._id.toString());
    if (enrollment) userProgress = enrollment;
  }
  res.json({ success: true, data: course, userProgress });
});

// @desc    Enroll in course
// @route   POST /api/courses/:id/enroll
exports.enrollCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

  const alreadyEnrolled = course.enrollments.some(e => e.user.toString() === req.user._id.toString());
  if (alreadyEnrolled) return res.status(400).json({ success: false, message: 'Already enrolled' });

  course.enrollments.push({ user: req.user._id });
  course.enrolledCount += 1;
  await course.save();
  res.json({ success: true, message: 'Enrolled successfully' });
});

// @desc    Update lesson progress
// @route   PUT /api/courses/:id/progress
exports.updateProgress = asyncHandler(async (req, res) => {
  const { lessonIndex } = req.body;
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

  const enrollment = course.enrollments.find(e => e.user.toString() === req.user._id.toString());
  if (!enrollment) return res.status(400).json({ success: false, message: 'Not enrolled' });

  if (!enrollment.completedLessons.includes(lessonIndex)) {
    enrollment.completedLessons.push(lessonIndex);
  }
  enrollment.progress = Math.round((enrollment.completedLessons.length / course.lessons.length) * 100);

  if (enrollment.progress === 100 && !enrollment.completed) {
    enrollment.completed = true;
    enrollment.completedAt = new Date();
    if (course.certificate) {
      enrollment.certificateIssued = true;
      await Notification.create({
        user: req.user._id,
        title: 'Course Completed! 🎉',
        message: `Congratulations! You've completed "${course.title}" and earned your certificate.`,
        type: 'course'
      });
    }
  }
  await course.save();
  res.json({ success: true, data: { progress: enrollment.progress, completed: enrollment.completed } });
});

// @desc    Create course (admin)
// @route   POST /api/courses
exports.createCourse = asyncHandler(async (req, res) => {
  req.body.instructor = req.user._id;
  req.body.instructorName = req.user.name;
  const course = await Course.create(req.body);
  res.status(201).json({ success: true, data: course });
});

// @desc    Update course (admin)
// @route   PUT /api/courses/:id
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
  res.json({ success: true, data: course });
});

// @desc    Delete course (admin)
// @route   DELETE /api/courses/:id
exports.deleteCourse = asyncHandler(async (req, res) => {
  await Course.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Course deleted' });
});

// @desc    Get user enrolled courses
// @route   GET /api/courses/my-courses
exports.getMyCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ 'enrollments.user': req.user._id }).select('-lessons.videoUrl');
  const withProgress = courses.map(c => {
    const enrollment = c.enrollments.find(e => e.user.toString() === req.user._id.toString());
    return { ...c.toObject(), userProgress: enrollment };
  });
  res.json({ success: true, data: withProgress });
});