const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, hardDelete } = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',              getAll);
router.get('/:id',           getById);
router.post('/',             authorize('OWNER', 'ADMIN'), create);
router.put('/:id',           authorize('OWNER', 'ADMIN'), update);
router.patch('/:id/toggle',  authorize('OWNER', 'ADMIN'), (req, res, next) => {
  req.body.active = req.body.active;
  update(req, res, next);
});
router.delete('/:id',        authorize('OWNER', 'ADMIN'), remove);
router.delete('/:id/hard',   authorize('OWNER'), hardDelete);

module.exports = router;
