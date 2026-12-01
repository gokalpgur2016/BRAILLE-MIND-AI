import {
  DOT_ORDINAL_NAMES,
  TURKISH_BRAILLE_ALPHABET,
  compareDotPatterns,
  formatDotsTurkish,
  getBrailleLetter,
  matchDotsToLetter,
} from '../data/turkishBraille';
import type {
  AttemptRecord,
  ConfusionPair,
  DotErrorStat,
  DotNumber,
  ErrorDnaProfile,
  LetterPerformance,
  SmartRecommendation,
} from '../types/braille';

const ALL_DOTS: DotNumber[] = [1, 2, 3, 4, 5, 6];

export function buildErrorFeedbackMessage(
  targetLetter: string,
  actualDots: DotNumber[]
): {
  isExactMatch: boolean;
  missingDots: DotNumber[];
  extraDots: DotNumber[];
  headline: string;
  spokenMessage: string;
} {
  const entry = getBrailleLetter(targetLetter);
  if (!entry) {
    return {
      isExactMatch: false,
      missingDots: [],
      extraDots: [],
      headline: 'Bilinmeyen karakter',
      spokenMessage: 'Hedef karakter veri tabanında bulunamadı.',
    };
  }

  const label = entry.displayLabel ?? `${entry.letter} harfi`;
  const { isExactMatch, missingDots, extraDots } = compareDotPatterns(
    entry.dots,
    actualDots
  );

  if (isExactMatch) {
    return {
      isExactMatch: true,
      missingDots,
      extraDots,
      headline: `Harika! ${entry.letter} karakterini doğru oluşturdun.`,
      spokenMessage: `Harika! ${label} doğru oluşturuldu.`,
    };
  }

  if (actualDots.length === 0) {
    return {
      isExactMatch: false,
      missingDots,
      extraDots,
      headline: `${entry.letter} için henüz nokta seçmedin.`,
      spokenMessage: `${label} için kutulara dokunmalısın. ${entry.spokenHint}`,
    };
  }

  const parts: string[] = [];
  if (missingDots.length === 1 && extraDots.length === 0) {
    const d = missingDots[0];
    return {
      isExactMatch: false,
      missingDots,
      extraDots,
      headline: `${entry.letter} karakterine çok yaklaştın.`,
      spokenMessage: `${entry.letter} karakterine çok yaklaştın. ${capitalizeFirst(
        DOT_ORDINAL_NAMES[d]
      )} noktayı doldurman gerekiyor.`,
    };
  }

  if (extraDots.length === 1 && missingDots.length === 0) {
    const d = extraDots[0];
    return {
      isExactMatch: false,
      missingDots,
      extraDots,
      headline: `${entry.letter} karakterine çok yaklaştın.`,
      spokenMessage: `${entry.letter} karakterine çok yaklaştın. ${capitalizeFirst(
        DOT_ORDINAL_NAMES[d]
      )} noktayı boş bırakman gerekiyor.`,
    };
  }

  if (missingDots.length > 0) {
    const names = missingDots.map((d) => `${d}.`).join(', ');
    parts.push(`Eksik noktalar: ${names}`);
  }
  if (extraDots.length > 0) {
    const names = extraDots.map((d) => `${d}.`).join(', ');
    parts.push(`Fazla noktalar: ${names}`);
  }

  const detail = parts.join('. ');
  return {
    isExactMatch: false,
    missingDots,
    extraDots,
    headline: `${entry.letter} karakterini biraz daha düzenleyelim.`,
    spokenMessage: `${entry.letter} karakterine yaklaşıyorsun. ${detail}.`,
  };
}

function capitalizeFirst(value: string): string {
  return value.charAt(0).toLocaleUpperCase('tr-TR') + value.slice(1);
}

