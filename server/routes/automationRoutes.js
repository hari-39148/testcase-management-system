const express = require('express');
const router = express.Router();
const automationController = require('../controllers/automationController');
const auth = require('../middleware/auth');

router.post('/run', auth, automationController.runAutomation);
router.get('/results', auth, automationController.getResults);
router.get('/summary', auth, automationController.getSummary);

module.exports = router;
