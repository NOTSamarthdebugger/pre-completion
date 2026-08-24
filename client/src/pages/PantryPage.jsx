import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import CategoryTabs from '../components/pantry/CategoryTabs';
import PantryCard from '../components/pantry/PantryCard';
import PantryFormModal from '../components/pantry/PantryFormModal';
import { pantryApi } from '../services/pantryApi';
import { groceryApi } from '../services/groceryApi';
import { useToast } from '../context/ToastContext';
import { Search, Plus, ArrowUpDown, Filter, Package, AlertTriangle, TrendingDown } from 'lucide-react';
import Button from '../components/common/Button';

const PantryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterParam = searchParams.get('filter') || 'all';

  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('expiry');
  const [activeFilter, setActiveFilter] = useState(filterParam); // all, expiring, low-stock, expired

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Keep the active filter pill in sync when the URL query param changes
  // (e.g. clicking "Expiring Soon" on the Dashboard while already on /pantry)
  useEffect(() => {
    setActiveFilter(filterParam);
  }, [filterParam]);

  const fetchPantryItems = async () => {
    try {
      setLoading(true);
      const res = await pantryApi.getItems({ category, search, sort });
      if (res.success) {
        setItems(res.data);
      }
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPantryItems();
  }, [category, sort]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPantryItems();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Adjust stock quantity
  const handleAdjustQuantity = async (id, delta) => {
    try {
      const res = await pantryApi.adjustQuantity(id, delta);
      if (res.success) {
        setItems((prev) => prev.map((item) => (item._id === id ? res.data : item)));
        addToast('Stock updated', 'success', 2000);
      }
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Add to grocery list
  const handleAddToList = async (pantryItem) => {
    try {
      await groceryApi.createItem({
        name: pantryItem.name,
        category: pantryItem.category,
        quantity: Math.max(1, pantryItem.minimumQuantity),
        unit: pantryItem.unit,
        priority: pantryItem.isLowStock ? 'HIGH' : 'MEDIUM',
        source: pantryItem.isLowStock ? 'LOW_STOCK' : 'MANUAL',
        icon: pantryItem.icon,
        note: `Added from pantry: currently ${pantryItem.quantity} ${pantryItem.unit} in stock`,
      });
      addToast(`Added ${pantryItem.name} to grocery list!`, 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Delete item
  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to remove this item from your pantry?')) return;

    try {
      await pantryApi.deleteItem(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      addToast('Item removed from pantry', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Submit Modal (Create or Update)
  const handleFormSubmit = async (formData) => {
    try {
      if (editingItem) {
        const res = await pantryApi.updateItem(editingItem._id, formData);
        if (res.success) {
          setItems((prev) => prev.map((i) => (i._id === editingItem._id ? res.data : i)));
          addToast(`Updated ${formData.name}!`, 'success');
        }
      } else {
        const res = await pantryApi.createItem(formData);
        if (res.success) {
          setItems((prev) => [res.data, ...prev]);
          addToast(`Added ${formData.name} to pantry!`, 'success');
        }
      }
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Filter items based on activeFilter pill
  const filteredItems = items.filter((item) => {
    if (activeFilter === 'expiring') {
      return item.daysUntilExpiry <= 3 && item.daysUntilExpiry >= 0;
    }
    if (activeFilter === 'low-stock') {
      return item.isLowStock;
    }
    if (activeFilter === 'expired') {
      return item.daysUntilExpiry < 0;
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pantry Inventory</h2>
          <p className="text-xs text-slate-500">
            {items.length} total items tracked • Expiry & stock management
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
          icon={Plus}
          className="w-full sm:w-auto"
        >
          Add Pantry Item
        </Button>
      </div>

      {/* Category Tabs */}
      <CategoryTabs selectedCategory={category} onSelectCategory={setCategory} />

      {/* Filter Bar & Search */}
      <div className="bg-white p-4 rounded-3xl shadow-soft border border-slate-100/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Quick Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: 'all', label: 'All Items', icon: Package },
            { id: 'expiring', label: 'Expiring Soon', icon: AlertTriangle },
            { id: 'low-stock', label: 'Running Low', icon: TrendingDown },
            { id: 'expired', label: 'Expired', icon: AlertTriangle },
          ].map((f) => {
            const Icon = f.icon;
            const isSelected = activeFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center space-x-2">
          {/* Search Box */}
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search pantry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-1 border border-slate-200 rounded-2xl px-3 py-2 bg-slate-50/50 flex-shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="expiry">Sort: Expiry Date</option>
              <option value="quantity">Sort: Quantity</option>
              <option value="name">Sort: Name (A-Z)</option>
              <option value="recent">Sort: Recently Added</option>
            </select>
          </div>
        </div>
      </div>

      {/* Pantry Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-64 bg-white rounded-3xl p-5 shadow-soft border border-slate-100 animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-soft">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">No pantry items found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {search || category !== 'All' || activeFilter !== 'all'
              ? 'Try clearing your search filters or selected category.'
              : 'Add your groceries to track shelf-life and unlock AI recommendations!'}
          </p>
          <div className="mt-5">
            <Button
              variant="primary"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setActiveFilter('all');
                setIsModalOpen(true);
              }}
              icon={Plus}
            >
              Add First Pantry Item
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <PantryCard
              key={item._id}
              item={item}
              onAdjustQuantity={handleAdjustQuantity}
              onEdit={(itemToEdit) => {
                setEditingItem(itemToEdit);
                setIsModalOpen(true);
              }}
              onDelete={handleDeleteItem}
              onAddToList={handleAddToList}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <PantryFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingItem}
      />
    </div>
  );
};

export default PantryPage;
