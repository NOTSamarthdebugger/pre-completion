import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, Plus, ShieldCheck, Heart } from 'lucide-react';
import { groceryApi } from '../../services/groceryApi';
import { useToast } from '../../context/ToastContext';

const HealthyAlternativeCard = ({ original, alternative, category, icon, reason, onAdded }) => {
  const { addToast } = useToast();
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    try {
      await groceryApi.createItem({
        name: alternative,
        category: category || 'Pantry',
        quantity: 1,
        unit: 'packet',
        estimatedPrice: 75,
        source: 'HEALTHY_ALT',
        icon: icon || '🥗',
        note: `Healthy alternative for ${original}: ${reason}`,
      });
      setAdded(true);
      addToast(`Added ${alternative} (Healthy Swap) to your grocery list!`, 'success');
      if (onAdded) onAdded();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  return (
    <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-100/80 card-hover flex flex-col justify-between">
      <div>
        {/* Swap Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Healthy Mode Swap
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
            Nutrition+
          </span>
        </div>

        {/* Before & After comparison */}
        <div className="flex items-center justify-between my-4 px-2">
          <div className="text-center">
            <span className="block text-xs font-semibold text-slate-400 line-through capitalize">
              {original}
            </span>
            <span className="text-[10px] text-slate-400">Regular</span>
          </div>

          <div className="p-2 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-2xs">
            <ArrowRight className="w-4 h-4" />
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center space-x-1.5">
              <span className="text-xl">{icon}</span>
              <span className="text-sm font-extrabold text-emerald-700">{alternative}</span>
            </div>
            <span className="text-[10px] font-bold text-emerald-600">Recommended</span>
          </div>
        </div>

        {/* Nutritional reason */}
        <div className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100">
          <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
            <span className="text-emerald-800 font-bold">💡 Health Benefit: </span>
            {reason}
          </p>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
        <button
          onClick={handleAdd}
          disabled={added}
          className={`w-full flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-2xl text-xs font-bold transition-all ${
            added
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-xs hover:shadow-emerald-500/20 active:scale-95'
          }`}
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added to List</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Add {alternative}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default HealthyAlternativeCard;
