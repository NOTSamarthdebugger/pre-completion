import React, { useState, useEffect } from 'react';
import GroceryItemRow from '../components/grocery/GroceryItemRow';
import SmartSuggestions from '../components/grocery/SmartSuggestions';
import AddGroceryModal from '../components/grocery/AddGroceryModal';
import SmartPairingSheet from '../components/grocery/SmartPairingSheet';
import { groceryApi } from '../services/groceryApi';
import { recommendationApi } from '../services/recommendationApi';
import { useToast } from '../context/ToastContext';
import { ShoppingCart, Plus, CheckCircle2, PackageCheck } from 'lucide-react';
import Button from '../components/common/Button';

const GroceryPage = () => {
  const { addToast } = useToast();

  const [groceryData, setGroceryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Smart Pairing trigger state
  const [activePairingItem, setActivePairingItem] = useState(null);
  const [pairingSuggestions, setPairingSuggestions] = useState([]);

  const fetchGroceryItems = async () => {
    try {
      setLoading(true);
      const res = await groceryApi.getItems();
      if (res.success) {
        setGroceryData(res);
      }
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroceryItems();
  }, []);

  const handleTogglePurchased = async (item) => {
    try {
      const res = await groceryApi.togglePurchased(item._id);
      if (res.success) {
        fetchGroceryItems();
      }
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await groceryApi.deleteItem(id);
      addToast('Item removed from grocery list', 'success');
      fetchGroceryItems();
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Handles both create (with smart-pairing prompt) and edit submissions
  const handleGrocerySubmit = async (formData) => {
    try {
      if (editingItem) {
        const res = await groceryApi.updateItem(editingItem._id, formData);
        if (res.success) {
          addToast(`Updated ${formData.name}!`, 'success');
          fetchGroceryItems();
        }
        return;
      }

      const res = await groceryApi.createItem(formData);
      if (res.success) {
        addToast(`Added ${formData.name} to grocery list!`, 'success');
        fetchGroceryItems();

        // Check if there are smart pairings for this item
        try {
          const pairRes = await recommendationApi.smartPair(formData.name);
          if (pairRes.success && pairRes.data.length > 0) {
            setActivePairingItem(formData.name);
            setPairingSuggestions(pairRes.data);
          }
        } catch (pairErr) {
          // ignore
        }
      }
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Complete Shopping Trip: Transfer purchased items to Pantry & log spending
  const handleCheckoutToPantry = async (all = false) => {
    try {
      const res = await groceryApi.checkoutToPantry(all);
      if (res.success) {
        addToast(res.message, 'success', 5000);
        fetchGroceryItems();
      }
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const items = groceryData?.data || [];
  const pendingItems = items.filter((i) => !i.purchased);
  const purchasedItems = items.filter((i) => i.purchased);

  // Group pending items by category
  const groupedPending = pendingItems.reduce((acc, item) => {
    const cat = item.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const totalEstimatedCost = items.reduce((acc, i) => acc + (i.estimatedPrice || 0), 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Smart Grocery List</h2>
          <p className="text-xs text-slate-500">
            {pendingItems.length} pending items • Estimated Total: ₹{totalEstimatedCost.toLocaleString()}
          </p>
        </div>

        <div className="flex items-center space-x-2.5 w-full sm:w-auto">
          {purchasedItems.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => handleCheckoutToPantry(false)}
              icon={PackageCheck}
              className="flex-1 sm:flex-initial"
            >
              Transfer Checked ({purchasedItems.length}) to Pantry
            </Button>
          )}

          <Button
            variant="primary"
            onClick={() => {
              setEditingItem(null);
              setIsAddModalOpen(true);
            }}
            icon={Plus}
            className="flex-1 sm:flex-initial"
          >
            Add Grocery Item
          </Button>
        </div>
      </div>

      {/* Smart Pairing Popup if triggered */}
      {activePairingItem && (
        <SmartPairingSheet
          triggerItemName={activePairingItem}
          pairings={pairingSuggestions}
          onClose={() => setActivePairingItem(null)}
          onItemAdded={fetchGroceryItems}
        />
      )}

      {/* Empty State */}
      {!loading && items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-soft">
          <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">Your grocery list is empty</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Add items manually or accept personalized suggestions from CartMind AI.
          </p>
          <div className="mt-5">
            <Button variant="primary" onClick={() => setIsAddModalOpen(true)} icon={Plus}>
              Add First Item
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending Items Grouped by Category */}
          {Object.keys(groupedPending).map((cat) => (
            <div key={cat} className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2">
                {cat} ({groupedPending[cat].length})
              </h3>
              <div className="grid gap-2.5">
                {groupedPending[cat].map((item) => (
                  <GroceryItemRow
                    key={item._id}
                    item={item}
                    onTogglePurchased={handleTogglePurchased}
                    onEdit={(itemToEdit) => {
                      setEditingItem(itemToEdit);
                      setIsAddModalOpen(true);
                    }}
                    onDelete={handleDeleteItem}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Purchased Items Section */}
          {purchasedItems.length > 0 && (
            <div className="pt-4 border-t border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Purchased Items ({purchasedItems.length})
                </h3>
                <button
                  onClick={() => handleCheckoutToPantry(false)}
                  className="text-xs font-extrabold text-emerald-600 hover:text-emerald-700 underline"
                >
                  Transfer all to Pantry →
                </button>
              </div>
              <div className="grid gap-2.5">
                {purchasedItems.map((item) => (
                  <GroceryItemRow
                    key={item._id}
                    item={item}
                    onTogglePurchased={handleTogglePurchased}
                    onEdit={(itemToEdit) => {
                      setEditingItem(itemToEdit);
                      setIsAddModalOpen(true);
                    }}
                    onDelete={handleDeleteItem}
                  />
                ))}
              </div>
            </div>
          )}

          {/* AI Smart Suggestions "You May Also Need" */}
          <SmartSuggestions onItemsAdded={fetchGroceryItems} existingItems={items} />
        </div>
      )}

      {/* Add / Edit Item Modal */}
      <AddGroceryModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleGrocerySubmit}
        initialData={editingItem}
      />
    </div>
  );
};

export default GroceryPage;
