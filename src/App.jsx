import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BudgetProvider, useBudget } from './context/BudgetContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header, BottomNav } from './components/layout';
import { HomePage, BudgetPage, SavingsPage, AuthPage, EmergencySettingsPage, SettingsPage } from './pages';
import { OnboardingPage } from './pages/Onboarding';
import { NudgeModal, CategoryDetailModal, BudgetEditModal } from './components/modals';
import { useModal } from './hooks/useModal';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AppContent() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const nudgeModal = useModal(false);
  const { budgetData } = useBudget();
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Map route to tab ID for BottomNav highlighting
  const activeTab = location.pathname === '/' ? 'home' : location.pathname.substring(1);

  const hideLayout = ['/auth', '/onboarding'].includes(location.pathname);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-800 rounded-full animate-spin" />
    </div>;
  }

  if (!user && location.pathname !== '/auth') {
    return <Navigate to="/auth" replace />;
  }

  if (user && location.pathname === '/auth') {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-rose-50/10 to-amber-50/5 pb-20">
      {!hideLayout && (
        <>
          <div className="fixed top-0 left-0 right-0 h-12 bg-gradient-to-b from-stone-900/5 to-transparent pointer-events-none z-50" />
          <Header userName={user?.email ? user.email.split('@')[0] : 'User'} onNotificationClick={nudgeModal.toggle} />
        </>
      )}

      <main className={!hideLayout ? "px-5 pb-6 pt-6" : ""}>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />

          <Route path="/" element={<HomePage onCategoryClick={setSelectedCategory} />} />
          <Route path="/budget" element={<BudgetPage onCategoryEdit={setEditingCategory} />} />
          <Route path="/savings" element={<SavingsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/emergency" element={<EmergencySettingsPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!hideLayout && (
        <BottomNav
          activeTab={activeTab}
          onTabChange={(id) => navigate(id === 'home' ? '/' : `/${id}`)}
        />
      )}

      {/* Global Modals (Persistent outside Routes) */}
      <NudgeModal isOpen={nudgeModal.isOpen} onClose={nudgeModal.close} />

      <CategoryDetailModal
        isOpen={!!selectedCategory}
        onClose={() => setSelectedCategory(null)}
        categoryId={selectedCategory}
        categoryData={selectedCategory ? budgetData.categories[selectedCategory] : null}
      />

      <BudgetEditModal
        isOpen={!!editingCategory}
        onClose={() => setEditingCategory(null)}
        categoryId={editingCategory}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <BudgetProvider>
          <AppContent />
          <ToastContainer position="top-center" autoClose={3000} theme="light" />
        </BudgetProvider>
      </AuthProvider>
    </Router>
  );
}
