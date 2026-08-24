import React from 'react';
import { Sparkles, Plus, Check, X } from 'lucide-react';
import { groceryApi } from '../../services/groceryApi';
import { useToast } from '../../context/ToastContext';

const SmartPairingSheet = ({ triggerItemName, pairings, onClose, onItemAdded }) => {
  const { addToast } = useToast();
  const [addedNames, setAddedNames] = React.useState(new Set());

  if (!pairings || pairings.length === 0) return null;

  const handleAddPair = async (p) => {
    try {
      await groceryApi.createItem({
        name: p.name,
        category: p.category,
        quantity: p.quantity,
        unit: p.unit,
        estimatedPrice: p.price,
        source: 'SMART_PAIRING',
        icon: p.icon,
        note: `AI: Smart pairing with ${triggerItemName}`,
      });
      setAddedNames((prev) => new Set([...prev, p.name]));
      addToast(`Added ${p.name} to grocery list!`, 'success');
      if (onItemAdded) onItemAdded();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  return (
    <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-700 text-white p-5 rounded-3xl shadow-xl animate-in slide-in-from-bottom-3 duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-violet-200" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-100">
            Smart Pairing for "{triggerItemName}"
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/20 rounded-xl transition-colors text-white/80 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-violet-100 font-medium mb-4">
        Users who buy {triggerItemName} frequently pair it with these essentials:
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {pairings.map((p) => {
          const isAdded = addedNames.has(p.name);
          return (
            <div
              key={p.name}
              className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 flex flex-col justify-between"
            >
              <div className="flex items-center space-x-2">
                <span className="text-xl">{p.icon || '🛍️'}</span>
                <div>
                  <h4 className="text-xs font-bold truncate">{p.name}</h4>
                  <p className="text-[10px] text-violet-200">₹{p.price}</p>
                </div>
              </div>
              <button
                onClick={() => handleAddPair(p)}
                disabled={isAdded}
                className={`mt-2.5 w-full flex items-center justify-center space-x-1 py-1 px-2 rounded-xl text-[11px] font-bold transition-all ${
                  isAdded
                    ? 'bg-emerald-400 text-emerald-950 font-extrabold'
                    : 'bg-white hover:bg-violet-50 text-violet-900 active:scale-95'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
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

export default SmartPairingSheet;
