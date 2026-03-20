const router = require('express').Router();
const clientController = require('../controllers/clientController');
const authenticate = require('../middleware/auth');

router.get('/', authenticate, clientController.list);
router.get('/:id', authenticate, clientController.getById);
router.post('/add', authenticate, clientController.create);
router.put('/:id', authenticate, clientController.update);
router.delete('/:id', authenticate, clientController.delete);

module.exports = router;
