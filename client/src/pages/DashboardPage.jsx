import React, { useState, useEffect } from 'react';
import PantrySummary from '../components/dashboard/PantrySummary';
import ShoppingPreferenceBar from '../components/dashboard/ShoppingPreferenceBar';
import AIRecommendationsPreview from '../components/dashboard/AIRecommendationsPreview';
import ExpiringSoonPreview from '../components/dashboard/ExpiringSoonPreview';
import QuickGroceryPreview from '../components/dashboard/QuickGroceryPreview';
import SpendingInsightBanner from '../components/dashboard/SpendingInsightBanner';
import PantryFormModal from '../components/pantry/PantryFormModal';
import AddGroceryModal from '../components/grocery/AddGroceryModal';
import { pantryApi } from '../services/pantryApi';
import { groceryApi } from '../services/groceryApi';
import { recommendationApi } from '../services/recommendationApi';
import { spendingApi } from '../services/spendingApi';
import { useToast } from '../context/ToastContext';
import { Plus, Sparkles, RefreshCw } from 'lucide-react';
import Button from '../components/common/Button';

const DashboardPage = () => {
  const { addToast } = useToast();

  const [pantrySummary, setPantrySummary] = useState(null);
  const [expiringItems, setExpiringItems] = useState([]);
  const [groceryData, setGroceryData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [spendingData, setSpendingData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [recsLoading, setRecsLoading] = useState(false);

  // Modals
  const [isAddPantryOpen, setIsAddPantryOpen] = useState(false);
  const [isAddGroceryOpen, setIsAddGroceryOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [sumRes, expRes, grocRes, recRes, spendRes] = await Promise.all([
        pantryApi.getSummary(),
        pantryApi.getExpiring(),
        groceryApi.getItems(),
        recommendationApi.getRecommendations(),
        spendingApi.getSpending(),
      ]);

      if (sumRes.success) setPantrySummary(sumRes.data);
      if (expRes.success) setExpiringItems(expRes.data);
      if (grocRes.success) setGroceryData(grocRes);
      if (recRes.success) setRecommendations(recRes.data);
      if (spendRes.success) setSpendingData(spendRes);
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefreshAI = async () => {
    try {
      setRecsLoading(true);
      addToast('Analyzing pantry, shelf life, and preferences...', 'info');
      const res = await recommendationApi.generate();
      if (res.success) {
        setRecommendations(res.data);
        addToast('AI recommendations updated!', 'success');
      }
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setRecsLoading(false);
    }
  };

  const handleAddPantrySubmit = async (formData) => {
    try {
      await pantryApi.createItem(formData);
      addToast(`Added ${formData.name} to your pantry!`, 'success');
      fetchDashboardData();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleAddGrocerySubmit = async (formData) => {
    try {
      await groceryApi.createItem(formData);
      addToast(`Added ${formData.name} to grocery list!`, 'success');
      fetchDashboardData();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Overview Dashboard</h2>
          <p className="text-xs text-slate-500">Real-time pantry intelligence & grocery planning</p>
        </div>

        <div className="flex items-center space-x-2.5 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddPantryOpen(true)}
            icon={Plus}
            className="flex-1 sm:flex-initial"
          >
            Add to Pantry
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddGroceryOpen(true)}
            icon={Plus}
            className="flex-1 sm:flex-initial"
          >
            Add to List
          </Button>
        </div>
      </div>

      {/* 1. Metric Summary Cards */}
      <PantrySummary summary={pantrySummary} loading={loading} />

      {/* 2. Shopping Preferences Bar */}
      <ShoppingPreferenceBar onPreferenceChange={handleRefreshAI} />

      {/* 3. AI Recommendations Centerpiece */}
      <AIRecommendationsPreview
        recommendations={recommendations}
        onRefresh={handleRefreshAI}
        loading={loading || recsLoading}
      />

      {/* 4. Expiring Soon & Grocery List 2-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpiringSoonPreview items={expiringItems} loading={loading} />
        <QuickGroceryPreview
          groceryData={groceryData}
          onUpdate={fetchDashboardData}
          loading={loading}
          onOpenAddModal={() => setIsAddGroceryOpen(true)}
        />
      </div>

      {/* 5. Spending Insight Banner */}
      <SpendingInsightBanner spendingData={spendingData} loading={loading} />

      {/* Modals */}
      <PantryFormModal
        isOpen={isAddPantryOpen}
        onClose={() => setIsAddPantryOpen(false)}
        onSubmit={handleAddPantrySubmit}
      />

      <AddGroceryModal
        isOpen={isAddGroceryOpen}
        onClose={() => setIsAddGroceryOpen(false)}
        onSubmit={handleAddGrocerySubmit}
      />
    </div>
  );
};

export default DashboardPage;
