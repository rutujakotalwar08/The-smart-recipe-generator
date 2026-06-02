// backend/routes/admin.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// Simple admin check middleware
const isAdmin = async (req, res, next) => {
    const db = req.db;
    const [users] = await db.query('SELECT username FROM users WHERE id = ?', [req.userId]);
    const isAdminUser = users[0]?.username === 'admin';
    if (!isAdminUser) {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    next();
};

router.get('/stats', authMiddleware, isAdmin, async (req, res) => {
    const db = req.db;
    try {
        const [[userCount]] = await db.query('SELECT COUNT(*) as total FROM users');
        const [[recipeCount]] = await db.query('SELECT COUNT(*) as total FROM recipes');
        const [[reviewCount]] = await db.query('SELECT COUNT(*) as total FROM reviews');
        const [topRecipes] = await db.query(`
            SELECT r.title, COUNT(f.user_id) as favorites 
            FROM recipes r 
            LEFT JOIN favorites f ON r.id = f.recipe_id 
            GROUP BY r.id 
            ORDER BY favorites DESC 
            LIMIT 5
        `);
        
        res.json({
            success: true,
            stats: {
                users: userCount.total,
                recipes: recipeCount.total,
                reviews: reviewCount.total,
                topRecipes
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;