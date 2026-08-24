import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Common Components
import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';
import BottomNav from './components/common/BottomNav';
import GlobalSearchModal from './components/common/GlobalSearchModal';
import OnboardingModal from './components/auth/OnboardingModal';

// Pages
import DashboardPage from './pages/DashboardPage';
import PantryPage from './pages/PantryPage';
import GroceryPage from './pages/GroceryPage';
import AIPage from './pages/AIPage';
import SpendingPage from './pages/SpendingPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Protected App Layout
const AppLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const location = useLocation();

  // Keyboard shortcut (⌘K or /) for global search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Show onboarding prompt for first time visit.
  // The flag is only persisted when the modal is closed, so users who never
  // finish/close it will see it again next session instead of losing it forever.
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('cartmind_onboarded');
    if (!hasSeenOnboarding && isAuthenticated) {
      setIsOnboardingOpen(true);
    }
  }, [isAuthenticated]);

  const handleOnboardingClose = () => {
    setIsOnboardingOpen(false);
    localStorage.setItem('cartmind_onboarded', 'true');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white text-2xl shadow-lg animate-bounce">
            🛒
          </div>
          <p className="text-xs font-bold text-slate-500">Loading CartMind AI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Desktop Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <Header onOpenSearch={() => setIsSearchOpen(true)} />

        {/* Dynamic Page Container */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pantry" element={<PantryPage />} />
            <Route path="/grocery" element={<GroceryPage />} />
            <Route path="/ai" element={<AIPage />} />
            <Route path="/spending" element={<SpendingPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>

        {/* Mobile Bottom Navigation */}
        <BottomNav />
      </div>

      {/* Global Modals */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <OnboardingModal isOpen={isOnboardingOpen} onClose={handleOnboardingClose} />
    </div>
  );
};

// Root App Component
function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected Routes inside AppLayout */}
            <Route path="/*" element={<AppLayout />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
