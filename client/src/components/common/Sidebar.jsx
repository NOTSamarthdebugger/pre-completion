import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Sparkles,
  PieChart,
  Bell,
  User,
  LogOut,
  Database,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { notificationApi } from '../../services/notificationApi';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSeedData = async () => {
    try {
      addToast('Populating demo pantry, items, and AI data...', 'info');
      await notificationApi.seedDemoData();
      addToast('Demo data seeded successfully!', 'success');
      window.location.reload();
    } catch (error) {
      addToast(error.message, 'danger');
    }
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/pantry', label: 'Pantry', icon: Package },
    { to: '/grocery', label: 'Grocery List', icon: ShoppingCart },
    { to: '/ai', label: 'CartMind AI', icon: Sparkles, isAi: true },
    { to: '/spending', label: 'Spending', icon: PieChart },
    { to: '/notifications', label: 'Alerts', icon: Bell },
    { to: '/profile', label: 'Profile & Settings', icon: User },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-100 min-h-screen sticky top-0 p-5 select-none z-30">
      {/* Brand Logo */}
      <div className="flex items-center space-x-3 px-2 py-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
          <ShoppingCart className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
            CartMind<span className="text-emerald-500">AI</span>
          </span>
          <p className="text-[11px] font-medium text-slate-400">Smart Grocery Planning</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 ${
                  isActive
                    ? item.isAi
                      ? 'bg-violet-50 text-violet-700 shadow-sm border border-violet-100'
                      : 'bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  item.isAi ? 'text-violet-500' : 'text-slate-400 group-hover:text-emerald-500'
                }`}
              />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Quick Demo Seed & User Box */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        {/* Seed Demo Button */}
        <button
          onClick={handleSeedData}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold transition-colors border border-emerald-200/60"
        >
          <Database className="w-4 h-4 text-emerald-600" />
          <span>Load Demo Data</span>
        </button>

        {/* User Card */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-slate-900 truncate">{user?.name || 'User'}</p>
              <p className="text-[10px] text-slate-500 truncate capitalize">
                {user?.dietaryPreference} • {user?.shoppingMode}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Logout"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
