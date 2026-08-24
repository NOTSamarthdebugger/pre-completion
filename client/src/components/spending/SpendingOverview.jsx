import React from 'react';
import { PieChart, TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react';

const SpendingOverview = ({ data }) => {
  const currentTotal = data?.currentTotal || 0;
  const prevTotal = data?.prevTotal || 0;
  const budget = data?.budget || 5000;
  const currency = data?.currency || '₹';
  const momChange = data?.momChangePercent || 0;
  const budgetUsage = data?.budgetUsagePercent || Math.round((currentTotal / (budget || 1)) * 100);
  const remainingBudget = Math.max(0, budget - currentTotal);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Current Month Spend Card */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Wallet className="w-5 h-5" />
          </span>
          {momChange !== 0 && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold ${
                momChange < 0
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {momChange < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
              {Math.abs(momChange)}% vs last mo
            </span>
          )}
        </div>
        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-500">
            {data?.month || 'August'} Total Spending
          </p>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {currency}{currentTotal.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Previous month: {currency}{prevTotal.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Monthly Budget Card */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="p-3 rounded-2xl bg-violet-50 text-violet-600 border border-violet-100">
            <Target className="w-5 h-5" />
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-violet-50 text-violet-700 border border-violet-200">
            {budgetUsage}% Used
          </span>
        </div>
        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-500">Monthly Grocery Budget</p>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {currency}{budget.toLocaleString()}
          </p>
          {/* Progress Bar */}
          <div className="w-full bg-slate-100 h-2.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetUsage > 90 ? 'bg-rose-500' : budgetUsage > 75 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, budgetUsage)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Remaining Budget Card */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="p-3 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <PieChart className="w-5 h-5" />
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-teal-50 text-teal-700 border border-teal-200">
            Safe
          </span>
        </div>
        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-500">Remaining Budget</p>
          <p className="text-3xl font-extrabold text-emerald-600 tracking-tight mt-1">
            {currency}{remainingBudget.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Available for remaining groceries
          </p>
        </div>
      </div>
    </div>
  );
};

export default SpendingOverview;
