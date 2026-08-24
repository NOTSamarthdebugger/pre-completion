import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { notificationApi } from '../services/notificationApi';
import {
  User,
  Mail,
  Shield,
  Leaf,
  Sparkles,
  Wallet,
  Bell,
  Database,
  LogOut,
  Save,
} from 'lucide-react';
import Button from '../components/common/Button';

const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [dietaryPreference, setDietaryPreference] = useState(user?.dietaryPreference || 'vegetarian');
  const [shoppingMode, setShoppingMode] = useState(user?.shoppingMode || 'healthy');
  const [monthlyBudget, setMonthlyBudget] = useState(user?.monthlyBudget || 5000);
  const [currency, setCurrency] = useState(user?.currency || '₹');

  const [notificationPreferences, setNotificationPreferences] = useState(
    user?.notificationPreferences || {
      expiryAlerts: true,
      lowStockAlerts: true,
      aiRecommendations: true,
      spendingAlerts: true,
    }
  );

  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile({
        name,
        dietaryPreference,
        shoppingMode,
        monthlyBudget: Number(monthlyBudget) || 5000,
        currency,
        notificationPreferences,
      });
      addToast('Profile & preferences updated successfully!', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedData = async () => {
    try {
      setSeeding(true);
      addToast('Populating sample pantry, grocery list, and spending data...', 'info');
      await notificationApi.seedDemoData();
      addToast('Demo data seeded successfully!', 'success');
      window.location.reload();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Profile & Preferences</h2>
        <p className="text-xs text-slate-500">Manage your grocery rules, diet, and notification alerts</p>
      </div>

      {/* User Info Overview Banner */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-emerald-500/20">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{user?.name || 'Chef'}</h3>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 capitalize">
                {dietaryPreference}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 capitalize">
                {shoppingMode} Mode
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-2xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Form Settings */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Details */}
        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" />
            Personal Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-400 bg-slate-50 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Dietary and Shopping Rules */}
        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100 space-y-5">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Leaf className="w-4 h-4 text-emerald-600" />
            Dietary & Shopping Rules
          </h3>

          {/* Dietary Preference */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Dietary Preference
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'vegetarian', label: 'Vegetarian', desc: 'No meat, fish, or poultry', icon: '🥬' },
                { id: 'vegan', label: 'Vegan', desc: '100% plant-based food', icon: '🌱' },
                { id: 'non_vegetarian', label: 'Non-Vegetarian', desc: 'All food & proteins', icon: '🍗' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDietaryPreference(d.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    dietaryPreference === d.id
                      ? 'bg-emerald-50/70 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl block mb-1">{d.icon}</span>
                  <span className="text-xs font-extrabold block">{d.label}</span>
                  <span className="text-[10px] text-slate-500">{d.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Shopping Mode */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Shopping Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'healthy',
                  label: 'Healthy Mode (Recommended)',
                  desc: 'Recommends whole-grain alternatives, low-sugar options, and nutrient-dense pairings.',
                  icon: '🥗',
                },
                {
                  id: 'regular',
                  label: 'Regular Shopping Mode',
                  desc: 'Standard grocery planning based purely on inventory levels and historical purchases.',
                  icon: '🛒',
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setShoppingMode(m.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    shoppingMode === m.id
                      ? 'bg-violet-50/70 border-violet-500 ring-2 ring-violet-500/20 text-violet-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl block mb-1">{m.icon}</span>
                  <span className="text-xs font-extrabold block">{m.label}</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Monthly Grocery Budget
              </label>
              <input
                type="number"
                min="500"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Currency Symbol
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="₹">₹ (INR - Rupee)</option>
                <option value="$">$ (USD - Dollar)</option>
                <option value="€">€ (EUR - Euro)</option>
                <option value="£">£ (GBP - Pound)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-600" />
            Notification Alerts
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'expiryAlerts', label: 'Expiry Alerts', desc: 'Notify when pantry items are within 3 days of expiring' },
              { key: 'lowStockAlerts', label: 'Running Low Alerts', desc: 'Notify when pantry stock drops below minimum threshold' },
              { key: 'aiRecommendations', label: 'AI Planning Suggestions', desc: 'Receive contextual smart pairings and healthy alternatives' },
              { key: 'spendingAlerts', label: 'Budget Alerts', desc: 'Notify when approaching 80% of monthly grocery budget' },
            ].map((n) => (
              <label
                key={n.key}
                className="flex items-start space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100/60 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={notificationPreferences[n.key] ?? true}
                  onChange={(e) =>
                    setNotificationPreferences({
                      ...notificationPreferences,
                      [n.key]: e.target.checked,
                    })
                  }
                  className="w-4 h-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">{n.label}</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">{n.desc}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleSeedData}
            loading={seeding}
            icon={Database}
            className="w-full sm:w-auto"
          >
            Reset / Load Demo Data
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={saving}
            icon={Save}
            className="w-full sm:w-auto px-8"
          >
            Save All Preferences
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
