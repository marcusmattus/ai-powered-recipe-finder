require('dotenv').config();
const express = require('express');
const OpenAI = require('openai');
const natural = require('natural');
const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(express.json());
app.use(express.static('frontend'));

// Recipe knowledge base with nutritional info and cooking techniques
const recipeKnowledgeBase = {
  proteins: ['chicken', 'beef', 'pork', 'fish', 'tofu', 'eggs', 'beans', 'lentils'],
  vegetables: ['broccoli', 'carrots', 'spinach', 'tomatoes', 'onions', 'peppers', 'mushrooms'],
  grains: ['rice', 'pasta', 'quinoa', 'bread', 'oats'],
  herbs: ['basil', 'oregano', 'thyme', 'rosemary', 'cilantro', 'parsley'],
  spices: ['salt', 'pepper', 'garlic', 'ginger', 'cumin', 'paprika']
};

// Cuisine style templates
const cuisineStyles = {
  italian: { spices: ['basil', 'oregano', 'garlic'], techniques: ['sautéing', 'roasting'] },
  asian: { spices: ['ginger', 'soy sauce', 'sesame oil'], techniques: ['stir-frying', 'steaming'] },
  mexican: { spices: ['cumin', 'chili', 'lime'], techniques: ['grilling', 'sautéing'] },
  mediterranean: { spices: ['olive oil', 'lemon', 'herbs'], techniques: ['grilling', 'roasting'] }
};

// Utility function to process and categorize ingredients
function categorizeIngredients(ingredients) {
  const categorized = {
    proteins: [],
    vegetables: [],
    grains: [],
    herbs: [],
    spices: [],
    other: []
  };
  
  ingredients.forEach(ingredient => {
    const lower = ingredient.toLowerCase();
    let categorized_flag = false;
    
    Object.keys(recipeKnowledgeBase).forEach(category => {
      if (recipeKnowledgeBase[category].some(item => lower.includes(item))) {
        categorized[category].push(ingredient);
        categorized_flag = true;
      }
    });
    
    if (!categorized_flag) {
      categorized.other.push(ingredient);
    }
  });
  
  return categorized;
}

// Function to calculate recipe similarity using NLP
function calculateRecipeSimilarity(ingredients1, ingredients2) {
  const tokenizer = natural.WordTokenizer;
  const tokens1 = tokenizer.tokenize(ingredients1.join(' ').toLowerCase());
  const tokens2 = tokenizer.tokenize(ingredients2.join(' ').toLowerCase());
  
  return natural.JaroWinklerDistance(tokens1.join(' '), tokens2.join(' '));
}

// Generate recipe using OpenAI GPT
async function generateAIRecipe(ingredients, preferences = {}) {
  try {
    const categorized = categorizeIngredients(ingredients);
    const cuisineStyle = preferences.cuisine || 'any';
    const dietaryRestrictions = preferences.dietary || [];
    const skillLevel = preferences.skill || 'intermediate';
    
    const prompt = `
Create a detailed, creative recipe using these ingredients:
${ingredients.join(', ')}

Preferences:
- Cuisine style: ${cuisineStyle}
- Dietary restrictions: ${dietaryRestrictions.join(', ') || 'none'}
- Cooking skill level: ${skillLevel}
- Categorized ingredients: ${JSON.stringify(categorized, null, 2)}

Please provide:
1. A creative recipe title
2. Complete ingredient list with measurements
3. Step-by-step cooking instructions
4. Estimated cooking time
5. Difficulty level (1-5)
6. Nutritional highlights
7. Tips for customization

Format the response as a JSON object with these fields: title, ingredients, instructions, cookingTime, difficulty, nutrition, tips.
`;
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "system",
        content: "You are an expert chef and nutritionist who creates detailed, practical recipes. Always respond with valid JSON format."
      }, {
        role: "user",
        content: prompt
      }],
      max_tokens: 1000,
      temperature: 0.7,
    });
    
    const recipeText = completion.choices[0].message.content.trim();
    
    // Try to parse JSON, fallback to structured text if parsing fails
    try {
      return JSON.parse(recipeText);
    } catch (parseError) {
      // Fallback: extract structured data from text
      return {
        title: extractTextBetween(recipeText, 'title', ':') || 'AI Generated Recipe',
        ingredients: ingredients,
        instructions: recipeText,
        cookingTime: '30-45 minutes',
        difficulty: 3,
        nutrition: 'Balanced nutritional profile',
        tips: 'Adjust seasonings to taste'
      };
    }
    
  } catch (error) {
    console.error('OpenAI API error:', error.message);
    return generateFallbackRecipe(ingredients);
  }
}

