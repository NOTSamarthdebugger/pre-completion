import React from 'react';
import { PieChart, TrendingUp, TrendingDown, ArrowRight, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';

const SpendingInsightBanner = ({ spendingData, loading }) => {
  if (loading) {
    return <div className="h-32 bg-white rounded-3xl p-5 shadow-soft border border-slate-100 animate-pulse" />;
  }

  const spend = spendingData?.data || {};
  const currentTotal = spend.currentTotal || 0;
  const budget = spend.budget || 5000;
  const currency = spend.currency || '₹';
  const momChange = spend.momChangePercent || 0;
  const topInsight = spend.insights?.[0];

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-3xl shadow-xl border border-slate-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
          <PieChart className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {spend.month || 'Current Month'} Spending
            </span>
            {momChange !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  momChange < 0
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                {momChange < 0 ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                {Math.abs(momChange)}% vs last month
              </span>
            )}
          </div>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {currency}{currentTotal.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              of {currency}{budget.toLocaleString()} monthly budget
            </span>
          </div>
          {topInsight && (
            <p className="text-xs text-slate-300 mt-2 flex items-center gap-1.5 font-medium">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              <span>{topInsight.message}</span>
            </p>
          )}
        </div>
      </div>

      <Link
        to="/spending"
        className="flex items-center space-x-2 px-5 py-3 bg-white hover:bg-slate-100 text-slate-900 rounded-2xl text-xs font-extrabold transition-all shadow-md flex-shrink-0 hover:scale-105 active:scale-95"
      >
        <span>View Breakdown & Insights</span>
        <ArrowRight className="w-4 h-4 text-emerald-600" />
      </Link>
    </div>
  );
};

export default SpendingInsightBanner;
