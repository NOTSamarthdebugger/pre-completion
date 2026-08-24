import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Sparkles, PieChart } from 'lucide-react';

const BottomNav = () => {
  const tabs = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/pantry', label: 'Pantry', icon: Package },
    { to: '/grocery', label: 'List', icon: ShoppingCart },
    { to: '/ai', label: 'AI Hub', icon: Sparkles, isAi: true },
    { to: '/spending', label: 'Spend', icon: PieChart },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-100 px-3 py-2 flex items-center justify-around shadow-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
                isActive
                  ? tab.isAi
                    ? 'text-violet-600 font-bold scale-105'
                    : 'text-emerald-600 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-600 font-medium'
              }`
            }
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default BottomNav;
