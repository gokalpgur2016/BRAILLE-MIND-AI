import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  HelpCircle,
  Info,
  Volume2,
} from 'lucide-react';
import {
  computeErrorDnaProfile,
  generateSmartRecommendations,
  selectAdaptiveNextLetters,
} from '../utils/errorDna';
import { getBrailleLetter } from '../data/turkishBraille';
import { ttsEngine } from '../utils/tts';
import { BrailleCellGrid } from './BrailleCellGrid';
import type { AttemptRecord } from '../types/braille';

interface SmartTeacherViewProps {
  attempts: AttemptRecord[];
  onPracticeLetter: (letter: string) => void;
}

export const SmartTeacherView: React.FC<SmartTeacherViewProps> = ({
  attempts,
  onPracticeLetter,
}) => {
  const recommendations = generateSmartRecommendations(attempts);
  const profile = computeErrorDnaProfile(attempts);
  const nextQueue = selectAdaptiveNextLetters(attempts, 6);

  const speakAllRecommendations = () => {
    const text = recommendations
      .map((r) => `${r.title}. ${r.message} Neden bu ders? ${r.reason}`)
      .join(' ');
    ttsEngine.speak(text, true);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bm-card p-5 sm:p-8 shadow-sm hc-surface">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#263854] pb-5">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] flex items-center justify-center shrink-0">
              <Brain className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Akıllı Öğretmen
              </h1>
              <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-0.5">
                Gerçek Hata DNA&apos;sı analizine dayalı sesli ve gerekçeli kişisel ders önerileri.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={speakAllRecommendations}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer bm-smooth-press whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Önerileri Sesli Dinle</span>
          </button>
        </div>

        {/* Personalized Recommendations with "Neden bu ders?" */}
        <div className="mt-6 space-y-4">
          {recommendations.map((rec) => {
            const PriorityIcon =
              rec.priority === 'high'
                ? AlertTriangle
                : rec.priority === 'medium'
                  ? Info
                  : CheckCircle2;
            const priorityLabel =
              rec.priority === 'high'
                ? 'Öncelikli Odak'
                : rec.priority === 'medium'
                  ? 'Pekiştirme'
                  : 'İlerleme';
            const priorityColor =
              rec.priority === 'high'
                ? 'text-[#D97706] dark:text-[#F59E0B]'
                : rec.priority === 'medium'
                  ? 'text-[#0891B2] dark:text-[#22D3EE]'
                  : 'text-[#16A34A] dark:text-[#22C55E]';

            return (
              <article
                key={rec.id}
                className="p-5 sm:p-6 rounded-2xl bm-card-elevated space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <div className={`inline-flex items-center gap-1.5 text-xs font-bold ${priorityColor}`}>
                      <PriorityIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{priorityLabel}</span>
                    </div>

                    <h2 className="text-lg font-extrabold tracking-tight">
                      {rec.title}
                    </h2>

                    <p className="text-sm sm:text-base text-slate-700 dark:text-[#F8FAFC] leading-relaxed">
                      {rec.message}
                    </p>

                    {rec.focusLetters && rec.focusLetters.length > 0 && (
                      <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                        Önerilen harfler: {rec.focusLetters.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        ttsEngine.speak(`${rec.message} Neden bu ders? ${rec.reason}`, true)
                      }
                      aria-label={`${rec.title} önerisini sesli dinle`}
                      className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bm-card text-xs font-bold hover:border-[#22D3EE] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                      <span>Dinle</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onPracticeLetter(rec.focusLetters?.[0] ?? nextQueue[0] ?? 'A')
                      }
                      className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer bm-smooth-press whitespace-nowrap"
                    >
                      <span>{rec.actionLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Mandatory "Neden bu ders?" explanation block */}
                <div className="p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#0B1220] border border-slate-200 dark:border-[#263854] flex items-start gap-2.5">
                  <HelpCircle
                    className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs sm:text-sm leading-relaxed">
                    <span className="font-bold text-[#0891B2] dark:text-[#22D3EE]">
                      Neden bu ders?{' '}
                    </span>
                    <span className="text-slate-600 dark:text-[#CBD5E1]">
                      {rec.reason}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Personalized Next Queue */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-[#263854]">
          <h2 className="text-lg font-bold">
            Sıradaki Kişiselleştirilmiş Tekrar Sıran
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-1">
            {attempts.length === 0
              ? 'İlk çalışmalarınızdan sonra liste hata profilinize göre dinamik olarak güncellenecektir.'
              : `Hata sıklığı, son başarı ve aralıklı tekrar zamanlamasına göre sıralandı (${
                  profile.weakestDots.length > 0
                    ? `Odak noktalar: ${profile.weakestDots.slice(0, 2).join(' ve ')}. nokta`
                    : 'Dengeli dağılım'
                }).`}
          </p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {nextQueue.map((ch) => {
              const item = getBrailleLetter(ch);
              if (!item) return null;
              const perf = profile.letterStats[ch];
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => onPracticeLetter(ch)}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl bm-card-elevated hover:border-[#22D3EE] cursor-pointer bm-smooth-press"
                >
                  <span className="text-2xl font-extrabold">{item.letter}</span>
                  <BrailleCellGrid
                    activeDots={item.dots}
                    size="sm"
                    showNumbers={false}
                  />
                  <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#94A3B8]">
                    {perf && perf.attempts > 0
                      ? `%${perf.recentAccuracy} son başarı`
                      : 'Yeni'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
