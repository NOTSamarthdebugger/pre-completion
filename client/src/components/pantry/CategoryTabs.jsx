import React from 'react';

const CATEGORIES = [
  { id: 'All', label: 'All', icon: '🛒' },
  { id: 'Vegetables', label: 'Vegetables', icon: '🥬' },
  { id: 'Fruits', label: 'Fruits', icon: '🍎' },
  { id: 'Dairy', label: 'Dairy', icon: '🥛' },
  { id: 'Eggs', label: 'Eggs', icon: '🥚' },
  { id: 'Grains', label: 'Grains', icon: '🌾' },
  { id: 'Pantry', label: 'Pantry', icon: '🥫' },
  { id: 'Snacks', label: 'Snacks', icon: '🍪' },
  { id: 'Beverages', label: 'Beverages', icon: '🥤' },
  { id: 'Meat', label: 'Meat', icon: '🥩' },
  { id: 'Frozen', label: 'Frozen', icon: '🧊' },
];

const CategoryTabs = ({ selectedCategory, onSelectCategory }) => {
  return (
    <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none py-1">
      {CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              isSelected
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20 scale-105'
                : 'bg-white text-slate-600 hover:bg-slate-100/80 border border-slate-100'
            }`}
          >
            <span className="text-sm">{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryTabs;
