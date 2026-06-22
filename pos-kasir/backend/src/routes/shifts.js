const express = require('express');
const router = express.Router();
const { openShift, closeShift, getActiveShift, getAll, getById } = require('../controllers/shiftController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/active',  getActiveShift);
router.get('/',        authorize('OWNER', 'ADMIN'), getAll);
router.get('/:id',     getById);
router.post('/open',   openShift);
router.post('/close',  closeShift);

module.exports = router;
