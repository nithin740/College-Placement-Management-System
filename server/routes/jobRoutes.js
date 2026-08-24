const express = require('express');
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getEligibleStudents,
} = require('../controllers/jobController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

// Optional authentication middleware for listing jobs so students get eligibility checks
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);
router.get('/:id/eligible-students', protect, authorize('ADMIN', 'RECRUITER'), getEligibleStudents);

router.post('/', protect, authorize('ADMIN', 'RECRUITER'), createJob);
router.put('/:id', protect, authorize('ADMIN', 'RECRUITER'), updateJob);
router.delete('/:id', protect, authorize('ADMIN', 'RECRUITER'), deleteJob);

module.exports = router;
