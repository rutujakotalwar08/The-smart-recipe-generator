// frontend/js/app.js
// API Configuration
const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let authToken = localStorage.getItem('token');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initEventListeners();
    checkAuth();
    loadPage('home');
});

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#themeToggle i');
    if (icon) {
        icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

// Authentication
async function checkAuth() {
    if (authToken) {
        try {
            const response = await fetch(`${API_URL}/auth/me`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const data = await response.json();
            if (data.success) {
                currentUser = data.user;
                showUserMenu();
            } else {
                logout();
            }
        } catch (error) {
            logout();
        }
    }
}

function showUserMenu() {
    document.getElementById('authButtons').style.display = 'none';
    document.getElementById('userMenu').style.display = 'block';
    document.getElementById('userName').textContent = currentUser?.username || 'User';
}

function logout() {
    localStorage.removeItem('token');
    authToken = null;
    currentUser = null;
    document.getElementById('authButtons').style.display = 'flex';
    document.getElementById('userMenu').style.display = 'none';
    showToast('Logged out successfully', 'success');
}

async function login(email, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (data.success) {
            authToken = data.token;
            localStorage.setItem('token', authToken);
            currentUser = data.user;
            showUserMenu();
            closeModals();
            showToast('Login successful!', 'success');
            loadPage('home');
        } else {
            showToast(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

async function signup(username, email, password) {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await response.json();
        if (data.success) {
            authToken = data.token;
            localStorage.setItem('token', authToken);
            currentUser = data.user;
            showUserMenu();
            closeModals();
            showToast('Account created successfully!', 'success');
            loadPage('home');
        } else {
            showToast(data.message || 'Signup failed', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

// Page Loading
async function loadPage(page) {
    const content = document.getElementById('pageContent');
    
    switch(page) {
        case 'home':
            await loadHomePage(content);
            break;
        case 'search':
            await loadSearchPage(content);
            break;
        case 'ai-generator':
            await loadAIGeneratorPage(content);
            break;
        case 'add-recipe':
            await loadAddRecipePage(content);
            break;
        case 'favorites':
            await loadFavoritesPage(content);
            break;
        default:
            await loadHomePage(content);
    }
}

async function loadHomePage(container) {
    container.innerHTML = `
        <section class="hero">
            <div class="hero-content">
                <h1>Discover Delicious Recipes<br>Powered by AI</h1>
                <p>Generate personalized recipes based on your ingredients, diet, and health goals</p>
                <div class="search-bar-container">
                    <input type="text" id="homeSearch" class="search-input" placeholder="Search for recipes...">
                    <button class="btn-primary" onclick="searchRecipes()">Search</button>
                </div>
            </div>
        </section>
        
        <section class="categories">
            <h2 style="text-align: center; margin-bottom: 2rem;">Browse by Category</h2>
            <div class="categories-grid" id="categoriesGrid"></div>
        </section>
        
        <section class="trending">
            <h2 style="text-align: center; margin-bottom: 2rem;">🔥 Trending Recipes</h2>
            <div class="recipes-grid" id="trendingRecipes"></div>
        </section>
        
        <section class="healthy">
            <h2 style="text-align: center; margin-bottom: 2rem;">🥗 Healthy Choices</h2>
            <div class="recipes-grid" id="healthyRecipes"></div>
        </section>
    `;
    
    loadCategories();
    loadTrendingRecipes();
    loadHealthyRecipes();
    
    document.getElementById('homeSearch')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchRecipes();
    });
}

async function loadAIGeneratorPage(container) {
    if (!currentUser) {
        showToast('Please login to use AI Generator', 'error');
        openModal('loginModal');
        return;
    }
    
    container.innerHTML = `
        <div class="ai-generator">
            <div class="ai-form glass">
                <h2 style="margin-bottom: 2rem;">🤖 AI Recipe Generator</h2>
                <form id="aiGenerateForm">
                    <div class="form-group">
                        <label>Ingredients you have (comma separated)</label>
                        <input type="text" id="ingredients" placeholder="e.g., chicken, rice, tomato, onion">
                    </div>
                    <div class="form-group">
                        <label>Diet Preference</label>
                        <select id="diet">
                            <option value="">Any</option>
                            <option value="vegan">Vegan</option>
                            <option value="vegetarian">Vegetarian</option>
                            <option value="keto">Keto</option>
                            <option value="high protein">High Protein</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Health Condition / Goal</label>
                        <select id="disease">
                            <option value="">None</option>
                            <option value="diabetes">Diabetes</option>
                            <option value="high blood pressure">High Blood Pressure</option>
                            <option value="weight loss">Weight Loss</option>
                            <option value="heart disease">Heart Disease</option>
                            <option value="pcos">PCOS</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Max Calories</label>
                        <input type="number" id="maxCalories" placeholder="e.g., 500">
                    </div>
                    <div class="form-group">
                        <label>Max Cooking Time (minutes)</label>
                        <input type="number" id="maxTime" placeholder="e.g., 30">
                    </div>
                    <button type="submit" class="btn-primary btn-block">Generate Recipes</button>
                </form>
                <div id="generatedRecipes" style="margin-top: 2rem;"></div>
            </div>
        </div>
    `;
    
    document.getElementById('aiGenerateForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await generateAIRecipes();
    });
}

async function generateAIRecipes() {
    const ingredients = document.getElementById('ingredients').value;
    const diet = document.getElementById('diet').value;
    const disease = document.getElementById('disease').value;
    const maxCalories = document.getElementById('maxCalories').value;
    const maxTime = document.getElementById('maxTime').value;
    
    showLoading('generatedRecipes');
    
    try {
        const response = await fetch(`${API_URL}/ai/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                ingredients: ingredients.split(',').map(i => i.trim()),
                diet,
                disease,
                maxCalories: parseInt(maxCalories) || null,
                maxTime: parseInt(maxTime) || null
            })
        });
        const data = await response.json();
        
        if (data.success && data.recipes) {
            displayGeneratedRecipes(data.recipes);
        } else {
            document.getElementById('generatedRecipes').innerHTML = '<p>No recipes found. Try different ingredients!</p>';
        }
    } catch (error) {
        showToast('Error generating recipes', 'error');
    }
}

function displayGeneratedRecipes(recipes) {
    const container = document.getElementById('generatedRecipes');
    container.innerHTML = `
        <h3>✨ Generated Recipes (${recipes.length})</h3>
        <div class="recipes-grid">
            ${recipes.map(recipe => `
                <div class="recipe-card" onclick="viewRecipe(${recipe.id || 0})">
                    <img src="${recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}" class="recipe-card-image" alt="${recipe.name}">
                    <div class="recipe-card-content">
                        <h3 class="recipe-card-title">${recipe.name}</h3>
                        <div class="recipe-card-meta">
                            <span><i class="fas fa-clock"></i> ${recipe.cookingTime || 20} min</span>
                            <span><i class="fas fa-fire"></i> ${recipe.estimatedCalories || 400} cal</span>
                        </div>
                        ${recipe.matchedIngredients ? `<p><small>Matched: ${recipe.matchedIngredients.join(', ')}</small></p>` : ''}
                        ${recipe.suggestedAdditions ? `<p><small><i class="fas fa-lightbulb"></i> Add: ${recipe.suggestedAdditions.join(', ')}</small></p>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Helper Functions
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function showLoading(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '<div class="loading-skeleton" style="height: 200px; border-radius: 20px;"></div>';
    }
}

// Modal Management
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.style.display = 'none');
}

// Event Listeners
function initEventListeners() {
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
        document.getElementById('navLinks').classList.toggle('active');
    });
    
    document.getElementById('loginBtn')?.addEventListener('click', () => openModal('loginModal'));
    document.getElementById('signupBtn')?.addEventListener('click', () => openModal('signupModal'));
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        await login(email, password);
    });
    
    document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        await signup(username, email, password);
    });
    
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', closeModals);
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            loadPage(page);
            
            // Close mobile menu
            document.getElementById('navLinks').classList.remove('active');
        });
    });
}

