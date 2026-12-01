export type DotNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type NavigationTab =
  | 'home'
  | 'learn'
  | 'practice'
  | 'teacher'
  | 'analytics'
  | 'worksheets'
  | 'research'
  | 'settings';

export type LessonGroup =
  | 'intro'
  | 'system'
  | 'numbering'
  | 'first-letters'
  | 'groups'
  | 'turkish-special'
  | 'words'
  | 'review'
  | 'assessment'
  | 'numbers-punctuation'
  | 'abbreviations-sentences';

export type PracticeMode = 'write' | 'read' | 'mirror' | 'perkins';

export interface BrailleLetter {
  letter: string;
  dots: DotNumber[];
  unicode: string;
  group: 'latin' | 'turkish' | 'number' | 'punctuation' | 'abbreviation';
  displayLabel?: string;
  spokenHint: string;
  tactileTip: string;
}

export interface CurriculumStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  group: LessonGroup;
  description: string;
  voiceScript: string;
  letters: string[];
  words?: string[];
  sentences?: string[];
  interactiveType:
    | 'concept'
    | 'numbering'
    | 'letters'
    | 'words'
    | 'adaptive-review'
    | 'assessment'
    | 'symbols'
    | 'sentences';
}

export interface AttemptRecord {
  id: string;
  timestamp: number;
  targetLetter: string;
  expectedDots: DotNumber[];
  actualDots: DotNumber[];
  missingDots: DotNumber[];
  extraDots: DotNumber[];
  attemptNumber: number;
  success: boolean;
  durationMs: number;
  source: 'lesson' | 'practice' | 'assessment' | 'research' | 'read' | 'mirror' | 'perkins';
}

export interface DotErrorStat {
  dot: DotNumber;
  missingCount: number;
  extraCount: number;
  totalErrors: number;
}

export interface LetterPerformance {
  letter: string;
  attempts: number;
  successes: number;
  recentAccuracy: number;
  overallAccuracy: number;
  avgDurationMs: number;
  lastPracticedAt: number | null;
  mastered: boolean;
}

export interface ConfusionPair {
  expected: string;
  actualLabel: string;
  count: number;
}

export interface ErrorDnaProfile {
  totalAttempts: number;
  totalCorrect: number;
  overallAccuracy: number;
  dotStats: Record<DotNumber, DotErrorStat>;
  weakestDots: DotNumber[];
  letterStats: Record<string, LetterPerformance>;
  confusedLetters: Array<{ letter: string; errorCount: number; accuracy: number }>;
  confusionPairs: ConfusionPair[];
  learnedLetters: string[];
  dailyStudyMs: Record<string, number>;
  recentTrendDelta: number | null;
}

export interface SmartRecommendation {
  id: string;
  priority: 'high' | 'medium' | 'positive';
  title: string;
  message: string;
  reason: string;
  focusDots?: DotNumber[];
  focusLetters?: string[];
  actionLabel: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  highContrast: boolean;
  fontSize: 'normal' | 'large' | 'xlarge';
  speechEnabled: boolean;
  speechRate: number;
  autoReadLessons: boolean;
  reducedMotion: boolean;
  dotSoundFeedback: boolean;
  hapticFeedback: boolean;
}

export interface UserProgress {
  hasSeenOnboarding: boolean;
  currentStageIndex: number;
  currentItemIndex: number;
  completedStageIds: string[];
  attempts: AttemptRecord[];
  settings: AppSettings;
}

export type StudentGroupTag = 'Bireysel' | 'Kontrol Grubu' | 'Deney Grubu';

export interface StudentProfile {
  id: string;
  name: string;
  groupTag: StudentGroupTag;
  createdAt: number;
  progress: UserProgress;
}

export interface ProfileStore {
  activeProfileId: string;
  profiles: StudentProfile[];
}

export type ResearchMethod = 'A_STANDARD' | 'B_ADAPTIVE';

export interface ResearchSession {
  id: string;
  participantCode: string;
  method: ResearchMethod;
  startedAt: number;
  endedAt: number;
  durationLimitSec: number;
  actualDurationSec: number;
  totalTrials: number;
  correctTrials: number;
  totalErrors: number;
  avgResponseMs: number;
  accuracyPercent: number;
  retentionTestedAt?: number;
  retentionTotal?: number;
  retentionCorrect?: number;
  retentionPercent?: number;
  lettersPracticed: string[];
}
