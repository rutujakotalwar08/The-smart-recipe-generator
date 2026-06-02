-- database/schema.sql
CREATE DATABASE IF NOT EXISTS recipe_generator;
USE recipe_generator;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(255),
    preferences JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Recipes table
CREATE TABLE recipes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    cooking_time INT, -- in minutes
    difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Easy',
    servings INT DEFAULT 2,
    calories INT,
    protein DECIMAL(5,2),
    carbs DECIMAL(5,2),
    fat DECIMAL(5,2),
    fiber DECIMAL(5,2),
    sugar DECIMAL(5,2),
    sodium DECIMAL(5,2),
    category VARCHAR(50),
    diet_type VARCHAR(50),
    disease_compatible JSON,
    steps JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Ingredients table
CREATE TABLE ingredients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50),
    calories_per_100g INT,
    protein_per_100g DECIMAL(5,2),
    carbs_per_100g DECIMAL(5,2),
    fat_per_100g DECIMAL(5,2)
);

-- Recipe ingredients junction
CREATE TABLE recipe_ingredients (
    recipe_id INT,
    ingredient_id INT,
    quantity DECIMAL(8,2),
    unit VARCHAR(20),
    PRIMARY KEY (recipe_id, ingredient_id),
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);

-- Reviews table
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    recipe_id INT,
    user_id INT,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Favorites table
