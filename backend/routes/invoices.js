const router = require('express').Router();
const invoiceController = require('../controllers/invoiceController');
const authenticate = require('../middleware/auth');

router.get('/', authenticate, invoiceController.list);
router.get('/stats/monthly', authenticate, invoiceController.monthlyStats);
router.get('/:id', authenticate, invoiceController.getById);
router.post('/create', authenticate, invoiceController.create);
router.put('/:id', authenticate, invoiceController.update);
router.delete('/:id', authenticate, invoiceController.delete);
router.get('/:id/pdf', authenticate, invoiceController.getPDF);
router.post('/:id/status', authenticate, invoiceController.changeStatus);

module.exports = router;
