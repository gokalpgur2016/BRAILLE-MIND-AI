import type {
  AppSettings,
  AttemptRecord,
  ProfileStore,
  ResearchSession,
  StudentGroupTag,
  StudentProfile,
  UserProgress,
} from '../types/braille';

const PROGRESS_KEY = 'braille_mind_ai_progress_v1';
const PROFILES_KEY = 'braille_mind_ai_profiles_v1';
const RESEARCH_KEY = 'braille_mind_ai_research_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  highContrast: false,
  fontSize: 'normal',
  speechEnabled: true,
  speechRate: 0.95,
  autoReadLessons: true,
  reducedMotion: false,
  dotSoundFeedback: true,
  hapticFeedback: true,
};

export const INITIAL_PROGRESS: UserProgress = {
  hasSeenOnboarding: false,
  currentStageIndex: 0,
  currentItemIndex: 0,
  completedStageIds: [],
  attempts: [],
  settings: DEFAULT_SETTINGS,
};

function sanitizeProgress(raw: Partial<UserProgress> | null | undefined): UserProgress {
  if (!raw) return INITIAL_PROGRESS;
  return {
    hasSeenOnboarding: Boolean(raw.hasSeenOnboarding),
    currentStageIndex:
      typeof raw.currentStageIndex === 'number' ? raw.currentStageIndex : 0,
    currentItemIndex:
      typeof raw.currentItemIndex === 'number' ? raw.currentItemIndex : 0,
    completedStageIds: Array.isArray(raw.completedStageIds)
      ? raw.completedStageIds
      : [],
    attempts: Array.isArray(raw.attempts) ? raw.attempts : [],
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings ?? {}),
    },
  };
}

export function loadProfileStore(): ProfileStore {
  const defaultProfile: StudentProfile = {
    id: 'student-1',
    name: 'Öğrenci 1',
    groupTag: 'Bireysel',
    createdAt: Date.now(),
    progress: INITIAL_PROGRESS,
  };

  if (typeof window === 'undefined') {
    return { activeProfileId: defaultProfile.id, profiles: [defaultProfile] };
  }

  try {
    const rawStore = window.localStorage.getItem(PROFILES_KEY);
    if (rawStore) {
      const parsed = JSON.parse(rawStore) as Partial<ProfileStore>;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles.map((p) => ({
          id: p.id || `student-${Math.random().toString(36).slice(2, 7)}`,
          name: p.name || 'Öğrenci',
          groupTag: (p.groupTag || 'Bireysel') as StudentGroupTag,
          createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now(),
          progress: sanitizeProgress(p.progress),
        }));
        const activeId =
          parsed.activeProfileId &&
          profiles.some((p) => p.id === parsed.activeProfileId)
            ? parsed.activeProfileId
            : profiles[0].id;
        return { activeProfileId: activeId, profiles };
      }
    }

    // Migrate legacy single-user progress if present
    const legacyRaw = window.localStorage.getItem(PROGRESS_KEY);
    const legacyProgress = legacyRaw
      ? sanitizeProgress(JSON.parse(legacyRaw) as Partial<UserProgress>)
      : INITIAL_PROGRESS;
    const migrated: ProfileStore = {
      activeProfileId: defaultProfile.id,
      profiles: [{ ...defaultProfile, progress: legacyProgress }],
    };
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return { activeProfileId: defaultProfile.id, profiles: [defaultProfile] };
  }
}

export function saveProfileStore(store: ProfileStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(store));
    const active = store.profiles.find((p) => p.id === store.activeProfileId);
    if (active) {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(active.progress));
    }
  } catch {
    // Storage quota full or unavailable
  }
}

export function createStudentProfile(
  store: ProfileStore,
  name: string,
  groupTag: StudentGroupTag
): ProfileStore {
  const cleanName = name.trim() || `Öğrenci ${store.profiles.length + 1}`;
  const active = store.profiles.find((p) => p.id === store.activeProfileId);
  const newProfile: StudentProfile = {
    id: `student-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    groupTag,
    createdAt: Date.now(),
    progress: {
      ...INITIAL_PROGRESS,
      hasSeenOnboarding: true,
      settings: active ? { ...active.progress.settings } : DEFAULT_SETTINGS,
    },
  };
  const next: ProfileStore = {
    activeProfileId: newProfile.id,
    profiles: [...store.profiles, newProfile],
  };
  saveProfileStore(next);
  return next;
}

export function switchStudentProfile(
  store: ProfileStore,
  profileId: string
): ProfileStore {
  if (!store.profiles.some((p) => p.id === profileId)) return store;
  const next: ProfileStore = { ...store, activeProfileId: profileId };
  saveProfileStore(next);
  return next;
}

export function deleteStudentProfile(
  store: ProfileStore,
  profileId: string
): ProfileStore {
  if (store.profiles.length <= 1) return store;
  const remaining = store.profiles.filter((p) => p.id !== profileId);
  const nextActive =
    store.activeProfileId === profileId ? remaining[0].id : store.activeProfileId;
  const next: ProfileStore = {
    activeProfileId: nextActive,
    profiles: remaining,
  };
  saveProfileStore(next);
  return next;
}

export function loadProgress(): UserProgress {
  const store = loadProfileStore();
  const active =
    store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0];
  return active.progress;
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  const store = loadProfileStore();
  const next: ProfileStore = {
    ...store,
    profiles: store.profiles.map((p) =>
      p.id === store.activeProfileId ? { ...p, progress } : p
    ),
  };
  saveProfileStore(next);
}

export function resetProgressData(keepSettings = true): UserProgress {
  const current = loadProgress();
  const next: UserProgress = {
    ...INITIAL_PROGRESS,
    hasSeenOnboarding: true,
    settings: keepSettings ? current.settings : DEFAULT_SETTINGS,
  };
  saveProgress(next);
  return next;
}

export function appendAttemptRecord(
  current: UserProgress,
  record: AttemptRecord
): UserProgress {
  const updated: UserProgress = {
    ...current,
    attempts: [...current.attempts, record],
  };
  saveProgress(updated);
  return updated;
}

export function loadResearchSessions(): ResearchSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RESEARCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ResearchSession[]) : [];
  } catch {
    return [];
  }
}

export function saveResearchSessions(sessions: ResearchSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RESEARCH_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage error
  }
}

export function exportResearchCsv(sessions: ResearchSession[]): string {
  const header = [
    'katilimci_kodu',
    'yontem',
    'tarih_iso',
    'planlanan_sure_sn',
    'gercek_sure_sn',
    'toplam_deneme',
    'dogru_sayisi',
    'basari_yuzdesi',
    'toplam_hata',
    'ort_cevap_suresi_ms',
    'hatirlama_basari_yuzdesi',
    'calisilan_harfler',
  ].join(',');

  const rows = sessions.map((s) =>
    [
      `"${s.participantCode.replace(/"/g, '""')}"`,
      s.method === 'A_STANDARD' ? 'Yontem_A_Standart' : 'Yontem_B_Uyarlanabilir',
      new Date(s.startedAt).toISOString(),
      s.durationLimitSec,
      s.actualDurationSec,
      s.totalTrials,
      s.correctTrials,
      s.accuracyPercent,
      s.totalErrors,
      s.avgResponseMs,
      s.retentionPercent !== undefined ? s.retentionPercent : '',
      `"${s.lettersPracticed.join(' ')}"`,
    ].join(',')
  );

  // UTF-8 BOM for proper Turkish character rendering in Excel/SPSS
  return '\uFEFF' + [header, ...rows].join('\n');
}
