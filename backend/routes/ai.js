// backend/routes/ai.js
const express = require('express');
const router = express.Router();
const { generateRecipes, suggestSubstitutes, getDiseaseAdvice } = require('../controllers/aiController');
const authMiddleware = require('../middleware/auth');

router.post('/generate', authMiddleware, generateRecipes);
router.post('/substitute', authMiddleware, suggestSubstitutes);
router.get('/disease-advice/:disease', authMiddleware, getDiseaseAdvice);

module.exports = router;