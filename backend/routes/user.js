// backend/routes/user.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.get('/profile', authMiddleware, async (req, res) => {
    const db = req.db;
    try {
        const [users] = await db.query('SELECT id, username, email, avatar, preferences FROM users WHERE id = ?', [req.userId]);
        res.json({ success: true, user: users[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.put('/profile', authMiddleware, async (req, res) => {
    const { username, preferences } = req.body;
    const db = req.db;
    try {
        await db.query('UPDATE users SET username = ?, preferences = ? WHERE id = ?', [username, JSON.stringify(preferences), req.userId]);
        res.json({ success: true, message: 'Profile updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;