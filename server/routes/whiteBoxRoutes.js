const express = require('express');
const router = express.Router();
const whiteBoxController = require('../controllers/whiteBoxController');

// Define routes
router.get('/', whiteBoxController.getAllTestCases);
router.get('/suite/details/:suiteId', whiteBoxController.getSuiteDetails);
router.get('/suite/:suiteId', whiteBoxController.getSuiteTestCases);
router.post('/execute', whiteBoxController.executeTest);
router.post('/compiler/execute', whiteBoxController.executeCompilerTest);
router.post('/create', whiteBoxController.createTestCase);

module.exports = router;
