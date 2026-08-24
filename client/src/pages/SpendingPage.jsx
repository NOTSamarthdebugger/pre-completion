import React, { useState, useEffect } from 'react';
import SpendingOverview from '../components/spending/SpendingOverview';
import CategoryChart from '../components/spending/CategoryChart';
import SpendingInsightsList from '../components/spending/SpendingInsightsList';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { spendingApi } from '../services/spendingApi';
import { useToast } from '../context/ToastContext';
import { PieChart, Plus, Wallet, ShoppingBag } from 'lucide-react';

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Eggs',
  'Grains',
  'Pantry',
  'Snacks',
  'Beverages',
  'Meat',
  'Frozen',
  'Other',
];

const SpendingPage = () => {
  const { addToast } = useToast();
  const [spendingData, setSpendingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);

  // Manual purchase form state
  const [purchaseForm, setPurchaseForm] = useState({
    itemName: '',
    category: 'Vegetables',
    quantity: 1,
    unit: 'pieces',
    price: 100,
    store: 'Supermarket',
  });
  const [addingPurchase, setAddingPurchase] = useState(false);

  const fetchSpending = async () => {
    try {
      setLoading(true);
      const res = await spendingApi.getSpending();
      if (res.success) {
        setSpendingData(res.data);
      }
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpending();
  }, []);

  const handleAddPurchaseSubmit = async (e) => {
    e.preventDefault();
    try {
      setAddingPurchase(true);
      await spendingApi.addPurchase(purchaseForm);
      addToast(`Recorded purchase of ${purchaseForm.itemName} (₹${purchaseForm.price})!`, 'success');
      setIsPurchaseModalOpen(false);
      setPurchaseForm({
        itemName: '',
        category: 'Vegetables',
        quantity: 1,
        unit: 'pieces',
        price: 100,
        store: 'Supermarket',
      });
      fetchSpending();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setAddingPurchase(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Spending & Analytics</h2>
          <p className="text-xs text-slate-500">Monthly budget tracking, category breakdowns, and AI alerts</p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsPurchaseModalOpen(true)}
          icon={Plus}
          className="w-full sm:w-auto"
        >
          Add Purchase Record
        </Button>
      </div>

      {/* 1. Spending Metrics Overview */}
      <SpendingOverview data={spendingData} />

      {/* 2. Recharts Charts */}
      <CategoryChart
        categories={spendingData?.categoryBreakdown}
        currency={spendingData?.currency || '₹'}
      />

      {/* 3. AI Insights and Recent Purchases List */}
      <SpendingInsightsList
        insights={spendingData?.insights}
        recentPurchases={spendingData?.recentPurchases}
        currency={spendingData?.currency || '₹'}
      />

      {/* Manual Purchase Modal */}
      <Modal
        isOpen={isPurchaseModalOpen}
        onClose={() => setIsPurchaseModalOpen(false)}
        title="Record Grocery Purchase"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddPurchaseSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Item or Basket Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Weekly Veggies, Milk & Cheese..."
              value={purchaseForm.itemName}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, itemName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={purchaseForm.category}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, category: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Amount Paid (₹)
              </label>
              <input
                type="number"
                min="1"
                required
                value={purchaseForm.price}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Store
              </label>
              <input
                type="text"
                value={purchaseForm.store}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, store: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end space-x-3">
            <Button type="button" variant="ghost" onClick={() => setIsPurchaseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={addingPurchase}>
              Save Purchase
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SpendingPage;
