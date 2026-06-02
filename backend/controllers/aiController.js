// backend/controllers/aiController.js
// Smart AI Recipe Generator - Intelligent suggestions based on ingredients, diet, and health conditions

const ingredientDatabase = {
    'sugar': { substitutes: ['stevia', 'honey', 'maple syrup', 'coconut sugar'], harmfulFor: ['diabetes', 'weight gain'] },
    'white rice': { substitutes: ['brown rice', 'quinoa', 'cauliflower rice'], harmfulFor: ['diabetes'] },
    'milk': { substitutes: ['almond milk', 'oat milk', 'soy milk'], harmfulFor: ['lactose intolerance'] },
    'wheat flour': { substitutes: ['almond flour', 'coconut flour', 'oat flour'], harmfulFor: ['gluten intolerance'] },
    'butter': { substitutes: ['ghee', 'coconut oil', 'avocado'], harmfulFor: ['high cholesterol'] },
    'salt': { substitutes: ['herbs', 'spices', 'lemon juice', 'potassium salt'], harmfulFor: ['high blood pressure'] },
    'red meat': { substitutes: ['chicken breast', 'tofu', 'lentils', 'fish'], harmfulFor: ['heart disease', 'high cholesterol'] },
    'cheese': { substitutes: ['nutritional yeast', 'cashew cheese', 'tofu ricotta'], harmfulFor: ['high cholesterol'] }
};

const diseaseRecommendations = {
    'diabetes': {
        avoid: ['sugar', 'white rice', 'white bread', 'soda', 'juice', 'honey', 'maple syrup'],
        prefer: ['whole grains', 'leafy greens', 'lean protein', 'berries', 'nuts', 'avocado', 'cinnamon'],
        tips: ['Eat regular meals', 'Monitor carbohydrate intake', 'Choose low-glycemic foods']
    },
    'high blood pressure': {
        avoid: ['salt', 'processed foods', 'canned soups', 'pickles', 'sauces', 'cheese'],
        prefer: ['fresh herbs', 'garlic', 'onion', 'lemon', 'potassium-rich foods', 'leafy greens'],
        tips: ['Limit sodium to 1500mg daily', 'Eat more potassium-rich foods', 'Avoid canned vegetables']
    },
    'weight loss': {
        avoid: ['sugar', 'refined carbs', 'fried foods', 'processed snacks', 'sugary drinks'],
        prefer: ['lean protein', 'fiber-rich vegetables', 'whole grains', 'water-rich foods'],
        tips: ['Control portion sizes', 'Eat protein with every meal', 'Drink water before meals']
    },
    'heart disease': {
        avoid: ['saturated fats', 'trans fats', 'red meat', 'fried foods', 'excess sodium'],
        prefer: ['omega-3 rich fish', 'olive oil', 'nuts', 'berries', 'oats', 'legumes'],
        tips: ['Choose healthy fats', 'Eat more fiber', 'Limit cholesterol intake']
    },
    'pcos': {
        avoid: ['sugar', 'refined carbs', 'dairy', 'processed foods'],
        prefer: ['complex carbs', 'lean protein', 'anti-inflammatory foods', 'cinnamon'],
        tips: ['Balance blood sugar', 'Include protein at every meal', 'Choose low-glycemic carbs']
    }
};

exports.generateRecipes = async (req, res) => {
    const { ingredients, diet, disease, maxCalories, maxTime, fitnessGoal } = req.body;
    
    // Simulated AI recipe generation based on inputs
    const recipes = generateSmartRecipes(ingredients, diet, disease, maxCalories, fitnessGoal);
    
    res.json({
        success: true,
        recipes,
        message: `Generated ${recipes.length} recipes based on your preferences`
    });
};

