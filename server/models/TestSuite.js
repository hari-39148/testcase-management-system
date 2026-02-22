const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TestSuite = sequelize.define('TestSuite', {
    id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true
    },
    suiteId: {
        type: DataTypes.STRING, // e.g., 'TS-003'
        allowNull: false,
        unique: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    type: {
        type: DataTypes.STRING,
        defaultValue: 'Normal'
    }
}, {
    tableName: 'test_suites',
    timestamps: true
});

module.exports = TestSuite;
