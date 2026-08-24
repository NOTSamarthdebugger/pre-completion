import React from 'react';
import { Package, AlertTriangle, TrendingDown, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const PantrySummary = ({ summary, loading }) => {
  const cards = [
    {
      title: 'Total Pantry Items',
      count: summary?.totalItems || 0,
      sublabel: 'Actively tracked',
      icon: Package,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      badge: 'Inventory',
      badgeColor: 'bg-emerald-100 text-emerald-800',
      to: '/pantry',
    },
    {
      title: 'Expiring Soon',
      count: summary?.expiringSoonCount || 0,
      sublabel: 'Within 3 days',
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      badge: 'Action Needed',
      badgeColor: 'bg-amber-100 text-amber-800',
      to: '/pantry?filter=expiring',
    },
    {
      title: 'Running Low',
      count: summary?.runningLowCount || 0,
      sublabel: 'Below min threshold',
      icon: TrendingDown,
      color: 'bg-rose-50 text-rose-600 border-rose-100',
      badge: 'Restock',
      badgeColor: 'bg-rose-100 text-rose-800',
      to: '/pantry?filter=low-stock',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-white rounded-3xl p-5 shadow-soft border border-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Link
            key={c.title}
            to={c.to}
            className="group relative bg-white p-5 rounded-3xl shadow-soft border border-slate-100/80 card-hover flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className={`p-3 rounded-2xl border ${c.color}`}>
                <Icon className="w-5 h-5" />
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.badgeColor}`}>
                {c.badge}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold text-slate-500">{c.title}</p>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">{c.count}</span>
                <span className="text-xs text-slate-400 font-medium">{c.sublabel}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default PantrySummary;
