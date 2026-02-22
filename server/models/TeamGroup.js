const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TeamGroup = sequelize.define('TeamGroup', {
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    uniqueCode: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    leadId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    tableName: 'team_groups',
    timestamps: true
});

module.exports = TeamGroup;
