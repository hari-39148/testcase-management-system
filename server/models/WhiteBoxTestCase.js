const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const WhiteBoxTestCase = sequelize.define('WhiteBoxTestCase', {
    id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true
    },
    testCaseId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    moduleName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    language: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'JavaScript'
    },
    sourceCode: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    codeLogicCovered: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    coverageType: {
        type: DataTypes.ENUM('Statement', 'Branch', 'Path', 'Condition'),
        allowNull: false
    },
    input: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    expectedOutput: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    actualOutput: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Pass', 'Fail', 'Pending'),
        defaultValue: 'Pending'
    },
    executionTime: {
        type: DataTypes.FLOAT, // Support precise timings
        allowNull: true
    },
    executedAt: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'white_box_test_cases',
    timestamps: true
});

module.exports = WhiteBoxTestCase;
