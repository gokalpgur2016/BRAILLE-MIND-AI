import React from 'react';
import { DOT_POSITION_NAMES } from '../data/turkishBraille';
import { playDotFeedback } from '../utils/tactileFeedback';
import type { DotNumber } from '../types/braille';

interface BrailleCellGridProps {
  activeDots: DotNumber[];
  interactive?: boolean;
  onToggleDot?: (dot: DotNumber) => void;
  showNumbers?: boolean;
  missingDots?: DotNumber[];
  extraDots?: DotNumber[];
  highlightedDot?: DotNumber | null;
  mirrored?: boolean;
  dotSoundFeedback?: boolean;
  hapticFeedback?: boolean;
  size?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
}

// Normal reading order row-by-row: [1, 4], [2, 5], [3, 6]
const NORMAL_GRID_ORDER: DotNumber[] = [1, 4, 2, 5, 3, 6];
// Slate & Stylus (Tablet & Kalem) mirrored writing order: [4, 1], [5, 2], [6, 3]
const MIRRORED_GRID_ORDER: DotNumber[] = [4, 1, 5, 2, 6, 3];

export const BrailleCellGrid: React.FC<BrailleCellGridProps> = ({
  activeDots,
  interactive = false,
  onToggleDot,
  showNumbers = true,
  missingDots = [],
  extraDots = [],
  highlightedDot = null,
  mirrored = false,
  dotSoundFeedback = true,
  hapticFeedback = true,
  size = 'lg',
  ariaLabel = 'Altı noktalı Braille hücresi',
}) => {
  const activeSet = new Set(activeDots);
  const missingSet = new Set(missingDots);
  const extraSet = new Set(extraDots);
  const gridOrder = mirrored ? MIRRORED_GRID_ORDER : NORMAL_GRID_ORDER;

  const boxSizeClass =
    size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24 rounded-xl'
      : size === 'md'
        ? 'w-14 h-14 sm:w-16 sm:h-16 rounded-lg'
        : 'w-9 h-9 rounded-md';

  const gapClass = size === 'lg' ? 'gap-4' : size === 'md' ? 'gap-3' : 'gap-1.5';
  const padClass = size === 'lg' ? 'p-5 sm:p-6' : size === 'md' ? 'p-4' : 'p-2.5';

  const handleToggle = (dot: DotNumber, wasActive: boolean) => {
    playDotFeedback(dot, !wasActive, dotSoundFeedback, hapticFeedback);
    onToggleDot?.(dot);
  };

  return (
    <div className="inline-flex flex-col items-center gap-2">
      {mirrored && (
        <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF3C7] dark:bg-[#451A03] border border-[#F59E0B]/60 text-[11px] font-bold text-[#78350F] dark:text-[#FDE68A]">
          Tablet &amp; Kalem Modu (Sağdan Sola Aynalı: 1-2-3 Sağda)
        </span>
      )}
      <div
        role="group"
        aria-label={mirrored ? `${ariaLabel} (aynalı tablet düzeni)` : ariaLabel}
        className={`inline-grid grid-cols-2 ${gapClass} ${padClass} rounded-2xl bg-[#F8FAFC] text-[#0B1220] border-2 ${
          mirrored
            ? 'border-[#F59E0B]'
            : 'border-[#334155] dark:border-[#22D3EE]/40'
        } shadow-md hc-surface`}
      >
        {gridOrder.map((dot) => {
          const isActive = activeSet.has(dot);
          const isMissing = missingSet.has(dot);
          const isExtra = extraSet.has(dot);
          const isHighlighted = highlightedDot === dot;

          const stateLabel = isActive ? 'dolu' : 'boş';
          const errorLabel = isMissing
            ? ' — eksik nokta'
            : isExtra
              ? ' — fazla nokta'
              : '';

          const commonClasses = `${boxSizeClass} relative flex items-center justify-center bm-smooth-press select-none ${
            isHighlighted
              ? 'bg-[#22D3EE] text-[#06202B] border-2 border-[#0891B2] scale-105'
              : isActive
                ? 'bg-[#0B1220] text-[#F8FAFC] border-2 border-[#0B1220]'
                : 'bg-[#FFFFFF] text-[#475569] border-2 border-[#94A3B8]'
          } ${
            isMissing
              ? 'outline outline-4 outline-[#F59E0B] border-[#D97706]'
              : isExtra
                ? 'outline outline-4 outline-[#EF4444]'
                : ''
          }`;

          const content = (
            <>
              {showNumbers && (
                <span
                  className={`font-mono-tabular font-bold ${
                    size === 'sm' ? 'text-xs' : 'text-base sm:text-lg'
                  }`}
                >
                  {dot}
                </span>
              )}
              {isMissing && (
                <span
                  className="absolute -top-2 -right-2 px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#F59E0B] text-[#0B1220] border border-[#B45309]"
                  aria-hidden="true"
                >
                  EKSİK
                </span>
              )}
              {isExtra && (
                <span
                  className="absolute -top-2 -right-2 px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#EF4444] text-white border border-[#991B1B]"
                  aria-hidden="true"
                >
                  FAZLA
                </span>
              )}
              {isHighlighted && (
                <span
                  className="absolute -bottom-2 px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#0B1220] text-[#22D3EE] border border-[#22D3EE]"
                  aria-hidden="true"
                >
                  AKTİF
                </span>
              )}
            </>
          );

          if (interactive && onToggleDot) {
            return (
              <button
                key={dot}
                type="button"
                onClick={() => handleToggle(dot, isActive)}
                aria-pressed={isActive}
                aria-label={`${DOT_POSITION_NAMES[dot]}, şu an ${stateLabel}${errorLabel}`}
                className={`${commonClasses} cursor-pointer hover:border-[#22D3EE]`}
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={dot}
              aria-label={`${DOT_POSITION_NAMES[dot]}, ${stateLabel}${errorLabel}`}
              className={commonClasses}
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
};
