# 🤖 AI Recipe Finder

An intelligent recipe recommendation system powered by **OpenAI GPT** and **Natural Language Processing**. Transform your available ingredients into delicious, personalized recipes with AI-generated cooking instructions.

## ✨ Features

- **AI-Powered Recipe Generation**: GPT-based recipe creation with creative suggestions
- **Intelligent Ingredient Analysis**: Automatic categorization of proteins, vegetables, grains, herbs, spices
- **Cuisine Style Preferences**: Italian, Asian, Mexican, Mediterranean, and more
- **Dietary Restrictions**: Support for various dietary needs and restrictions
- **Nutritional Analysis**: Estimated nutrition information for ingredients
- **Recipe Rating System**: User feedback for continuous improvement
- **Fallback Recipe Engine**: Rule-based recipe generation when AI is unavailable
- **Real-time Processing**: Fast recipe generation with contextual awareness

## 🛠️ Technology Stack

- **AI/ML**: OpenAI GPT-3.5-turbo, Natural Language Processing
- **Backend**: Node.js + Express.js
- **NLP Library**: Natural.js for text processing
- **APIs**: OpenAI API integration
- **Analysis**: Ingredient categorization and nutrition estimation

## 📦 Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Add your OpenAI API key to `.env`

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the application**
   Open http://localhost:3000

## 🚀 API Usage

### Generate Recipes
```http
GET /api/recipes?ingredients=chicken,broccoli,rice&cuisine=asian&dietary=gluten-free&skill=intermediate
```

### Nutrition Analysis
```http
POST /api/nutrition
{
  "ingredients": ["chicken", "broccoli", "rice"]
}
```

### Rate Recipe
```http
POST /api/rate-recipe
{
  "recipeId": 1,
  "rating": 5,
  "feedback": "Delicious!"
}
```

## 🧠 AI Features

### Intelligent Processing
- **Contextual Understanding**: Analyzes ingredient combinations
- **Creative Suggestions**: GPT generates unique cooking instructions
- **Cuisine Adaptation**: Tailors recipes to culinary styles
- **Skill-based Instructions**: Adjusts complexity for experience level

### Ingredient Intelligence
- **Automatic Categorization**: Proteins, vegetables, grains, herbs, spices
- **Nutritional Analysis**: Calorie and macro estimates
- **Combination Logic**: Optimal ingredient pairing
- **Dietary Filtering**: Restriction-aware suggestions

## 🎯 Use Cases

- **Home Cooks**: Generate recipes from available ingredients
- **Meal Planning**: Plan meals based on dietary preferences
- **Food Waste Reduction**: Use ingredients before expiry
- **Culinary Learning**: Discover new cooking techniques
- **Dietary Management**: Meet specific nutritional needs

## 🔒 Features

- **AI Rate Limiting**: Graceful fallback system
- **Input Validation**: Sanitized ingredient processing
- **Error Handling**: Robust error management
- **Performance**: Sub-3-second AI responses

Built with ❤️ using **OpenAI GPT** and **Natural Language Processing**
