import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import {
  DOT_POSITION_NAMES,
  TURKISH_BRAILLE_ABBREVIATIONS,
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
import type { AttemptRecord, DotNumber, UserProgress } from '../types/braille';

interface LearnCurriculumViewProps {
  progress: UserProgress;
  autoStartVoiceSignal?: number;
  onUpdateStagePosition: (stageIndex: number, itemIndex: number) => void;
  onCompleteStage: (stageId: string) => void;
  onRecordAttempt: (record: AttemptRecord) => void;
}

export const LearnCurriculumView: React.FC<LearnCurriculumViewProps> = ({
  progress,
  autoStartVoiceSignal = 0,
  onUpdateStagePosition,
  onCompleteStage,
  onRecordAttempt,
}) => {
  const stageIdx = Math.min(
    CURRICULUM_STAGES.length - 1,
    Math.max(0, progress.currentStageIndex)
  );
  const stage = CURRICULUM_STAGES[stageIdx];

  const [selectedDots, setSelectedDots] = useState<DotNumber[]>([]);
  const [numberingTarget, setNumberingTarget] = useState<DotNumber>(1);
  const [wordCharIndex, setWordCharIndex] = useState(0);
  const [showSchematicHint, setShowSchematicHint] = useState(true);
  const [animatingDot, setAnimatingDot] = useState<DotNumber | null>(null);
  const [isAnimatingDots, setIsAnimatingDots] = useState(false);
  const animTimerRef = useRef<number | null>(null);

  const [feedback, setFeedback] = useState<{
    ok: boolean;
    headline: string;
    message: string;
    missingDots: DotNumber[];
    extraDots: DotNumber[];
  } | null>(null);
  const [attemptCounter, setAttemptCounter] = useState(1);
  const startTimeRef = useRef<number>(Date.now());

  const [adaptiveQueue, setAdaptiveQueue] = useState<string[]>(() =>
    selectAdaptiveNextLetters(progress.attempts, 8)
  );

  const items: string[] =
    stage.interactiveType === 'adaptive-review'
      ? adaptiveQueue
      : stage.interactiveType === 'words'
        ? stage.words ?? []
        : stage.interactiveType === 'sentences'
          ? stage.sentences ?? []
          : stage.letters;

  const safeItemIdx =
    items.length > 0
      ? Math.min(items.length - 1, Math.max(0, progress.currentItemIndex))
      : 0;

  const currentItem = items[safeItemIdx] ?? '';
  const isMultiCharStage =
    stage.interactiveType === 'words' || stage.interactiveType === 'sentences';

  const activeWordChar = isMultiCharStage
    ? currentItem[wordCharIndex] ?? currentItem[0] ?? 'A'
    : currentItem;

  const activeLetterData =
    stage.interactiveType === 'letters' ||
    stage.interactiveType === 'words' ||
    stage.interactiveType === 'symbols' ||
    stage.interactiveType === 'sentences' ||
    stage.interactiveType === 'adaptive-review' ||
    stage.interactiveType === 'assessment'
      ? getBrailleLetter(activeWordChar)
      : undefined;

  const isAssessment = stage.interactiveType === 'assessment';

  const stopDotAnimation = () => {
    if (animTimerRef.current !== null) {
      window.clearInterval(animTimerRef.current);
      animTimerRef.current = null;
    }
    setIsAnimatingDots(false);
    setAnimatingDot(null);
  };

  useEffect(() => {
    return () => {
      stopDotAnimation();
    };
  }, []);

  useEffect(() => {
    stopDotAnimation();
    setSelectedDots([]);
    setFeedback(null);
    setAttemptCounter(1);
    startTimeRef.current = Date.now();
    setShowSchematicHint(stage.interactiveType !== 'assessment');

    if (progress.settings.autoReadLessons && progress.settings.speechEnabled) {
      if (stage.interactiveType === 'concept') {
        ttsEngine.speak(stage.voiceScript);
      } else if (stage.interactiveType === 'numbering') {
        ttsEngine.speak(
          `${stage.voiceScript} Şimdi ${numberingTarget}. noktayı bulup dokunun.`
        );
      } else if (activeLetterData) {
        if (stage.interactiveType === 'words') {
          ttsEngine.speak(
            `Kelime: ${currentItem}. Şimdi ${wordCharIndex + 1}. harf olan ${activeLetterData.letter} harfini oluşturun.`
          );
        } else if (stage.interactiveType === 'sentences') {
          ttsEngine.speak(
            `Cümle: ${currentItem}. Sıradaki karakter: ${activeLetterData.displayLabel ?? activeLetterData.letter}.`
          );
        } else if (isAssessment) {
          ttsEngine.speak(
            `Değerlendirme sorusu ${safeItemIdx + 1}: ${activeLetterData.letter} harfini altı kutuda oluşturun.`
          );
        } else {
          ttsEngine.speak(
            `Şimdi ${activeLetterData.displayLabel ?? activeLetterData.letter}. ${activeLetterData.spokenHint}`
          );
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx, safeItemIdx, wordCharIndex]);

  useEffect(() => {
    if (autoStartVoiceSignal > 0) {
      handleSpeakCurrent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartVoiceSignal]);

  const startDotSequenceShowcase = (dots: DotNumber[]) => {
    if (dots.length === 0) return;
    if (isAnimatingDots) {
      stopDotAnimation();
      return;
    }
    if (progress.settings.reducedMotion) {
      setAnimatingDot(dots[0]);
      playDotFeedback(
        dots[0],
        true,
        progress.settings.dotSoundFeedback,
        progress.settings.hapticFeedback
      );
      ttsEngine.speak(`Sıralı noktalar: ${formatDotsTurkish(dots)}.`, true);
      window.setTimeout(() => setAnimatingDot(null), 900);
      return;
    }

    setIsAnimatingDots(true);
    let step = 0;
    setAnimatingDot(dots[0]);
    playDotFeedback(
      dots[0],
      true,
      progress.settings.dotSoundFeedback,
      progress.settings.hapticFeedback
    );
    if (progress.settings.speechEnabled) {
      ttsEngine.speak(`${dots[0]}. nokta: ${DOT_POSITION_NAMES[dots[0]]}`, true);
    }

    animTimerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= dots.length) {
        stopDotAnimation();
        return;
      }
      const d = dots[step];
      setAnimatingDot(d);
      playDotFeedback(
        d,
        true,
        progress.settings.dotSoundFeedback,
        progress.settings.hapticFeedback
      );
      if (progress.settings.speechEnabled) {
        ttsEngine.speak(`${d}. nokta: ${DOT_POSITION_NAMES[d]}`, false);
      }
    }, 950);
  };

  const handleSelectStage = (idx: number) => {
    if (CURRICULUM_STAGES[idx].interactiveType === 'adaptive-review') {
      setAdaptiveQueue(selectAdaptiveNextLetters(progress.attempts, 8));
    }
    setWordCharIndex(0);
    onUpdateStagePosition(idx, 0);
  };

  const toggleDot = (dot: DotNumber) => {
    setFeedback(null);

    if (stage.interactiveType === 'numbering') {
      const isCorrect = dot === numberingTarget;
      if (isCorrect) {
        ttsEngine.speak(
          `Doğru! ${DOT_POSITION_NAMES[dot]} kutusunu buldun.`,
          false
        );
        const nextDot = ((numberingTarget % 6) + 1) as DotNumber;
        setFeedback({
          ok: true,
          headline: `Doğru: ${dot}. nokta`,
          message: `${DOT_POSITION_NAMES[dot]} başarıyla seçildi.`,
          missingDots: [],
          extraDots: [],
        });
        setSelectedDots([dot]);
        window.setTimeout(() => {
          setNumberingTarget(nextDot);
          setSelectedDots([]);
        }, 650);
        if (numberingTarget === 6) {
          onCompleteStage(stage.id);
        }
      } else {
        ttsEngine.speak(
          `Bu ${DOT_POSITION_NAMES[dot]}. Aradığımız nokta ${numberingTarget}. nokta.`,
          false
        );
        setSelectedDots([dot]);
        setFeedback({
          ok: false,
          headline: `Seçilen: ${dot}. nokta`,
          message: `Aradığımız konum ${DOT_POSITION_NAMES[numberingTarget]}.`,
          missingDots: [numberingTarget],
          extraDots: [dot],
        });
      }
      return;
    }

    setSelectedDots((prev) =>
      prev.includes(dot) ? prev.filter((d) => d !== dot) : normalizeDots([...prev, dot])
    );
  };

  const handleCheckAnswer = () => {
    if (!activeLetterData) return;
    const durationMs = Math.max(400, Date.now() - startTimeRef.current);
    const analysis = buildErrorFeedbackMessage(
      activeLetterData.letter,
      selectedDots
    );

    const record: AttemptRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      targetLetter: activeLetterData.letter,
      expectedDots: activeLetterData.dots,
      actualDots: normalizeDots(selectedDots),
      missingDots: analysis.missingDots,
      extraDots: analysis.extraDots,
      attemptNumber: attemptCounter,
      success: analysis.isExactMatch,
      durationMs,
      source: isAssessment ? 'assessment' : 'lesson',
    };

    onRecordAttempt(record);
    setAttemptCounter((c) => c + 1);
    playResultFeedback(
      analysis.isExactMatch,
      progress.settings.dotSoundFeedback,
      progress.settings.hapticFeedback
    );
    ttsEngine.speak(analysis.spokenMessage);

    setFeedback({
      ok: analysis.isExactMatch,
      headline: analysis.headline,
      message: analysis.spokenMessage,
      missingDots: analysis.missingDots,
      extraDots: analysis.extraDots,
    });

    if (analysis.isExactMatch) {
      const isLastCharOfWord =
        !isMultiCharStage || wordCharIndex >= currentItem.length - 1;
      const isLastItem = safeItemIdx >= items.length - 1;
      if (isLastCharOfWord && isLastItem) {
        onCompleteStage(stage.id);
      }
    }
  };

  const advanceNonSpaceIndex = (str: string, fromIdx: number): number => {
    let idx = fromIdx + 1;
    while (idx < str.length && str[idx] === ' ') {
      idx += 1;
    }
    return idx;
  };

  const handleNextStep = () => {
    if (stage.interactiveType === 'concept' || stage.interactiveType === 'numbering') {
      onCompleteStage(stage.id);
      if (stageIdx < CURRICULUM_STAGES.length - 1) {
        handleSelectStage(stageIdx + 1);
      }
      return;
    }

    if (isMultiCharStage) {
      const nextCharIdx = advanceNonSpaceIndex(currentItem, wordCharIndex);
      if (nextCharIdx < currentItem.length) {
        setWordCharIndex(nextCharIdx);
        return;
      }
    }

    if (safeItemIdx < items.length - 1) {
      setWordCharIndex(0);
      onUpdateStagePosition(stageIdx, safeItemIdx + 1);
    } else {
      onCompleteStage(stage.id);
      if (stageIdx < CURRICULUM_STAGES.length - 1) {
        handleSelectStage(stageIdx + 1);
      }
    }
  };

  const handleSpeakCurrent = () => {
    if (stage.interactiveType === 'concept') {
      ttsEngine.speak(stage.voiceScript, true);
    } else if (stage.interactiveType === 'numbering') {
      ttsEngine.speak(
        `Şimdi ${DOT_POSITION_NAMES[numberingTarget]} kutusuna dokun.`,
        true
      );
    } else if (activeLetterData) {
      if (isAssessment) {
        ttsEngine.speak(
          `Soru: ${activeLetterData.letter} harfini altı kutuda oluşturun.`,
          true
        );
      } else {
        ttsEngine.speak(
          `${activeLetterData.displayLabel ?? activeLetterData.letter + ' harfi'}. ${activeLetterData.spokenHint}`,
          true
        );
      }
    }
  };

  const stageProgressPct = Math.round(
    ((stageIdx + (items.length > 0 ? (safeItemIdx + 1) / items.length : 1)) /
      CURRICULUM_STAGES.length) *
      100
  );

  return (
    <div className="space-y-6">
      {/* Lesson Journey Header & Progress Bar */}
      <section className="rounded-3xl bm-card p-5 sm:p-6 shadow-sm hc-surface space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
              Braille Akademisi · Aşama {stage.stageNumber} / {CURRICULUM_STAGES.length}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
              {stage.title}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-tabular font-bold text-[#0891B2] dark:text-[#22D3EE]">
              %{stageProgressPct} Müfredat İlerlemesi
            </span>
            <button
              type="button"
              onClick={handleSpeakCurrent}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-bold cursor-pointer bm-smooth-press whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Sesli Anlatım</span>
            </button>
          </div>
        </div>

        {/* Visual Lesson Progress Bar */}
        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#0B1220] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#22D3EE]"
            style={{ width: `${Math.max(5, stageProgressPct)}%` }}
          />
        </div>

        {/* 11-Stage Stepper */}
        <nav aria-label="Öğretim aşamaları" className="overflow-x-auto pt-1 pb-1">
          <div className="flex items-center gap-2 min-w-max">
            {CURRICULUM_STAGES.map((st, idx) => {
              const isActive = idx === stageIdx;
              const isCompleted = progress.completedStageIds.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer border bm-smooth-press ${
                    isActive
                      ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] border-transparent font-bold'
                      : isCompleted
                        ? 'bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] border-[#22C55E]/50'
                        : 'bm-card-elevated hover:border-[#22D3EE]'
                  }`}
                >
                  <span className="font-mono-tabular">{st.stageNumber}.</span>
                  <span>{st.title}</span>
                  {isCompleted && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      {/* Main Interactive Lesson Card */}
      <section
        aria-label={stage.title}
        className="rounded-3xl bm-card p-6 sm:p-8 shadow-sm hc-surface"
      >
        <p className="text-sm sm:text-base text-slate-600 dark:text-[#CBD5E1] leading-relaxed max-w-3xl">
          {stage.description}
        </p>

        {/* Concept Stages (1 & 2) */}
        {stage.interactiveType === 'concept' && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center gap-4 p-6 rounded-2xl bm-card-elevated">
              <div className="text-sm font-bold text-[#0891B2] dark:text-[#22D3EE]">
                {stage.stageNumber === 1
                  ? 'Örnek Braille Hücresi: B Harfi (1. ve 2. Noktalar)'
                  : 'Hücre Düzeni: Sol (1-2-3) · Sağ (4-5-6)'}
              </div>
              <BrailleCellGrid
                activeDots={stage.stageNumber === 1 ? [1, 2] : [1, 2, 3, 4, 5, 6]}
                highlightedDot={animatingDot}
                dotSoundFeedback={progress.settings.dotSoundFeedback}
                hapticFeedback={progress.settings.hapticFeedback}
                size="lg"
                showNumbers={true}
              />
              <button
                type="button"
                onClick={() =>
                  startDotSequenceShowcase(
                    stage.stageNumber === 1 ? [1, 2] : [1, 2, 3, 4, 5, 6]
                  )
                }
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1220] text-[#22D3EE] border border-[#22D3EE]/50 text-xs font-bold cursor-pointer bm-smooth-press"
              >
                {isAnimatingDots ? (
                  <>
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Gösterimi Durdur</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Noktaları Sırayla Göster</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl bm-card-elevated">
                <h2 className="text-base font-bold">Temel Okuma Kuralı</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-[#CBD5E1]">
                  <li>
                    <strong>A harfi:</strong> 1. nokta dolu (sol üst)
                  </li>
                  <li>
                    <strong>B harfi:</strong> 1. ve 2. noktalar dolu (sol üst ve sol orta)
                  </li>
                  <li>
                    <strong>C harfi:</strong> 1. ve 4. noktalar dolu (üst satır)
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={handleNextStep}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] font-extrabold text-base cursor-pointer bm-smooth-press"
              >
                <span>Aşamayı Tamamla ve İlerle</span>
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Stage 3: Numbering Drill */}
        {stage.interactiveType === 'numbering' && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col items-center gap-4">
              <BrailleCellGrid
                activeDots={selectedDots}
                interactive={true}
                onToggleDot={toggleDot}
                dotSoundFeedback={progress.settings.dotSoundFeedback}
                hapticFeedback={progress.settings.hapticFeedback}
                showNumbers={true}
                missingDots={feedback && !feedback.ok ? feedback.missingDots : []}
                extraDots={feedback && !feedback.ok ? feedback.extraDots : []}
                size="lg"
                ariaLabel={`Nokta bulma alıştırması. Hedef: ${numberingTarget}. nokta`}
              />
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl bm-card-elevated">
                <div className="text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                  Hedef Konum
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold mt-1">
                  {numberingTarget}. Noktaya Dokunun
                </div>
                <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-1">
                  Konum ipucu: {DOT_POSITION_NAMES[numberingTarget]}
                </p>
              </div>

              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 rounded-2xl border text-sm font-medium ${
                    feedback.ok
                      ? 'bg-[#DCFCE7] dark:bg-[#052E16] border-[#22C55E] text-[#14532D] dark:text-[#BBF7D0]'
                      : 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#F59E0B] text-[#78350F] dark:text-[#FDE68A]'
                  }`}
                >
                  <div className="font-bold flex items-center gap-2">
                    {feedback.ok ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{feedback.headline}</span>
                  </div>
                  <div className="mt-1">{feedback.message}</div>
                </div>
              )}

              <button
                type="button"
                onClick={handleNextStep}
                className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] font-extrabold text-sm cursor-pointer bm-smooth-press"
              >
                <span>İlk Harflere Geç</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Stages 4..11: Interactive Letters / Words / Symbols / Sentences / Assessment */}
        {activeLetterData && (
          <div className="mt-6 space-y-6">
            {/* Item selector & within-stage bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {items.map((item, idx) => (
                  <button
                    key={`${item}-${idx}`}
                    type="button"
                    onClick={() => {
                      setWordCharIndex(0);
                      onUpdateStagePosition(stageIdx, idx);
                    }}
                    className={`min-h-[44px] min-w-[44px] px-3 rounded-xl text-sm font-bold cursor-pointer border bm-smooth-press ${
                      idx === safeItemIdx
                        ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] border-transparent'
                        : 'bm-card-elevated hover:border-[#22D3EE]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-[#94A3B8]">
                Adım {safeItemIdx + 1} / {items.length}
              </span>
            </div>

            {isMultiCharStage && (
              <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bm-card-elevated">
                <span className="text-sm font-semibold text-slate-600 dark:text-[#CBD5E1]">
                  {stage.interactiveType === 'sentences' ? 'Hedef Cümle:' : 'Hedef Kelime:'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {currentItem.split('').map((ch, cIdx) =>
                    ch === ' ' ? (
                      <span
                        key={`sp-${cIdx}`}
                        className="px-2 text-xs font-bold text-slate-400"
                        aria-label="boşluk"
                      >
                        ␣
                      </span>
                    ) : (
                      <button
                        key={`${ch}-${cIdx}`}
                        type="button"
                        onClick={() => setWordCharIndex(cIdx)}
                        className={`min-w-[42px] min-h-[42px] px-2.5 rounded-xl font-extrabold text-base cursor-pointer border ${
                          cIdx === wordCharIndex
                            ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] border-transparent'
                            : 'bm-card hover:border-[#22D3EE]'
                        }`}
                      >
                        {ch}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Left Stage */}
              <div className="space-y-5 p-6 rounded-2xl bm-card-elevated">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                      {activeLetterData.displayLabel ?? 'Hedef Karakter'}
                    </div>
                    <div className="text-6xl sm:text-7xl font-extrabold tracking-tight mt-1">
                      {activeLetterData.letter}
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-600 dark:text-[#CBD5E1] mt-1">
                      {isAssessment
                        ? 'Değerlendirme modu'
                        : formatDotsTurkish(activeLetterData.dots)}
                    </div>
                  </div>

                  {showSchematicHint && !isAssessment ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                        6 Nokta Şeması
                      </span>
                      <BrailleCellGrid
                        activeDots={activeLetterData.dots}
                        highlightedDot={animatingDot}
                        dotSoundFeedback={progress.settings.dotSoundFeedback}
                        hapticFeedback={progress.settings.hapticFeedback}
                        size="md"
                        showNumbers={true}
                        ariaLabel={`${activeLetterData.letter} karakterinin referans şeması: ${formatDotsTurkish(
                          activeLetterData.dots
                        )}`}
                      />
                    </div>
                  ) : (
                    <div className="text-right text-xs text-slate-500 dark:text-[#94A3B8] max-w-[180px]">
                      {isAssessment
                        ? 'Değerlendirme testinde referans şema gizlidir.'
                        : 'Şema gizli. İsterseniz Şemayı Göster ile açabilirsiniz.'}
                    </div>
                  )}
                </div>

                {!isAssessment && (
                  <p className="text-sm text-slate-700 dark:text-[#CBD5E1] leading-relaxed">
                    {activeLetterData.spokenHint}
                  </p>
                )}

                {!isAssessment && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => startDotSequenceShowcase(activeLetterData.dots)}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1220] text-[#22D3EE] border border-[#22D3EE]/50 text-xs font-bold cursor-pointer bm-smooth-press"
                    >
                      {isAnimatingDots ? (
                        <>
                          <Square className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Gösterimi Durdur</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Noktaları Sırayla Göster</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowSchematicHint((s) => !s)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bm-card text-xs font-semibold hover:border-[#22D3EE] cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                      <span>{showSchematicHint ? 'Şemayı Gizle' : 'Şemayı Göster'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Right Stage: Student Interactive 6-Box Answer Area */}
              <div className="flex flex-col items-center space-y-5">
                <div className="text-sm font-bold text-center">
                  Altı kutuya dokunarak{' '}
                  <span className="text-[#0891B2] dark:text-[#22D3EE]">
                    {activeLetterData.displayLabel ?? activeLetterData.letter}
                  </span>{' '}
                  karakterini oluşturun
                </div>

                <BrailleCellGrid
                  activeDots={selectedDots}
                  interactive={true}
                  onToggleDot={toggleDot}
                  dotSoundFeedback={progress.settings.dotSoundFeedback}
                  hapticFeedback={progress.settings.hapticFeedback}
                  showNumbers={true}
                  missingDots={feedback && !feedback.ok ? feedback.missingDots : []}
                  extraDots={feedback && !feedback.ok ? feedback.extraDots : []}
                  size="lg"
                  ariaLabel={`${activeLetterData.letter} karakteri için cevap alanı`}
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
                    <p className="mt-1 leading-relaxed">{feedback.message}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={handleCheckAnswer}
                    className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] font-extrabold text-sm cursor-pointer bm-smooth-press"
                  >
                    Kontrol Et
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDots([]);
                      setFeedback(null);
                    }}
                    className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bm-card-elevated text-sm font-semibold hover:border-[#22D3EE] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Temizle</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSpeakCurrent}
                    className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bm-card-elevated text-sm font-semibold hover:border-[#22D3EE] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                    <span>Sesli Tekrar</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="min-h-[48px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#0B1220] dark:bg-[#22C55E] text-white dark:text-[#052E16] text-sm font-extrabold cursor-pointer bm-smooth-press"
                  >
                    <span>Sonraki Ders</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Stage 11 bonus: MEB 1-Harfli Türkçe Braille Kısaltmalar Rehberi */}
            {stage.interactiveType === 'sentences' && (
              <div className="mt-6 p-5 rounded-2xl bm-card-elevated space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold">
                      MEB Türkçe Braille Bir Harfli Kısaltmalar (Hızlı Okuma)
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-[#CBD5E1]">
                      Tek başına yazıldığında sık kullanılan bir kelimeyi temsil eden kısaltma kartlarına dokunarak sesli dinleyebilirsiniz.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {TURKISH_BRAILLE_ABBREVIATIONS.map((abbr) => (
                    <button
                      key={abbr.code}
                      type="button"
                      onClick={() => ttsEngine.speak(abbr.hint, true)}
                      className="p-3 rounded-xl bm-card hover:border-[#22D3EE] text-left cursor-pointer bm-smooth-press space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-extrabold text-[#0891B2] dark:text-[#22D3EE]">
                          {abbr.code}
                        </span>
                        <span className="text-lg">{abbr.unicode}</span>
                      </div>
                      <div className="text-xs font-bold">{abbr.word}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tactile Accessibility Disclaimer */}
        <div className="mt-6 flex items-start gap-2.5 p-3.5 rounded-2xl bm-card-elevated text-xs text-slate-600 dark:text-[#CBD5E1]">
          <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Görsel karelerle oluşturulan Braille hücreleri öğretim amaçlıdır; gerçek kabartma dokunsal Braille değildir.
          </span>
        </div>

        {/* Stage prev/next footer */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-[#263854] flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={stageIdx === 0}
            onClick={() => handleSelectStage(Math.max(0, stageIdx - 1))}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bm-card-elevated disabled:opacity-40 text-sm font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Önceki Aşama</span>
          </button>

          <button
            type="button"
            disabled={stageIdx >= CURRICULUM_STAGES.length - 1}
            onClick={() =>
              handleSelectStage(Math.min(CURRICULUM_STAGES.length - 1, stageIdx + 1))
            }
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bm-card-elevated disabled:opacity-40 text-sm font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Sonraki Aşama</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
