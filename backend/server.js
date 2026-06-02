const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Database connection pool
let pool;
(async () => {
    pool = await mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'recipe_generator',
        waitForConnections: true,
        connectionLimit: 10,
    });
    console.log('✅ Database connected');
})();

// Middleware to attach db pool to request
app.use((req, res, next) => {
    req.db = pool;
    next();
});

// JWT auth middleware
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.userId = decoded.userId;
        next();
    } catch (err) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

// ========== AUTH ==========
app.post('/api/auth/register', async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields required' });
    }
    try {
        const hashed = await bcrypt.hash(password, 10);
        const [result] = await req.db.query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashed]
        );
        const token = jwt.sign({ userId: result.insertId }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ success: true, token, user: { id: result.insertId, username, email } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
    try {
        const [users] = await req.db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials' });
        const valid = await bcrypt.compare(password, users[0].password_hash);
        if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' });
        const token = jwt.sign({ userId: users[0].id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ success: true, token, user: { id: users[0].id, username: users[0].username, email: users[0].email } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
});

app.get('/api/auth/me', authenticate, async (req, res) => {
    const [users] = await req.db.query('SELECT id, username, email FROM users WHERE id = ?', [req.userId]);
    if (!users.length) return res.status(404).json({ success: false });
    res.json({ success: true, user: users[0] });
});

// ========== RECIPES ==========
// Get all recipes (including user‑added)
app.get('/api/recipes', async (req, res) => {
    try {
        const [recipes] = await req.db.query(`
            SELECT r.*, 
                   (SELECT AVG(rating) FROM reviews WHERE recipe_id = r.id) as avg_rating,
                   (SELECT COUNT(*) FROM reviews WHERE recipe_id = r.id) as review_count
            FROM recipes r
            ORDER BY r.created_at DESC
        `);
        // Parse JSON fields
        recipes.forEach(r => {
            if (r.ingredients) r.ingredients = JSON.parse(r.ingredients);
            if (r.steps) r.steps = JSON.parse(r.steps);
        });
        res.json({ success: true, recipes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error fetching recipes' });
    }
});

// Get single recipe by ID
app.get('/api/recipes/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const [recipes] = await req.db.query(`
            SELECT r.*, 
                   (SELECT AVG(rating) FROM reviews WHERE recipe_id = r.id) as avg_rating,
                   (SELECT COUNT(*) FROM reviews WHERE recipe_id = r.id) as review_count
            FROM recipes r WHERE r.id = ?
        `, [id]);
        if (!recipes.length) return res.status(404).json({ success: false, message: 'Recipe not found' });
        const recipe = recipes[0];
        recipe.ingredients = JSON.parse(recipe.ingredients || '[]');
        recipe.steps = JSON.parse(recipe.steps || '[]');
        recipe.disease_compatible = JSON.parse(recipe.disease_compatible || '[]');
        // Get reviews
        const [reviews] = await req.db.query(`
            SELECT r.*, u.username FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.recipe_id = ? ORDER BY r.created_at DESC
        `, [id]);
        recipe.reviews = reviews;
        res.json({ success: true, recipe });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error fetching recipe' });
    }
});

// Add new recipe (user‑submitted)
app.post('/api/recipes', authenticate, async (req, res) => {
    const { title, description, cooking_time, difficulty, servings, calories, protein, carbs, fat, fiber, sugar, sodium, category, diet_type, disease_compatible, steps, ingredients } = req.body;
    if (!title || !cooking_time) {
        return res.status(400).json({ success: false, message: 'Title and cooking time required' });
    }
    try {
        const [result] = await req.db.query(`
            INSERT INTO recipes (user_id, title, description, cooking_time, difficulty, servings, calories, protein, carbs, fat, fiber, sugar, sodium, category, diet_type, disease_compatible, steps, ingredients)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            req.userId, title, description || '', cooking_time, difficulty || 'Easy', servings || 2,
            calories || null, protein || null, carbs || null, fat || null, fiber || null, sugar || null, sodium || null,
            category || null, diet_type || 'regular', JSON.stringify(disease_compatible || []), JSON.stringify(steps || []), JSON.stringify(ingredients || [])
        ]);
        res.status(201).json({ success: true, recipeId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error saving recipe' });
    }
});

// ========== FAVORITES ==========
app.get('/api/recipes/favorites', authenticate, async (req, res) => {
    try {
        const [favorites] = await req.db.query(`
            SELECT r.* FROM recipes r
            JOIN favorites f ON r.id = f.recipe_id
            WHERE f.user_id = ?
        `, [req.userId]);
        favorites.forEach(r => {
            if (r.ingredients) r.ingredients = JSON.parse(r.ingredients);
            if (r.steps) r.steps = JSON.parse(r.steps);
        });
        res.json({ success: true, recipes: favorites });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error fetching favorites' });
    }
});

app.post('/api/recipes/:id/favorite', authenticate, async (req, res) => {
    const recipeId = req.params.id;
    try {
        // Check if already favorited
        const [existing] = await req.db.query('SELECT * FROM favorites WHERE user_id = ? AND recipe_id = ?', [req.userId, recipeId]);
        if (existing.length) {
            await req.db.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [req.userId, recipeId]);
            res.json({ success: true, favorited: false });
        } else {
            await req.db.query('INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)', [req.userId, recipeId]);
            res.json({ success: true, favorited: true });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error toggling favorite' });
    }
});

// ========== DISEASE‑BASED RECIPES ==========
app.get('/api/recipes/disease/:type', async (req, res) => {
    const disease = req.params.type;
    try {
        const [recipes] = await req.db.query(
            'SELECT * FROM recipes WHERE JSON_CONTAINS(disease_compatible, ?)',
            [JSON.stringify(disease)]
        );
        recipes.forEach(r => {
            r.ingredients = JSON.parse(r.ingredients || '[]');
            r.steps = JSON.parse(r.steps || '[]');
        });
        res.json({ success: true, recipes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error fetching disease recipes' });
    }
});

// ========== SEARCH ==========
app.get('/api/recipes/search', async (req, res) => {
    const { q, diet, maxTime, maxCalories } = req.query;
    let sql = 'SELECT * FROM recipes WHERE 1=1';
    const params = [];
    if (q) {
        sql += ' AND (title LIKE ? OR description LIKE ?)';
        params.push(`%${q}%`, `%${q}%`);
    }
    if (diet) {
        sql += ' AND diet_type = ?';
        params.push(diet);
    }
    if (maxTime) {
        sql += ' AND cooking_time <= ?';
        params.push(parseInt(maxTime));
    }
    if (maxCalories) {
        sql += ' AND calories <= ?';
        params.push(parseInt(maxCalories));
    }
    try {
        const [recipes] = await req.db.query(sql, params);
        recipes.forEach(r => {
            r.ingredients = JSON.parse(r.ingredients || '[]');
            r.steps = JSON.parse(r.steps || '[]');
        });
        res.json({ success: true, recipes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Search error' });
    }
});

// ========== AI & SUBSTITUTIONS (mock, but extendable) ==========
app.post('/api/ai/generate', (req, res) => {
    // Keep simple mock for now
    res.json({ success: true, recipes: [] });
});
app.post('/api/ai/substitute', (req, res) => {
    res.json({ success: true, substitutes: [] });
});

// ========== YOUTUBE (mock) ==========
app.get('/api/youtube/search', (req, res) => {
    res.json({ success: true, videos: [] });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));