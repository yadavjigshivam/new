const router = require('express').Router();
const testimonialController = require('../controllers/testimonialController');
const authenticate = require('../middleware/auth');

// Public
router.get('/public', testimonialController.listPublic);

// Protected (admin)
router.get('/', authenticate, testimonialController.listAll);
router.get('/:id', authenticate, testimonialController.getById);
router.post('/', authenticate, testimonialController.create);
router.put('/:id', authenticate, testimonialController.update);
router.delete('/:id', authenticate, testimonialController.delete);

module.exports = router;
