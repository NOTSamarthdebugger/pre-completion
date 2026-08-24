import React, { useState } from 'react';
import { ChefHat, Clock, Sparkles, Plus, Check, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { recipeApi } from '../../services/recipeApi';
import { useToast } from '../../context/ToastContext';

const RecipeWasteCard = ({ recipe, onViewRecipe, onIngredientsAdded }) => {
  const { addToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddMissing = async (e) => {
    e.stopPropagation();
    if (!recipe.missingIngredients || recipe.missingIngredients.length === 0) return;

    try {
      setAdding(true);
      await recipeApi.addMissingToGrocery(recipe.title, recipe.missingIngredients);
      setAdded(true);
      addToast(`Added ${recipe.missingIngredients.length} missing ingredients to your grocery list!`, 'success');
      if (onIngredientsAdded) onIngredientsAdded();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setAdding(false);
    }
  };

  const hasExpiringUsed = recipe.expiringItemsUsed && recipe.expiringItemsUsed.length > 0;

  return (
    <div
      onClick={() => onViewRecipe(recipe)}
      className="group bg-white p-5 rounded-3xl shadow-soft border border-slate-100/80 card-hover flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* Header Badge */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-2xl p-2 bg-slate-50 group-hover:bg-emerald-50 rounded-2xl border border-slate-100 transition-colors">
              {recipe.icon || '🍳'}
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 leading-snug">{recipe.title}</h3>
              <div className="flex items-center space-x-2 text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {recipe.prepTime} + {recipe.cookTime}
                </span>
                <span>•</span>
                <span>{recipe.difficulty}</span>
              </div>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
            {recipe.matchPercentage}% Match
          </span>
        </div>

        {/* Expiring Ingredients Highlight */}
        {hasExpiringUsed && (
          <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-200/60 mb-3.5">
            <p className="text-[11px] font-bold text-amber-800 flex items-center gap-1.5 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Uses Expiring Pantry Items:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {recipe.expiringItemsUsed.map((ing) => (
                <span
                  key={ing}
                  className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-[10px] font-extrabold"
                >
                  ✓ {ing}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">{recipe.description}</p>

        {/* Available vs Missing Breakdown */}
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-600">
            <span className="flex items-center gap-1 font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              You have:
            </span>
            <span className="text-slate-500 font-medium truncate max-w-[180px]">
              {recipe.availableIngredients?.slice(0, 3).join(', ') || 'None'}
            </span>
          </div>

          {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1 font-semibold text-amber-700">
                <Plus className="w-3.5 h-3.5 text-amber-600" />
                You need:
              </span>
              <span className="text-slate-500 font-medium truncate max-w-[180px]">
                {recipe.missingIngredients.map((m) => m.name).join(', ')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action CTA Buttons */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
        {recipe.missingIngredients && recipe.missingIngredients.length > 0 ? (
          <button
            onClick={handleAddMissing}
            disabled={adding || added}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-2xl text-xs font-bold transition-all ${
              added
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs hover:shadow-emerald-500/20 active:scale-95'
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Ingredients Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Missing to List</span>
              </>
            )}
          </button>
        ) : (
          <div className="flex-1 py-2 px-3 bg-emerald-50 text-emerald-800 text-xs font-bold text-center rounded-2xl border border-emerald-200">
            ✓ Ready to Cook!
          </div>
        )}

        <button
          onClick={() => onViewRecipe(recipe)}
          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl transition-colors"
          title="View Recipe Details"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default RecipeWasteCard;
