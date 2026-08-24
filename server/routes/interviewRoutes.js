const express = require('express');
const {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.post('/', protect, authorize('ADMIN', 'RECRUITER'), createInterview);
router.get('/', protect, getInterviews);
router.get('/:id', protect, getInterviewById);
router.put('/:id', protect, authorize('ADMIN', 'RECRUITER'), updateInterview);
router.delete('/:id', protect, authorize('ADMIN', 'RECRUITER'), deleteInterview);

module.exports = router;
