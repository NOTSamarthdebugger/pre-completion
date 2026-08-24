import React from 'react';
import { Lightbulb, AlertTriangle, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';

const SpendingInsightsList = ({ insights = [], recentPurchases = [], currency = '₹' }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* AI Insights Card */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80">
        <div className="flex items-center space-x-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">CartMind Spending Insights</h3>
            <p className="text-xs text-slate-500">Automated budget & pattern analysis</p>
          </div>
        </div>

        {insights.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <p className="text-xs font-medium">No spending anomalies detected this month.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {insights.map((insight, idx) => {
              const isWarning = insight.type === 'warning' || insight.type === 'danger';
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all ${
                    isWarning
                      ? 'bg-amber-50/60 border-amber-200/80 text-amber-900'
                      : 'bg-emerald-50/60 border-emerald-200/80 text-emerald-900'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <span className="p-2 rounded-xl bg-white shadow-2xs">
                      {isWarning ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      )}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold">{insight.title}</h4>
                      <p className="text-xs mt-1 text-slate-700 font-medium leading-relaxed">
                        {insight.message}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Purchases List */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80">
        <h3 className="text-base font-bold text-slate-900 mb-1">Recent Grocery Purchases</h3>
        <p className="text-xs text-slate-500 mb-4">Synced from grocery completions</p>

        {recentPurchases.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <p className="text-xs font-medium">No purchases recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {recentPurchases.map((p) => {
              const pDate = new Date(p.purchaseDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });
              return (
                <div
                  key={p._id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl p-2 bg-white rounded-xl shadow-2xs border border-slate-100">
                      {p.icon || '🛍️'}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{p.itemName}</h4>
                      <p className="text-[10px] text-slate-500">
                        {p.quantity} {p.unit} • {p.category}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-slate-900">
                      {currency}{p.price}
                    </span>
                    <span className="block text-[10px] text-slate-400">{pDate}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SpendingInsightsList;
