import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import RecommendationCard from '../components/ai/RecommendationCard';
import HealthyAlternativeCard from '../components/ai/HealthyAlternativeCard';
import RecipeWasteCard from '../components/ai/RecipeWasteCard';
import RecipeDetailModal from '../components/recipes/RecipeDetailModal';
import { recommendationApi } from '../services/recommendationApi';
import { recipeApi } from '../services/recipeApi';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Sparkles, RefreshCw, Heart, ChefHat, ShoppingBag, ShieldCheck } from 'lucide-react';
import Button from '../components/common/Button';

const AIPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'recommendations';

  const { user } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState(initialTab); // recommendations, healthy, recipes
  const [recommendations, setRecommendations] = useState([]);
  const [healthyAlternatives, setHealthyAlternatives] = useState([]);
  const [wasteRecipes, setWasteRecipes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Keep the active tab in sync when the URL query param changes
  // (e.g. clicking "Cook with Expiring Items" while already on /ai)
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const fetchAIData = async () => {
    try {
      setLoading(true);
      const [recRes, altRes, recipeRes] = await Promise.all([
        recommendationApi.getRecommendations(),
        recommendationApi.getHealthyAlternatives(),
        recipeApi.getWasteReductionRecipes(),
      ]);

      if (recRes.success) setRecommendations(recRes.data);
      if (altRes.success) setHealthyAlternatives(altRes.data);
      if (recipeRes.success) setWasteRecipes(recipeRes.data);
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAIData();
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      addToast('AI analyzing pantry inventory, expiry dates, and shopping habits...', 'info');
      const res = await recommendationApi.generate();
      if (res.success) {
        setRecommendations(res.data);
        addToast('Fresh AI recommendations generated!', 'success');
      }
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setRefreshing(false);
    }
  };

  const handleAcceptRecommendation = async (id) => {
    try {
      await recommendationApi.accept(id);
      setRecommendations((prev) => prev.filter((r) => r._id !== id));
      addToast('Item added to your Grocery List!', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleDismissRecommendation = async (id) => {
    try {
      await recommendationApi.dismiss(id);
      setRecommendations((prev) => prev.filter((r) => r._id !== id));
      addToast('Recommendation dismissed', 'info');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* AI Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-xl bg-violet-100 text-violet-700">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">CartMind AI Planning</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Personalized grocery intelligence based on your pantry stock, expiry risk & diet
          </p>
        </div>

        <Button
          variant="ai"
          onClick={handleRefresh}
          loading={refreshing}
          icon={RefreshCw}
          className="w-full sm:w-auto"
        >
          Re-Analyze & Plan
        </Button>
      </div>

      {/* Mode & Dietary Context Card */}
      <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-700 text-white p-5 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <span className="text-3xl p-3 bg-white/10 rounded-2xl border border-white/20">🤖</span>
          <div>
            <h3 className="text-sm font-bold text-white">Active AI Planning Profile</h3>
            <p className="text-xs text-violet-100 mt-0.5">
              Strictly respecting <span className="font-extrabold capitalize text-white">{user?.dietaryPreference}</span> rules in{' '}
              <span className="font-extrabold capitalize text-white">{user?.shoppingMode}</span> Mode.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-2xl bg-white/15 border border-white/25 text-xs font-bold text-white uppercase">
            {user?.dietaryPreference}
          </span>
          <span className="px-3 py-1.5 rounded-2xl bg-white text-violet-900 text-xs font-extrabold shadow-sm uppercase">
            {user?.shoppingMode} Mode
          </span>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center space-x-2 bg-slate-100/80 p-1.5 rounded-2xl overflow-x-auto scrollbar-none">
        {[
          { id: 'recommendations', label: 'Smart Recommendations', icon: Sparkles, count: recommendations.length },
          { id: 'healthy', label: 'Healthy Alternatives', icon: Heart, count: healthyAlternatives.length },
          { id: 'recipes', label: 'Cook Expiring (Waste Reduction)', icon: ChefHat, count: wasteRecipes.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-violet-600' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  isActive ? 'bg-violet-100 text-violet-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Smart Recommendations */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 bg-white rounded-3xl p-5 shadow-soft border border-slate-100 animate-pulse" />
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 shadow-soft">
              <Sparkles className="w-12 h-12 text-violet-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">No active recommendations</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Your pantry items are well-stocked! Click Re-Analyze anytime to generate new ideas.
              </p>
              <div className="mt-4">
                <Button variant="ai" onClick={handleRefresh} icon={RefreshCw}>
                  Re-Analyze Pantry
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendations.map((rec) => (
                <RecommendationCard
                  key={rec._id}
                  recommendation={rec}
                  onAccept={handleAcceptRecommendation}
                  onDismiss={handleDismissRecommendation}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Healthy Alternatives */}
      {activeTab === 'healthy' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {healthyAlternatives.map((alt) => (
              <HealthyAlternativeCard
                key={alt.original}
                original={alt.original}
                alternative={alt.alternative}
                category={alt.category}
                icon={alt.icon}
                reason={alt.reason}
                onAdded={fetchAIData}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Waste Reduction Recipes */}
      {activeTab === 'recipes' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wasteRecipes.map((recipe, idx) => (
              <RecipeWasteCard
                key={idx}
                recipe={recipe}
                onViewRecipe={(r) => setSelectedRecipe(r)}
                onIngredientsAdded={fetchAIData}
              />
            ))}
          </div>
        </div>
      )}

      {/* Recipe Details Modal */}
      <RecipeDetailModal
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        recipe={selectedRecipe}
        onIngredientsAdded={fetchAIData}
      />
    </div>
  );
};

export default AIPage;