CREATE TABLE favorites (
    user_id INT,
    recipe_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, recipe_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

-- Insert sample ingredients
INSERT INTO ingredients (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g) VALUES
('Chicken Breast', 'Meat', 165, 31, 0, 3.6),
('Rice', 'Grains', 130, 2.7, 28, 0.3),
('Tomato', 'Vegetable', 18, 0.9, 3.9, 0.2),
('Onion', 'Vegetable', 40, 1.1, 9.3, 0.1),
('Garlic', 'Spice', 149, 6.4, 33, 0.5),
('Olive Oil', 'Oil', 884, 0, 0, 100),
('Salt', 'Spice', 0, 0, 0, 0),
('Black Pepper', 'Spice', 255, 10.4, 64, 3.3),
('Broccoli', 'Vegetable', 34, 2.8, 6.6, 0.4),
('Quinoa', 'Grains', 120, 4.4, 21, 1.9);

-- Insert sample recipes
INSERT INTO recipes (user_id, title, description, image_url, cooking_time, difficulty, servings, calories, protein, carbs, fat, fiber, sugar, sodium, category, diet_type, disease_compatible, steps) VALUES
(1, 'Healthy Grilled Chicken Bowl', 'Delicious grilled chicken with quinoa and fresh vegetables', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c', 25, 'Easy', 2, 450, 35, 40, 12, 8, 6, 300, 'Lunch', 'High Protein', '["Diabetes","Weight Loss"]', '["Marinate chicken","Grill chicken","Cook quinoa","Assemble bowl"]'),
(1, 'Vegan Buddha Bowl', 'Colorful plant-based bowl with tahini dressing', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd', 20, 'Easy', 2, 380, 12, 55, 14, 15, 8, 200, 'Lunch', 'Vegan', '["Diabetes","Heart Disease"]', '["Chop vegetables","Cook grains","Prepare dressing","Assemble bowl"]'),
(1, 'Keto Cauliflower Rice', 'Low-carb alternative to traditional rice', 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8', 15, 'Easy', 4, 120, 4, 8, 8, 4, 3, 150, 'Side', 'Keto', '["Diabetes","Weight Loss"]', '["Rice cauliflower","Sauté with garlic","Season to taste"]');

-- Insert recipe ingredients
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(1, 1, 200, 'g'),
(1, 10, 150, 'g'),
(1, 3, 100, 'g'),
(2, 9, 150, 'g'),
(2, 4, 50, 'g'),
(2, 6, 15, 'ml'),
(3, 9, 200, 'g'),
(3, 5, 10, 'g');

INSERT INTO recipes (user_id, title, description, image_url, cooking_time, difficulty, servings, calories, protein, carbs, fat, diet_type, disease_compatible, steps) VALUES
(1, 'Vada Pav (Indian Spiced Potato Burger)', 'Iconic Mumbai street food – spicy potato fritter in a soft bun with chutneys.', 'https://images.unsplash.com/photo-1606491956689-2ea866880c84', 30, 'Medium', 4, 350, 8, 45, 15, 'vegetarian', '["high blood pressure"]', '["Boil and mash potatoes","Mix with ginger, garlic, green chilies, turmeric","Shape into patties and deep fry","Serve in pav (bread) with garlic chutney and fried green chili"]'),
(1, 'Dabeli (Kutchi Dabeli)', 'Sweet, spicy, and tangy potato mixture stuffed in a bun with pomegranate and peanuts.', 'https://images.unsplash.com/photo-1601050690597-df0568f70950', 25, 'Medium', 4, 380, 9, 50, 12, 'vegetarian', '["diabetes"]', '["Sauté mashed potatoes with dabeli masala, tamarind, date chutney","Add pomegranate seeds and roasted peanuts","Stuff into pav","Serve with sev, onions, and extra chutneys"]'),
(1, 'Rasmalai', 'Soft cottage cheese dumplings soaked in thickened, cardamom‑scented milk.', 'https://images.unsplash.com/photo-1567188040759-fb4a883ba70d', 45, 'Hard', 6, 320, 12, 40, 12, 'vegetarian', '[]', '["Make chenna (paneer) from milk","Knead and shape into flat discs","Cook discs in sugar syrup","Prepare rabri (sweetened thickened milk) with cardamom and saffron","Soak discs in rabri and chill"]'),
(1, 'Cold Coffee', 'Creamy, frothy cold coffee made with instant coffee, milk, and ice.', 'https://images.unsplash.com/photo-1517701604599-bb29b565090f', 5, 'Easy', 2, 180, 6, 30, 4, 'vegetarian', '["diabetes"]', '["Blend instant coffee powder, sugar, milk, and ice cubes until frothy","Pour into glass and top with ice cream (optional)"]'),
(1, 'Gulab Jamun', 'Deep‑fried milk solids balls soaked in rose‑flavored sugar syrup.', 'https://images.unsplash.com/photo-1589119908992-2c2f3e5a4b5c', 40, 'Medium', 8, 300, 5, 45, 12, 'vegetarian', '["diabetes"]', '["Make dough using khoya (milk solids), flour, and baking soda","Shape into smooth balls","Deep fry on low heat until golden","Soak in sugar syrup with rose water and cardamom"]'),
(1, 'Ukdicha Modak (Steamed Modak)', 'Traditional Maharashtrian sweet dumpling filled with coconut and jaggery, steamed.', 'https://images.unsplash.com/photo-1601050690597-df0568f70950', 30, 'Medium', 10, 220, 3, 40, 5, 'vegetarian', '["diabetes"]', '["Prepare filling: grated coconut, jaggery, cardamom","Make dough with rice flour and water","Shape into modak (dumplings) with filling","Steam for 10–12 minutes"]');

INSERT IGNORE INTO ingredients (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g) VALUES
('Potato', 'Vegetable', 77, 2, 17, 0.1),
('Pav (Bread Roll)', 'Grains', 265, 9, 50, 3),
('Garlic Chutney', 'Condiment', 150, 2, 20, 8),
('Green Chili', 'Vegetable', 40, 2, 9, 0.2),
('Dabeli Masala', 'Spice', 350, 5, 60, 10),
('Tamarind Chutney', 'Condiment', 240, 1, 60, 0),
('Date Chutney', 'Condiment', 280, 1, 70, 0),
('Pomegranate', 'Fruit', 83, 1.7, 19, 1.2),
('Peanuts', 'Nuts', 567, 26, 16, 49),
('Sev', 'Snack', 520, 15, 45, 32),
('Paneer (for Rasmalai)', 'Dairy', 320, 25, 5, 24),
('Milk', 'Dairy', 61, 3.2, 4.8, 3.3),
('Sugar', 'Sweetener', 387, 0, 100, 0),
('Cardamom', 'Spice', 311, 11, 68, 7),
('Saffron', 'Spice', 310, 11, 65, 6),
('Instant Coffee Powder', 'Beverage', 2, 0.3, 0, 0),
('Ice Cream (Vanilla)', 'Dairy', 207, 3.5, 24, 11),
('Khoya (Mawa)', 'Dairy', 420, 15, 30, 25),
('Rose Water', 'Flavoring', 0, 0, 0, 0),
('Coconut (fresh grated)', 'Fruit', 354, 3.3, 15, 33),
('Jaggery', 'Sweetener', 383, 0.4, 97, 0.1),
('Rice Flour', 'Grains', 366, 6, 80, 1.4);

-- For Vada Pav (assuming recipe_id = last inserted id)
SET @vada_pav_id = (SELECT id FROM recipes WHERE title = 'Vada Pav (Indian Spiced Potato Burger)' LIMIT 1);
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(@vada_pav_id, (SELECT id FROM ingredients WHERE name = 'Potato'), 400, 'g'),
(@vada_pav_id, (SELECT id FROM ingredients WHERE name = 'Pav (Bread Roll)'), 4, 'pieces'),
(@vada_pav_id, (SELECT id FROM ingredients WHERE name = 'Garlic Chutney'), 20, 'g'),
(@vada_pav_id, (SELECT id FROM ingredients WHERE name = 'Green Chili'), 10, 'g');

-- For Dabeli
SET @dabeli_id = (SELECT id FROM recipes WHERE title = 'Dabeli (Kutchi Dabeli)' LIMIT 1);
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Potato'), 300, 'g'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Pav (Bread Roll)'), 4, 'pieces'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Dabeli Masala'), 15, 'g'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Tamarind Chutney'), 20, 'ml'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Date Chutney'), 20, 'ml'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Pomegranate'), 50, 'g'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Peanuts'), 30, 'g'),
(@dabeli_id, (SELECT id FROM ingredients WHERE name = 'Sev'), 20, 'g');

-- For Rasmalai
SET @rasmalai_id = (SELECT id FROM recipes WHERE title = 'Rasmalai' LIMIT 1);
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(@rasmalai_id, (SELECT id FROM ingredients WHERE name = 'Paneer (for Rasmalai)'), 300, 'g'),
(@rasmalai_id, (SELECT id FROM ingredients WHERE name = 'Milk'), 1000, 'ml'),
(@rasmalai_id, (SELECT id FROM ingredients WHERE name = 'Sugar'), 150, 'g'),
(@rasmalai_id, (SELECT id FROM ingredients WHERE name = 'Cardamom'), 5, 'g'),
(@rasmalai_id, (SELECT id FROM ingredients WHERE name = 'Saffron'), 0.5, 'g');

-- For Cold Coffee
SET @coldcoffee_id = (SELECT id FROM recipes WHERE title = 'Cold Coffee' LIMIT 1);
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(@coldcoffee_id, (SELECT id FROM ingredients WHERE name = 'Instant Coffee Powder'), 10, 'g'),
(@coldcoffee_id, (SELECT id FROM ingredients WHERE name = 'Milk'), 400, 'ml'),
(@coldcoffee_id, (SELECT id FROM ingredients WHERE name = 'Sugar'), 30, 'g'),
(@coldcoffee_id, (SELECT id FROM ingredients WHERE name = 'Ice Cream (Vanilla)'), 50, 'g');

-- For Gulab Jamun
SET @gulabjamun_id = (SELECT id FROM recipes WHERE title = 'Gulab Jamun' LIMIT 1);
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(@gulabjamun_id, (SELECT id FROM ingredients WHERE name = 'Khoya (Mawa)'), 250, 'g'),
(@gulabjamun_id, (SELECT id FROM ingredients WHERE name = 'Sugar'), 200, 'g'),
(@gulabjamun_id, (SELECT id FROM ingredients WHERE name = 'Rose Water'), 10, 'ml'),
(@gulabjamun_id, (SELECT id FROM ingredients WHERE name = 'Cardamom'), 3, 'g');

-- For Ukdicha Modak
SET @modak_id = (SELECT id FROM recipes WHERE title = 'Ukdicha Modak (Steamed Modak)' LIMIT 1);
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES
(@modak_id, (SELECT id FROM ingredients WHERE name = 'Coconut (fresh grated)'), 200, 'g'),
(@modak_id, (SELECT id FROM ingredients WHERE name = 'Jaggery'), 100, 'g'),
(@modak_id, (SELECT id FROM ingredients WHERE name = 'Rice Flour'), 150, 'g'),
(@modak_id, (SELECT id FROM ingredients WHERE name = 'Cardamom'), 5, 'g');

CREATE TABLE IF NOT EXISTS ingredient_substitutions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    original_ingredient VARCHAR(100),
    substitute_ingredient VARCHAR(100),
    reason VARCHAR(255)
);

INSERT INTO ingredient_substitutions (original_ingredient, substitute_ingredient, reason) VALUES
('Sugar', 'Stevia', 'Diabetes friendly – zero glycemic impact'),
('Sugar', 'Monk Fruit Sweetener', 'Diabetes friendly, zero calories'),
('Sugar', 'Coconut Sugar', 'Lower glycemic index than white sugar'),
('Salt', 'Potassium Salt (Lite Salt)', 'High blood pressure – reduces sodium intake'),
('Salt', 'Herbs & Spices (e.g., oregano, chili flakes)', 'High blood pressure – adds flavor without sodium'),
('Milk (full fat)', 'Almond Milk (unsweetened)', 'Lower calories, heart healthy'),
('Khoya', 'Low-fat Paneer', 'Reduces saturated fat for heart health'),
('Jaggery', 'Stevia', 'Diabetes friendly alternative with fewer carbs');