const express = require('express');
const router = express.Router();
const { create, getAll, getById, cancel } = require('../controllers/transactionController');
const { authenticate, authorize } = require('../middleware/auth');
const auditController = require('../controllers/auditController');

router.use(authenticate);

router.get('/',      getAll);
router.get('/audit', authorize('OWNER', 'ADMIN'), auditController.getAll);
router.get('/:id',   getById);
router.post('/',     create);
router.post('/:id/cancel', cancel);

module.exports = router;
