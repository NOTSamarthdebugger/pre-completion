import React, { useState, useEffect } from 'react';
import { Search, Package, ShoppingCart, Sparkles, ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { pantryApi } from '../../services/pantryApi';
import { groceryApi } from '../../services/groceryApi';
import { recommendationApi } from '../../services/recommendationApi';

const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [pantryItems, setPantryItems] = useState([]);
  const [groceryItems, setGroceryItems] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        setLoading(true);
        try {
          const [pRes, gRes, rRes] = await Promise.all([
            pantryApi.getItems(),
            groceryApi.getItems(),
            recommendationApi.getRecommendations(),
          ]);
          if (pRes.success) setPantryItems(pRes.data);
          if (gRes.success) setGroceryItems(gRes.data);
          if (rRes.success) setRecommendations(rRes.data);
        } catch (err) {
          // ignore
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredPantry = q ? pantryItems.filter((i) => i.name.toLowerCase().includes(q)) : [];
  const filteredGrocery = q ? groceryItems.filter((i) => i.name.toLowerCase().includes(q)) : [];
  const filteredRecs = q ? recommendations.filter((i) => i.item.toLowerCase().includes(q)) : [];

  const hasResults = filteredPantry.length > 0 || filteredGrocery.length > 0 || filteredRecs.length > 0;

  const handleSelect = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

      {/* Search Dialog Box */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Input Bar */}
        <div className="flex items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <Search className="w-5 h-5 text-slate-400 mr-3 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search pantry, grocery list, or AI recommendations..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-base font-medium text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
          {!query ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-sm font-medium">Type a grocery item like "milk", "bread", or "spinach"</p>
              <div className="flex justify-center gap-2 mt-4">
                {['Milk', 'Spinach', 'Eggs', 'Rice', 'Bread'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold text-slate-600 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : !hasResults ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-sm font-medium">No results matching "{query}"</p>
              <p className="text-xs text-slate-400 mt-1">Try searching another grocery keyword.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Pantry Results */}
              {filteredPantry.length > 0 && (
                <div>
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    <Package className="w-3.5 h-3.5" />
                    <span>In Your Pantry ({filteredPantry.length})</span>
                  </div>
                  <div className="grid gap-2">
                    {filteredPantry.map((item) => (
                      <div
                        key={item._id}
                        onClick={() => handleSelect('/pantry')}
                        className="flex items-center justify-between p-3 rounded-2xl hover:bg-emerald-50/60 border border-slate-100 hover:border-emerald-200 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{item.icon || '📦'}</span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{item.name}</p>
                            <p className="text-xs text-slate-500">
                              {item.quantity} {item.unit} • {item.expiryLabel || 'Safe'}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Grocery List Results */}
              {filteredGrocery.length > 0 && (
                <div>
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>In Grocery List ({filteredGrocery.length})</span>
                  </div>
                  <div className="grid gap-2">
                    {filteredGrocery.map((item) => (
                      <div
                        key={item._id}
                        onClick={() => handleSelect('/grocery')}
                        className="flex items-center justify-between p-3 rounded-2xl hover:bg-emerald-50/60 border border-slate-100 hover:border-emerald-200 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{item.icon || '🛒'}</span>
                          <div>
                            <p className={`text-sm font-bold ${item.purchased ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              Qty: {item.quantity} {item.unit} • Priority: {item.priority}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Recommendations Results */}
              {filteredRecs.length > 0 && (
                <div>
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                    <span>AI Suggestions ({filteredRecs.length})</span>
                  </div>
                  <div className="grid gap-2">
                    {filteredRecs.map((rec) => (
                      <div
                        key={rec._id}
                        onClick={() => handleSelect('/ai')}
                        className="flex items-center justify-between p-3 rounded-2xl hover:bg-violet-50/60 border border-slate-100 hover:border-violet-200 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{rec.icon || '🤖'}</span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{rec.item}</p>
                            <p className="text-xs text-violet-600 line-clamp-1">{rec.reason}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;
