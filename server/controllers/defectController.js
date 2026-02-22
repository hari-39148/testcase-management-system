const Defect = require('../models/Defect');
const User = require('../models/User');
const WhiteBoxTestCase = require('../models/WhiteBoxTestCase');

exports.assignDefect = async (req, res) => {
    try {
        const { title, description, testCaseId, assignedTo, createdBy } = req.body;
        const defect = await Defect.create({
            title, description, testCaseId, assignedTo, createdBy, status: 'Open'
        });
        res.status(201).json(defect);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getDefects = async (req, res) => {
    try {
        // Can filter by assignedTo or createdBy depending on query params
        const { assignedTo, createdBy } = req.query;
        let whereClause = {};
        if (assignedTo) whereClause.assignedTo = assignedTo;
        if (createdBy) whereClause.createdBy = createdBy;

        const defects = await Defect.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'Assignee', attributes: ['id', 'username'] },
                { model: User, as: 'Creator', attributes: ['id', 'username'] },
                { model: WhiteBoxTestCase, attributes: ['id', 'title', 'status'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(defects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateDefectStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const defect = await Defect.findByPk(id);
        if (!defect) return res.status(404).json({ error: 'Defect not found' });

        defect.status = status;
        await defect.save();
        res.json(defect);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
