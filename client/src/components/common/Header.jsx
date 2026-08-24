import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Bell, Sparkles, Leaf, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/notificationApi';

const Header = ({ onOpenSearch }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await notificationApi.getNotifications();
        if (res.success) {
          setUnreadCount(res.unreadCount || 0);
        }
      } catch (err) {
        // Silently handle
      }
    };

    fetchNotifications();
  }, []);

  // Refresh the unread badge whenever the user navigates to another page,
  // so marking notifications read is reflected without a full reload.
  useEffect(() => {
    const refreshUnreadCount = async () => {
      try {
        const res = await notificationApi.getNotifications();
        if (res.success) {
          setUnreadCount(res.unreadCount || 0);
        }
      } catch (err) {
        // Silently handle
      }
    };

    refreshUnreadCount();
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-20 glass-panel border-b border-slate-100/80 px-4 md:px-8 py-3.5 flex items-center justify-between transition-all">
      {/* Mobile Logo & Greeting */}
      <div className="flex items-center space-x-3">
        <Link to="/dashboard" className="lg:hidden flex items-center space-x-2">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-sm">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-slate-900 text-lg">
            CartMind<span className="text-emerald-500">AI</span>
          </span>
        </Link>

        {/* Desktop Greeting */}
        <div className="hidden lg:block">
          <h1 className="text-xl font-bold text-slate-900">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Chef'} 👋
          </h1>
          <p className="text-xs text-slate-500">Here's what's happening with your pantry today.</p>
        </div>
      </div>

      {/* Center/Right Actions */}
      <div className="flex items-center space-x-3">
        {/* Search Bar Trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center space-x-2.5 bg-slate-100/80 hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 px-3.5 py-2 rounded-2xl text-xs font-medium transition-colors border border-slate-200/50"
        >
          <Search className="w-4 h-4 text-slate-400" />
          <span className="hidden sm:inline">Search pantry, list, recipes...</span>
          <span className="sm:hidden">Search</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-white rounded-md border border-slate-200 shadow-2xs">
            /
          </kbd>
        </button>

        {/* Shopping Mode & Dietary Badges */}
        <div className="hidden md:flex items-center space-x-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 capitalize">
            <Leaf className="w-3.5 h-3.5" />
            {user?.dietaryPreference || 'Vegetarian'}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200/60 capitalize">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            {user?.shoppingMode || 'Healthy'} Mode
          </span>
        </div>

        {/* Notification Bell */}
        <Link
          to="/notifications"
          className="relative p-2.5 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 rounded-2xl border border-slate-100 shadow-2xs transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* User Profile Avatar */}
        <Link
          to="/profile"
          className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold flex items-center justify-center text-sm shadow-sm hover:ring-2 hover:ring-emerald-400 hover:ring-offset-2 transition-all"
        >
          {user?.name?.charAt(0) || 'U'}
        </Link>
      </div>
    </header>
  );
};

export default Header;
