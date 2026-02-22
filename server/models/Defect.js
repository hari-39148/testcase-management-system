const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Defect = sequelize.define('Defect', {
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Open', 'In Progress', 'Resolved'),
        defaultValue: 'Open'
    },
    testCaseId: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
            model: 'white_box_test_cases',
            key: 'id'
        }
    },
    assignedTo: {
        type: DataTypes.BIGINT,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    createdBy: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    tableName: 'defects',
    timestamps: true
});

module.exports = Defect;
