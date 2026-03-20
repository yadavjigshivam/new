const router = require('express').Router();
const contactController = require('../controllers/contactController');
const authenticate = require('../middleware/auth');

// Public
router.post('/submit', contactController.submit);

// Protected (admin)
router.get('/', authenticate, contactController.list);
router.put('/:id/read', authenticate, contactController.markRead);
router.delete('/:id', authenticate, contactController.delete);

module.exports = router;
