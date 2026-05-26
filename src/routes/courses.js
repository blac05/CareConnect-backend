const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-courses', protect, ctrl.getMyCourses);
router.get('/', ctrl.getCourses);
router.post('/', protect, authorize('admin'), ctrl.createCourse);
router.get('/:id', ctrl.getCourse);
router.put('/:id', protect, authorize('admin'), ctrl.updateCourse);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteCourse);
router.post('/:id/enroll', protect, ctrl.enrollCourse);
router.put('/:id/progress', protect, ctrl.updateProgress);

module.exports = router;