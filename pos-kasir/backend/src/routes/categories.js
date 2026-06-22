const express = require('express');
const router = express.Router();
const { getAll, create, update, remove } = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',     getAll);
router.post('/',    authorize('OWNER', 'ADMIN'), create);
router.put('/:id',  authorize('OWNER', 'ADMIN'), update);
router.delete('/:id', authorize('OWNER', 'ADMIN'), remove);

module.exports = router;
