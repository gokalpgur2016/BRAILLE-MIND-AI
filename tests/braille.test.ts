import assert from 'node:assert/strict';
import { CURRICULUM_STAGES } from '../src/data/curriculum';
import {
  TURKISH_BRAILLE_ABBREVIATIONS,
  TURKISH_BRAILLE_ALPHABET,
  TURKISH_BRAILLE_NUMBERS,
  TURKISH_BRAILLE_PUNCTUATION,
  compareDotPatterns,
  getBrailleLetter,
  matchDotsToLetter,
} from '../src/data/turkishBraille';
import {
  buildErrorFeedbackMessage,
  computeErrorDnaProfile,
  computeLearnerSummary,
  generateSmartRecommendations,
  selectAdaptiveNextLetters,
} from '../src/utils/errorDna';
import { generateTubitakPdfReport } from '../src/utils/reportGenerator';
import { DEFAULT_SETTINGS, INITIAL_PROGRESS } from '../src/utils/storage';
import { generateWorksheetPdfBlob } from '../src/utils/worksheetGenerator';
import type { AttemptRecord } from '../src/types/braille';

console.log('1. Testing all 29 Turkish Braille letters uniqueness & lookup...');
assert.equal(TURKISH_BRAILLE_ALPHABET.length, 29);
for (const entry of TURKISH_BRAILLE_ALPHABET) {
  const matched = matchDotsToLetter(entry.dots);
  assert.ok(matched, `Expected match for ${entry.letter}`);
  assert.equal(matched.letter, entry.letter);
}

console.log('2. Testing missing dot and extra dot detection (Braille Error DNA)...');
const missingEval = buildErrorFeedbackMessage('B', [1]);
assert.equal(missingEval.isExactMatch, false);
assert.deepEqual(missingEval.missingDots, [2]);
assert.deepEqual(missingEval.extraDots, []);
assert.ok(missingEval.spokenMessage.includes('İkinci noktayı doldurman gerekiyor'));

const extraEval = buildErrorFeedbackMessage('A', [1, 4]);
assert.equal(extraEval.isExactMatch, false);
assert.deepEqual(extraEval.missingDots, []);
assert.deepEqual(extraEval.extraDots, [4]);

const cmp = compareDotPatterns([1, 2, 4], [1, 5]);
assert.deepEqual(cmp.missingDots, [2, 4]);
assert.deepEqual(cmp.extraDots, [5]);

console.log('3. Testing numbers, punctuation, abbreviations, and 11 curriculum stages...');
assert.equal(CURRICULUM_STAGES.length, 11);
assert.equal(TURKISH_BRAILLE_NUMBERS.length, 11); // # + 0..9
assert.equal(TURKISH_BRAILLE_PUNCTUATION.length, 6);
assert.ok(TURKISH_BRAILLE_ABBREVIATIONS.length >= 10);
assert.deepEqual(getBrailleLetter('#')?.dots, [3, 4, 5, 6]);
assert.deepEqual(getBrailleLetter('?')?.dots, [2, 3, 6]);
assert.deepEqual(getBrailleLetter('5')?.dots, [1, 5]);

console.log('4. Testing personalized adaptive selection & confusion matrix...');
const mockAttempts: AttemptRecord[] = Array.from({ length: 6 }).map((_, idx) => ({
  id: `a-${idx}`,
  timestamp: Date.now() - idx * 5000,
  targetLetter: 'F',
  expectedDots: [1, 2, 4],
  actualDots: [1],
  missingDots: [2, 4],
  extraDots: [],
  attemptNumber: idx + 1,
  success: false,
  durationMs: 2500,
  source: 'practice',
}));
const profile = computeErrorDnaProfile(mockAttempts);
assert.equal(profile.dotStats[2].missingCount, 6);
assert.equal(profile.dotStats[4].missingCount, 6);
assert.ok(profile.weakestDots.includes(2));
assert.ok(profile.weakestDots.includes(4));
assert.equal(profile.confusionPairs[0].expected, 'F');
assert.equal(profile.confusionPairs[0].count, 6);

const adaptiveNext = selectAdaptiveNextLetters(mockAttempts, 4);
const topEntry = TURKISH_BRAILLE_ALPHABET.find((l) => l.letter === adaptiveNext[0])!;
assert.ok(
  topEntry.dots.includes(2) || topEntry.dots.includes(4),
  `Adaptive selector should prioritize letters with weak dots 2 or 4, picked ${topEntry.letter}`
);

console.log('5. Testing A4 PDF worksheet & TÜBİTAK PDF report generation...');
const pdf = generateWorksheetPdfBlob({
  title: 'Test',
  mode: 'blank-exam',
  studentCode: 'K-101',
});
assert.ok(pdf.output('arraybuffer').byteLength > 1000, 'Worksheet PDF should contain valid bytes');

const reportPdf = generateTubitakPdfReport({
  profile: {
    id: 'p-1',
    name: 'Test Ogrenci',
    groupTag: 'Deney Grubu',
    createdAt: Date.now(),
    progress: { ...INITIAL_PROGRESS, attempts: mockAttempts, settings: DEFAULT_SETTINGS },
  },
  sessions: [],
});
assert.ok(reportPdf.output('arraybuffer').byteLength > 1000, 'TÜBİTAK PDF report should contain valid bytes');

console.log('6. Testing Smart Teacher rationale ("Neden bu ders?") and real learner summary...');
const emptyRecs = generateSmartRecommendations([]);
assert.ok(emptyRecs.length >= 1);
assert.ok(emptyRecs[0].reason.length > 10);
const smartRecs = generateSmartRecommendations(mockAttempts);
assert.ok(smartRecs[0].reason.includes('hata tespit edildi'), 'Recommendation should explain why based on real Error DNA');
const emptySummary = computeLearnerSummary([], 0, CURRICULUM_STAGES.length);
assert.equal(emptySummary.dailyAttemptsToday, 0);
assert.equal(emptySummary.levelNumber, 1);
const activeSummary = computeLearnerSummary(mockAttempts, 2, CURRICULUM_STAGES.length);
assert.equal(activeSummary.dailyAttemptsToday, 6);
assert.equal(activeSummary.lastPracticedLetter, 'F');

console.log('All BRAILLE MIND AI core tests passed!');