async function loadCategories() {
    const categories = [
        { name: 'Vegetarian', icon: 'fas fa-leaf', diet: 'vegetarian' },
        { name: 'Vegan', icon: 'fas fa-seedling', diet: 'vegan' },
        { name: 'Keto', icon: 'fas fa-egg', diet: 'keto' },
        { name: 'High Protein', icon: 'fas fa-dumbbell', diet: 'high protein' },
        { name: 'Low Carb', icon: 'fas fa-bread-slice', diet: 'low carb' },
        { name: 'Diabetic Friendly', icon: 'fas fa-heartbeat', disease: 'diabetes' }
    ];
    
    const container = document.getElementById('categoriesGrid');
    if (container) {
        container.innerHTML = categories.map(cat => `
            <div class="category-card" onclick="searchByCategory('${cat.diet || cat.disease}')">
                <i class="${cat.icon}"></i>
                <h4>${cat.name}</h4>
            </div>
        `).join('');
    }
}

async function loadTrendingRecipes() {
    try {
        const response = await fetch(`${API_URL}/recipes/trending`);
        const data = await response.json();
        if (data.success) {
            displayRecipes(data.recipes, 'trendingRecipes');
        }
    } catch (error) {
        console.error('Error loading trending recipes:', error);
    }
}

async function loadHealthyRecipes() {
    try {
        const response = await fetch(`${API_URL}/recipes?category=Lunch`);
        const data = await response.json();
        if (data.success) {
            displayRecipes(data.recipes.slice(0, 4), 'healthyRecipes');
        }
    } catch (error) {
        console.error('Error loading healthy recipes:', error);
    }
}