export function computeErrorDnaProfile(attempts: AttemptRecord[]): ErrorDnaProfile {
  const dotStats: Record<DotNumber, DotErrorStat> = {
    1: { dot: 1, missingCount: 0, extraCount: 0, totalErrors: 0 },
    2: { dot: 2, missingCount: 0, extraCount: 0, totalErrors: 0 },
    3: { dot: 3, missingCount: 0, extraCount: 0, totalErrors: 0 },
    4: { dot: 4, missingCount: 0, extraCount: 0, totalErrors: 0 },
    5: { dot: 5, missingCount: 0, extraCount: 0, totalErrors: 0 },
    6: { dot: 6, missingCount: 0, extraCount: 0, totalErrors: 0 },
  };

  const letterBuckets: Record<string, AttemptRecord[]> = {};
  const dailyStudyMs: Record<string, number> = {};
  const confusionCounts: Record<string, ConfusionPair> = {};

  let totalCorrect = 0;

  for (const rec of attempts) {
    if (rec.success) {
      totalCorrect += 1;
    } else {
      // Confusion pair tracking: what character or dot pattern was entered instead?
      const matched = matchDotsToLetter(rec.actualDots);
      const actualLabel = matched
        ? `${matched.letter} (${formatDotsTurkish(rec.actualDots)})`
        : rec.actualDots.length > 0
          ? formatDotsTurkish(rec.actualDots)
          : 'Boş hücre';
      const pairKey = `${rec.targetLetter}=>${actualLabel}`;
      if (!confusionCounts[pairKey]) {
        confusionCounts[pairKey] = {
          expected: rec.targetLetter,
          actualLabel,
          count: 0,
        };
      }
      confusionCounts[pairKey].count += 1;
    }

    for (const d of rec.missingDots) {
      dotStats[d].missingCount += 1;
      dotStats[d].totalErrors += 1;
    }
    for (const d of rec.extraDots) {
      dotStats[d].extraCount += 1;
      dotStats[d].totalErrors += 1;
    }

    const key = rec.targetLetter.toLocaleUpperCase('tr-TR');
    if (!letterBuckets[key]) letterBuckets[key] = [];
    letterBuckets[key].push(rec);

    const day = new Date(rec.timestamp).toISOString().slice(0, 10);
    dailyStudyMs[day] = (dailyStudyMs[day] ?? 0) + Math.min(rec.durationMs, 120_000);
  }

  const letterStats: Record<string, LetterPerformance> = {};
  const confusedLetters: Array<{ letter: string; errorCount: number; accuracy: number }> = [];
  const learnedLetters: string[] = [];

  for (const item of TURKISH_BRAILLE_ALPHABET) {
    const list = letterBuckets[item.letter] ?? [];
    const sorted = [...list].sort((a, b) => a.timestamp - b.timestamp);
    const total = sorted.length;
    const successes = sorted.filter((r) => r.success).length;
    const recentSlice = sorted.slice(-5);
    const recentSuccesses = recentSlice.filter((r) => r.success).length;
    const recentAccuracy =
      recentSlice.length > 0 ? Math.round((recentSuccesses / recentSlice.length) * 100) : 0;
    const overallAccuracy = total > 0 ? Math.round((successes / total) * 100) : 0;
    const avgDurationMs =
      total > 0
        ? Math.round(sorted.reduce((acc, r) => acc + r.durationMs, 0) / total)
        : 0;
    const lastPracticedAt = total > 0 ? sorted[sorted.length - 1].timestamp : null;

    const mastered = total >= 2 && recentAccuracy >= 80;
    if (mastered) {
      learnedLetters.push(item.letter);
    }

    letterStats[item.letter] = {
      letter: item.letter,
      attempts: total,
      successes,
      recentAccuracy,
      overallAccuracy,
      avgDurationMs,
      lastPracticedAt,
      mastered,
    };

    const errorCount = total - successes;
    if (errorCount > 0) {
      confusedLetters.push({
        letter: item.letter,
        errorCount,
        accuracy: overallAccuracy,
      });
    }
  }

  confusedLetters.sort((a, b) => b.errorCount - a.errorCount || a.accuracy - b.accuracy);

  const confusionPairs = Object.values(confusionCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const weakestDots = [...ALL_DOTS]
    .filter((d) => dotStats[d].totalErrors > 0)
    .sort((a, b) => dotStats[b].totalErrors - dotStats[a].totalErrors);

  let recentTrendDelta: number | null = null;
  if (attempts.length >= 6) {
    const sortedAll = [...attempts].sort((a, b) => a.timestamp - b.timestamp);
    const half = Math.min(10, Math.floor(sortedAll.length / 2));
    const recentWindow = sortedAll.slice(-half);
    const prevWindow = sortedAll.slice(-half * 2, -half);
    if (prevWindow.length > 0) {
      const recentPct =
        (recentWindow.filter((r) => r.success).length / recentWindow.length) * 100;
      const prevPct =
        (prevWindow.filter((r) => r.success).length / prevWindow.length) * 100;
      recentTrendDelta = Math.round(recentPct - prevPct);
    }
  }

  return {
    totalAttempts: attempts.length,
    totalCorrect,
    overallAccuracy:
      attempts.length > 0 ? Math.round((totalCorrect / attempts.length) * 100) : 0,
    dotStats,
    weakestDots,
    letterStats,
    confusedLetters,
    confusionPairs,
    learnedLetters,
    dailyStudyMs,
    recentTrendDelta,
  };
}

export function selectAdaptiveNextLetters(
  attempts: AttemptRecord[],
  count = 6,
  excludeLetter?: string
): string[] {
  const profile = computeErrorDnaProfile(attempts);
  const now = Date.now();

  const scored = TURKISH_BRAILLE_ALPHABET.filter(
    (entry) => entry.letter !== excludeLetter
  ).map((entry) => {
    const perf = profile.letterStats[entry.letter];
    let priorityScore = 0;

    for (const dot of entry.dots) {
      const err = profile.dotStats[dot]?.totalErrors ?? 0;
      priorityScore += err * 3.5;
    }

    if (perf.attempts === 0) {
      priorityScore += 12;
    } else {
      const failRate = 100 - perf.recentAccuracy;
      priorityScore += failRate * 0.45;
    }

    if (perf.mastered && perf.lastPracticedAt) {
      const minutesSince = (now - perf.lastPracticedAt) / 60000;
      priorityScore += Math.min(28, minutesSince * 0.6);
      if (minutesSince < 2) {
        priorityScore -= 15;
      }
    }

    return { letter: entry.letter, score: priorityScore };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.letter);
}

export function generateSmartRecommendations(
  attempts: AttemptRecord[]
): SmartRecommendation[] {
  if (attempts.length === 0) {
    return [
      {
        id: 'start-journey',
        priority: 'positive',
        title: 'İlk Adımı Atmaya Hazırsın',
        message:
          'Henüz kaydedilmiş bir alıştırma verin bulunmuyor. A, B ve C harfleriyle başlayarak kendi Braille Hata DNA profilini oluşturabilirsin.',
        reason:
          'Sistemde henüz kayıtlı deneme bulunmadığı için en temel tek ve iki noktalı harflerden başlamanız önerilir.',
        focusLetters: ['A', 'B', 'C'],
        actionLabel: 'İlk Harfleri Çalış',
      },
    ];
  }

  const profile = computeErrorDnaProfile(attempts);
  const recs: SmartRecommendation[] = [];

  const sorted = [...attempts].sort((a, b) => a.timestamp - b.timestamp);
  const letterGroups: Record<string, AttemptRecord[]> = {};
  for (const r of sorted) {
    if (!letterGroups[r.targetLetter]) letterGroups[r.targetLetter] = [];
    letterGroups[r.targetLetter].push(r);
  }

  for (const entry of TURKISH_BRAILLE_ALPHABET) {
    const list = letterGroups[entry.letter] ?? [];
    if (list.length >= 5) {
      const lastFive = list.slice(-5);
      if (lastFive.every((r) => r.success)) {
        const idx = TURKISH_BRAILLE_ALPHABET.findIndex(
          (i) => i.letter === entry.letter
        );
        const nextEntry =
          TURKISH_BRAILLE_ALPHABET[
            (idx + 1) % TURKISH_BRAILLE_ALPHABET.length
          ];
        recs.push({
          id: `mastered-${entry.letter}`,
          priority: 'positive',
          title: `${entry.letter} Harfinde Güçlü İlerleme`,
          message: `Son beş denemende ${entry.letter} harfini doğru yaptın. Şimdi ${nextEntry.letter} harfine geçebiliriz.`,
          reason: `${entry.letter} harfinde son 5/5 (%100) doğruluk yakaladığınız için bir sonraki müfredat harfine geçmeniz önerildi.`,
          focusLetters: [nextEntry.letter],
          actionLabel: `${nextEntry.letter} Harfine Geç`,
        });
        break;
      }
    }
  }

  if (profile.weakestDots.length >= 2) {
    const d1 = profile.weakestDots[0];
    const d2 = profile.weakestDots[1];
    const err1 = profile.dotStats[d1].totalErrors;
    const err2 = profile.dotStats[d2].totalErrors;
    const targetLetters = TURKISH_BRAILLE_ALPHABET.filter(
      (item) => item.dots.includes(d1) && item.dots.includes(d2)
    )
      .slice(0, 4)
      .map((i) => i.letter);

    const pairText =
      targetLetters.length >= 2
        ? `Bugün ${targetLetters[0]} ve ${targetLetters[1]} harflerini birlikte çalışalım.`
        : 'Bunları birlikte tekrar edelim.';

    recs.push({
      id: `weak-dots-${d1}-${d2}`,
      priority: 'high',
      title: `${d1}. ve ${d2}. Nokta Odaklı Tekrar`,
      message: `${capitalizeFirst(DOT_ORDINAL_NAMES[d1])} ve ${DOT_ORDINAL_NAMES[d2]} noktaları sık karıştırıyorsun. ${pairText}`,
      reason: `Gerçek kayıtlarınızda ${d1}. noktada ${err1} hata (eksik: ${profile.dotStats[d1].missingCount}, fazla: ${profile.dotStats[d1].extraCount}) ve ${d2}. noktada ${err2} hata tespit edildi.`,
      focusDots: [d1, d2],
      focusLetters: targetLetters.length > 0 ? targetLetters : selectAdaptiveNextLetters(attempts, 4),
      actionLabel: 'Bu Noktaları Çalış',
    });
  } else if (profile.weakestDots.length === 1) {
    const d1 = profile.weakestDots[0];
    const err1 = profile.dotStats[d1].totalErrors;
    const targetLetters = TURKISH_BRAILLE_ALPHABET.filter((item) =>
      item.dots.includes(d1)
    )
      .slice(0, 4)
      .map((i) => i.letter);

    const pairText =
      targetLetters.length >= 2
        ? `Bugün ${targetLetters[0]} ve ${targetLetters[1]} harflerini birlikte çalışalım.`
        : `${d1}. noktayı içeren harflerle pratik yapalım.`;

    recs.push({
      id: `weak-dot-${d1}`,
      priority: 'high',
      title: `${d1}. Nokta Pekiştirme`,
      message: `${capitalizeFirst(DOT_ORDINAL_NAMES[d1])} noktayı sık unutuyorsun. ${pairText}`,
      reason: `Toplam ${profile.totalAttempts} deneme içinde ${d1}. noktada ${err1} hata (eksik: ${profile.dotStats[d1].missingCount}, fazla: ${profile.dotStats[d1].extraCount}) kaydedildi.`,
      focusDots: [d1],
      focusLetters: targetLetters,
      actionLabel: 'Tekrar Başlat',
    });
  }

  if (profile.confusedLetters.length > 0) {
    const top = profile.confusedLetters[0];
    const perf = profile.letterStats[top.letter];
    recs.push({
      id: `confused-${top.letter}`,
      priority: 'medium',
      title: `${top.letter} Harfi İçin Destek`,
      message: `Bugün ${top.letter} harfini biraz daha çalışalım. Adım adım nokta yerlerini pekiştirmek başarını hızla artıracaktır.`,
      reason: `${top.letter} harfinde ${perf?.attempts ?? top.errorCount} denemede ${top.errorCount} hata ve %${top.accuracy} genel doğruluk ölçüldü.`,
      focusLetters: [top.letter],
      actionLabel: `${top.letter} Harfini Çalış`,
    });
  }

  if (profile.learnedLetters.length > 0) {
    const sample = profile.learnedLetters.slice(0, 3);
    recs.push({
      id: 'spaced-rep',
      priority: 'positive',
      title: 'Aralıklı Hatırlama Önerisi',
      message: `Öğrendiğin ${sample.join(', ')} harflerini kalıcı hafızada tutmak için kısa bir tazeleme turu yapabilirsin.`,
      reason: `En az 2 denemede %80 üzeri doğrulukla ustalaştığınız ${profile.learnedLetters.length} harfin kalıcılığını korumak için aralıklı tekrar zamanlandı.`,
      focusLetters: sample,
      actionLabel: 'Tazeleme Turu',
    });
  }

  return recs;
}

export interface LearnerSummary {
  levelNumber: number;
  levelTitle: string;
  dailyGoalTarget: number;
  dailyAttemptsToday: number;
  dailyGoalPercent: number;
  overallProgressPercent: number;
  lastPracticedLetter: string | null;
}

export function computeLearnerSummary(
  attempts: AttemptRecord[],
  completedStagesCount: number,
  totalStagesCount: number
): LearnerSummary {
  const profile = computeErrorDnaProfile(attempts);
  const learnedCount = profile.learnedLetters.length;

  let levelNumber = 1;
  let levelTitle = 'Başlangıç Kaşifi';
  if (completedStagesCount >= 9 || learnedCount >= 24) {
    levelNumber = 5;
    levelTitle = 'Braille Ustası';
  } else if (completedStagesCount >= 6 || learnedCount >= 16) {
    levelNumber = 4;
    levelTitle = 'Kelime Kurucu';
  } else if (completedStagesCount >= 4 || learnedCount >= 9) {
    levelNumber = 3;
    levelTitle = 'Harf Geliştirici';
  } else if (completedStagesCount >= 2 || learnedCount >= 3 || attempts.length >= 5) {
    levelNumber = 2;
    levelTitle = 'Nokta Öğrencisi';
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyAttemptsToday = attempts.filter(
    (r) => new Date(r.timestamp).toISOString().slice(0, 10) === todayKey
  ).length;
  const dailyGoalTarget = 15;
  const dailyGoalPercent = Math.min(
    100,
    Math.round((dailyAttemptsToday / dailyGoalTarget) * 100)
  );

  const stageRatio = totalStagesCount > 0 ? completedStagesCount / totalStagesCount : 0;
  const letterRatio = learnedCount / 29;
  const overallProgressPercent = Math.min(
    100,
    Math.round((stageRatio * 0.5 + letterRatio * 0.5) * 100)
  );

  let lastPracticedLetter: string | null = null;
  if (attempts.length > 0) {
    const latest = [...attempts].sort((a, b) => b.timestamp - a.timestamp)[0];
    lastPracticedLetter = latest.targetLetter;
  }

  return {
    levelNumber,
    levelTitle,
    dailyGoalTarget,
    dailyAttemptsToday,
    dailyGoalPercent,
    overallProgressPercent,
    lastPracticedLetter,
  };
}
