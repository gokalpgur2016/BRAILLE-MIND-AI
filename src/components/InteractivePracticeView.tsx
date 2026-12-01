import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlipHorizontal2,
  Gauge,
  HelpCircle,
  Keyboard,
  Pencil,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  ALL_BRAILLE_PRACTICE_SYMBOLS,
  TURKISH_BRAILLE_ALPHABET,
  TURKISH_BRAILLE_NUMBERS,
  TURKISH_BRAILLE_PUNCTUATION,
  formatDotsTurkish,
  getBrailleLetter,
  normalizeDots,
} from '../data/turkishBraille';
import {
  buildErrorFeedbackMessage,
  selectAdaptiveNextLetters,
} from '../utils/errorDna';
import { playDotFeedback, playResultFeedback } from '../utils/tactileFeedback';
import { ttsEngine } from '../utils/tts';
import { BrailleCellGrid } from './BrailleCellGrid';
import type {
  AppSettings,
  AttemptRecord,
  DotNumber,
  PracticeMode,
} from '../types/braille';

type SymbolCategory = 'letters' | 'numbers' | 'punctuation';

const PERKINS_KEY_MAP: Record<string, DotNumber> = {
  f: 1,
  d: 2,
  s: 3,
  j: 4,
  k: 5,
  l: 6,
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
};

interface InteractivePracticeViewProps {
  attempts: AttemptRecord[];
  settings: AppSettings;
  initialFocusLetter?: string;
  onRecordAttempt: (record: AttemptRecord) => void;
}

