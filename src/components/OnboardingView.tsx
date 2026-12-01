import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  PlayCircle,
  Volume2,
} from 'lucide-react';
import { BrailleCellGrid } from './BrailleCellGrid';
import { BrailleMindLogo } from './BrailleMindLogo';
import { ttsEngine } from '../utils/tts';

interface OnboardingViewProps {
  hasExistingProgress: boolean;
  lastStageTitle: string;
  onStartLearning: () => void;
  onContinueLearning: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  hasExistingProgress,
  lastStageTitle,
  onStartLearning,
  onContinueLearning,
}) => {
  const speakIntro = () => {
    ttsEngine.speak(
      'Braille Mind akademisine hoş geldiniz. Bu uygulama sesli anlatım, etkileşimli altı kutu alıştırmaları ve Hata DNA analizi ile Türkçe Braille alfabesini öğretir. Öğrenmeye başla veya kaldığım yerden devam et seçeneklerinden birini seçebilirsiniz.',
      true
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bm-canvas">
      <div className="w-full max-w-4xl rounded-3xl bm-card p-6 sm:p-10 shadow-lg hc-surface">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <BrailleMindLogo size="lg" />
              <div>
                <p className="text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                  TÜBİTAK 2204-B Araştırma Projesi · Çevrimdışı Eğitim Akademisi
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
                  BRAILLE MIND AI
                </h1>
              </div>
            </div>
            <p className="text-base text-slate-600 dark:text-[#CBD5E1] max-w-xl leading-relaxed">
              Türkçe Braille alfabesini sesli anlatımla öğrenin, etkileşimli 6 kutu ile pratik yapın ve Braille Hata DNA&apos;sı ile kişisel gelişiminizi izleyin.
            </p>
          </div>

          <div className="shrink-0 self-center md:self-auto flex flex-col items-center gap-2">
            <BrailleCellGrid
              activeDots={[1, 2]}
              size="md"
              showNumbers={true}
              ariaLabel="Örnek B harfi Braille hücresi: 1 ve 2. noktalar dolu"
            />
            <span className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
              Örnek B Harfi (1. ve 2. nokta)
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#FFFBEB] dark:bg-[#2A2010] p-4 border border-[#F59E0B]/50">
          <AlertTriangle
            className="w-5 h-5 text-[#D97706] dark:text-[#F59E0B] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-sm text-[#78350F] dark:text-[#FDE68A] leading-relaxed">
            <strong>Erişilebilirlik Notu:</strong> Ekranda ve kâğıt üzerinde gösterilen dolu/boş kareler görsel öğretim şemasıdır; gerçek dokunsal (kabartma) Braille değildir. Görme engelli öğrencilerin bağımsız öğrenimi için sesli yönlendirme ve gerçek kabartma materyallerle birlikte kullanılmalıdır.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={speakIntro}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bm-card-elevated text-sm font-semibold hover:border-[#22D3EE] cursor-pointer bm-smooth-press"
          >
            <Volume2 className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Tanıtımı Sesli Dinle</span>
          </button>
          <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
            İnternet bağlantısı gerekmez · Tüm analizler cihaz içinde yapılır
          </span>
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={onStartLearning}
            className="flex flex-col items-start justify-between gap-3 min-h-[112px] p-5 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-left bm-smooth-press cursor-pointer"
          >
            <BookOpen className="w-6 h-6" aria-hidden="true" />
            <div>
              <div className="text-base font-extrabold">Öğrenmeye Başla</div>
              <div className="text-xs opacity-90 mt-0.5">
                1. aşamadan etkileşimli eğitime geç
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onContinueLearning}
            className="flex flex-col items-start justify-between gap-3 min-h-[112px] p-5 rounded-2xl bm-card-elevated hover:border-[#22D3EE] text-left bm-smooth-press cursor-pointer"
          >
            <PlayCircle className="w-6 h-6 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <div>
              <div className="text-base font-bold">Kaldığım Yerden Devam Et</div>
              <div className="text-xs text-slate-600 dark:text-[#CBD5E1] mt-0.5 line-clamp-1">
                {hasExistingProgress ? lastStageTitle : 'Ana kontrol paneline geç'}
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
