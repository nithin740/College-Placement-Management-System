const express = require('express');
const {
  getStudents,
  getMyProfile,
  updateMyProfile,
  uploadResume,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStudentApplications,
  getStudentInterviews,
  getStudentNotifications,
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { uploadResume: uploadMiddleware } = require('../middleware/upload');

const router = express.Router();

// Student self routes
router.get('/profile/me', protect, authorize('STUDENT'), getMyProfile);
router.put('/profile/me', protect, authorize('STUDENT'), updateMyProfile);
router.post('/resume', protect, authorize('STUDENT'), uploadMiddleware.single('resume'), uploadResume);

// Admin / Recruiter routes
router.get('/', protect, authorize('ADMIN', 'RECRUITER'), getStudents);
router.get('/:id', protect, getStudentById);
router.put('/:id', protect, authorize('ADMIN'), updateStudent);
router.delete('/:id', protect, authorize('ADMIN'), deleteStudent);

// Student related logs
router.get('/:id/applications', protect, getStudentApplications);
router.get('/:id/interviews', protect, getStudentInterviews);
router.get('/:id/notifications', protect, getStudentNotifications);

module.exports = router;
