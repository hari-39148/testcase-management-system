const User = require('../models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.register = async (req, res) => {
    console.log('Registration attempt:', req.body);
    try {
        const { username, email, password, role } = req.body;

        const existingUsername = await User.findOne({ where: { username } });
        if (existingUsername) {
            console.log('Registration failed: Username already taken');
            return res.status(400).json({ error: 'Username is already taken' });
        }

        const existingEmail = await User.findOne({ where: { email } });
        if (existingEmail) {
            console.log('Registration failed: Email already registered');
            return res.status(400).json({ error: 'Email is already registered' });
        }

        const user = await User.create({ username, email, password, role });
        console.log('User created:', user.toJSON());

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });

        res.status(201).json({ token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    console.log('Login attempt:', req.body);
    try {
        const { email, password, role } = req.body;
        const user = await User.findOne({ where: { email, role } });

        if (!user || !(await user.validPassword(password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, role: user.role, groupId: user.groupId }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });
        res.json({
            token, user: {
                id: user.id,
                name: user.username,
                email: user.email,
                role: user.role,
                groupId: user.groupId,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'email', 'role', 'createdAt']
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
