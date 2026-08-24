const Recipe = require('../models/Recipe');
const PantryItem = require('../models/PantryItem');
const { getDaysUntilExpiry } = require('../utils/dateUtils');

// Curated recipe knowledge base for fallback & instant contextual matching
const RECIPE_CATALOG = [
  {
    title: 'French Toast',
    description: 'Golden, crispy, and fluffy French toast made using your expiring bread, milk, and eggs.',
    prepTime: '5 mins',
    cookTime: '10 mins',
    difficulty: 'Easy',
    servings: 2,
    calories: 320,
    icon: '🍞',
    keyIngredients: ['Bread', 'Milk', 'Eggs'],
    optionalIngredients: [
      { name: 'Cinnamon Powder', quantity: 1, unit: 'tsp', estimatedPrice: 30, category: 'Pantry' },
      { name: 'Maple Syrup', quantity: 1, unit: 'bottle', estimatedPrice: 150, category: 'Pantry' },
      { name: 'Butter', quantity: 100, unit: 'g', estimatedPrice: 60, category: 'Dairy' },
    ],
    instructions: [
      'Whisk eggs, milk, and cinnamon together in a shallow dish.',
      'Dip bread slices in the egg mixture, soaking both sides.',
      'Melt butter in a skillet over medium heat.',
      'Cook bread until golden brown on both sides (2-3 minutes per side).',
      'Serve warm with maple syrup or fresh berries.',
    ],
  },
  {
    title: 'Creamy Spinach & Garlic Pasta',
    description: 'A comforting, savory pasta dish using up fresh spinach and milk or cream before expiry.',
    prepTime: '10 mins',
    cookTime: '15 mins',
    difficulty: 'Easy',
    servings: 3,
    calories: 420,
    icon: '🍝',
    keyIngredients: ['Spinach', 'Pasta', 'Milk', 'Garlic'],
    optionalIngredients: [
      { name: 'Parmesan Cheese', quantity: 100, unit: 'g', estimatedPrice: 120, category: 'Dairy' },
      { name: 'Olive Oil', quantity: 1, unit: 'bottle', estimatedPrice: 200, category: 'Pantry' },
      { name: 'Black Pepper', quantity: 1, unit: 'unit', estimatedPrice: 40, category: 'Pantry' },
    ],
    instructions: [
      'Boil pasta in salted water until al dente.',
      'Sauté minced garlic in olive oil until fragrant.',
      'Add fresh spinach leaves and cook until wilted.',
      'Pour in milk/cream and simmer gently until thickened.',
      'Toss in cooked pasta and top with freshly grated cheese.',
    ],
  },
  {
    title: 'Chicken Rice Bowl',
    description: 'High-protein, flavorful rice bowl combining chicken, steamed rice, and seasoned vegetables.',
    prepTime: '10 mins',
    cookTime: '20 mins',
    difficulty: 'Easy',
    servings: 2,
    calories: 480,
    icon: '🍗',
    keyIngredients: ['Chicken', 'Rice', 'Vegetables'],
    optionalIngredients: [
      { name: 'Yogurt', quantity: 200, unit: 'g', estimatedPrice: 40, category: 'Dairy' },
      { name: 'Garlic', quantity: 1, unit: 'bulb', estimatedPrice: 20, category: 'Vegetables' },
      { name: 'Soy Sauce', quantity: 1, unit: 'bottle', estimatedPrice: 80, category: 'Pantry' },
    ],
    instructions: [
      'Season chicken breast with garlic, spices, and a touch of yogurt.',
      'Pan-sear chicken in olive oil for 6-8 minutes until thoroughly cooked.',
      'Warm or steam rice.',
      'Sauté mixed vegetables until tender-crisp.',
      'Assemble bowl with rice base, sliced chicken, and vegetables.',
    ],
  },
  {
    title: 'Vegetable Stir-Fry with Tofu / Paneer',
    description: 'Quick wok-tossed colorful vegetables with crisp protein cubes in a savory soy-ginger glaze.',
    prepTime: '10 mins',
    cookTime: '12 mins',
    difficulty: 'Easy',
    servings: 2,
    calories: 340,
    icon: '🥗',
    keyIngredients: ['Vegetables', 'Paneer', 'Rice', 'Soy Sauce'],
    optionalIngredients: [
      { name: 'Ginger', quantity: 1, unit: 'piece', estimatedPrice: 15, category: 'Vegetables' },
      { name: 'Sesame Oil', quantity: 1, unit: 'bottle', estimatedPrice: 90, category: 'Pantry' },
      { name: 'Bell Peppers', quantity: 2, unit: 'pieces', estimatedPrice: 40, category: 'Vegetables' },
    ],
    instructions: [
      'Chop all available vegetables into bite-sized pieces.',
      'Heat oil in a wok and sauté ginger and garlic.',
      'Add paneer/tofu cubes and pan-fry until golden.',
      'Toss in vegetables and stir-fry on high heat for 3 minutes.',
      'Drizzle soy sauce and serve hot over rice or noodles.',
    ],
  },
  {
    title: 'Banana Oat Energy Smoothie',
    description: 'Quick nutrient-rich breakfast drink utilizing ripe bananas and oats.',
    prepTime: '5 mins',
    cookTime: '0 mins',
    difficulty: 'Easy',
    servings: 1,
    calories: 280,
    icon: '🥤',
    keyIngredients: ['Bananas', 'Milk', 'Oats'],
    optionalIngredients: [
      { name: 'Honey', quantity: 1, unit: 'jar', estimatedPrice: 110, category: 'Pantry' },
      { name: 'Peanut Butter', quantity: 1, unit: 'jar', estimatedPrice: 140, category: 'Pantry' },
      { name: 'Chia Seeds', quantity: 100, unit: 'g', estimatedPrice: 90, category: 'Pantry' },
    ],
    instructions: [
      'Peel ripe bananas and place in blender.',
      'Add oats, chilled milk, and a spoonful of peanut butter or honey.',
      'Blend on high until silky smooth.',
      'Pour into glass and enjoy immediately!',
    ],
  },
];

