import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Eggs',
  'Grains',
  'Pantry',
  'Snacks',
  'Beverages',
  'Meat',
  'Frozen',
  'Other',
];

const CATEGORY_ICONS = {
  Vegetables: '🥬',
  Fruits: '🍎',
  Dairy: '🥛',
  Eggs: '🥚',
  Grains: '🌾',
  Pantry: '🥫',
  Snacks: '🍪',
  Beverages: '🥤',
  Meat: '🥩',
  Frozen: '🧊',
  Other: '🛒',
};

const UNITS = ['pieces', 'kg', 'g', 'liter', 'ml', 'packet', 'box', 'can', 'bunch', 'bottle', 'jar'];

const AddGroceryModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    quantity: 1,
    unit: 'pieces',
    priority: 'MEDIUM',
    estimatedPrice: 50,
    icon: '🥬',
    note: '',
  });

  const [loading, setLoading] = useState(false);

  const handleCategoryChange = (cat) => {
    setFormData((prev) => ({
      ...prev,
      category: cat,
      icon: CATEGORY_ICONS[cat] || '🛒',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSubmit(formData);
    setLoading(false);
    setFormData({
      name: '',
      category: 'Vegetables',
      quantity: 1,
      unit: 'pieces',
      priority: 'MEDIUM',
      estimatedPrice: 50,
      icon: '🥬',
      note: '',
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Item to Grocery List" maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Item Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Item Name
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              required
              placeholder="e.g. Tomatoes, Bread, Greek Yogurt..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <span className="text-2xl p-2 bg-slate-50 border border-slate-200 rounded-2xl">
              {formData.icon}
            </span>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_ICONS[c]} {c}
              </option>
            ))}
          </select>
        </div>

        {/* Quantity and Unit */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Quantity
            </label>
            <input
              type="number"
              step="any"
              min="0.1"
              required
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Unit
            </label>
            <select
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Priority & Estimated Price */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="HIGH">🔴 High Priority</option>
              <option value="MEDIUM">🟡 Medium Priority</option>
              <option value="LOW">⚪ Low Priority</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Estimated Price (₹)
            </label>
            <input
              type="number"
              min="0"
              value={formData.estimatedPrice}
              onChange={(e) => setFormData({ ...formData, estimatedPrice: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Note (optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Brand preference, for weekend pasta"
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Submit Actions */}
        <div className="pt-4 flex items-center justify-end space-x-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Add to List
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddGroceryModal;
