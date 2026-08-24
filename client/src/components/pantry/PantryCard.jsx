import React, { useState } from 'react';
import { Plus, Minus, Edit2, Trash2, ShoppingCart, Clock, AlertTriangle, Check } from 'lucide-react';
import Badge from '../common/Badge';

const PantryCard = ({ item, onAdjustQuantity, onEdit, onDelete, onAddToList }) => {
  const [adjusting, setAdjusting] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdjust = async (delta) => {
    setAdjusting(true);
    await onAdjustQuantity(item._id, delta);
    setAdjusting(false);
  };

  const handleAdd = async () => {
    setAdded(true);
    await onAddToList(item);
    setTimeout(() => setAdded(false), 2000);
  };

  // Status badge styling
  const getStatusBadge = () => {
    if (item.expiryStatus === 'expired') {
      return <Badge variant="danger" size="xs">✕ Expired</Badge>;
    }
    if (item.expiryStatus === 'critical') {
      return <Badge variant="danger" size="xs">⚠️ {item.expiryLabel}</Badge>;
    }
    if (item.expiryStatus === 'expiring_soon') {
      return <Badge variant="warning" size="xs">⚠️ {item.expiryLabel}</Badge>;
    }
    return <Badge variant="success" size="xs">✓ {item.expiryLabel || 'Safe'}</Badge>;
  };

  return (
    <div className="group relative bg-white p-5 rounded-3xl shadow-soft border border-slate-100/80 card-hover flex flex-col justify-between">
      {/* Top Details & Badges */}
      <div>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-3xl p-3 bg-slate-50 group-hover:bg-emerald-50 rounded-2xl transition-colors border border-slate-100/80 flex items-center justify-center">
              {item.icon || '📦'}
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {item.category}
              </span>
              <h3 className="text-base font-extrabold text-slate-900 leading-snug">{item.name}</h3>
            </div>
          </div>

          {/* Action Menu */}
          <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(item)}
              className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
              title="Edit Item"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(item._id)}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              title="Delete Item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          {getStatusBadge()}
          {item.isLowStock && (
            <Badge variant="warning" size="xs">
              📉 Running Low
            </Badge>
          )}
        </div>
      </div>

      {/* Bottom Quantity Control & Add To List */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-3">
        {/* Quantity Adjuster */}
        <div className="flex items-center justify-between bg-slate-50 p-2 rounded-2xl border border-slate-100">
          <button
            onClick={() => handleAdjust(-1)}
            disabled={adjusting || item.quantity <= 0}
            className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold shadow-2xs border border-slate-200 disabled:opacity-30 transition-all active:scale-95"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <div className="text-center">
            <span className="text-sm font-extrabold text-slate-900">
              {item.quantity} {item.unit}
            </span>
            <span className="block text-[10px] text-slate-400">min: {item.minimumQuantity} {item.unit}</span>
          </div>

          <button
            onClick={() => handleAdjust(1)}
            disabled={adjusting}
            className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold shadow-2xs border border-slate-200 transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Add to List Button */}
        <button
          onClick={handleAdd}
          disabled={added}
          className={`w-full flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-2xl text-xs font-bold transition-all ${
            added
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs hover:shadow-emerald-500/20 active:scale-95'
          }`}
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added to List</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Grocery List</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PantryCard;
