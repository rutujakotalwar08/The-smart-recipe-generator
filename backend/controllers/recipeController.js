// backend/controllers/recipeController.js
exports.getAllRecipes = async (req, res) => {
    const db = req.db;
    const { page = 1, limit = 20, category, diet } = req.query;
    const offset = (page - 1) * limit;
    
    try {
        let query = `
            SELECT r.*, u.username,
            (SELECT AVG(rating) FROM reviews WHERE recipe_id = r.id) as avg_rating,
            (SELECT COUNT(*) FROM reviews WHERE recipe_id = r.id) as review_count
            FROM recipes r
            JOIN users u ON r.user_id = u.id
            WHERE 1=1
        `;
        const params = [];
        
        if (category) {
            query += ' AND r.category = ?';
            params.push(category);
        }
        if (diet) {
            query += ' AND r.diet_type = ?';
            params.push(diet);
        }
        
        query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);
        
        const [recipes] = await db.query(query, params);
        const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM recipes');
        
        res.json({
            success: true,
            recipes,
            pagination: { page: parseInt(page), limit: parseInt(limit), total }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getRecipeById = async (req, res) => {
    const db = req.db;
    const { id } = req.params;
    
    try {
        const [recipes] = await db.query(`
            SELECT r.*, u.username,
            (SELECT AVG(rating) FROM reviews WHERE recipe_id = r.id) as avg_rating,
            (SELECT COUNT(*) FROM reviews WHERE recipe_id = r.id) as review_count
            FROM recipes r
            JOIN users u ON r.user_id = u.id
            WHERE r.id = ?
        `, [id]);
        
        if (recipes.length === 0) {
            return res.status(404).json({ success: false, message: 'Recipe not found' });
        }
        
        const recipe = recipes[0];
        
        // Get ingredients with quantities
        const [ingredients] = await db.query(`
            SELECT i.name, i.category, ri.quantity, ri.unit,
            i.calories_per_100g, i.protein_per_100g, i.carbs_per_100g, i.fat_per_100g
            FROM recipe_ingredients ri
            JOIN ingredients i ON ri.ingredient_id = i.id
            WHERE ri.recipe_id = ?
        `, [id]);
        
        recipe.ingredients = ingredients;
        recipe.steps = JSON.parse(recipe.steps || '[]');
        recipe.disease_compatible = JSON.parse(recipe.disease_compatible || '[]');
        
        res.json({ success: true, recipe });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.searchRecipes = async (req, res) => {
    const db = req.db;
    const { q, diet, maxTime, maxCalories, disease } = req.query;
    
    try {
        let query = `
            SELECT DISTINCT r.*, 
            (SELECT AVG(rating) FROM reviews WHERE recipe_id = r.id) as avg_rating
            FROM recipes r
            LEFT JOIN recipe_ingredients ri ON r.id = ri.recipe_id
            LEFT JOIN ingredients i ON ri.ingredient_id = i.id
            WHERE 1=1
        `;
        const params = [];
        
        if (q) {
            query += ' AND (r.title LIKE ? OR r.description LIKE ? OR i.name LIKE ?)';
            const searchTerm = `%${q}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }
        
        if (diet) {
            query += ' AND r.diet_type = ?';
            params.push(diet);
        }
        
        if (maxTime) {
            query += ' AND r.cooking_time <= ?';
            params.push(parseInt(maxTime));
        }
        
        if (maxCalories) {
            query += ' AND r.calories <= ?';
            params.push(parseInt(maxCalories));
        }
        
        if (disease) {
            query += ' AND JSON_CONTAINS(r.disease_compatible, ?)';
            params.push(JSON.stringify(disease));
        }
        
        query += ' GROUP BY r.id ORDER BY r.created_at DESC LIMIT 50';
        
        const [recipes] = await db.query(query, params);
        res.json({ success: true, recipes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getTrendingRecipes = async (req, res) => {
    const db = req.db;
    try {
        const [recipes] = await db.query(`
            SELECT r.*, COUNT(f.user_id) as favorite_count,
            (SELECT AVG(rating) FROM reviews WHERE recipe_id = r.id) as avg_rating
            FROM recipes r
            LEFT JOIN favorites f ON r.id = f.recipe_id
            GROUP BY r.id
            ORDER BY favorite_count DESC, avg_rating DESC
            LIMIT 10
        `);
        res.json({ success: true, recipes });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getRecipesByDisease = async (req, res) => {
    const db = req.db;
    const { type } = req.params;
    
    try {
        const [recipes] = await db.query(
            'SELECT * FROM recipes WHERE JSON_CONTAINS(disease_compatible, ?) LIMIT 20',
            [JSON.stringify(type)]
        );
        res.json({ success: true, recipes });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.createRecipe = async (req, res) => {
    const db = req.db;
    const {
        title, description, cooking_time, difficulty, servings,
        calories, protein, carbs, fat, fiber, sugar, sodium,
        category, diet_type, disease_compatible, steps, ingredients
    } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    try {
        const [result] = await db.query(
            `INSERT INTO recipes (user_id, title, description, image_url, cooking_time, 
             difficulty, servings, calories, protein, carbs, fat, fiber, sugar, sodium,
             category, diet_type, disease_compatible, steps)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.userId, title, description, image_url, cooking_time, difficulty,
             servings, calories, protein, carbs, fat, fiber, sugar, sodium,
             category, diet_type, JSON.stringify(disease_compatible), JSON.stringify(steps)]
        );
        
        // Add ingredients to recipe
        if (ingredients && Array.isArray(ingredients)) {
            for (const ing of ingredients) {
                let [existing] = await db.query('SELECT id FROM ingredients WHERE name = ?', [ing.name]);
                let ingredientId;
                
                if (existing.length === 0) {
                    const [newIng] = await db.query(
                        'INSERT INTO ingredients (name, category) VALUES (?, ?)',
                        [ing.name, ing.category || 'Other']
                    );
                    ingredientId = newIng.insertId;
                } else {
                    ingredientId = existing[0].id;
                }
                
                await db.query(
                    'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)',
                    [result.insertId, ingredientId, ing.quantity, ing.unit]
                );
            }
        }
        
        res.status(201).json({ success: true, recipeId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.addReview = async (req, res) => {
    const db = req.db;
    const { id } = req.params;
    const { rating, comment } = req.body;
    
    try {
        await db.query(
            'INSERT INTO reviews (recipe_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
            [id, req.userId, rating, comment]
        );
        res.json({ success: true, message: 'Review added successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getReviews = async (req, res) => {
    const db = req.db;
    const { id } = req.params;
    
    try {
        const [reviews] = await db.query(`
            SELECT r.*, u.username, u.avatar
            FROM reviews r
            JOIN users u ON r.user_id = u.id
            WHERE r.recipe_id = ?
            ORDER BY r.created_at DESC
        `, [id]);
        res.json({ success: true, reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.toggleFavorite = async (req, res) => {
    const db = req.db;
    const { id } = req.params;
    
    try {
        const [existing] = await db.query(
            'SELECT * FROM favorites WHERE user_id = ? AND recipe_id = ?',
            [req.userId, id]
        );
        
        if (existing.length > 0) {
            await db.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [req.userId, id]);
            res.json({ success: true, favorited: false });
        } else {
            await db.query('INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)', [req.userId, id]);
            res.json({ success: true, favorited: true });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getFavorites = async (req, res) => {
    const db = req.db;
    try {
        const [recipes] = await db.query(`
            SELECT r.* FROM recipes r
            JOIN favorites f ON r.id = f.recipe_id
            WHERE f.user_id = ?
        `, [req.userId]);
        res.json({ success: true, recipes });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateRecipe = async (req, res) => {
    res.json({ success: true, message: 'Update endpoint' });
};

exports.deleteRecipe = async (req, res) => {
    const db = req.db;
    const { id } = req.params;
    
    try {
        await db.query('DELETE FROM recipes WHERE id = ? AND user_id = ?', [id, req.userId]);
        res.json({ success: true, message: 'Recipe deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};