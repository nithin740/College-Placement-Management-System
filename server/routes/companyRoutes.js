const express = require('express');
const {
  getCompanies,
  getMyCompanyProfile,
  updateMyCompanyProfile,
  getCompanyById,
  createCompany,
  updateCompany,
  toggleVerifyCompany,
  deleteCompany,
} = require('../controllers/companyController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.get('/profile/me', protect, authorize('RECRUITER'), getMyCompanyProfile);
router.put('/profile/me', protect, authorize('RECRUITER'), updateMyCompanyProfile);

router.get('/', getCompanies);
router.get('/:id', getCompanyById);
router.post('/', protect, authorize('ADMIN', 'RECRUITER'), createCompany);
router.put('/:id', protect, authorize('ADMIN', 'RECRUITER'), updateCompany);
router.put('/:id/verify', protect, authorize('ADMIN'), toggleVerifyCompany);
router.delete('/:id', protect, authorize('ADMIN'), deleteCompany);

module.exports = router;
