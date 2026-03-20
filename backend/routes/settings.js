const router = require('express').Router();
const settingController = require('../controllers/settingController');
const authenticate = require('../middleware/auth');
const adminOnly = require('../middleware/admin');
const upload = require('../middleware/upload');

router.get('/', authenticate, settingController.getAll);
router.put('/', authenticate, adminOnly, settingController.update);
router.post('/logo', authenticate, adminOnly, upload.single('logo'), settingController.uploadLogo);

module.exports = router;