function generateSmartRecipes(ingredients, diet, disease, maxCalories, fitnessGoal) {
    const recipes = [];
    
    // Base recipe templates that adapt to ingredients
    const templates = [
        {
            name: 'Healthy Power Bowl',
            baseIngredients: ['quinoa', 'chicken breast', 'broccoli', 'avocado'],
            instructions: ['Cook quinoa according to package', 'Grill chicken until done', 'Steam broccoli', 'Assemble bowl with all ingredients'],
            estimatedCalories: 450,
            cookingTime: 25,
            protein: 35,
            carbs: 40,
            fat: 18
        },
        {
            name: 'Garden Fresh Stir Fry',
            baseIngredients: ['tofu', 'bell peppers', 'broccoli', 'carrots'],
            instructions: ['Press and cube tofu', 'Stir fry vegetables', 'Add tofu and sauce', 'Serve over rice or quinoa'],
            estimatedCalories: 350,
            cookingTime: 20,
            protein: 20,
            carbs: 35,
            fat: 12
        },
        {
            name: 'Protein Rich Smoothie',
            baseIngredients: ['banana', 'spinach', 'protein powder', 'almond milk'],
            instructions: ['Blend all ingredients until smooth', 'Add ice if desired', 'Serve immediately'],
            estimatedCalories: 300,
            cookingTime: 5,
            protein: 30,
            carbs: 35,
            fat: 8
        }
    ];
    
    // Match user ingredients with templates
    for (const template of templates) {
        const matchedIngredients = template.baseIngredients.filter(ing => 
            ingredients.some(userIng => userIng.toLowerCase().includes(ing.toLowerCase()))
        );
        
        if (matchedIngredients.length > 0 || ingredients.length > 0) {
            recipes.push({
                ...template,
                matchedIngredients: matchedIngredients,
                suggestedAdditions: template.baseIngredients.filter(ing => !matchedIngredients.includes(ing)),
                compatibleWithDiet: diet ? checkDietCompatibility(template, diet) : true,
                compatibleWithDisease: disease ? !hasHarmfulIngredients(template, disease) : true
            });
        }
    }
    
    // Add custom generated recipes
    recipes.push({
        name: `Custom ${fitnessGoal || 'Healthy'} Meal`,
        baseIngredients: ingredients.slice(0, 5),
        instructions: ['Prepare all ingredients', 'Cook according to your preference', 'Season to taste', 'Serve warm'],
        estimatedCalories: maxCalories || 400,
        cookingTime: 15,
        protein: 25,
        carbs: 30,
        fat: 10,
        isCustomGenerated: true
    });
    
    return recipes;
}

function checkDietCompatibility(recipe, diet) {
    const dietRules = {
        'vegan': !recipe.baseIngredients.some(ing => ['chicken breast', 'tofu?contains?egg'].includes(ing)),
        'keto': recipe.carbs < 20,
        'high protein': recipe.protein > 30
    };
    return dietRules[diet] !== false;
}

function hasHarmfulIngredients(recipe, disease) {
    const harmful = diseaseRecommendations[disease]?.avoid || [];
    return recipe.baseIngredients.some(ing => 
        harmful.some(harm => ing.toLowerCase().includes(harm))
    );
}

exports.suggestSubstitutes = async (req, res) => {
    const { ingredient, diet, allergies, disease } = req.body;
    
    const substitutes = [];
    const ingredientKey = ingredient.toLowerCase();
    
    // Find substitute from database
    for (const [key, data] of Object.entries(ingredientDatabase)) {
        if (ingredientKey.includes(key) || key.includes(ingredientKey)) {
            for (const sub of data.substitutes) {
                let isCompatible = true;
                
                // Check against allergies
                if (allergies && allergies.split(',').some(a => sub.includes(a))) {
                    isCompatible = false;
                }
                
                // Check against disease
                if (disease && diseaseRecommendations[disease]?.avoid.some(a => sub.includes(a))) {
                    isCompatible = false;
                }
                
                if (isCompatible) {
                    substitutes.push({
                        name: sub,
                        compatible: true,
                        ratio: key === 'sugar' ? '1:0.75' : '1:1',
                        notes: getSubstituteNote(key, sub)
                    });
                }
            }
        }
    }
    
    // Add general substitutes if none found
    if (substitutes.length === 0) {
        substitutes.push({
            name: getGeneralSubstitute(ingredient),
            compatible: true,
            ratio: '1:1',
            notes: 'Try this alternative based on your preferences'
        });
    }
    
    res.json({
        success: true,
        originalIngredient: ingredient,
        substitutes: substitutes.slice(0, 5)
    });
};

function getSubstituteNote(original, substitute) {
    const notes = {
        'sugar': 'Natural sweetener with lower glycemic impact',
        'white rice': 'Higher fiber and nutrients',
        'milk': 'Dairy-free alternative',
        'butter': 'Heart-healthy fat source'
    };
    return notes[original] || 'Good alternative for your needs';
}

function getGeneralSubstitute(ingredient) {
    const substitutes = {
        'egg': 'mashed banana or flax egg',
        'flour': 'almond or oat flour',
        'cream': 'coconut cream',
        'cheese': 'nutritional yeast'
    };
    return substitutes[ingredient.toLowerCase()] || 'similar ingredient based on recipe context';
}

exports.getDiseaseAdvice = async (req, res) => {
    const { disease } = req.params;
    const advice = diseaseRecommendations[disease] || diseaseRecommendations['weight loss'];
    
    res.json({
        success: true,
        disease,
        recommendations: advice,
        sampleRecipes: getSampleRecipesForDisease(disease)
    });
};

function getSampleRecipesForDisease(disease) {
    const samples = {
        'diabetes': ['Quinoa Salad with Chickpeas', 'Grilled Salmon with Vegetables', 'Berry Chia Pudding'],
        'high blood pressure': ['Herb-Roasted Chicken', 'Mediterranean Bowl', 'Garlic and Lemon Fish'],
        'weight loss': ['Green Smoothie Bowl', 'Zucchini Noodles', 'Turkey Lettuce Wraps'],
        'heart disease': ['Oatmeal with Berries', 'Baked Salmon', 'Lentil Soup']
    };
    return samples[disease] || ['Custom healthy recipe for your needs'];
}