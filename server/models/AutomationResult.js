const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const AutomationResult = sequelize.define('AutomationResult', {
    id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true
    },
    testName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    url: {
        type: DataTypes.STRING,
        allowNull: false
    },
    username: {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('PASS', 'FAIL'),
        allowNull: false
    },
    executionTime: {
        type: DataTypes.INTEGER, // in milliseconds
        allowNull: false
    },
    screenshotPath: {
        type: DataTypes.STRING,
        allowNull: true
    },
    reportPath: {
        type: DataTypes.STRING,
        allowNull: true
    },
    errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    executedBy: {
        type: DataTypes.STRING, // Store username or email
        allowNull: false
    },
    executedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'automation_results',
    timestamps: false
});

module.exports = AutomationResult;
