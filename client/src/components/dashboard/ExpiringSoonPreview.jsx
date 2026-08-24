import React from 'react';
import { AlertTriangle, ChefHat, ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const ExpiringSoonPreview = ({ items, loading }) => {
  if (loading) {
    return <div className="h-44 bg-white rounded-3xl p-5 shadow-soft border border-slate-100 animate-pulse" />;
  }

  const expiringList = items || [];

  return (
    <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Expiring Soon</h2>
              <p className="text-xs text-slate-500">Prevent food waste & save money</p>
            </div>
          </div>
          <Link
            to="/pantry?filter=expiring"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Expiring List */}
        {expiringList.length === 0 ? (
          <div className="text-center py-6 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-xs font-semibold">🎉 No items expiring in the next 3 days!</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {expiringList.slice(0, 3).map((item) => {
              const isTomorrowOrToday = item.daysUntilExpiry <= 1;
              return (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-amber-50/40 border border-amber-200/60"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{item.icon || '🥛'}</span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {item.quantity} {item.unit}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold ${
                      isTomorrowOrToday ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {item.expiryLabel}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Recipe Waste Reduction CTA */}
      {expiringList.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <Link
            to="/ai?tab=recipes"
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-2xl text-xs font-bold shadow-xs hover:shadow-emerald-500/20 transition-all"
          >
            <ChefHat className="w-4 h-4" />
            <span>Cook with Expiring Items (AI Recipes)</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default ExpiringSoonPreview;
