import React, { useState } from 'react';
import { Sparkles, Plus, Check, X, ArrowRight, ShieldCheck, Heart, AlertCircle, ShoppingCart } from 'lucide-react';
import Badge from '../common/Badge';

const RecommendationCard = ({ recommendation, onAccept, onDismiss }) => {
  const [loading, setLoading] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const handleAccept = async () => {
    setLoading(true);
    await onAccept(recommendation._id);
    setAccepted(true);
    setLoading(false);
  };

  const handleDismiss = async () => {
    setLoading(true);
    await onDismiss(recommendation._id);
    setLoading(false);
  };

  const getTypeIcon = () => {
    switch (recommendation.type) {
      case 'low_stock':
        return <AlertCircle className="w-3.5 h-3.5 text-amber-500" />;
      case 'healthy_alternative':
        return <Heart className="w-3.5 h-3.5 text-rose-500" />;
      case 'expiry':
        return <Sparkles className="w-3.5 h-3.5 text-emerald-500" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-violet-500" />;
    }
  };

  const priorityVariant =
    recommendation.priority === 'HIGH' ? 'high' : recommendation.priority === 'MEDIUM' ? 'medium' : 'low';

  return (
    <div className="group relative bg-white p-5 rounded-3xl shadow-soft border border-slate-100/80 card-hover flex flex-col justify-between">
      <div>
        {/* Header & Badges */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center space-x-3.5">
            <span className="text-3xl p-3 bg-slate-50 group-hover:bg-violet-50/50 rounded-2xl border border-slate-100/80 flex items-center justify-center transition-colors">
              {recommendation.icon || '🤖'}
            </span>
            <div>
              <div className="flex items-center space-x-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {getTypeIcon()}
                <span>{recommendation.type?.replace('_', ' ')}</span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 leading-snug">{recommendation.item}</h3>
              <p className="text-xs text-slate-500">
                {recommendation.quantity} {recommendation.unit} • est. ₹{recommendation.estimatedPrice || 60}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 flex-shrink-0">
            <Badge variant={priorityVariant} size="xs">
              {recommendation.priority}
            </Badge>
            <button
              onClick={handleDismiss}
              disabled={loading || accepted}
              className="p-1.5 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              title="Dismiss recommendation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* AI Reason explanation */}
        <div className="mt-4 p-3.5 rounded-2xl bg-violet-50/50 border border-violet-100 text-xs font-medium text-slate-700 leading-relaxed">
          <span className="font-bold text-violet-700 flex items-center gap-1 mb-0.5">
            <Sparkles className="w-3 h-3" /> Why CartMind Recommends It:
          </span>
          <p className="text-slate-600 text-[11px]">{recommendation.reason}</p>
        </div>
      </div>

      {/* CTA Button */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl">
          {recommendation.category}
        </span>

        <button
          onClick={handleAccept}
          disabled={loading || accepted}
          className={`flex items-center space-x-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            accepted
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs hover:shadow-emerald-500/20 active:scale-95'
          }`}
        >
          {accepted ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added to List</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Grocery List</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RecommendationCard;
