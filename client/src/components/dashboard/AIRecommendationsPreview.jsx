import React, { useState } from 'react';
import { Sparkles, RefreshCw, Plus, Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { recommendationApi } from '../../services/recommendationApi';
import { useToast } from '../../context/ToastContext';
import Badge from '../common/Badge';

const AIRecommendationsPreview = ({ recommendations, onRefresh, loading }) => {
  const { addToast } = useToast();
  const [addingId, setAddingId] = useState(null);
  const [acceptedIds, setAcceptedIds] = useState(new Set());

  const handleAddToList = async (rec) => {
    try {
      setAddingId(rec._id);
      await recommendationApi.accept(rec._id);
      setAcceptedIds((prev) => new Set([...prev, rec._id]));
      addToast(`Added ${rec.item} to your Grocery List!`, 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Recommended For You</h2>
            <p className="text-xs text-slate-500">Based on low stock, expiry, and habits</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-colors disabled:opacity-50"
            title="Refresh Recommendations"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/ai"
            className="flex items-center space-x-1 text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline"
          >
            <span>See All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Recommendations Carousel / Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 bg-slate-50 rounded-2xl animate-pulse border border-slate-100" />
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-8 bg-violet-50/40 rounded-2xl border border-dashed border-violet-200 p-6">
          <Sparkles className="w-8 h-8 text-violet-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-800">Your pantry is in great shape!</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No urgent grocery items need replenishing right now. Click refresh or explore healthy swaps in AI Hub.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {recommendations.slice(0, 4).map((rec) => {
            const isAccepted = acceptedIds.has(rec._id);
            const isAdding = addingId === rec._id;

            const priorityBadgeVariant =
              rec.priority === 'HIGH' ? 'high' : rec.priority === 'MEDIUM' ? 'medium' : 'low';

            return (
              <div
                key={rec._id}
                className="group relative bg-slate-50/70 hover:bg-violet-50/30 p-4 rounded-2xl border border-slate-200/70 hover:border-violet-200 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl p-2 bg-white rounded-xl shadow-2xs border border-slate-100">
                        {rec.icon || '🥛'}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{rec.item}</h3>
                        <p className="text-xs text-slate-500">
                          {rec.quantity} {rec.unit} • est. ₹{rec.estimatedPrice || 60}
                        </p>
                      </div>
                    </div>
                    <Badge variant={priorityBadgeVariant} size="xs">
                      {rec.priority}
                    </Badge>
                  </div>

                  {/* AI Reason */}
                  <div className="mt-3 bg-white/90 p-2.5 rounded-xl border border-slate-100/80">
                    <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                      <span className="text-violet-600 font-bold">🤖 Why: </span>
                      {rec.reason}
                    </p>
                  </div>
                </div>

                {/* Add Action Button */}
                <div className="mt-4 pt-3 border-t border-slate-200/50 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {rec.type?.replace('_', ' ')}
                  </span>
                  <button
                    onClick={() => handleAddToList(rec)}
                    disabled={isAccepted || isAdding}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isAccepted
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs hover:shadow-emerald-500/20 active:scale-95'
                    }`}
                  >
                    {isAccepted ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to List</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AIRecommendationsPreview;
