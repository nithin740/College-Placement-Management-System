const express = require('express');
const {
  applyForJob,
  getApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.post('/', protect, authorize('STUDENT'), applyForJob);
router.get('/', protect, getApplications);
router.get('/:id', protect, getApplicationById);
router.put('/:id/status', protect, authorize('ADMIN', 'RECRUITER'), updateApplicationStatus);
router.put('/:id/withdraw', protect, authorize('STUDENT'), withdrawApplication);
router.delete('/:id', protect, authorize('ADMIN'), deleteApplication);

module.exports = router;
