// backend/routes/recipes.js
const express = require('express');
const router = express.Router();
const { 
    getAllRecipes, 
    getRecipeById, 
    createRecipe, 
    updateRecipe, 
    deleteRecipe,
    searchRecipes,
    getTrendingRecipes,
    getRecipesByDisease,
    addReview,
    getReviews,
    toggleFavorite,
    getFavorites
} = require('../controllers/recipeController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getAllRecipes);
router.get('/trending', getTrendingRecipes);
router.get('/search', searchRecipes);
router.get('/disease/:type', getRecipesByDisease);
router.get('/favorites', authMiddleware, getFavorites);
router.get('/:id', getRecipeById);
router.post('/', authMiddleware, upload.single('image'), createRecipe);
router.put('/:id', authMiddleware, updateRecipe);
router.delete('/:id', authMiddleware, deleteRecipe);
router.post('/:id/review', authMiddleware, addReview);
router.get('/:id/reviews', getReviews);
router.post('/:id/favorite', authMiddleware, toggleFavorite);

module.exports = router;