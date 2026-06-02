# 🍳 Smart Recipe Generator - AI-Powered Cooking Assistant

[![Node.js Version](https://img.shields.io/badge/Node.js-24.x-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-blue.svg)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-orange.svg)](https://mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Overview

Smart Recipe Generator is a full-stack AI-powered web application that helps users discover, create, and personalize recipes based on their dietary preferences, health conditions, and available ingredients. The application features an intelligent recipe generator, disease-based recommendations, ingredient substitution suggestions, and YouTube video integration.

## ✨ Features

### 🎯 Core Features
- **User Authentication** - Secure JWT-based login/signup system with password encryption
- **AI Recipe Generator** - Generate personalized recipes based on available ingredients
- **Smart Search** - Search recipes by name, ingredients, diet type, cooking time, and calories
- **Disease-Based Recommendations** - Specialized recipes for diabetes, high BP, weight loss, heart disease, and PCOS
- **Ingredient Substitution** - Smart alternatives for dietary restrictions and allergies
- **Recipe Management** - Add, view, and save favorite recipes
- **YouTube Integration** - Related cooking tutorials and video recommendations
- **Nutrition Tracking** - Detailed nutrition facts including calories, protein, carbs, fat, fiber, and sugar
- **Review & Rating System** - User reviews and ratings for recipes
- **Dark/Light Mode** - Theme toggle with smooth transitions

### 🤖 AI Chatbot
- 24/7 intelligent cooking assistant
- Recipe suggestions based on ingredients
- Healthy ingredient substitutions
- Cooking tips and techniques
- Disease-friendly meal ideas
- Nutrition information

### 🏥 Health Categories
- Diabetes Friendly
- High Blood Pressure
- Weight Loss
- Weight Gain
- Heart Disease
- PCOS
- High Protein Diet
- Low Sugar Diet

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Structure and semantics
- **CSS3** - Modern styling with glassmorphism effects
- **JavaScript (ES6+)** - Interactive functionality
- **Font Awesome** - Icons and visual elements
- **Google Fonts** - Typography (Inter & Playfair Display)

### Backend
- **Node.js** - JavaScript runtime (v24+)
- **Express.js** - Web framework
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **MySQL2** - Database driver

### Database
- **MySQL** - Relational database management system
- **Schema includes**: Users, Recipes, Ingredients, Reviews, Favorites

### APIs & Integrations
- **YouTube Data API v3** - Cooking video integration (optional)
- **RESTful API** - Custom endpoint


## 🚀 Installation Guide

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8 or higher) - [Download](https://dev.mysql.com/downloads/)
- **Git** (optional) - [Download](https://git-scm.com/)
- **VS Code** (recommended) - [Download](https://code.visualstudio.com/)

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/smart-recipe-generator.git
cd smart-recipe-generator
