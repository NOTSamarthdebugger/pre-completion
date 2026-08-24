import React, { useState, useEffect } from 'react';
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
  Other: '📦',
};

const UNITS = ['pieces', 'kg', 'g', 'liter', 'ml', 'packet', 'box', 'can', 'bunch', 'bottle', 'jar'];

const PantryFormModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const isEdit = !!initialData;

  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    quantity: 1,
    unit: 'pieces',
    minimumQuantity: 1,
    expiryDate: '',
    price: 50,
    icon: '🥬',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      const expDate = initialData.expiryDate
        ? new Date(initialData.expiryDate).toISOString().split('T')[0]
        : '';
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'Vegetables',
        quantity: initialData.quantity || 1,
        unit: initialData.unit || 'pieces',
        minimumQuantity: initialData.minimumQuantity || 1,
        expiryDate: expDate,
        price: initialData.price || 50,
        icon: initialData.icon || '📦',
      });
    } else {
      // Default expiry 5 days from today
      const defaultExp = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      setFormData({
        name: '',
        category: 'Vegetables',
        quantity: 1,
        unit: 'pieces',
        minimumQuantity: 1,
        expiryDate: defaultExp,
        price: 50,
        icon: '🥬',
      });
    }
  }, [initialData, isOpen]);

  const handleCategoryChange = (cat) => {
    setFormData((prev) => ({
      ...prev,
      category: cat,
      icon: CATEGORY_ICONS[cat] || '📦',
    }));
  };

  const setPresetExpiry = (days) => {
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    setFormData((prev) => ({ ...prev, expiryDate: d.toISOString().split('T')[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSubmit(formData);
    setLoading(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Pantry Item' : 'Add Pantry Item'}
      maxWidth="max-w-lg"
    >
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
              placeholder="e.g. Fresh Cow Milk, Organic Spinach..."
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

        {/* Minimum Threshold Quantity */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Minimum Stock Threshold (Alerts when stock ≤ this)
          </label>
          <input
            type="number"
            step="any"
            min="0"
            required
            value={formData.minimumQuantity}
            onChange={(e) =>
              setFormData({ ...formData, minimumQuantity: parseFloat(e.target.value) || 0 })
            }
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Expiry Date */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Expiry Date
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPresetExpiry(3)}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[10px] font-bold text-slate-600"
              >
                +3d
              </button>
              <button
                type="button"
                onClick={() => setPresetExpiry(7)}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[10px] font-bold text-slate-600"
              >
                +7d
              </button>
              <button
                type="button"
                onClick={() => setPresetExpiry(30)}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[10px] font-bold text-slate-600"
              >
                +1mo
              </button>
            </div>
          </div>
          <input
            type="date"
            required
            value={formData.expiryDate}
            onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          />
        </div>

        {/* Submit Actions */}
        <div className="pt-4 flex items-center justify-end space-x-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            {isEdit ? 'Save Changes' : 'Add to Pantry'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default PantryFormModal;