function displayRecipes(recipes, containerId) {
    const container = document.getElementById(containerId);
    if (container && recipes && recipes.length) {
        container.innerHTML = recipes.map(recipe => `
            <div class="recipe-card" onclick="viewRecipe(${recipe.id})">
                <img src="${recipe.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}" class="recipe-card-image" alt="${recipe.title}">
                <div class="recipe-card-content">
                    <h3 class="recipe-card-title">${recipe.title}</h3>
                    <div class="recipe-card-meta">
                        <span><i class="fas fa-clock"></i> ${recipe.cooking_time} min</span>
                        <span><i class="fas fa-fire"></i> ${recipe.calories || 'N/A'} cal</span>
                    </div>
                    <div class="rating">
                        ${generateStarRating(recipe.avg_rating)}
                        <span>(${recipe.review_count || 0})</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function generateStarRating(rating) {
    rating = rating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
    if (hasHalfStar) stars += '<i class="fas fa-star-half-alt"></i>';
    for (let i = stars.length; i < 5; i++) stars += '<i class="far fa-star"></i>';
    return stars;
}

async function viewRecipe(id) {
    try {
        const response = await fetch(`${API_URL}/recipes/${id}`);
        const data = await response.json();
        if (data.success) {
            displayRecipeModal(data.recipe);
        }
    } catch (error) {
        showToast('Error loading recipe', 'error');
    }
}

function displayRecipeModal(recipe) {
    const modalContent = document.getElementById('recipeModalContent');
    modalContent.innerHTML = `
        <h2>${recipe.title}</h2>
        <img src="${recipe.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}" style="width: 100%; border-radius: 20px; margin: 1rem 0;">
        <p>${recipe.description || ''}</p>
        <div class="recipe-meta" style="display: flex; gap: 1rem; margin: 1rem 0;">
            <span><i class="fas fa-clock"></i> ${recipe.cooking_time} min</span>
            <span><i class="fas fa-fire"></i> ${recipe.calories} cal</span>
            <span><i class="fas fa-signal"></i> ${recipe.difficulty || 'Easy'}</span>
        </div>
        <h3>Ingredients</h3>
        <ul>
            ${(recipe.ingredients || []).map(ing => `
                <li>${ing.quantity} ${ing.unit} ${ing.name}</li>
            `).join('')}
        </ul>
        <h3>Instructions</h3>
        <ol>
            ${(recipe.steps || []).map(step => `<li>${step}</li>`).join('')}
        </ol>
        ${recipe.disease_compatible && recipe.disease_compatible.length ? `
            <h3>✅ Suitable for</h3>
            <p>${recipe.disease_compatible.join(', ')}</p>
        ` : ''}
    `;
    openModal('recipeModal');
}

window.searchRecipes = () => {
    const query = document.getElementById('homeSearch')?.value;
    if (query) {
        loadPage('search');
        setTimeout(() => {
            const searchInput = document.getElementById('searchQuery');
            if (searchInput) searchInput.value = query;
            performSearch();
        }, 100);
    }
};

window.searchByCategory = (category) => {
    loadPage('search');
    setTimeout(() => {
        document.getElementById('dietFilter').value = category;
        performSearch();
    }, 100);
};

async function performSearch() {
    const query = document.getElementById('searchQuery')?.value;
    const diet = document.getElementById('dietFilter')?.value;
    const maxTime = document.getElementById('maxTimeFilter')?.value;
    const maxCalories = document.getElementById('caloriesFilter')?.value;
    
    let url = `${API_URL}/recipes/search?`;
    if (query) url += `q=${encodeURIComponent(query)}&`;
    if (diet) url += `diet=${encodeURIComponent(diet)}&`;
    if (maxTime) url += `maxTime=${maxTime}&`;
    if (maxCalories) url += `maxCalories=${maxCalories}&`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.success) {
            const resultsContainer = document.getElementById('searchResults');
            if (resultsContainer) {
                resultsContainer.innerHTML = data.recipes.length ? 
                    `<div class="recipes-grid">${data.recipes.map(recipe => `
                        <div class="recipe-card" onclick="viewRecipe(${recipe.id})">
                            <img src="${recipe.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}" class="recipe-card-image">
                            <div class="recipe-card-content">
                                <h3>${recipe.title}</h3>
                                <p>${recipe.cooking_time} min | ${recipe.calories} cal</p>
                            </div>
                        </div>
                    `).join('')}</div>` :
                    '<p style="text-align: center;">No recipes found. Try different search terms!</p>';
            }
        }
    } catch (error) {
        showToast('Search failed', 'error');
    }
}

async function loadSearchPage(container) {
    container.innerHTML = `
        <div style="padding: 6rem 2rem 2rem;">
            <div class="glass" style="max-width: 800px; margin: 0 auto; padding: 2rem; border-radius: 30px;">
                <h2>🔍 Search Recipes</h2>
                <div class="search-bar-container" style="margin-top: 1rem;">
                    <input type="text" id="searchQuery" class="search-input" placeholder="Search by name or ingredient...">
                    <button class="btn-primary" onclick="performSearch()">Search</button>
                </div>
                <div style="display: flex; gap: 1rem; margin-top: 1rem; flex-wrap: wrap;">
                    <select id="dietFilter" class="search-input" style="width: auto;">
                        <option value="">All Diets</option>
                        <option value="vegetarian">Vegetarian</option>
                        <option value="vegan">Vegan</option>
                        <option value="keto">Keto</option>
                    </select>
                    <input type="number" id="maxTimeFilter" class="search-input" placeholder="Max time (min)" style="width: 150px;">
                    <input type="number" id="caloriesFilter" class="search-input" placeholder="Max calories" style="width: 150px;">
                </div>
            </div>
            <div id="searchResults" style="margin-top: 2rem;"></div>
        </div>
    `;
}

async function loadAddRecipePage(container) {
    if (!currentUser) {
        showToast('Please login to add recipes', 'error');
        openModal('loginModal');
        return;
    }
    
    container.innerHTML = `
        <div style="padding: 6rem 2rem 2rem; max-width: 800px; margin: 0 auto;">
            <div class="glass" style="padding: 2rem; border-radius: 30px;">
                <h2>📝 Add Your Own Recipe</h2>
                <form id="addRecipeForm">
                    <div class="form-group">
                        <label>Recipe Title</label>
                        <input type="text" id="recipeTitle" required>
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea id="recipeDescription" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Cooking Time (minutes)</label>
                        <input type="number" id="cookingTime" required>
                    </div>
                    <div class="form-group">
                        <label>Difficulty</label>
                        <select id="difficulty">
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Servings</label>
                        <input type="number" id="servings" value="2">
                    </div>
                    <div class="form-group">
                        <label>Calories per serving</label>
                        <input type="number" id="calories">
                    </div>
                    <button type="submit" class="btn-primary btn-block">Submit Recipe</button>
                </form>
            </div>
        </div>
    `;
    
    document.getElementById('addRecipeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', document.getElementById('recipeTitle').value);
        formData.append('description', document.getElementById('recipeDescription').value);
        formData.append('cooking_time', document.getElementById('cookingTime').value);
        formData.append('difficulty', document.getElementById('difficulty').value);
        formData.append('servings', document.getElementById('servings').value);
        formData.append('calories', document.getElementById('calories').value);
        formData.append('steps', JSON.stringify(['Step 1: Prepare ingredients', 'Step 2: Cook as desired']));
        
        try {
            const response = await fetch(`${API_URL}/recipes`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${authToken}` },
                body: formData
            });
            const data = await response.json();
            if (data.success) {
                showToast('Recipe added successfully!', 'success');
                loadPage('home');
            }
        } catch (error) {
            showToast('Error adding recipe', 'error');
        }
    });
}

