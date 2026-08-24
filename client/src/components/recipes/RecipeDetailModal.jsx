import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { ChefHat, Clock, Flame, Users, CheckCircle2, Plus, Check, Sparkles } from 'lucide-react';
import { recipeApi } from '../../services/recipeApi';
import { useToast } from '../../context/ToastContext';

const RecipeDetailModal = ({ isOpen, onClose, recipe, onIngredientsAdded }) => {
  const { addToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  if (!recipe) return null;

  const handleAddMissing = async () => {
    if (!recipe.missingIngredients || recipe.missingIngredients.length === 0) return;

    try {
      setAdding(true);
      await recipeApi.addMissingToGrocery(recipe.title, recipe.missingIngredients);
      setAdded(true);
      addToast(`Added missing ingredients for ${recipe.title} to your grocery list!`, 'success');
      if (onIngredientsAdded) onIngredientsAdded();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={recipe.title} maxWidth="max-w-2xl">
      <div className="space-y-6">
        {/* Header Summary */}
        <div className="flex items-center space-x-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <span className="text-4xl p-3 bg-white rounded-2xl shadow-2xs border border-slate-200">
            {recipe.icon || '🍳'}
          </span>
          <div className="flex-1">
            <h4 className="text-base font-bold text-slate-900">{recipe.title}</h4>
            <p className="text-xs text-slate-500 mt-0.5">{recipe.description}</p>
            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                {recipe.prepTime} Prep • {recipe.cookTime} Cook
              </span>
              <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                {recipe.calories} kcal
              </span>
              <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                <Users className="w-3.5 h-3.5 text-violet-500" />
                {recipe.servings} Servings
              </span>
            </div>
          </div>
        </div>

        {/* Ingredients Checklist: In Pantry vs Missing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Available Ingredients */}
          <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
            <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5 mb-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              In Your Pantry ({recipe.availableIngredients?.length || 0})
            </h5>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {recipe.availableIngredients?.map((ing) => (
                <li key={ing} className="flex items-center space-x-2 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Missing Ingredients */}
          <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
            <h5 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5 mb-2.5">
              <Plus className="w-4 h-4 text-amber-600" />
              Missing Ingredients ({recipe.missingIngredients?.length || 0})
            </h5>
            {recipe.missingIngredients && recipe.missingIngredients.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-slate-700">
                {recipe.missingIngredients.map((ing) => (
                  <li key={ing.name} className="flex items-center justify-between font-medium">
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      <span>{ing.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-normal">est. ₹{ing.estimatedPrice}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-700 font-semibold">You have all ingredients ready!</p>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
            Step-by-Step Instructions
          </h5>
          <ol className="space-y-2.5 text-xs text-slate-700 leading-relaxed list-decimal list-inside bg-slate-50 p-4 rounded-2xl border border-slate-100">
            {recipe.instructions?.map((step, idx) => (
              <li key={idx} className="font-medium">
                <span className="font-normal">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Modal Actions */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>

          {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
            <Button
              variant="primary"
              onClick={handleAddMissing}
              loading={adding}
              disabled={added}
              icon={added ? Check : Plus}
            >
              {added ? 'Missing Ingredients Added' : 'Add Missing Ingredients to Grocery List'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RecipeDetailModal;
