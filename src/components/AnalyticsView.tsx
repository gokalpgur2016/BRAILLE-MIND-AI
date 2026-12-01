import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Dna,
  FileDown,
  TrendingUp,
} from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import { DOT_POSITION_NAMES } from '../data/turkishBraille';
import { computeErrorDnaProfile } from '../utils/errorDna';
import { generateTubitakPdfReport } from '../utils/reportGenerator';
import { loadResearchSessions } from '../utils/storage';
import type { DotNumber, StudentProfile, UserProgress } from '../types/braille';

interface AnalyticsViewProps {
  progress: UserProgress;
  activeProfile?: StudentProfile;
}

const BRAILLE_DNA_MATRIX: DotNumber[] = [1, 4, 2, 5, 3, 6];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  progress,
  activeProfile,
}) => {
  const profile = computeErrorDnaProfile(progress.attempts);
  const hasData = progress.attempts.length > 0;

  const maxDotErrors = Math.max(
    1,
    ...BRAILLE_DNA_MATRIX.map((d) => profile.dotStats[d].totalErrors)
  );

  const totalStudyMinutes = Math.round(
    Object.values(profile.dailyStudyMs).reduce((a, b) => a + b, 0) / 60000
  );

  const dailyEntries = Object.entries(profile.dailyStudyMs)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7);
  const maxDailyMs = Math.max(1, ...dailyEntries.map(([, ms]) => ms));

  const recentTen = [...progress.attempts]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-10);

  const handleExportPdf = () => {
    const fallbackProfile: StudentProfile = activeProfile ?? {
      id: 'student-1',
      name: 'Öğrenci 1',
      groupTag: 'Bireysel',
      createdAt: Date.now(),
      progress,
    };
    const doc = generateTubitakPdfReport({
      profile: fallbackProfile,
      sessions: loadResearchSessions(),
    });
    doc.save(
      `braille-mind-gelisim-raporu-${new Date().toISOString().slice(0, 10)}.pdf`
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bm-card p-5 sm:p-8 shadow-sm hc-surface">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#263854] pb-5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] flex items-center justify-center shrink-0">
              <BarChart3 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Gelişim Analizi ve Hata DNA&apos;sı
              </h1>
              <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-0.5">
                {activeProfile
                  ? `${activeProfile.name} (${activeProfile.groupTag}) · Gerçek cihaz kayıtları`
                  : 'Tüm istatistikler cihazınızdaki gerçek öğrenci deneme kayıtlarından hesaplanır.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer bm-smooth-press whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>PDF Raporu İndir</span>
          </button>
        </div>

        {/* Real KPI Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bm-card-elevated">
            <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Öğrenilen Harf
            </div>
            <div className="text-2xl font-extrabold font-mono-tabular mt-1">
              {profile.learnedLetters.length} / 29
            </div>
          </div>

          <div className="p-4 rounded-2xl bm-card-elevated">
            <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Tamamlanan Aşama
            </div>
            <div className="text-2xl font-extrabold font-mono-tabular mt-1">
              {progress.completedStageIds.length} / {CURRICULUM_STAGES.length}
            </div>
          </div>

          <div className="p-4 rounded-2xl bm-card-elevated">
            <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Doğru Cevap Oranı
            </div>
            <div className="text-2xl font-extrabold font-mono-tabular text-[#0891B2] dark:text-[#22D3EE] mt-1">
              {hasData ? `%${profile.overallAccuracy}` : 'Veri yok'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bm-card-elevated">
            <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Toplam Çalışma Süresi
            </div>
            <div className="text-2xl font-extrabold font-mono-tabular mt-1 flex items-center gap-1.5">
              <Clock className="w-5 h-5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>{hasData ? `${Math.max(1, totalStudyMinutes)} dk` : '0 dk'}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* 6-Dot Braille Error DNA Cell Visualizer */}
          <div className="p-6 rounded-2xl bm-card-elevated space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Dna className="w-5 h-5 text-[#F59E0B]" aria-hidden="true" />
                <h2 className="text-base font-bold">
                  Braille Hata DNA&apos;sı (6 Nokta Hücresi)
                </h2>
              </div>
              {hasData && profile.weakestDots.length > 0 ? (
                <span className="text-xs font-bold text-[#D97706] dark:text-[#F59E0B]">
                  En sık hata: {profile.weakestDots[0]}. nokta (
                  {profile.dotStats[profile.weakestDots[0]].totalErrors} hata)
                </span>
              ) : (
                <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Gerçek kayıt bekleniyor
                </span>
              )}
            </div>

            <p className="text-xs text-slate-600 dark:text-[#CBD5E1]">
              Altı noktalı Braille hücresinde hangi noktanın daha sık unutulduğu veya fazladan eklendiği gösterilir.
            </p>

            {/* Authentic 2x3 Braille Cell Matrix */}
            <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#0B1220] border border-slate-300 dark:border-[#263854] max-w-md mx-auto">
              <div className="grid grid-cols-2 gap-3">
                {BRAILLE_DNA_MATRIX.map((dot) => {
                  const stat = profile.dotStats[dot];
                  const ratio = hasData ? stat.totalErrors / maxDotErrors : 0;
                  const isTopFocus =
                    hasData &&
                    stat.totalErrors > 0 &&
                    profile.weakestDots.slice(0, 2).includes(dot);

                  return (
                    <div
                      key={dot}
                      aria-label={`${DOT_POSITION_NAMES[dot]}: ${stat.totalErrors} hata, ${stat.missingCount} eksik, ${stat.extraCount} fazla`}
                      className={`p-3.5 rounded-xl border-2 ${
                        isTopFocus
                          ? 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#F59E0B] text-[#78350F] dark:text-[#FDE68A]'
                          : 'bm-card border-slate-300 dark:border-[#263854]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-tabular font-extrabold text-sm">
                          {dot}. Nokta
                        </span>
                        {isTopFocus && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold">
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Sık Hata</span>
                          </span>
                        )}
                      </div>

                      <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular mt-1">
                        {stat.totalErrors} hata
                      </div>

                      <div className="text-[11px] font-mono-tabular opacity-85 mt-0.5">
                        Eksik: {stat.missingCount} · Fazla: {stat.extraCount}
                      </div>

                      <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-[#172338] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${hasData && stat.totalErrors > 0 ? Math.max(10, Math.round(ratio * 100)) : 0}%`,
                            backgroundColor: isTopFocus ? '#F59E0B' : '#22D3EE',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column */}
          {!hasData ? (
            <div className="p-8 rounded-2xl bm-card-elevated text-center space-y-3">
              <h2 className="text-lg font-bold">Henüz Kayıtlı Deneme Verisi Yok</h2>
              <p className="text-sm text-slate-600 dark:text-[#CBD5E1] max-w-md mx-auto leading-relaxed">
                İlk derslerinizi veya etkileşimli altı kutu alıştırmalarını tamamladığınızda 6 nokta Hata DNA&apos;nız, karıştırma matrisiniz ve günlük çalışma süreniz burada gerçek kayıtlarla dolacaktır.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Recent Trend */}
              <div className="p-6 rounded-2xl bm-card-elevated space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">Son 10 Deneme</h2>
                  {profile.recentTrendDelta !== null && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold font-mono-tabular text-[#0891B2] dark:text-[#22D3EE]">
                      <TrendingUp className="w-4 h-4" aria-hidden="true" />
                      {profile.recentTrendDelta >= 0
                        ? `+${profile.recentTrendDelta}% gelişim`
                        : `${profile.recentTrendDelta}% değişim`}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {recentTen.map((rec) => (
                    <div
                      key={rec.id}
                      className={`min-w-[48px] p-2 rounded-xl border text-center ${
                        rec.success
                          ? 'bg-[#DCFCE7] dark:bg-[#052E16] border-[#22C55E] text-[#14532D] dark:text-[#BBF7D0]'
                          : 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#F59E0B] text-[#78350F] dark:text-[#FDE68A]'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{rec.targetLetter}</div>
                      <div className="text-[10px] font-semibold mt-0.5 flex items-center justify-center gap-0.5">
                        {rec.success ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>Doğru</span>
                          </>
                        ) : (
                          <span>Hata</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Confusion Matrix Pairs */}
              <div className="p-6 rounded-2xl bm-card-elevated space-y-3">
                <h2 className="text-base font-bold">
                  Karıştırma Matrisi (Hedef → Girilen)
                </h2>
                {profile.confusionPairs.length === 0 ? (
                  <p className="text-sm text-slate-600 dark:text-[#CBD5E1]">
                    Henüz karıştırılan karakter çifti kaydedilmedi.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {profile.confusionPairs.slice(0, 5).map((pair) => (
                      <div
                        key={`${pair.expected}-${pair.actualLabel}`}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bm-card text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-lg bg-[#0891B2]/15 text-[#0891B2] dark:text-[#22D3EE] font-extrabold">
                            Hedef: {pair.expected}
                          </span>
                          <span className="text-slate-400">→</span>
                          <span className="font-semibold">{pair.actualLabel}</span>
                        </div>
                        <span className="font-mono-tabular font-bold text-[#D97706] dark:text-[#F59E0B] shrink-0">
                          {pair.count} kez
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Confused Letters */}
              <div className="p-6 rounded-2xl bm-card-elevated space-y-3">
                <h2 className="text-base font-bold">En Çok Karıştırılan Karakterler</h2>
                {profile.confusedLetters.length === 0 ? (
                  <p className="text-sm text-slate-600 dark:text-[#CBD5E1]">
                    Henüz hatalı deneme kaydı bulunmuyor.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {profile.confusedLetters.slice(0, 5).map((item) => (
                      <div
                        key={item.letter}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-xl bm-card font-extrabold flex items-center justify-center">
                            {item.letter}
                          </span>
                          <span className="font-medium">{item.errorCount} hata</span>
                        </div>
                        <span className="font-mono-tabular text-xs font-bold text-[#0891B2] dark:text-[#22D3EE]">
                          %{item.accuracy} doğruluk
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Daily Study Chart */}
              {dailyEntries.length > 0 && (
                <div className="p-6 rounded-2xl bm-card-elevated space-y-3">
                  <h2 className="text-base font-bold">Günlük Çalışma Süresi</h2>
                  <div className="space-y-2.5">
                    {dailyEntries.map(([day, ms]) => {
                      const secs = Math.round(ms / 1000);
                      const pct = Math.max(8, Math.round((ms / maxDailyMs) * 100));
                      return (
                        <div key={day} className="space-y-1">
                          <div className="flex justify-between text-xs font-mono-tabular text-slate-600 dark:text-[#CBD5E1]">
                            <span>{day}</span>
                            <span>
                              {secs >= 60 ? `${Math.round(secs / 60)} dk` : `${secs} sn`}
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-[#0B1220] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#22D3EE]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