async function loadFavoritesPage(container) {
    if (!currentUser) {
        showToast('Please login to view favorites', 'error');
        openModal('loginModal');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/recipes/favorites`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await response.json();
        container.innerHTML = `
            <div style="padding: 6rem 2rem 2rem;">
                <h2 style="text-align: center; margin-bottom: 2rem;">❤️ Your Favorite Recipes</h2>
                <div class="recipes-grid">
                    ${data.recipes && data.recipes.length ? data.recipes.map(recipe => `
                        <div class="recipe-card" onclick="viewRecipe(${recipe.id})">
                            <img src="${recipe.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}" class="recipe-card-image">
                            <div class="recipe-card-content">
                                <h3>${recipe.title}</h3>
                                <p>${recipe.cooking_time} min | ${recipe.calories} cal</p>
                            </div>
                        </div>
                    `).join('') : '<p style="text-align: center;">No favorites yet. Start saving recipes!</p>'}
                </div>
            </div>
        `;
    } catch (error) {
        showToast('Error loading favorites', 'error');
    }
}

// Expose functions globally
window.viewRecipe = viewRecipe;
window.searchRecipes = searchRecipes;
window.searchByCategory = searchByCategory;
window.performSearch = performSearch;

async function fetchYouTubeVideos(recipeTitle) {
    try {
        const response = await fetch(`${API_URL}/youtube/search?query=${encodeURIComponent(recipeTitle)}`);
        const data = await response.json();
        
        if (data.success && data.videos && data.videos.length > 0) {
            // Check if videos section already exists
            let videosSection = document.getElementById('youtubeVideosSection');
            if (!videosSection) {
                const modalContent = document.getElementById('recipeModalContent');
                const videosDiv = document.createElement('div');
                videosDiv.id = 'youtubeVideosSection';
                modalContent.appendChild(videosDiv);
                videosSection = videosDiv;
            }
            
            videosSection.innerHTML = `
                <div style="margin-top: 2rem;">
                    <h3><i class="fab fa-youtube" style="color: #FF0000;"></i> Related Cooking Videos</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1rem;">Watch these tutorials to master the recipe</p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
                        ${data.videos.map(video => `
                            <div style="background: var(--bg-secondary); border-radius: 15px; overflow: hidden; cursor: pointer; transition: transform 0.3s;" onclick="window.open('${video.url}', '_blank')">
                                <img src="${video.thumbnail}" style="width: 100%; height: 180px; object-fit: cover;">
                                <div style="padding: 1rem;">
                                    <h4 style="font-size: 0.9rem; margin-bottom: 0.5rem; line-height: 1.3;">${video.title}</h4>
                                    <p style="font-size: 0.75rem; color: var(--text-secondary);">
                                        <i class="fab fa-youtube"></i> ${video.channelTitle}
                                    </p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error fetching YouTube videos:', error);
    }
}