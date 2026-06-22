const express = require('express');
const router = express.Router();
const { getDaily, getMonthly, getDashboard, exportDaily } = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/dashboard',      authorize('OWNER', 'ADMIN'), getDashboard);
router.get('/daily',          getDaily);
router.get('/monthly',        authorize('OWNER', 'ADMIN'), getMonthly);
router.get('/export/daily',   exportDaily);

module.exports = router;
