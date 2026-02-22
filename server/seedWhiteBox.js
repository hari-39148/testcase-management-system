const sequelize = require('./config/db');
const TestSuite = require('./models/TestSuite');
const WhiteBoxTestCase = require('./models/WhiteBoxTestCase');
const User = require('./models/User');

async function seed() {
    try {
        await sequelize.sync({ alter: true });
        console.log('DB Synced');

        const [admin] = await User.findOrCreate({
            where: { email: 'admin@tcm.com' },
            defaults: { username: 'Admin User', password: 'password', role: 'Admin' }
        });

        const [suite] = await TestSuite.findOrCreate({
            where: { suiteId: 'TS-005' },
            defaults: { name: 'White Box Testing', description: 'White box module testing', type: 'WhiteBox' }
        });

        const cases = [
            {
                testCaseId: 'WB-001',
                title: 'Verify Login Flow via hrtime profiling',
                moduleName: 'Login functionality',
                codeLogicCovered: 'Authentication logic paths',
                coverageType: 'Branch',
                input: { username: 'testuser', password: 'password123' },
                expectedOutput: '{"success":true,"token":"mock_jwt_token"}',
                status: 'Pending',
                executedBy: admin.id
            },
            {
                testCaseId: 'WB-002',
                title: 'Verify validation guard clauses',
                moduleName: 'Test Case creation',
                codeLogicCovered: 'Missing required fields validation',
                coverageType: 'Statement',
                input: {},
                expectedOutput: '{"success":false,"message":"Missing required fields"}',
                status: 'Pending',
                executedBy: admin.id
            },
            {
                testCaseId: 'WB-003',
                title: 'Suite missing name validation logic',
                moduleName: 'Suite creation',
                codeLogicCovered: 'Input sanitization logic check',
                coverageType: 'Condition',
                input: { description: 'Missing name' },
                expectedOutput: '{"success":false,"message":"Name is required"}',
                status: 'Pending',
                executedBy: admin.id
            }
        ];

        for (const tc of cases) {
            await WhiteBoxTestCase.findOrCreate({
                where: { testCaseId: tc.testCaseId },
                defaults: { ...tc, suiteId: suite.id }
            });
        }

        console.log('Seeded White Box data');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failure:', err);
        process.exit(1);
    }
}

seed();
