const express = require('express');
const { getPlacementReports } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.get('/overview', protect, authorize('ADMIN'), getPlacementReports);

module.exports = router;
