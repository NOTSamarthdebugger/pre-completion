import React from 'react';
import { ShoppingCart, Check, ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { groceryApi } from '../../services/groceryApi';
import { useToast } from '../../context/ToastContext';

const QuickGroceryPreview = ({ groceryData, onUpdate, loading, onOpenAddModal }) => {
  const { addToast } = useToast();

  const handleToggle = async (item) => {
    try {
      await groceryApi.togglePurchased(item._id);
      addToast(
        item.purchased ? `Unmarked ${item.name}` : `Marked ${item.name} as purchased!`,
        'success'
      );
      if (onUpdate) onUpdate();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const items = groceryData?.data || [];
  const pendingCount = groceryData?.pendingCount || 0;

  if (loading) {
    return <div className="h-44 bg-white rounded-3xl p-5 shadow-soft border border-slate-100 animate-pulse" />;
  }

  return (
    <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Grocery List</h2>
              <p className="text-xs text-slate-500">{pendingCount} items pending</p>
            </div>
          </div>
          <Link
            to="/grocery"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>Open List</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Grocery Preview Items */}
        {items.length === 0 ? (
          <div className="text-center py-6 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-xs font-semibold">Your grocery list is empty.</p>
            <p className="text-[11px] text-slate-400 mt-1">Add essentials or accept AI recommendations!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.slice(0, 4).map((item) => (
              <div
                key={item._id}
                onClick={() => handleToggle(item)}
                className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                  item.purchased
                    ? 'bg-slate-50 border-slate-100 opacity-60'
                    : 'bg-white hover:bg-emerald-50/40 border-slate-200/70'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                      item.purchased
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {item.purchased && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span className="text-xl">{item.icon || '🛒'}</span>
                  <div>
                    <p
                      className={`text-xs font-bold ${
                        item.purchased ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {item.quantity} {item.unit}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                    item.priority === 'HIGH'
                      ? 'bg-rose-100 text-rose-700'
                      : item.priority === 'MEDIUM'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Add CTA */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={onOpenAddModal}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-bold transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Quick Add Item</span>
        </button>
      </div>
    </div>
  );
};

export default QuickGroceryPreview;
