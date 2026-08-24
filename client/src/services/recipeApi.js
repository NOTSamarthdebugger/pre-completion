import api from './api';

export const recipeApi = {
  getWasteReductionRecipes: () => api.get('/recipes/waste-reduction'),
  addMissingToGrocery: (recipeTitle, missingIngredients) =>
    api.post('/recipes/add-missing-to-grocery', { recipeTitle, missingIngredients }),
};
