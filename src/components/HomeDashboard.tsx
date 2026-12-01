import React from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Dna,
  FlaskConical,
  Printer,
  RotateCw,
  Target,
  Volume2,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { formatDotsTurkish, getBrailleLetter } from '../data/turkishBraille';
import { computeErrorDnaProfile, computeLearnerSummary } from '../utils/errorDna';
import { ttsEngine } from '../utils/tts';
import { BrailleCellGrid } from './BrailleCellGrid';
import { BrailleMindLogo } from './BrailleMindLogo';
import type {
  NavigationTab,
  StudentProfile,
  UserProgress,
} from '../types/braille';

interface HomeDashboardProps {
  progress: UserProgress;
  activeProfile?: StudentProfile;
  onNavigate: (tab: NavigationTab) => void;
  onStartVoiceLesson: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  progress,
  activeProfile,
  onNavigate,
  onStartVoiceLesson,
}) => {
  const profile = computeErrorDnaProfile(progress.attempts);
  const summary = computeLearnerSummary(
    progress.attempts,
    progress.completedStageIds.length,
    CURRICULUM_STAGES.length
  );
  const currentStage =
    CURRICULUM_STAGES[progress.currentStageIndex] ?? CURRICULUM_STAGES[0];
  const hasRealAttempts = progress.attempts.length > 0;
  const remainingStages = Math.max(
    0,
    CURRICULUM_STAGES.length - progress.completedStageIds.length
  );

  // Determine a real visual preview letter for the hero lesson card
  const previewChar =
    currentStage.letters[progress.currentItemIndex] ??
    currentStage.letters[0] ??
    currentStage.words?.[0]?.[0] ??
    'B';
  const previewLetterObj = getBrailleLetter(previewChar);

  const speakSummary = () => {
    if (!hasRealAttempts) {
      ttsEngine.speak(
        `BRAILLE MIND AI ana kontrol panelindesiniz. Seviye ${summary.levelNumber}: ${summary.levelTitle}. Bugünkü hedef ${summary.dailyAttemptsToday} bölü ${summary.dailyGoalTarget} deneme. Sıradaki dersiniz ${currentStage.title}, toplam ${remainingStages} aşama kaldı.`,
        true
      );
    } else {
      ttsEngine.speak(
        `BRAILLE MIND AI ana kontrol panelindesiniz. Seviye ${summary.levelNumber}, ${summary.levelTitle}. Genel ilerlemeniz yüzde ${summary.overallProgressPercent}. Bugün ${summary.dailyAttemptsToday} deneme yaptınız. Son çalıştığınız harf ${summary.lastPracticedLetter}. Doğruluk oranınız yüzde ${profile.overallAccuracy}.`,
        true
      );
    }
  };

  const academyCards: Array<{
    tab: NavigationTab;
    title: string;
    description: string;
    metricText: string;
    progressPct: number;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
  }> = [
    {
      tab: 'learn',
      title: 'Öğrenme Akademisi',
      description: `${CURRICULUM_STAGES.length} aşamalı sesli anlatım, sayılar, noktalama, kısaltmalar ve cümleler`,
      metricText: `${progress.completedStageIds.length} / ${CURRICULUM_STAGES.length} aşama tamamlandı`,
      progressPct: Math.round(
        (progress.completedStageIds.length / CURRICULUM_STAGES.length) * 100
      ),
      icon: BookOpen,
      accentColor: '#22D3EE',
    },
    {
      tab: 'teacher',
      title: "Hata DNA'sı Öğretmeni",
      description: 'Hata örüntülerini çözen, sesli konuşan ve ders öneren kişisel rehber',
      metricText:
        profile.weakestDots.length > 0
          ? `Öncelikli odak: ${profile.weakestDots[0]}. nokta`
          : 'Kişisel profil ilk denemelerle oluşur',
      progressPct: hasRealAttempts ? Math.min(100, profile.totalAttempts * 4) : 0,
      icon: Dna,
      accentColor: '#F59E0B',
    },
    {
      tab: 'practice',
      title: 'Çift Yönlü Pratik',
      description: 'Okuma, yazım, aynalı tablet ve Perkins 6-tuş klavye alıştırmaları',
      metricText:
        profile.confusedLetters.length > 0
          ? `Tekrar önceliği: ${profile.confusedLetters
              .slice(0, 3)
              .map((c) => c.letter)
              .join(', ')}`
          : '29 Türkçe harf için etkileşimli 6 kutu',
      progressPct: Math.round((profile.learnedLetters.length / 29) * 100),
      icon: RotateCw,
      accentColor: '#22C55E',
    },
    {
      tab: 'analytics',
      title: 'Gelişim Analizi',
      description: '6 noktalı Hata DNA ısı haritası, günlük çalışma süresi ve başarı eğrisi',
      metricText: hasRealAttempts
        ? `%${profile.overallAccuracy} doğruluk · ${profile.learnedLetters.length}/29 harf`
        : 'Henüz kayıtlı deneme verisi yok',
      progressPct: hasRealAttempts ? profile.overallAccuracy : 0,
      icon: BarChart3,
      accentColor: '#22C55E',
    },
  ];

  return (
    <div className="space-y-6">
      {/* ÜST BÖLÜM: Logo, Seviye, Günlük Hedef & Genel İlerleme Çubuğu */}
      <section
        aria-label="Öğrenci ilerleme özeti"
        className="rounded-3xl bm-card p-5 sm:p-6 shadow-sm hc-surface"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <BrailleMindLogo size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                <span>BRAILLE MIND AI</span>
                <span aria-hidden="true">·</span>
                <span>TÜBİTAK 2204-B Eğitim Akademisi</span>
                {activeProfile && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeProfile.name} ({activeProfile.groupTag})
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
                Seviye {summary.levelNumber}: {summary.levelTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#CBD5E1] mt-0.5">
                {hasRealAttempts
                  ? `${profile.totalAttempts} gerçek alıştırma kaydı · ${profile.learnedLetters.length}/29 harfte ustalaşıldı`
                  : 'İlk alıştırmanızla birlikte seviyeniz ve Hata DNA haritanız güncellenir'}
              </p>
            </div>
          </div>

          {/* Daily Goal & Overall Progress Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:w-[460px] shrink-0">
            <div className="rounded-2xl bm-card-elevated p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-[#CBD5E1]">
                  <Target className="w-3.5 h-3.5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>Günlük Hedef</span>
                </span>
                <span className="font-mono-tabular font-bold text-[#0891B2] dark:text-[#22D3EE]">
                  {summary.dailyAttemptsToday} / {summary.dailyGoalTarget}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#0B1220] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0891B2] dark:bg-[#22D3EE]"
                  style={{ width: `${Math.max(4, summary.dailyGoalPercent)}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#94A3B8] mt-1.5">
                {summary.dailyAttemptsToday >= summary.dailyGoalTarget
                  ? 'Bugünkü hedef tamamlandı'
                  : `Hedefe ${summary.dailyGoalTarget - summary.dailyAttemptsToday} deneme kaldı`}
              </div>
            </div>

            <div className="rounded-2xl bm-card-elevated p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-[#CBD5E1]">Genel İlerleme</span>
                <span className="font-mono-tabular font-bold text-[#16A34A] dark:text-[#22C55E]">
                  %{summary.overallProgressPercent}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#0B1220] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E]"
                  style={{ width: `${Math.max(4, summary.overallProgressPercent)}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#94A3B8] mt-1.5">
                {progress.completedStageIds.length} / {CURRICULUM_STAGES.length} aşama ·{' '}
                {profile.learnedLetters.length} / 29 harf
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ORTA BÖLÜM: Büyük, Dikkat Çekici "Derse Devam Et" Odak Kartı */}
      <section
        aria-label="Sıradaki ders"
        className="rounded-3xl bg-[#111C33] dark:bg-[#172338] text-[#F8FAFC] p-6 sm:p-8 border-2 border-[#22D3EE]/40 shadow-md hc-surface"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#22D3EE]">
              <span>Aşama {currentStage.stageNumber} / {CURRICULUM_STAGES.length}</span>
              <span aria-hidden="true">·</span>
              <span>Kalan Ders: {remainingStages} aşama</span>
              <span aria-hidden="true">·</span>
              <span>
                Son Harf:{' '}
                {summary.lastPracticedLetter
                  ? summary.lastPracticedLetter
                  : 'Henüz başlanmadı'}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                {currentStage.title}
              </h2>
              <p className="text-sm sm:text-base text-[#CBD5E1] mt-1.5 max-w-2xl leading-relaxed">
                {currentStage.subtitle}. {currentStage.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-2xl bg-[#22D3EE] hover:bg-[#06B6D4] text-[#06202B] text-sm sm:text-base font-extrabold cursor-pointer bm-smooth-press whitespace-nowrap shrink-0"
              >
                <span>
                  {progress.currentStageIndex === 0 && !hasRealAttempts
                    ? 'İlk Derse Başla'
                    : 'Derse Devam Et'}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onStartVoiceLesson}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl bg-[#0B1220] hover:bg-[#1E2E49] text-[#F8FAFC] border border-[#22D3EE]/40 text-sm font-bold cursor-pointer bm-smooth-press whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
                <span>Sesli Ders Başlat</span>
              </button>

              <button
                type="button"
                onClick={speakSummary}
                aria-label="Kontrol paneli özetini sesli dinle"
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-4 py-3 rounded-2xl bg-[#1C2B45] hover:bg-[#243758] text-[#CBD5E1] text-sm font-semibold cursor-pointer bm-smooth-press whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Durumu Dinle</span>
              </button>
            </div>
          </div>

          {/* Live Braille Preview Widget inside Hero Card */}
          {previewLetterObj && (
            <div className="shrink-0 flex flex-row lg:flex-col items-center gap-4 p-4 rounded-2xl bg-[#0B1220] border border-[#263854] self-start lg:self-auto">
              <BrailleCellGrid
                activeDots={previewLetterObj.dots}
                size="sm"
                showNumbers={true}
                ariaLabel={`Sıradaki harf ${previewLetterObj.letter} önizlemesi: ${formatDotsTurkish(
                  previewLetterObj.dots
                )}`}
              />
              <div className="text-left lg:text-center">
                <div className="text-xs text-[#94A3B8]">Sıradaki Harf</div>
                <div className="text-3xl font-extrabold text-[#22D3EE] leading-none mt-1">
                  {previewLetterObj.letter}
                </div>
                <div className="text-[11px] text-[#CBD5E1] mt-1 font-mono-tabular">
                  {formatDotsTurkish(previewLetterObj.dots)}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ALT BÖLÜM: Etkileşimli Eğitim Akademisi Kartları */}
      <section aria-label="Eğitim modülleri">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">
            Eğitim ve Analiz Modülleri
          </h2>
          <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Çevrimdışı ve TalkBack uyumlu
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {academyCards.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.tab}
                type="button"
                onClick={() => onNavigate(mod.tab)}
                className="group flex flex-col justify-between gap-4 min-h-[168px] p-5 rounded-2xl bm-card hover:border-[#22D3EE] text-left cursor-pointer bm-smooth-press hc-surface"
              >
                <div className="flex items-start justify-between w-full gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-[#0B1220]/10 dark:bg-[#0B1220]"
                    style={{
                      border: `1px solid ${mod.accentColor}44`,
                      color: mod.accentColor,
                    }}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <ArrowRight
                    className="w-5 h-5 text-slate-400 dark:text-[#94A3B8] group-hover:text-[#22D3EE] group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight">
                    {mod.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#CBD5E1] mt-1 leading-snug">
                    {mod.description}
                  </p>
                </div>

                <div className="w-full space-y-1.5 pt-1">
                  <div className="text-xs font-semibold font-mono-tabular text-[#0891B2] dark:text-[#22D3EE]">
                    {mod.metricText}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#0B1220] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(4, mod.progressPct)}%`,
                        backgroundColor: mod.accentColor,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Çalışma Kâğıtları Kartı */}
          <button
            type="button"
            onClick={() => onNavigate('worksheets')}
            className="group flex flex-col justify-between gap-4 min-h-[168px] p-5 rounded-2xl bm-card hover:border-[#22D3EE] text-left cursor-pointer bm-smooth-press hc-surface"
          >
            <div className="flex items-start justify-between w-full gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-[#0B1220]/10 dark:bg-[#0B1220] border border-[#22D3EE]/30">
                <Printer className="w-6 h-6 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              </div>
              <ArrowRight
                className="w-5 h-5 text-slate-400 dark:text-[#94A3B8] group-hover:text-[#22D3EE] group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold tracking-tight">
                A4 Çalışma Kâğıtları
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#CBD5E1] mt-1 leading-snug">
                Yüksek kontrastlı 8 kartlık yazdırılabilir sınav ve pratik PDF şablonları
              </p>
            </div>
            <div className="text-xs font-semibold font-mono-tabular text-[#0891B2] dark:text-[#22D3EE]">
              Hazır A4 PDF şablonları dâhil
            </div>
          </button>

          {/* Bilimsel Araştırma Kartı (6. grid yuvası) */}
          <button
            type="button"
            onClick={() => onNavigate('research')}
            className="group flex flex-col justify-between gap-4 min-h-[168px] p-5 rounded-2xl bm-card hover:border-[#22D3EE] text-left cursor-pointer bm-smooth-press hc-surface"
          >
            <div className="flex items-start justify-between w-full gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-[#0B1220]/10 dark:bg-[#0B1220] border border-[#22D3EE]/30">
                <FlaskConical className="w-6 h-6 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              </div>
              <ArrowRight
                className="w-5 h-5 text-slate-400 dark:text-[#94A3B8] group-hover:text-[#22D3EE] group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold tracking-tight">
                Araştırma Modu (2204-B)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#CBD5E1] mt-1 leading-snug">
                Yöntem A ve Yöntem B karşılaştırmalı deney oturumları ve CSV dışa aktarma
              </p>
            </div>
            <div className="text-xs font-semibold font-mono-tabular text-[#0891B2] dark:text-[#22D3EE]">
              Anonim bilimsel veri kaydı
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
