const router = require('express').Router();
const portfolioController = require('../controllers/portfolioController');
const authenticate = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public
router.get('/public', portfolioController.listPublic);

// Protected (admin)
router.get('/', authenticate, portfolioController.listAll);
router.get('/:id', authenticate, portfolioController.getById);
router.post('/', authenticate, upload.single('image'), portfolioController.create);
router.put('/:id', authenticate, upload.single('image'), portfolioController.update);
router.delete('/:id', authenticate, portfolioController.delete);

module.exports = router;
