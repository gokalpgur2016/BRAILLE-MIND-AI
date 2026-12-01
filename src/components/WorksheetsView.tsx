import React, { useState } from 'react';
import { FileDown, Printer, AlertTriangle } from 'lucide-react';
import { getBrailleLetter } from '../data/turkishBraille';
import { downloadWorksheetPdf } from '../utils/worksheetGenerator';

const CALIBRATION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export const WorksheetsView: React.FC = () => {
  const [mode, setMode] = useState<'blank-exam' | 'calibration-abc'>('blank-exam');
  const [studentCode, setStudentCode] = useState('K-001');

  const handleDownloadPdf = () => {
    downloadWorksheetPdf({
      title: 'BRAILLE MIND AI Çalışma Kâğıdı',
      mode,
      studentCode,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Controls Section (hidden when printing) */}
      <section className="rounded-3xl bm-card p-6 sm:p-8 shadow-sm hc-surface no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#263854] pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              A4 Çalışma Kâğıdı Oluşturucu
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-1">
              Yüksek kontrastlı, siyah-beyaz, yazdırılabilir 8 kartlık A4 Braille çalışma şablonu.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer bm-smooth-press"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>PDF Olarak İndir</span>
            </button>

            <a
              href="/bos-calisma-kartlari-a4.pdf"
              download="bos-calisma-kartlari-a4.pdf"
              className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bm-card-elevated border border-[#22D3EE]/60 text-[#0891B2] dark:text-[#22D3EE] text-sm font-bold"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>Hazır Boş Kartlar PDF</span>
            </a>

            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bm-card-elevated text-sm font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Yazdır</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-2">
              Kâğıt Şablonu Türü
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bm-card-elevated w-fit">
              <button
                type="button"
                onClick={() => setMode('blank-exam')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  mode === 'blank-exam'
                    ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B]'
                    : 'text-slate-600 dark:text-[#CBD5E1]'
                }`}
              >
                Boş Sınav Kâğıdı (Cevap Gizli)
              </button>
              <button
                type="button"
                onClick={() => setMode('calibration-abc')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  mode === 'calibration-abc'
                    ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B]'
                    : 'text-slate-600 dark:text-[#CBD5E1]'
                }`}
              >
                Örnek Harf Kartı (A–H)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="worksheet-student-code"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Anonim Öğrenci / Katılımcı Kodu
            </label>
            <input
              id="worksheet-student-code"
              type="text"
              maxLength={16}
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              className="w-full max-w-xs min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono-tabular text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Boş sınav şablonunda öğrencinin cevabını önceden gösteren hiçbir nokta veya ipucu bulunmaz. Öğrenci ilgili kareleri kalemle işaretleyerek çalışabilir.
          </span>
        </div>
      </section>

      {/* A4 Printable Sheet Preview */}
      <section
        aria-label="A4 Çalışma Kâğıdı Önizlemesi"
        className="print-only-sheet mx-auto max-w-[794px] bg-white text-black border-2 border-slate-300 p-6 sm:p-8 rounded-xl shadow-sm"
      >
        {/* Corner L-brackets matching PDF layout */}
        <div className="relative border-b-2 border-black pb-3 mb-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-black">
                BRAILLE MIND AI — ÇALIŞMA KÂĞIDI (A4)
              </h2>
              <p className="text-xs text-neutral-700 mt-0.5">
                {mode === 'blank-exam'
                  ? `Boş Alıştırma / Sınav Formu · Kod: ${studentCode || '______'} · Tarih: ____/____/20__`
                  : 'Örnek Cevaplı Alıştırma Kartı (A–H)'}
              </p>
            </div>
            <div className="text-right text-[11px] font-mono-tabular text-neutral-800">
              2 Sütun × 3 Satır · 8 Kart
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => {
            const calLetter = CALIBRATION_LETTERS[idx];
            const activeSet =
              mode === 'calibration-abc'
                ? new Set(getBrailleLetter(calLetter)?.dots ?? [])
                : new Set<number>();

            return (
              <div
                key={idx}
                className="border-2 border-black p-3.5 flex flex-col items-center justify-between gap-3 bg-white"
              >
                <div className="w-full flex items-center justify-between text-xs font-bold text-black">
                  <span>Kart {idx + 1}</span>
                  <span>
                    {mode === 'calibration-abc'
                      ? `Harf: ${calLetter}`
                      : 'Harf: ________'}
                  </span>
                </div>

                {/* Fiducial corner dots around the 6 squares */}
                <div className="relative p-2.5">
                  <span className="absolute top-0 left-0 w-2 h-2 bg-black" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-black" />
                  <span className="absolute bottom-0 left-0 w-2 h-2 bg-black" />
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-black" />

                  <div className="grid grid-cols-2 gap-2.5">
                    {[1, 4, 2, 5, 3, 6].map((dot) => {
                      const filled = activeSet.has(dot);
                      return (
                        <div
                          key={dot}
                          className={`w-10 h-10 border-2 border-black flex items-center justify-center ${
                            filled ? 'bg-black' : 'bg-white'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-[10px] text-neutral-700 leading-snug">
          Not: Kâğıt üzerindeki dolu ve boş kareler gerçek dokunsal (kabartma) Braille değildir. Görme engelli öğrencilerin bağımsız öğrenimi için sesli anlatım ve dokunsal materyallerle birlikte kullanılmalıdır.
        </p>
      </section>
    </div>
  );
};
