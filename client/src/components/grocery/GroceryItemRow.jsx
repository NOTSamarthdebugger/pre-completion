import React from 'react';
import { Check, Trash2, Edit2, Sparkles, AlertCircle } from 'lucide-react';
import Badge from '../common/Badge';

const GroceryItemRow = ({ item, onTogglePurchased, onDelete, onEdit }) => {
  const getSourceBadge = () => {
    switch (item.source) {
      case 'AI_RECOMMENDATION':
        return (
          <Badge variant="ai" size="xs" className="flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            AI Recommended
          </Badge>
        );
      case 'LOW_STOCK':
        return (
          <Badge variant="warning" size="xs" className="flex items-center gap-1">
            <AlertCircle className="w-2.5 h-2.5" />
            Low Stock
          </Badge>
        );
      case 'HEALTHY_ALT':
        return (
          <Badge variant="success" size="xs">
            🥗 Healthy Swap
          </Badge>
        );
      case 'SMART_PAIRING':
        return (
          <Badge variant="ai" size="xs">
            🔗 Smart Pair
          </Badge>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = () => {
    if (item.priority === 'HIGH') return <Badge variant="high" size="xs">HIGH</Badge>;
    if (item.priority === 'MEDIUM') return <Badge variant="medium" size="xs">MED</Badge>;
    return <Badge variant="low" size="xs">LOW</Badge>;
  };

  return (
    <div
      className={`group flex items-center justify-between p-4 rounded-3xl border transition-all duration-200 ${
        item.purchased
          ? 'bg-slate-50/80 border-slate-200/60 opacity-60'
          : 'bg-white hover:bg-emerald-50/20 border-slate-100 shadow-soft'
      }`}
    >
      {/* Left: Checkbox + Food Icon + Name + Details */}
      <div className="flex items-center space-x-3.5 flex-1 min-w-0">
        {/* Toggle Checkbox */}
        <button
          onClick={() => onTogglePurchased(item)}
          className={`w-6 h-6 rounded-xl border flex items-center justify-center transition-all ${
            item.purchased
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
              : 'border-slate-300 hover:border-emerald-500 bg-white'
          }`}
        >
          {item.purchased && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        <span className="text-2xl p-2 bg-slate-50 group-hover:bg-emerald-50 rounded-2xl border border-slate-100/80 flex-shrink-0">
          {item.icon || '🛒'}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <h4
              className={`text-sm font-bold truncate ${
                item.purchased ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {item.name}
            </h4>
            {getSourceBadge()}
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
            <span>
              {item.quantity} {item.unit}
            </span>
            <span>•</span>
            <span>{item.category}</span>
            {item.estimatedPrice > 0 && (
              <>
                <span>•</span>
                <span>est. ₹{item.estimatedPrice}</span>
              </>
            )}
          </p>
          {item.note && <p className="text-[11px] text-violet-600 font-medium mt-0.5 line-clamp-1">{item.note}</p>}
        </div>
      </div>

      {/* Right: Priority & Action Buttons */}
      <div className="flex items-center space-x-2.5 flex-shrink-0 ml-3">
        {getPriorityBadge()}

        <button
          onClick={() => onEdit(item)}
          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors opacity-80 group-hover:opacity-100"
          title="Edit item"
        >
          <Edit2 className="w-4 h-4" />
        </button>

        <button
          onClick={() => onDelete(item._id)}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors opacity-80 group-hover:opacity-100"
          title="Remove from list"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default GroceryItemRow;
