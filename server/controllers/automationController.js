const AutomationResult = require('../models/AutomationResult');
const automationService = require('../services/automationService');

exports.runAutomation = async (req, res) => {
    try {
        const { testName, url, username, password, successCondition } = req.body;
        const executedBy = req.user.email || req.user.id; // From auth middleware

        // Validate role (Only Tester and Team Lead)
        if (req.user.role !== 'Tester' && req.user.role !== 'Team Lead') {
            return res.status(403).json({ error: 'Access denied. Only Testers and Team Leads can run automation.' });
        }

        // Run the test
        const result = await automationService.runLoginTest({
            testName,
            url,
            username,
            password,
            successCondition,
            executedBy
        });

        // Store result in DB
        const savedResult = await AutomationResult.create({
            testName,
            url,
            username,
            status: result.status,
            executionTime: result.executionTime,
            screenshotPath: result.screenshotPath,
            reportPath: result.reportPath,
            errorMessage: result.errorMessage,
            executedBy
        });

        res.json(savedResult);
    } catch (err) {
        console.error('Automation execution error:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getResults = async (req, res) => {
    try {
        const results = await AutomationResult.findAll({
            order: [['executedAt', 'DESC']]
        });
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSummary = async (req, res) => {
    try {
        const total = await AutomationResult.count();
        const passed = await AutomationResult.count({ where: { status: 'PASS' } });
        const failed = await AutomationResult.count({ where: { status: 'FAIL' } });

        const lastRun = await AutomationResult.findOne({
            order: [['executedAt', 'DESC']]
        });

        res.json({
            total,
            passed,
            failed,
            passPercentage: total > 0 ? (passed / total * 100).toFixed(2) : 0,
            lastRunDate: lastRun ? lastRun.executedAt : null
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
