
import React, { useState, useEffect } from 'react';
import { Menu, Book } from 'lucide-react';
import { AppMode, User, HistoryItem } from './types';
import { SummarizerTab } from './components/SummarizerTab';
import { PlagiarismTab } from './components/PlagiarismTab';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ChatTab } from './components/ChatTab';
import { GrammarTab } from './components/GrammarTab';
import { AIDetectorTab } from './components/AIDetectorTab';
import { UnifiedAnalysisTab } from './components/UnifiedAnalysisTab';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Check for existing session on load
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setShowAuthModal(false);
    setMode(AppMode.DASHBOARD);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setMode(AppMode.DASHBOARD);
  };

  const handleNavigate = (newMode: AppMode, item?: HistoryItem) => {
    setMode(newMode);
    setSelectedHistoryItem(item || null);
    setIsSidebarOpen(false);
  };

  if (!user) {
    return (
      <>
        <LandingPage onGetStarted={() => setShowAuthModal(true)} />
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onLogin={handleLogin} />
      </>
    );
  }

  const getTitle = () => {
    switch(mode) {
      case AppMode.UNIFIED_ANALYSIS: return 'Comprehensive Analysis';
      case AppMode.SUMMARIZER: return 'Research Intelligence';
      case AppMode.PLAGIARISM_CHECKER: return 'Originality Verification';
      case AppMode.CHAT: return 'Interactive Research Chat';
      case AppMode.GRAMMAR: return 'Grammar & Style Check';
      case AppMode.AI_DETECTOR: return 'AI Content Detection';
      default: return '';
    }
  };

  const getSubtitle = () => {
     switch(mode) {
      case AppMode.UNIFIED_ANALYSIS: return 'Perform a full spectrum analysis: Summary, Plagiarism, Grammar, and AI Detection.';
      case AppMode.SUMMARIZER: return 'Generate comprehensive summaries from academic texts.hi';
      case AppMode.PLAGIARISM_CHECKER: return 'Check documents for potential plagiarism and citations.';
      case AppMode.CHAT: return 'Ask questions and get answers directly from your research papers.';
      case AppMode.GRAMMAR: return 'Enhance your writing with AI-powered grammar and style corrections.';
      case AppMode.AI_DETECTOR: return 'Analyze text to identify probability of AI generation.';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex">
      <Sidebar user={user} currentMode={mode} onModeChange={handleNavigate} onLogout={handleLogout} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col lg:pl-72 transition-all duration-300 w-full">
        <header className="lg:hidden bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
             <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"><Menu className="w-6 h-6" /></button>
             <div className="flex items-center gap-2"><div className="bg-primary-600 p-1.5 rounded-lg"><Book className="w-4 h-4 text-white" /></div><span className="font-bold text-slate-900">PaperQuest</span></div>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">{user.name.charAt(0).toUpperCase()}</div>
        </header>

        <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-fade-in-up">
            {mode !== AppMode.DASHBOARD && (
               <div className="mb-8 hidden lg:block">
                 <h1 className="text-3xl font-bold text-slate-900">{getTitle()}</h1>
                 <p className="text-slate-500 mt-1">{getSubtitle()}</p>
               </div>
            )}

            {mode === AppMode.DASHBOARD && <Dashboard user={user} onNavigate={handleNavigate} />}
            {mode === AppMode.UNIFIED_ANALYSIS && <UnifiedAnalysisTab />}
            {mode === AppMode.SUMMARIZER && <SummarizerTab initialData={selectedHistoryItem} onBack={() => handleNavigate(AppMode.DASHBOARD)} />}
            {mode === AppMode.PLAGIARISM_CHECKER && <PlagiarismTab user={user} initialData={selectedHistoryItem} onBack={() => handleNavigate(AppMode.DASHBOARD)} />}
            {mode === AppMode.CHAT && <ChatTab />}
            {mode === AppMode.GRAMMAR && <GrammarTab />}
            {mode === AppMode.AI_DETECTOR && <AIDetectorTab />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
