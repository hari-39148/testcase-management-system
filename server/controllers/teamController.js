const TeamGroup = require('../models/TeamGroup');
const User = require('../models/User');
const crypto = require('crypto');

exports.createGroup = async (req, res) => {
    try {
        const { name, leadId } = req.body;
        // Generate a 6-character random join code
        const uniqueCode = crypto.randomBytes(3).toString('hex').toUpperCase();

        const group = await TeamGroup.create({ name, leadId, uniqueCode });
        // The lead should also join their own group
        await User.update({ groupId: group.id }, { where: { id: leadId } });

        res.status(201).json(group);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.joinGroup = async (req, res) => {
    try {
        const { uniqueCode, userId } = req.body;
        const group = await TeamGroup.findOne({ where: { uniqueCode } });

        if (!group) {
            return res.status(404).json({ error: 'Invalid group code' });
        }

        await User.update({ groupId: group.id }, { where: { id: userId } });
        res.json({ message: 'Successfully joined team group', groupId: group.id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getGroupMembers = async (req, res) => {
    try {
        const { groupId } = req.params;
        const members = await User.findAll({
            where: { groupId },
            attributes: ['id', 'username', 'email', 'role', 'createdAt']
        });
        res.json(members);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAvailableTesters = async (req, res) => {
    try {
        // Find testers who do not have a groupId
        const testers = await User.findAll({
            where: { role: 'Tester', groupId: null },
            attributes: ['id', 'username', 'email']
        });
        res.json(testers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.addTesterToGroup = async (req, res) => {
    try {
        const { userId, groupId } = req.body;
        await User.update({ groupId }, { where: { id: userId, role: 'Tester' } });
        res.json({ message: 'Tester added to group successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
