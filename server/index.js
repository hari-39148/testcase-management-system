const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');
const authRoutes = require('./controllers/authController');
const compilerRoutes = require('./controllers/compilerController');
const automationRoutes = require('./routes/automationRoutes');
const whiteBoxRoutes = require('./routes/whiteBoxRoutes');
const teamController = require('./controllers/teamController');
const defectController = require('./controllers/defectController');
const path = require('path');
require('dotenv').config();

// Initialize Models
const User = require('./models/User');
const TestSuite = require('./models/TestSuite');
const WhiteBoxTestCase = require('./models/WhiteBoxTestCase');
const AutomationResult = require('./models/AutomationResult');
const TeamGroup = require('./models/TeamGroup');
const Defect = require('./models/Defect');

// Setup Associations
WhiteBoxTestCase.belongsTo(TestSuite, { foreignKey: 'suiteId' });
TestSuite.hasMany(WhiteBoxTestCase, { foreignKey: 'suiteId' });
WhiteBoxTestCase.belongsTo(User, { foreignKey: 'executedBy' });
User.hasMany(WhiteBoxTestCase, { foreignKey: 'executedBy' });

TeamGroup.belongsTo(User, { as: 'Lead', foreignKey: 'leadId' });
User.hasMany(TeamGroup, { foreignKey: 'leadId' });
User.belongsTo(TeamGroup, { foreignKey: 'groupId' });
TeamGroup.hasMany(User, { as: 'Members', foreignKey: 'groupId' });

Defect.belongsTo(WhiteBoxTestCase, { foreignKey: 'testCaseId' });
WhiteBoxTestCase.hasMany(Defect, { foreignKey: 'testCaseId' });
Defect.belongsTo(User, { as: 'Assignee', foreignKey: 'assignedTo' });
Defect.belongsTo(User, { as: 'Creator', foreignKey: 'createdBy' });
User.hasMany(Defect, { foreignKey: 'assignedTo' });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/screenshots', express.static(path.join(__dirname, 'screenshots')));
app.use('/reports', express.static(path.join(__dirname, 'reports')));

// Routes
app.post('/api/auth/register', authRoutes.register);
app.post('/api/auth/login', authRoutes.login);
app.get('/api/users', authRoutes.getAllUsers);

// Team & Group Routes
app.post('/api/teams/create', teamController.createGroup);
app.post('/api/teams/join', teamController.joinGroup);
app.get('/api/teams/:groupId/members', teamController.getGroupMembers);
app.get('/api/teams/testers/available', teamController.getAvailableTesters);
app.post('/api/teams/:groupId/add-tester', teamController.addTesterToGroup);

// Defect / Task Assignment Routes
app.post('/api/defects/assign', defectController.assignDefect);
app.get('/api/defects', defectController.getDefects);
app.put('/api/defects/:id/status', defectController.updateDefectStatus);

app.post('/api/compiler/run', compilerRoutes.runCode);
app.use('/api/automation', automationRoutes);
app.use('/api/whitebox', whiteBoxRoutes);

const PORT = process.env.PORT || 8080;

sequelize.sync({ alter: true }).then(() => {
    console.log('Database synced (with alter)');
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}).catch(err => {
    console.error('Unable to connect to the database:', err);
});
