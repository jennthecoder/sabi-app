import React, { useState } from 'react';
import { BudgetProvider, useBudget } from './context/BudgetContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header, BottomNav } from './components/layout';
import { HomePage, BudgetPage, SavingsPage, AuthPage } from './pages';
import { NudgeModal, CategoryDetailModal, BudgetEditModal } from './components/modals';
import { useModal } from './hooks/useModal';
import './styles/index.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const nudgeModal = useModal(false);
  const { budgetData } = useBudget();
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-800 rounded-full animate-spin" />
    </div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleCategoryEdit = (categoryId) => {
    setEditingCategory(categoryId);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage onCategoryClick={handleCategoryClick} />;
      case 'budget':
        return <BudgetPage onCategoryEdit={handleCategoryEdit} />;
      case 'savings':
        return <SavingsPage />;
      default:
        return <HomePage onCategoryClick={handleCategoryClick} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-rose-50/10 to-amber-50/5 pb-20">
      {/* Status Bar Overlay */}
      <div className="fixed top-0 left-0 right-0 h-12 bg-gradient-to-b from-stone-900/5 to-transparent pointer-events-none z-50" />

      {/* Header */}
      <Header userName={user.email ? user.email.split('@')[0] : 'User'} onNotificationClick={nudgeModal.toggle} />

      {/* Main Content */}
      <main className="px-5 pb-6 pt-6">
        {renderPage()}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals */}
      <NudgeModal
        isOpen={nudgeModal.isOpen}
        onClose={nudgeModal.close}
      />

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

      {/* Demo Toggle */}
      <button
        onClick={nudgeModal.toggle}
        className="fixed top-20 right-4 z-50 px-3 py-2 bg-stone-800/90 backdrop-blur text-white text-xs rounded-lg shadow-sm active:scale-95 transition-transform"
      >
        {nudgeModal.isOpen ? 'Hide' : 'Show'} Nudge
      </button>
    </div>
  );
}

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function App() {
  return (
    <AuthProvider>
      <BudgetProvider>
        <AppContent />
        <ToastContainer position="top-center" autoClose={3000} theme="light" />
      </BudgetProvider>
    </AuthProvider>
  );
}