const generateWasteReductionRecipes = async (userId) => {
  const pantryItems = await PantryItem.find({ userId });
  const pantryNames = pantryItems.map((p) => p.name.toLowerCase());

  // Filter pantry items expiring in <= 4 days
  const expiringItems = pantryItems.filter((p) => {
    const days = getDaysUntilExpiry(p.expiryDate);
    return days <= 4;
  });

  const expiringNames = expiringItems.map((e) => e.name.toLowerCase());

  const matchedRecipes = RECIPE_CATALOG.map((recipe) => {
    const available = [];
    const missing = [];
    const expiringUsed = [];

    recipe.keyIngredients.forEach((ing) => {
      const match = pantryNames.some((pName) => pName.includes(ing.toLowerCase()) || ing.toLowerCase().includes(pName));
      if (match) {
        available.push(ing);
        if (expiringNames.some((eName) => eName.includes(ing.toLowerCase()) || ing.toLowerCase().includes(eName))) {
          expiringUsed.push(ing);
        }
      } else {
        missing.push({
          name: ing,
          quantity: 1,
          unit: 'unit',
          estimatedPrice: 50,
          category: 'Pantry',
        });
      }
    });

    // Also check optional ingredients
    recipe.optionalIngredients.forEach((opt) => {
      const match = pantryNames.some((pName) => pName.includes(opt.name.toLowerCase()) || opt.name.toLowerCase().includes(pName));
      if (match) {
        available.push(opt.name);
      } else {
        missing.push(opt);
      }
    });

    const matchScore = available.length / (recipe.keyIngredients.length + recipe.optionalIngredients.length);
    const wasteScore = expiringUsed.length;

    return {
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      difficulty: recipe.difficulty,
      servings: recipe.servings,
      calories: recipe.calories,
      icon: recipe.icon,
      availableIngredients: available,
      missingIngredients: missing,
      instructions: recipe.instructions,
      expiringItemsUsed: expiringUsed,
      isWasteReduction: expiringUsed.length > 0,
      matchPercentage: Math.round(matchScore * 100),
      wasteReductionScore: wasteScore,
    };
  });

  // Sort by waste reduction score first, then overall match percentage
  matchedRecipes.sort((a, b) => b.wasteReductionScore - a.wasteReductionScore || b.matchPercentage - a.matchPercentage);

  return matchedRecipes;
};

module.exports = {
  generateWasteReductionRecipes,
  RECIPE_CATALOG,
};
