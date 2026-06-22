const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',     authorize('OWNER', 'ADMIN'), getAll);
router.get('/:id',  authorize('OWNER', 'ADMIN'), getById);
router.post('/',    authorize('OWNER', 'ADMIN'), create);
router.put('/:id',  authorize('OWNER', 'ADMIN'), update);
router.delete('/:id', authorize('OWNER'), remove);

module.exports = router;
