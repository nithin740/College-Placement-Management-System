const express = require('express');
const {
  getAdminDashboard,
  getStudentDashboard,
  getRecruiterDashboard,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.get('/admin', protect, authorize('ADMIN'), getAdminDashboard);
router.get('/student', protect, authorize('STUDENT'), getStudentDashboard);
router.get('/recruiter', protect, authorize('RECRUITER'), getRecruiterDashboard);

module.exports = router;
