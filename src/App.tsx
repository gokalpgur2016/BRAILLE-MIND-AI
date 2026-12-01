import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Home,
  RotateCw,
  Settings,
  Users,
} from 'lucide-react';
import { CURRICULUM_STAGES } from './data/curriculum';
import {
  createStudentProfile,
  deleteStudentProfile,
  loadProfileStore,
  resetProgressData,
  saveProfileStore,
  switchStudentProfile,
} from './utils/storage';
import { ttsEngine } from './utils/tts';
import { AnalyticsView } from './components/AnalyticsView';
import { BrailleMindLogo } from './components/BrailleMindLogo';
import { HomeDashboard } from './components/HomeDashboard';
import { InteractivePracticeView } from './components/InteractivePracticeView';
import { LearnCurriculumView } from './components/LearnCurriculumView';
import { OnboardingView } from './components/OnboardingView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ResearchModeView } from './components/ResearchModeView';
import { SettingsView } from './components/SettingsView';
import { SmartTeacherView } from './components/SmartTeacherView';
import { WorksheetsView } from './components/WorksheetsView';
import type {
  AppSettings,
  AttemptRecord,
  NavigationTab,
  ProfileStore,
  StudentGroupTag,
  UserProgress,
} from './types/braille';

export function App() {
  const [profileStore, setProfileStore] = useState<ProfileStore>(() =>
    loadProfileStore()
  );
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [practiceFocusLetter, setPracticeFocusLetter] = useState<
    string | undefined
  >(undefined);
  const [autoStartVoiceSignal, setAutoStartVoiceSignal] = useState(0);

  const activeProfile =
    profileStore.profiles.find((p) => p.id === profileStore.activeProfileId) ??
    profileStore.profiles[0];
  const progress = activeProfile.progress;

  const updateActiveProgress = (
    updater: (prev: UserProgress) => UserProgress
  ) => {
    setProfileStore((prevStore) => {
      const nextStore: ProfileStore = {
        ...prevStore,
        profiles: prevStore.profiles.map((p) =>
          p.id === prevStore.activeProfileId
            ? { ...p, progress: updater(p.progress) }
            : p
        ),
      };
      saveProfileStore(nextStore);
      return nextStore;
    });
  };

  // Sync theme, high contrast, reduced motion, font scale, and TTS config
  useEffect(() => {
    const root = document.documentElement;
    if (progress.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (progress.settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    if (progress.settings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    root.classList.remove(
      'font-scale-normal',
      'font-scale-large',
      'font-scale-xlarge'
    );
    root.classList.add(`font-scale-${progress.settings.fontSize}`);

    ttsEngine.setConfig(
      progress.settings.speechEnabled,
      progress.settings.speechRate
    );
  }, [progress.settings]);

  const handleRecordAttempt = (record: AttemptRecord) => {
    updateActiveProgress((prev) => ({
      ...prev,
      attempts: [...prev.attempts, record],
    }));
  };

  const handleUpdateStagePosition = (stageIndex: number, itemIndex: number) => {
    updateActiveProgress((prev) => ({
      ...prev,
      currentStageIndex: stageIndex,
      currentItemIndex: itemIndex,
    }));
  };

  const handleCompleteStage = (stageId: string) => {
    updateActiveProgress((prev) => {
      if (prev.completedStageIds.includes(stageId)) return prev;
      return {
        ...prev,
        completedStageIds: [...prev.completedStageIds, stageId],
      };
    });
  };

  const handleUpdateSettings = (nextSettings: AppSettings) => {
    updateActiveProgress((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  const handleResetProgress = () => {
    const fresh = resetProgressData(true);
    updateActiveProgress(() => fresh);
  };

  const handleCreateProfile = (name: string, groupTag: StudentGroupTag) => {
    setProfileStore((prev) => createStudentProfile(prev, name, groupTag));
  };

  const handleSwitchProfile = (profileId: string) => {
    setProfileStore((prev) => switchStudentProfile(prev, profileId));
  };

  const handleDeleteProfile = (profileId: string) => {
    setProfileStore((prev) => deleteStudentProfile(prev, profileId));
  };

  const dismissOnboarding = (targetTab: NavigationTab, resetStage = false) => {
    updateActiveProgress((prev) => ({
      ...prev,
      hasSeenOnboarding: true,
      currentStageIndex: resetStage ? 0 : prev.currentStageIndex,
      currentItemIndex: resetStage ? 0 : prev.currentItemIndex,
    }));
    setActiveTab(targetTab);
  };

  if (!progress.hasSeenOnboarding) {
    const lastStage =
      CURRICULUM_STAGES[progress.currentStageIndex] ?? CURRICULUM_STAGES[0];
    return (
      <OnboardingView
        hasExistingProgress={
          progress.attempts.length > 0 || progress.currentStageIndex > 0
        }
        lastStageTitle={lastStage.title}
        onStartLearning={() => dismissOnboarding('learn', true)}
        onContinueLearning={() => dismissOnboarding('home', false)}
      />
    );
  }

  const desktopNavItems: Array<{ id: NavigationTab; label: string }> = [
    { id: 'home', label: 'Ana Sayfa' },
    { id: 'learn', label: 'Öğren' },
    { id: 'practice', label: 'Alıştırma' },
    { id: 'teacher', label: 'Akıllı Öğretmen' },
    { id: 'analytics', label: 'Gelişim' },
    { id: 'research', label: 'Araştırma' },
  ];

  // 5 tablet/mobile bottom navigation tabs
  const bottomNavItems: Array<{
    id: NavigationTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'learn', label: 'Öğren', icon: BookOpen },
    { id: 'practice', label: 'Alıştırma', icon: RotateCw },
    { id: 'analytics', label: 'Gelişim', icon: BarChart3 },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
  ];

  const isBottomActive = (tabId: NavigationTab): boolean => {
    if (activeTab === tabId) return true;
    if (tabId === 'analytics' && activeTab === 'teacher') return true;
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bm-canvas">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bm-topbar no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrailleMindLogo size="sm" />
            <span>BRAILLE MIND AI</span>
          </button>

          <nav
            aria-label="Birincil gezinme"
            className="hidden xl:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-[#CBD5E1]"
          >
            {desktopNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#0891B2] dark:text-[#22D3EE] border-[#0891B2] dark:border-[#22D3EE]'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {profileStore.profiles.length > 1 ? (
              <select
                aria-label="Aktif öğrenci profili"
                value={activeProfile.id}
                onChange={(e) => handleSwitchProfile(e.target.value)}
                className="min-h-[38px] max-w-[140px] px-2.5 py-1 rounded-xl bm-card-elevated text-xs font-bold"
              >
                {profileStore.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1 rounded-xl bm-card-elevated text-xs font-semibold hover:border-[#22D3EE] cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>{activeProfile.name}</span>
              </button>
            )}
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-xs font-extrabold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ayarlar
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-24 xl:pb-12">
        {activeTab === 'home' && (
          <HomeDashboard
            progress={progress}
            activeProfile={activeProfile}
            onNavigate={setActiveTab}
            onStartVoiceLesson={() => {
              setAutoStartVoiceSignal((n) => n + 1);
              setActiveTab('learn');
            }}
          />
        )}

        {activeTab === 'learn' && (
          <LearnCurriculumView
            progress={progress}
            autoStartVoiceSignal={autoStartVoiceSignal}
            onUpdateStagePosition={handleUpdateStagePosition}
            onCompleteStage={handleCompleteStage}
            onRecordAttempt={handleRecordAttempt}
          />
        )}

        {activeTab === 'practice' && (
          <InteractivePracticeView
            attempts={progress.attempts}
            settings={progress.settings}
            initialFocusLetter={practiceFocusLetter}
            onRecordAttempt={handleRecordAttempt}
          />
        )}

        {activeTab === 'teacher' && (
          <SmartTeacherView
            attempts={progress.attempts}
            onPracticeLetter={(letter) => {
              setPracticeFocusLetter(letter);
              setActiveTab('practice');
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView progress={progress} activeProfile={activeProfile} />
        )}

        {activeTab === 'worksheets' && <WorksheetsView />}

        {activeTab === 'research' && (
          <ResearchModeView activeProfile={activeProfile} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={progress.settings}
            profileStore={profileStore}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
            onCreateProfile={handleCreateProfile}
            onSwitchProfile={handleSwitchProfile}
            onDeleteProfile={handleDeleteProfile}
          />
        )}
      </main>

      {/* Fixed Tablet & Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Tablet alt gezinme menüsü"
        className="xl:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bm-bottomnav grid grid-cols-5 items-center no-print"
      >
        {bottomNavItems.map((tab) => {
          const Icon = tab.icon;
          const active = isBottomActive(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] text-[11px] font-bold cursor-pointer ${
                active
                  ? 'text-[#0891B2] dark:text-[#22D3EE]'
                  : 'text-slate-500 dark:text-[#94A3B8]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="mt-1 whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
}

export default App;
