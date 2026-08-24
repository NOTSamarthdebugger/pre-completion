import React, { useState } from 'react';
import { Sparkles, Plus, Check } from 'lucide-react';
import { groceryApi } from '../../services/groceryApi';
import { useToast } from '../../context/ToastContext';

const SmartSuggestions = ({ onItemsAdded, existingItems = [] }) => {
  const { addToast } = useToast();
  const [addingAll, setAddingAll] = useState(false);
  const [addedNames, setAddedNames] = useState(new Set());

  // Suggestions curated based on grocery patterns
  const suggestions = [
    { name: 'Garlic Bulbs', category: 'Vegetables', icon: '🧄', quantity: 2, unit: 'bulbs', price: 30, reason: 'Essential seasoning for everyday cooking' },
    { name: 'Parmesan Cheese', category: 'Dairy', icon: '🧀', quantity: 100, unit: 'g', price: 120, reason: 'Great topping for pasta and bakes' },
    { name: 'Dried Oregano', category: 'Pantry', icon: '🌿', quantity: 1, unit: 'bottle', price: 45, reason: 'Pairs well with sauces and toast' },
  ].filter((s) => !existingItems.some((e) => e.name.toLowerCase() === s.name.toLowerCase()));

  if (suggestions.length === 0) return null;

  const handleAddSingle = async (s) => {
    try {
      await groceryApi.createItem({
        name: s.name,
        category: s.category,
        quantity: s.quantity,
        unit: s.unit,
        estimatedPrice: s.price,
        source: 'AI_RECOMMENDATION',
        icon: s.icon,
        note: `AI: ${s.reason}`,
      });
      setAddedNames((prev) => new Set([...prev, s.name]));
      addToast(`Added ${s.name} to grocery list!`, 'success');
      if (onItemsAdded) onItemsAdded();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleAddAll = async () => {
    try {
      setAddingAll(true);
      for (const s of suggestions) {
        if (!addedNames.has(s.name)) {
          await groceryApi.createItem({
            name: s.name,
            category: s.category,
            quantity: s.quantity,
            unit: s.unit,
            estimatedPrice: s.price,
            source: 'AI_RECOMMENDATION',
            icon: s.icon,
            note: `AI: ${s.reason}`,
          });
        }
      }
      addToast(`Added all ${suggestions.length} suggestions to your list!`, 'success');
      if (onItemsAdded) onItemsAdded();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setAddingAll(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-violet-50/80 via-white to-violet-50/30 p-6 rounded-3xl border border-violet-200/60 shadow-soft">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">You May Also Need</h3>
            <p className="text-xs text-violet-600">Smart complementary ingredients</p>
          </div>
        </div>

        <button
          onClick={handleAddAll}
          disabled={addingAll}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-violet-500/20 transition-all active:scale-95 disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add All</span>
        </button>
      </div>

      {/* Suggestion Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {suggestions.map((s) => {
          const isAdded = addedNames.has(s.name);
          return (
            <div
              key={s.name}
              className="bg-white p-3.5 rounded-2xl border border-violet-100 shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center space-x-2.5">
                  <span className="text-xl p-1.5 bg-slate-50 rounded-xl border border-slate-100">{s.icon}</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{s.name}</h4>
                    <p className="text-[10px] text-slate-500">
                      {s.quantity} {s.unit} • ₹{s.price}
                    </p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 line-clamp-1">{s.reason}</p>
              </div>

              <button
                onClick={() => handleAddSingle(s)}
                disabled={isAdded}
                className={`mt-3 w-full flex items-center justify-center space-x-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isAdded
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-violet-50 hover:bg-violet-100 text-violet-700'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SmartSuggestions;
