import React from 'react';
import { Sparkles, Leaf, Apple, Utensils } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ShoppingPreferenceBar = ({ onPreferenceChange }) => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const handleModeChange = async (mode) => {
    try {
      await updateProfile({ shoppingMode: mode });
      addToast(`Switched to ${mode === 'healthy' ? 'Healthy' : 'Regular'} Mode!`, 'success');
      if (onPreferenceChange) onPreferenceChange();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleDietChange = async (diet) => {
    try {
      await updateProfile({ dietaryPreference: diet });
      addToast(`Updated dietary preference to ${diet}!`, 'success');
      if (onPreferenceChange) onPreferenceChange();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const currentMode = user?.shoppingMode || 'healthy';
  const currentDiet = user?.dietaryPreference || 'vegetarian';

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      {/* Shopping Mode Selector */}
      <div>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
          Shopping Mode
        </span>
        <div className="flex items-center bg-slate-100/80 p-1 rounded-2xl">
          <button
            onClick={() => handleModeChange('healthy')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              currentMode === 'healthy'
                ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-emerald-500/20'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🥗</span>
            <span>Healthy</span>
          </button>
          <button
            onClick={() => handleModeChange('regular')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              currentMode === 'regular'
                ? 'bg-white text-slate-800 shadow-xs ring-1 ring-slate-300'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🛒</span>
            <span>Regular</span>
          </button>
        </div>
      </div>

      {/* Dietary Preference Selector */}
      <div>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
          Dietary Preference
        </span>
        <div className="flex items-center space-x-2">
          {[
            { id: 'vegetarian', label: 'Vegetarian', icon: '🥬' },
            { id: 'vegan', label: 'Vegan', icon: '🌱' },
            { id: 'non_vegetarian', label: 'Non-Veg', icon: '🍗' },
          ].map((d) => (
            <button
              key={d.id}
              onClick={() => handleDietChange(d.id)}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-2xl text-xs font-semibold border transition-all ${
                currentDiet === d.id
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-2xs font-bold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{d.icon}</span>
              <span>{d.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShoppingPreferenceBar;