export const InteractivePracticeView: React.FC<InteractivePracticeViewProps> = ({
  attempts,
  settings,
  initialFocusLetter,
  onRecordAttempt,
}) => {
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('write');
  const [symbolCategory, setSymbolCategory] = useState<SymbolCategory>('letters');
  const [targetLetter, setTargetLetter] = useState<string>(
    initialFocusLetter || 'B'
  );
  const [selectedDots, setSelectedDots] = useState<DotNumber[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [adaptiveMode, setAdaptiveMode] = useState(true);
  const [attemptCount, setAttemptCount] = useState(1);
  const [sessionSolvedCount, setSessionSolvedCount] = useState(0);
  const sessionStartRef = useRef<number>(Date.now());
  const startTimeRef = useRef<number>(Date.now());

  const [feedback, setFeedback] = useState<{
    ok: boolean;
    headline: string;
    message: string;
    missingDots: DotNumber[];
    extraDots: DotNumber[];
  } | null>(null);

  useEffect(() => {
    if (initialFocusLetter && getBrailleLetter(initialFocusLetter)) {
      const entry = getBrailleLetter(initialFocusLetter)!;
      if (entry.group === 'number') setSymbolCategory('numbers');
      else if (entry.group === 'punctuation') setSymbolCategory('punctuation');
      else setSymbolCategory('letters');
      setTargetLetter(entry.letter);
      setSelectedDots([]);
      setFeedback(null);
      setShowHint(false);
    }
  }, [initialFocusLetter]);

  const activePool = useMemo(() => {
    if (symbolCategory === 'numbers') return TURKISH_BRAILLE_NUMBERS;
    if (symbolCategory === 'punctuation') return TURKISH_BRAILLE_PUNCTUATION;
    return TURKISH_BRAILLE_ALPHABET;
  }, [symbolCategory]);

  const currentEntry =
    getBrailleLetter(targetLetter) ?? activePool[0] ?? TURKISH_BRAILLE_ALPHABET[0];

  // Reading mode multiple-choice options (1 target + 3 distractors)
  const readingOptions = useMemo(() => {
    const distractors = activePool
      .filter((item) => item.letter !== currentEntry.letter)
      .sort((a, b) => {
        // Prefer visually/structurally close patterns for meaningful reading practice
        const diffA = Math.abs(a.dots.length - currentEntry.dots.length);
        const diffB = Math.abs(b.dots.length - currentEntry.dots.length);
        return diffA - diffB;
      })
      .slice(0, 3);
    const combined = [currentEntry, ...distractors];
    // Deterministic shuffle based on targetLetter char code + attemptCount
    return combined.sort(
      (a, b) =>
        ((a.letter.charCodeAt(0) * 17 + attemptCount) % 23) -
        ((b.letter.charCodeAt(0) * 17 + attemptCount) % 23)
    );
  }, [activePool, currentEntry, attemptCount]);

  const resetForSymbol = (symbol: string) => {
    setTargetLetter(symbol);
    setSelectedDots([]);
    setFeedback(null);
    setShowHint(false);
    setAttemptCount(1);
    startTimeRef.current = Date.now();
    const entry = getBrailleLetter(symbol);
    if (entry) {
      if (practiceMode === 'read') {
        ttsEngine.speak('Ekrandaki Braille hücresinin hangi karakter olduğunu seçin.');
      } else {
        ttsEngine.speak(
          `${entry.displayLabel ?? entry.letter + ' harfini'} altı kutuda oluşturun.`
        );
      }
    }
  };

  const handleCategoryChange = (cat: SymbolCategory) => {
    setSymbolCategory(cat);
    const first =
      cat === 'numbers'
        ? TURKISH_BRAILLE_NUMBERS[0].letter
        : cat === 'punctuation'
          ? TURKISH_BRAILLE_PUNCTUATION[0].letter
          : 'A';
    resetForSymbol(first);
  };

  const toggleDot = (dot: DotNumber) => {
    setFeedback(null);
    setSelectedDots((prev) =>
      prev.includes(dot) ? prev.filter((d) => d !== dot) : normalizeDots([...prev, dot])
    );
  };

  const handleCheck = () => {
    const durationMs = Math.max(300, Date.now() - startTimeRef.current);
    const analysis = buildErrorFeedbackMessage(currentEntry.letter, selectedDots);

    const record: AttemptRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      targetLetter: currentEntry.letter,
      expectedDots: currentEntry.dots,
      actualDots: normalizeDots(selectedDots),
      missingDots: analysis.missingDots,
      extraDots: analysis.extraDots,
      attemptNumber: attemptCount,
      success: analysis.isExactMatch,
      durationMs,
      source:
        practiceMode === 'mirror'
          ? 'mirror'
          : practiceMode === 'perkins'
            ? 'perkins'
            : 'practice',
    };

    onRecordAttempt(record);
    setAttemptCount((c) => c + 1);
    if (analysis.isExactMatch) {
      setSessionSolvedCount((s) => s + 1);
    }
    playResultFeedback(
      analysis.isExactMatch,
      settings.dotSoundFeedback,
      settings.hapticFeedback
    );
    setFeedback({
      ok: analysis.isExactMatch,
      headline: analysis.headline,
      message: analysis.spokenMessage,
      missingDots: analysis.missingDots,
      extraDots: analysis.extraDots,
    });
    ttsEngine.speak(analysis.spokenMessage);
  };

  const handleReadingAnswer = (chosenLetter: string) => {
    const durationMs = Math.max(300, Date.now() - startTimeRef.current);
    const chosenEntry = getBrailleLetter(chosenLetter);
    const isExact = chosenLetter === currentEntry.letter;

    const record: AttemptRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      targetLetter: currentEntry.letter,
      expectedDots: currentEntry.dots,
      actualDots: chosenEntry?.dots ?? [],
      missingDots: isExact
        ? []
        : currentEntry.dots.filter((d) => !(chosenEntry?.dots ?? []).includes(d)),
      extraDots: isExact
        ? []
        : (chosenEntry?.dots ?? []).filter((d) => !currentEntry.dots.includes(d)),
      attemptNumber: attemptCount,
      success: isExact,
      durationMs,
      source: 'read',
    };

    onRecordAttempt(record);
    setAttemptCount((c) => c + 1);
    if (isExact) {
      setSessionSolvedCount((s) => s + 1);
    }
    playResultFeedback(isExact, settings.dotSoundFeedback, settings.hapticFeedback);

    const headline = isExact
      ? `Doğru! Bu hücre ${currentEntry.displayLabel ?? currentEntry.letter}.`
      : `Seçtiğin ${chosenLetter}, ancak bu hücre ${currentEntry.displayLabel ?? currentEntry.letter}.`;
    const message = isExact
      ? `Harika okuma! ${formatDotsTurkish(currentEntry.dots)} bir araya gelerek ${currentEntry.letter} karakterini oluşturur.`
      : `İpucu: ${currentEntry.spokenHint}`;

    setFeedback({
      ok: isExact,
      headline,
      message,
      missingDots: [],
      extraDots: [],
    });
    ttsEngine.speak(`${headline} ${message}`);
  };

  // Perkins 6-key keyboard shortcuts (F-D-S = 1-2-3, J-K-L = 4-5-6, Enter/Space = Check, Backspace = Clear)
  useEffect(() => {
    if (practiceMode !== 'perkins') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key in PERKINS_KEY_MAP) {
        e.preventDefault();
        const dot = PERKINS_KEY_MAP[key];
        setFeedback(null);
        setSelectedDots((prev) => {
          const exists = prev.includes(dot);
          playDotFeedback(
            dot,
            !exists,
            settings.dotSoundFeedback,
            settings.hapticFeedback
          );
          return exists
            ? prev.filter((d) => d !== dot)
            : normalizeDots([...prev, dot]);
        });
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCheck();
      } else if (e.key === 'Backspace' || e.key === 'Escape') {
        e.preventDefault();
        setSelectedDots([]);
        setFeedback(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceMode, selectedDots, currentEntry, settings.dotSoundFeedback, settings.hapticFeedback]);

  const handleClear = () => {
    setSelectedDots([]);
    setFeedback(null);
  };

  const handleSpeakRepeat = () => {
    if (practiceMode === 'read') {
      ttsEngine.speak(
        `Okuma sorusu. Aktif noktalar: ${formatDotsTurkish(currentEntry.dots)}. Hangi karakter olduğunu seçin.`,
        true
      );
      return;
    }
    ttsEngine.speak(
      `${currentEntry.displayLabel ?? currentEntry.letter + ' harfini'} altı kutuda oluşturun. ${
        showHint ? currentEntry.spokenHint : ''
      }`,
      true
    );
  };

  const handleNextTarget = () => {
    if (symbolCategory === 'letters' && adaptiveMode) {
      const nextList = selectAdaptiveNextLetters(attempts, 3, currentEntry.letter);
      resetForSymbol(nextList[0] ?? 'A');
      return;
    }
    const idx = activePool.findIndex((i) => i.letter === currentEntry.letter);
    const next = activePool[(idx + 1) % activePool.length];
    resetForSymbol(next.letter);
  };

  const elapsedMinutes = Math.max(0.25, (Date.now() - sessionStartRef.current) / 60000);
  const charsPerMinute = Math.round(sessionSolvedCount / elapsedMinutes);

  const modeButtons: Array<{
    id: PracticeMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'write', label: 'Yazım (6 Kutu)', icon: Pencil },
    { id: 'read', label: 'Okuma (Braille → Harf)', icon: BookOpen },
    { id: 'mirror', label: 'Tablet & Kalem (Aynalı)', icon: FlipHorizontal2 },
    { id: 'perkins', label: 'Perkins Klavye (6 Tuş)', icon: Keyboard },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bm-card p-5 sm:p-8 shadow-sm hc-surface space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#263854] pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Çift Yönlü Braille Alıştırma Stüdyosu
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-1">
              Yazım, okuma, aynalı tablet yazımı ve Perkins 6-tuş klavye modlarıyla pratik yapın.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Speed badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bm-card-elevated text-xs font-mono-tabular font-bold">
              <Gauge className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>Hız: {charsPerMinute} krk/dk</span>
            </div>

            {symbolCategory === 'letters' && (
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bm-card-elevated text-xs font-semibold cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={adaptiveMode}
                  onChange={(e) => setAdaptiveMode(e.target.checked)}
                  className="w-4 h-4 accent-[#22D3EE]"
                />
                <Sparkles className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Hata DNA’sı Sırası</span>
              </label>
            )}

            <select
              aria-label="Çalışılacak karakter seçimi"
              value={currentEntry.letter}
              onChange={(e) => resetForSymbol(e.target.value)}
              className="min-h-[44px] px-3 py-2 rounded-xl bm-card-elevated text-sm font-bold"
            >
              {ALL_BRAILLE_PRACTICE_SYMBOLS.filter((item) => {
                if (symbolCategory === 'numbers') return item.group === 'number';
                if (symbolCategory === 'punctuation') return item.group === 'punctuation';
                return item.group === 'latin' || item.group === 'turkish';
              }).map((item) => (
                <option key={item.letter} value={item.letter}>
                  {item.displayLabel ?? `${item.letter} (${item.unicode})`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode & Category Selectors */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Alıştırma modu">
            {modeButtons.map((m) => {
              const Icon = m.icon;
              const active = practiceMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setPracticeMode(m.id);
                    setSelectedDots([]);
                    setFeedback(null);
                  }}
                  className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border bm-smooth-press ${
                    active
                      ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] border-transparent'
                      : 'bm-card-elevated hover:border-[#22D3EE]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-xl p-1 bm-card-elevated gap-1 self-start">
            {(
              [
                { id: 'letters', label: '29 Harf' },
                { id: 'numbers', label: 'Rakamlar (0–9)' },
                { id: 'punctuation', label: 'Noktalama' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  symbolCategory === cat.id
                    ? 'bg-[#0B1220] dark:bg-[#22D3EE] text-white dark:text-[#06202B]'
                    : 'text-slate-600 dark:text-[#CBD5E1]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Interactive Stage */}
        {practiceMode === 'read' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bm-card-elevated space-y-4">
              <div className="text-xs font-bold text-[#0891B2] dark:text-[#22D3EE]">
                BRAİLLE OKUMA SORUSU
              </div>
              <BrailleCellGrid
                activeDots={currentEntry.dots}
                interactive={false}
                showNumbers={showHint}
                size="lg"
                ariaLabel={`Okuma sorusu için Braille hücresi: ${formatDotsTurkish(currentEntry.dots)}`}
              />
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bm-card text-xs font-semibold cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>{showHint ? 'Nokta Numaralarını Gizle' : 'Nokta Numaralarını Göster'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold">
                  Bu Braille hücresi hangi karakteri gösteriyor?
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8] mt-1">
                  Doğru seçeneğe dokunun; cevabınız Hata DNA’sına işlenir.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {readingOptions.map((opt) => (
                  <button
                    key={opt.letter}
                    type="button"
                    onClick={() => handleReadingAnswer(opt.letter)}
                    className="min-h-[76px] p-4 rounded-2xl bm-card-elevated hover:border-[#22D3EE] flex flex-col items-center justify-center gap-1 cursor-pointer bm-smooth-press"
                  >
                    <span className="text-3xl font-extrabold">{opt.letter}</span>
                    {opt.displayLabel && (
                      <span className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                        {opt.displayLabel}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 rounded-2xl border text-sm ${
                    feedback.ok
                      ? 'bg-[#DCFCE7] dark:bg-[#052E16] border-[#22C55E] text-[#14532D] dark:text-[#BBF7D0]'
                      : 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#F59E0B] text-[#78350F] dark:text-[#FDE68A]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {feedback.ok ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{feedback.headline}</span>
                  </div>
                  <p className="mt-1">{feedback.message}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSpeakRepeat}
                  className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bm-card-elevated text-sm font-semibold cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>Noktaları Sesli Dinle</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextTarget}
                  className="min-h-[46px] inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#22C55E] text-[#052E16] text-sm font-extrabold cursor-pointer bm-smooth-press"
                >
                  <span>Sonraki Soru</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Target panel */}
            <div className="p-6 rounded-2xl bm-card-elevated space-y-5">
              <div>
                <span className="text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                  {practiceMode === 'mirror'
                    ? 'Aynalı Tablet & Kalem Hedefi'
                    : practiceMode === 'perkins'
                      ? 'Perkins Klavye Hedefi'
                      : 'Hedef Karakter'}
                </span>
                <div className="text-6xl sm:text-7xl font-extrabold tracking-tight mt-1">
                  {currentEntry.letter}
                </div>
                {currentEntry.displayLabel && (
                  <div className="text-sm font-bold text-[#0891B2] dark:text-[#22D3EE] mt-1">
                    {currentEntry.displayLabel}
                  </div>
                )}
              </div>

              {practiceMode === 'perkins' && (
                <div className="p-4 rounded-2xl bm-card space-y-2.5">
                  <div className="text-xs font-bold text-[#0891B2] dark:text-[#22D3EE]">
                    Perkins Klavye Tuşları (Sol el: S-D-F | Sağ el: J-K-L)
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 text-center font-mono-tabular text-xs font-bold">
                    {[
                      { k: 'S', d: 3 },
                      { k: 'D', d: 2 },
                      { k: 'F', d: 1 },
                      { k: 'J', d: 4 },
                      { k: 'K', d: 5 },
                      { k: 'L', d: 6 },
                    ].map((item) => {
                      const active = selectedDots.includes(item.d as DotNumber);
                      return (
                        <button
                          key={item.k}
                          type="button"
                          onClick={() => {
                            const dot = item.d as DotNumber;
                            playDotFeedback(
                              dot,
                              !active,
                              settings.dotSoundFeedback,
                              settings.hapticFeedback
                            );
                            toggleDot(dot);
                          }}
                          className={`py-2 rounded-xl border cursor-pointer ${
                            active
                              ? 'bg-[#22D3EE] text-[#06202B] border-transparent'
                              : 'bm-card-elevated'
                          }`}
                        >
                          <div>{item.k}</div>
                          <div className="text-[10px] opacity-80">{item.d}. nokta</div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                    İpucu: Klavyeden F-D-S / J-K-L veya 1–6 tuşlarıyla nokta seçin, Enter ile kontrol edin.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleSpeakRepeat}
                  className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bm-card text-sm font-semibold hover:border-[#22D3EE] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>Sesli Söyle</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !showHint;
                    setShowHint(next);
                    if (next) ttsEngine.speak(currentEntry.spokenHint);
                  }}
                  className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bm-card text-sm font-semibold hover:border-[#22D3EE] cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>{showHint ? 'İpucunu Gizle' : 'İpucu Göster'}</span>
                </button>
              </div>

              {showHint && (
                <div className="p-4 rounded-2xl bm-card flex items-center gap-4">
                  <BrailleCellGrid
                    activeDots={currentEntry.dots}
                    mirrored={practiceMode === 'mirror'}
                    size="sm"
                    showNumbers={true}
                  />
                  <div className="text-xs sm:text-sm space-y-1">
                    <div className="font-bold">
                      {formatDotsTurkish(currentEntry.dots)}
                    </div>
                    <p className="text-slate-600 dark:text-[#CBD5E1]">
                      {currentEntry.tactileTip}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive 6-Box Grid */}
            <div className="flex flex-col items-center space-y-5">
              <BrailleCellGrid
                activeDots={selectedDots}
                interactive={true}
                onToggleDot={toggleDot}
                mirrored={practiceMode === 'mirror'}
                dotSoundFeedback={settings.dotSoundFeedback}
                hapticFeedback={settings.hapticFeedback}
                showNumbers={true}
                missingDots={feedback && !feedback.ok ? feedback.missingDots : []}
                extraDots={feedback && !feedback.ok ? feedback.extraDots : []}
                size="lg"
                ariaLabel={`${currentEntry.letter} karakteri için altı noktalı alıştırma alanı`}
              />

              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`w-full p-4 rounded-2xl border text-sm ${
                    feedback.ok
                      ? 'bg-[#DCFCE7] dark:bg-[#052E16] border-[#22C55E] text-[#14532D] dark:text-[#BBF7D0]'
                      : 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#F59E0B] text-[#78350F] dark:text-[#FDE68A]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {feedback.ok ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{feedback.headline}</span>
                  </div>
                  <p className="mt-1">{feedback.message}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
                <button
                  type="button"
                  onClick={handleCheck}
                  className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] font-extrabold text-sm cursor-pointer bm-smooth-press"
                >
                  Kontrol Et
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bm-card-elevated text-sm font-semibold hover:border-[#22D3EE] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Temizle</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextTarget}
                  className="min-h-[48px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#0B1220] dark:bg-[#22C55E] text-white dark:text-[#052E16] text-sm font-extrabold cursor-pointer bm-smooth-press"
                >
                  <span>Sonraki</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
