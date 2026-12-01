import React, { useEffect, useRef, useState } from 'react';
import {
  FlaskConical,
  Download,
  FileDown,
  Play,
  Square,
  CheckCircle2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  getBrailleLetter,
  normalizeDots,
} from '../data/turkishBraille';
import {
  buildErrorFeedbackMessage,
  selectAdaptiveNextLetters,
} from '../utils/errorDna';
import { generateTubitakPdfReport } from '../utils/reportGenerator';
import {
  exportResearchCsv,
  loadResearchSessions,
  saveResearchSessions,
} from '../utils/storage';
import { ttsEngine } from '../utils/tts';
import { BrailleCellGrid } from './BrailleCellGrid';
import type {
  AttemptRecord,
  DotNumber,
  ResearchMethod,
  ResearchSession,
  StudentProfile,
} from '../types/braille';

const STANDARD_SEQUENCE = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'Ğ', 'H', 'I', 'İ', 'Ö', 'Ş', 'Ü',
];

interface ResearchModeViewProps {
  activeProfile?: StudentProfile;
}

export const ResearchModeView: React.FC<ResearchModeViewProps> = ({
  activeProfile,
}) => {
  const [sessions, setSessions] = useState<ResearchSession[]>(() =>
    loadResearchSessions()
  );
  const [participantCode, setParticipantCode] = useState('KAT-001');
  const [method, setMethod] = useState<ResearchMethod>('A_STANDARD');
  const [durationMin, setDurationMin] = useState<number>(3);

  // Active experiment state
  const [running, setRunning] = useState(false);
  const [remainingSec, setRemainingSec] = useState(180);
  const [sessionAttempts, setSessionAttempts] = useState<AttemptRecord[]>([]);
  const [currentLetter, setCurrentLetter] = useState('A');
  const [stdIndex, setStdIndex] = useState(0);
  const [selectedDots, setSelectedDots] = useState<DotNumber[]>([]);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const trialStartRef = useRef<number>(Date.now());
  const sessionStartRef = useRef<number>(Date.now());

  // Retention test state
  const [retentionTargetSessionId, setRetentionTargetSessionId] = useState<
    string | null
  >(null);
  const [retentionLetters, setRetentionLetters] = useState<string[]>([]);
  const [retentionIdx, setRetentionIdx] = useState(0);
  const [retentionCorrect, setRetentionCorrect] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && remainingSec === 0) {
      finishExperiment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, remainingSec]);

  const startExperiment = () => {
    const code = participantCode.trim() || 'KAT-001';
    setParticipantCode(code);
    setSessionAttempts([]);
    setSelectedDots([]);
    setLastFeedback(null);
    setStdIndex(0);
    const firstLetter = method === 'A_STANDARD' ? STANDARD_SEQUENCE[0] : 'A';
    setCurrentLetter(firstLetter);
    setRemainingSec(durationMin * 60);
    sessionStartRef.current = Date.now();
    trialStartRef.current = Date.now();
    setRunning(true);
    ttsEngine.speak(
      `Bilimsel araştırma oturumu başladı. Yöntem ${
        method === 'A_STANDARD' ? 'A Standart' : 'B Uyarlanabilir'
      }. İlk harf ${firstLetter}.`
    );
  };

  const finishExperiment = () => {
    setRunning(false);
    const endedAt = Date.now();
    const totalTrials = sessionAttempts.length;
    const correctTrials = sessionAttempts.filter((a) => a.success).length;
    const totalErrors = totalTrials - correctTrials;
    const avgResponseMs =
      totalTrials > 0
        ? Math.round(
            sessionAttempts.reduce((acc, r) => acc + r.durationMs, 0) /
              totalTrials
          )
        : 0;
    const accuracyPercent =
      totalTrials > 0 ? Math.round((correctTrials / totalTrials) * 100) : 0;

    const newSession: ResearchSession = {
      id: `res-${Date.now()}`,
      participantCode: participantCode.trim() || 'KAT-001',
      method,
      startedAt: sessionStartRef.current,
      endedAt,
      durationLimitSec: durationMin * 60,
      actualDurationSec: Math.max(
        1,
        Math.round((endedAt - sessionStartRef.current) / 1000)
      ),
      totalTrials,
      correctTrials,
      totalErrors,
      avgResponseMs,
      accuracyPercent,
      lettersPracticed: Array.from(
        new Set(sessionAttempts.map((a) => a.targetLetter))
      ),
    };

    const next = [newSession, ...sessions];
    setSessions(next);
    saveResearchSessions(next);
    ttsEngine.speak(
      `Oturum tamamlandı. Toplam ${totalTrials} denemede yüzde ${accuracyPercent} başarı sağlandı.`
    );
  };

  const submitTrial = () => {
    const entry = getBrailleLetter(currentLetter);
    if (!entry) return;

    const durationMs = Math.max(250, Date.now() - trialStartRef.current);
    const evalRes = buildErrorFeedbackMessage(entry.letter, selectedDots);

    const record: AttemptRecord = {
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      targetLetter: entry.letter,
      expectedDots: entry.dots,
      actualDots: normalizeDots(selectedDots),
      missingDots: evalRes.missingDots,
      extraDots: evalRes.extraDots,
      attemptNumber: 1,
      success: evalRes.isExactMatch,
      durationMs,
      source: 'research',
    };

    const updatedAttempts = [...sessionAttempts, record];
    setSessionAttempts(updatedAttempts);
    setLastFeedback(evalRes.headline);
    setSelectedDots([]);
    trialStartRef.current = Date.now();

    if (retentionTargetSessionId) {
      const nextCorrect = retentionCorrect + (evalRes.isExactMatch ? 1 : 0);
      setRetentionCorrect(nextCorrect);
      if (retentionIdx + 1 >= retentionLetters.length) {
        // Save retention result onto session
        const pct = Math.round((nextCorrect / retentionLetters.length) * 100);
        const updatedSessions = sessions.map((s) =>
          s.id === retentionTargetSessionId
            ? {
                ...s,
                retentionTestedAt: Date.now(),
                retentionTotal: retentionLetters.length,
                retentionCorrect: nextCorrect,
                retentionPercent: pct,
              }
            : s
        );
        setSessions(updatedSessions);
        saveResearchSessions(updatedSessions);
        setRetentionTargetSessionId(null);
        setLastFeedback(
          `Hatırlama testi tamamlandı: %${pct} (${nextCorrect}/${retentionLetters.length})`
        );
        return;
      }
      const nextIdx = retentionIdx + 1;
      setRetentionIdx(nextIdx);
      setCurrentLetter(retentionLetters[nextIdx]);
      return;
    }

    // Choose next letter by Research Method
    let nextLetter = 'A';
    if (method === 'A_STANDARD') {
      const nextStd = (stdIndex + 1) % STANDARD_SEQUENCE.length;
      setStdIndex(nextStd);
      nextLetter = STANDARD_SEQUENCE[nextStd];
    } else {
      const candidates = selectAdaptiveNextLetters(
        updatedAttempts,
        3,
        entry.letter
      );
      nextLetter = candidates[0] ?? 'B';
    }
    setCurrentLetter(nextLetter);
  };

  const startRetentionTest = (session: ResearchSession) => {
    const pool =
      session.lettersPracticed.length >= 3
        ? session.lettersPracticed.slice(0, 6)
        : ['A', 'B', 'C', 'Ç', 'İ', 'Ö'];
    setRetentionTargetSessionId(session.id);
    setRetentionLetters(pool);
    setRetentionIdx(0);
    setRetentionCorrect(0);
    setCurrentLetter(pool[0]);
    setSelectedDots([]);
    setLastFeedback(null);
    trialStartRef.current = Date.now();
  };

  const handleDownloadCsv = () => {
    const csv = exportResearchCsv(sessions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `braille-mind-tubitak-arastirma-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleDot = (dot: DotNumber) => {
    setSelectedDots((prev) =>
      prev.includes(dot) ? prev.filter((d) => d !== dot) : normalizeDots([...prev, dot])
    );
  };

  // Aggregate Method A vs Method B comparison metrics
  const summarizeMethod = (m: ResearchMethod) => {
    const list = sessions.filter((s) => s.method === m);
    if (list.length === 0) return null;
    const avgAcc = Math.round(
      list.reduce((a, b) => a + b.accuracyPercent, 0) / list.length
    );
    const avgErr = (
      list.reduce((a, b) => a + b.totalErrors, 0) / list.length
    ).toFixed(1);
    const avgSec = (
      list.reduce((a, b) => a + b.avgResponseMs, 0) /
      list.length /
      1000
    ).toFixed(1);
    const retList = list.filter((s) => s.retentionPercent !== undefined);
    const avgRet =
      retList.length > 0
        ? Math.round(
            retList.reduce((a, b) => a + (b.retentionPercent ?? 0), 0) /
              retList.length
          )
        : null;
    return { count: list.length, avgAcc, avgErr, avgSec, avgRet };
  };

  const statsA = summarizeMethod('A_STANDARD');
  const statsB = summarizeMethod('B_ADAPTIVE');

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bm-card p-6 sm:p-8 shadow-sm hc-surface">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#263854] pb-5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] flex items-center justify-center shrink-0">
              <FlaskConical className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Bilimsel Araştırma Modu (TÜBİTAK 2204-B)
              </h1>
              <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-0.5">
                Standart Öğrenme (Yöntem A) ile Hata DNA’sı Uyarlanabilir Öğrenme (Yöntem B) karşılaştırması.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={sessions.length === 0}
              onClick={handleDownloadCsv}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bm-card-elevated disabled:opacity-40 text-sm font-bold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>CSV Dışa Aktar</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!activeProfile) return;
                const doc = generateTubitakPdfReport({
                  profile: activeProfile,
                  sessions,
                });
                doc.save(
                  `braille-mind-tubitak-rapor-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`
                );
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer bm-smooth-press whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>TÜBİTAK PDF Raporu</span>
            </button>
          </div>
        </div>

        {/* Experiment Setup or Active Experiment */}
        {!running && !retentionTargetSessionId ? (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end p-5 rounded-2xl bm-card-elevated">
            <div>
              <label
                htmlFor="research-participant-code"
                className="block text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-1.5"
              >
                Anonim Katılımcı Kodu
              </label>
              <input
                id="research-participant-code"
                type="text"
                value={participantCode}
                onChange={(e) => setParticipantCode(e.target.value)}
                placeholder="Örn: KAT-001"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bm-card text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label
                htmlFor="research-method"
                className="block text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-1.5"
              >
                Deney Yöntemi
              </label>
              <select
                id="research-method"
                value={method}
                onChange={(e) => setMethod(e.target.value as ResearchMethod)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bm-card text-sm font-semibold"
              >
                <option value="A_STANDARD">Yöntem A — Standart Öğrenme</option>
                <option value="B_ADAPTIVE">
                  Yöntem B — Uyarlanabilir Öğrenme (Hata DNA’sı)
                </option>
              </select>
            </div>

            <div className="flex items-end gap-3">
              <div className="w-28">
                <label
                  htmlFor="research-duration"
                  className="block text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-1.5"
                >
                  Süre (dk)
                </label>
                <select
                  id="research-duration"
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bm-card text-sm font-mono-tabular"
                >
                  <option value={1}>1 dk</option>
                  <option value={3}>3 dk</option>
                  <option value={5}>5 dk</option>
                  <option value={10}>10 dk</option>
                </select>
              </div>

              <button
                type="button"
                onClick={startExperiment}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer bm-smooth-press"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Oturumu Başlat</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 p-6 rounded-2xl bg-slate-50 dark:bg-[#132242] border border-teal-500 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700 pb-4">
              <div>
                <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                  {retentionTargetSessionId
                    ? `Hatırlama Testi (${retentionIdx + 1}/${retentionLetters.length})`
                    : `${participantCode} · ${
                        method === 'A_STANDARD'
                          ? 'Yöntem A — Standart'
                          : 'Yöntem B — Uyarlanabilir'
                      }`}
                </div>
                <div className="text-3xl font-extrabold mt-1">
                  Hedef Harf: {currentLetter}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!retentionTargetSessionId && (
                  <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-lg font-extrabold font-mono-tabular">
                    {formatTimer(remainingSec)}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() =>
                    retentionTargetSessionId
                      ? setRetentionTargetSessionId(null)
                      : finishExperiment()
                  }
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                  <span>Bitir</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <BrailleCellGrid
                activeDots={selectedDots}
                interactive={true}
                onToggleDot={toggleDot}
                showNumbers={true}
                size="lg"
              />

              {lastFeedback && (
                <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">
                  Son yanıt: {lastFeedback}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDots([])}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Temizle</span>
                </button>
                <button
                  type="button"
                  onClick={submitTrial}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Kaydet ve Sonraki</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Comparative Research Charts */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#132242] border border-slate-200 dark:border-slate-700 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Yöntem A vs Yöntem B Karşılaştırma Grafiği
            </h2>

            {!statsA && !statsB ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Karşılaştırma grafiği oluşturmak için en az bir araştırma oturumu tamamlayın.
              </p>
            ) : (
              <div className="space-y-4">
                {[
                  {
                    label: 'Öğrenme Başarısı (%)',
                    a: statsA?.avgAcc ?? 0,
                    b: statsB?.avgAcc ?? 0,
                    max: 100,
                    unit: '%',
                  },
                  {
                    label: 'Hatırlama Başarısı (%)',
                    a: statsA?.avgRet ?? 0,
                    b: statsB?.avgRet ?? 0,
                    max: 100,
                    unit: '%',
                  },
                ].map((metric) => (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {metric.label}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono-tabular">
                        <span className="w-24 shrink-0">Yöntem A:</span>
                        <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-slate-600 dark:bg-slate-400"
                            style={{ width: `${metric.a}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-bold">
                          {statsA ? `${metric.a}${metric.unit}` : '—'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono-tabular">
                        <span className="w-24 shrink-0">Yöntem B:</span>
                        <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-teal-500"
                            style={{ width: `${metric.b}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-bold text-teal-600 dark:text-teal-400">
                          {statsB ? `${metric.b}${metric.unit}` : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs font-mono-tabular">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Yöntem A Ort. Hata / Süre
                    </div>
                    <div className="font-bold text-sm mt-0.5">
                      {statsA ? `${statsA.avgErr} hata · ${statsA.avgSec} sn` : 'Veri yok'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Yöntem B Ort. Hata / Süre
                    </div>
                    <div className="font-bold text-sm mt-0.5 text-teal-600 dark:text-teal-400">
                      {statsB ? `${statsB.avgErr} hata · ${statsB.avgSec} sn` : 'Veri yok'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recorded Anonymized Sessions Table */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#132242] border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Anonim Katılımcı Kayıtları ({sessions.length})
              </h2>
              {sessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSessions([]);
                    saveResearchSessions([]);
                  }}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Listeyi Temizle</span>
                </button>
              )}
            </div>

            {sessions.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Henüz kaydedilmiş deney oturumu yok. Katılımcı kimliği toplanmadan anonim kodlarla kayıt alınır.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold font-mono-tabular text-slate-900 dark:text-white">
                        {s.participantCode} ·{' '}
                        {s.method === 'A_STANDARD' ? 'Yöntem A' : 'Yöntem B'}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 font-mono-tabular mt-0.5">
                        Başarı: %{s.accuracyPercent} ({s.correctTrials}/{s.totalTrials}) ·{' '}
                        Ort: {(s.avgResponseMs / 1000).toFixed(1)} sn
                        {s.retentionPercent !== undefined
                          ? ` · Hatırlama: %${s.retentionPercent}`
                          : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => startRetentionTest(s)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-teal-500 text-teal-700 dark:text-teal-300 font-semibold hover:bg-teal-50 dark:hover:bg-teal-950/50 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Hatırlama Testi
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
