const router = require('express').Router();
const serviceController = require('../controllers/serviceController');
const authenticate = require('../middleware/auth');

// Public
router.get('/public', serviceController.listPublic);

// Protected (admin)
router.get('/', authenticate, serviceController.listAll);
router.get('/:id', authenticate, serviceController.getById);
router.post('/', authenticate, serviceController.create);
router.put('/:id', authenticate, serviceController.update);
router.delete('/:id', authenticate, serviceController.delete);

module.exports = router;
