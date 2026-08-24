import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Sparkles, Package, AlertTriangle, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const OnboardingModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [diet, setDiet] = useState(user?.dietaryPreference || 'vegetarian');
  const [mode, setMode] = useState(user?.shoppingMode || 'healthy');
  const [budget, setBudget] = useState(user?.monthlyBudget || 5000);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    try {
      setLoading(true);
      await updateProfile({
        dietaryPreference: diet,
        shoppingMode: mode,
        monthlyBudget: Number(budget) || 5000,
      });
      addToast('Preferences saved! Welcome to CartMind AI.', 'success');
      onClose();
    } catch (err) {
      addToast(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md" showClose={false}>
      <div className="text-center py-2">
        {/* Step Indicator */}
        <div className="flex items-center justify-center space-x-2 mb-6">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                s === step ? 'w-8 bg-emerald-500' : s < step ? 'w-4 bg-emerald-200' : 'w-4 bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Intro */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl shadow-soft">
              🛒
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Your groceries, but smarter.</h3>
            <p className="text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              CartMind AI helps you plan what to buy, prioritize what's running low, and make the most of what you already have.
            </p>
            <div className="pt-4">
              <Button variant="primary" size="lg" className="w-full" onClick={() => setStep(2)}>
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Expiry tracking */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-3xl shadow-soft">
              ⚠️
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Never forget what's expiring.</h3>
            <p className="text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              Track pantry shelf life dynamically and receive recipe ideas to reduce food waste before ingredients spoil.
            </p>
            <div className="pt-4 flex items-center gap-3">
              <Button variant="ghost" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button variant="primary" size="lg" className="flex-1" onClick={() => setStep(3)}>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: AI recommendations */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-16 h-16 rounded-3xl bg-violet-100 text-violet-600 flex items-center justify-center mx-auto text-3xl shadow-soft">
              🤖
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Let AI plan with you.</h3>
            <p className="text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              Get smart grocery suggestions, healthy swaps, and smart ingredient pairings tailored to your diet.
            </p>
            <div className="pt-4 flex items-center gap-3">
              <Button variant="ghost" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button variant="ai" size="lg" className="flex-1" onClick={() => setStep(4)}>
                <span>Set Preferences</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Quick Preferences */}
        {step === 4 && (
          <div className="space-y-4 text-left animate-in fade-in">
            <div className="text-center mb-2">
              <h3 className="text-lg font-extrabold text-slate-900">Customize Your Experience</h3>
              <p className="text-xs text-slate-500">CartMind will tailor all recommendations to these rules.</p>
            </div>

            {/* Diet */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Dietary Preference
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'vegetarian', label: 'Vegetarian', icon: '🥬' },
                  { id: 'vegan', label: 'Vegan', icon: '🌱' },
                  { id: 'non_vegetarian', label: 'Non-Veg', icon: '🍗' },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDiet(d.id)}
                    className={`p-2.5 rounded-2xl border text-xs font-bold text-center transition-all ${
                      diet === d.id
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-base block mb-0.5">{d.icon}</span>
                    <span>{d.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Shopping Mode */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Shopping Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'healthy', label: 'Healthy Mode', desc: 'Prioritizes nutrient density & swaps', icon: '🥗' },
                  { id: 'regular', label: 'Regular Mode', desc: 'Standard essential groceries', icon: '🛒' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      mode === m.id
                        ? 'bg-violet-50 border-violet-500 text-violet-900 ring-1 ring-violet-500 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-base block mb-1">{m.icon}</span>
                    <span className="text-xs font-extrabold block">{m.label}</span>
                    <span className="text-[10px] text-slate-500 block leading-tight">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Monthly Grocery Budget (₹)
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="pt-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleFinish}
                loading={loading}
                icon={Check}
              >
                Start Planning
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default OnboardingModal;