// Fallback recipe generation using rule-based approach
function generateFallbackRecipe(ingredients) {
  const categorized = categorizeIngredients(ingredients);
  const hasProtein = categorized.proteins.length > 0;
  const hasVegetables = categorized.vegetables.length > 0;
  const hasGrains = categorized.grains.length > 0;
  
  let cookingMethod = 'sautéing';
  let recipeName = 'Mixed Ingredient';
  
  if (hasProtein && hasVegetables) {
    cookingMethod = 'stir-frying';
    recipeName = 'Protein & Vegetable';
  } else if (hasGrains && hasVegetables) {
    cookingMethod = 'mixing';
    recipeName = 'Grain & Vegetable';
  }
  
  return {
    title: `${recipeName} ${cookingMethod.charAt(0).toUpperCase() + cookingMethod.slice(1)}`,
    ingredients: ingredients.map(ing => `1 cup ${ing}`),
    instructions: [
      `Heat oil in a large pan over medium-high heat.`,
      hasProtein ? `Add ${categorized.proteins.join(', ')} and cook until done.` : '',
      hasVegetables ? `Add ${categorized.vegetables.join(', ')} and cook until tender.` : '',
      hasGrains ? `Stir in ${categorized.grains.join(', ')} and mix well.` : '',
      `Season with salt, pepper, and available spices.`,
      `Serve hot and enjoy!`
    ].filter(Boolean).join(' '),
    cookingTime: '25-30 minutes',
    difficulty: 2,
    nutrition: 'Varies based on ingredients used',
    tips: 'Feel free to adjust cooking times based on your preference for vegetable tenderness.'
  };
}

// Utility function for text extraction
function extractTextBetween(text, start, end) {
  const startIndex = text.toLowerCase().indexOf(start.toLowerCase());
  if (startIndex === -1) return null;
  
  const afterStart = text.substring(startIndex + start.length);
  const endIndex = afterStart.indexOf(end);
  
  return endIndex === -1 ? afterStart.trim() : afterStart.substring(0, endIndex).trim();
}

// Enhanced recipe recommendation endpoint
app.get('/api/recipes', async (req, res) => {
  try {
    const ingredientsParam = req.query.ingredients || '';
    const ingredients = ingredientsParam.split(',').map(i => i.trim()).filter(Boolean);
    
    if (ingredients.length === 0) {
      return res.status(400).json({ error: 'Please provide at least one ingredient' });
    }
    
    const preferences = {
      cuisine: req.query.cuisine || 'any',
      dietary: req.query.dietary ? req.query.dietary.split(',') : [],
      skill: req.query.skill || 'intermediate'
    };
    
    // Generate AI-powered recipe
    const aiRecipe = await generateAIRecipe(ingredients, preferences);
    
    // Generate a secondary fallback recipe for variety
    const fallbackRecipe = generateFallbackRecipe(ingredients);
    
    const recipes = [aiRecipe, fallbackRecipe];
    
    res.json({
      ingredients,
      preferences,
      categorizedIngredients: categorizeIngredients(ingredients),
      recipes: recipes.map((recipe, index) => ({
        id: index + 1,
        ...recipe,
        aiGenerated: index === 0
      })),
      totalRecipes: recipes.length
    });
    
  } catch (error) {
    console.error('Recipe generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate recipes',
      message: error.message 
    });
  }
});

// Nutrition analysis endpoint
app.post('/api/nutrition', async (req, res) => {
  try {
    const { ingredients } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients)) {
      return res.status(400).json({ error: 'Please provide ingredients as an array' });
    }
    
    // Simple nutrition estimation (in a real app, you'd use a nutrition API)
    const nutritionData = ingredients.map(ingredient => {
      const categorized = categorizeIngredients([ingredient]);
      let calories = 100; // base calories
      let protein = 5;
      let carbs = 15;
      let fats = 3;
      
      if (categorized.proteins.length > 0) {
        calories += 50;
        protein += 15;
      }
      if (categorized.vegetables.length > 0) {
        calories -= 20;
        carbs += 5;
      }
      if (categorized.grains.length > 0) {
        calories += 30;
        carbs += 25;
      }
      
      return {
        ingredient,
        estimatedNutrition: {
          calories,
          protein: `${protein}g`,
          carbohydrates: `${carbs}g`,
          fats: `${fats}g`
        }
      };
    });
    
    res.json({ nutritionAnalysis: nutritionData });
    
  } catch (error) {
    console.error('Nutrition analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze nutrition' });
  }
});

// Recipe rating and learning endpoint
app.post('/api/rate-recipe', (req, res) => {
  try {
    const { recipeId, rating, feedback } = req.body;
    
    // In a real application, you would store this in a database
    // and use it to improve future recommendations
    console.log('Recipe feedback received:', {
      recipeId,
      rating,
      feedback,
      timestamp: new Date().toISOString()
    });
    
    res.json({ 
      message: 'Thank you for your feedback!',
      received: { recipeId, rating, feedback }
    });
    
  } catch (error) {
    console.error('Rating error:', error);
    res.status(500).json({ error: 'Failed to process rating' });
  }
});

// Health information endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    aiEnabled: !!process.env.OPENAI_API_KEY,
    features: {
      aiRecipeGeneration: !!process.env.OPENAI_API_KEY,
      nutritionAnalysis: true,
      ingredientCategorization: true,
      recipeRating: true
    }
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🤖 AI Recipe Finder server running on port ${PORT}`);
  console.log(`🥘 Features: ${process.env.OPENAI_API_KEY ? 'AI-Powered' : 'Fallback Mode'} recipe generation`);
  console.log(`📊 Nutrition analysis and ingredient categorization enabled`);
});
