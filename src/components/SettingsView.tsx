import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Moon,
  Plus,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  UserCheck,
  Users,
  Vibrate,
  Volume2,
} from 'lucide-react';
import { playDotFeedback, playResultFeedback } from '../utils/tactileFeedback';
import { ttsEngine, type TtsStatus } from '../utils/tts';
import type {
  AppSettings,
  ProfileStore,
  StudentGroupTag,
} from '../types/braille';

interface SettingsViewProps {
  settings: AppSettings;
  profileStore: ProfileStore;
  onUpdateSettings: (next: AppSettings) => void;
  onResetProgress: () => void;
  onCreateProfile: (name: string, groupTag: StudentGroupTag) => void;
  onSwitchProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  profileStore,
  onUpdateSettings,
  onResetProgress,
  onCreateProfile,
  onSwitchProfile,
  onDeleteProfile,
}) => {
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>(() =>
    ttsEngine.getStatus()
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetDoneBanner, setResetDoneBanner] = useState(false);

  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileGroup, setNewProfileGroup] =
    useState<StudentGroupTag>('Bireysel');

  useEffect(() => {
    setTtsStatus(ttsEngine.getStatus());
    return ttsEngine.subscribe(() => {
      setTtsStatus(ttsEngine.getStatus());
    });
  }, []);

  const handleTestSpeech = () => {
    ttsEngine.speak(
      'Braille Mind Türkçe sesli anlatım testi başarılı.',
      true
    );
  };

  const handleTestTactile = () => {
    playDotFeedback(1, true, settings.dotSoundFeedback, settings.hapticFeedback);
    window.setTimeout(() => {
      playResultFeedback(true, settings.dotSoundFeedback, settings.hapticFeedback);
    }, 220);
  };

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    onCreateProfile(newProfileName.trim(), newProfileGroup);
    setNewProfileName('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bm-card p-5 sm:p-8 shadow-sm hc-surface space-y-8">
        <div className="border-b border-slate-200 dark:border-[#263854] pb-5">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Ayarlar, Öğrenci Profilleri ve Erişilebilirlik
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#CBD5E1] mt-1">
            Çoklu öğrenci profilleri, nokta bazlı ses/titreşim, Türkçe TTS, yüksek kontrast ve Android kurulumu.
          </p>
        </div>

        {/* Multi-Student Profile Management (Öğretmen & Veli Modu) */}
        <div className="space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Çoklu Öğrenci Profilleri (Öğretmen &amp; Veli Modu)</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-[#CBD5E1]">
            Aynı cihazda her öğrencinin ilerlemesini, Hata DNA’sını ve deney grubunu (Kontrol / Deney) ayrı ayrı takip edin.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {profileStore.profiles.map((p) => {
              const isActive = p.id === profileStore.activeProfileId;
              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-[#0891B2]/10 dark:bg-[#22D3EE]/10 border-[#0891B2] dark:border-[#22D3EE]'
                      : 'bm-card-elevated border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSwitchProfile(p.id)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      {isActive && (
                        <UserCheck
                          className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-bold text-sm">{p.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#94A3B8] mt-0.5 font-mono-tabular">
                      {p.groupTag} · {p.progress.attempts.length} deneme
                    </div>
                  </button>

                  {profileStore.profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(p.id)}
                      aria-label={`${p.name} profilini sil`}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleAddProfile}
            className="p-4 rounded-2xl bm-card-elevated flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1">
              <label
                htmlFor="new-student-name"
                className="block text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-1"
              >
                Yeni Öğrenci Adı / Kodu
              </label>
              <input
                id="new-student-name"
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="Örn: Ayşe Y. veya KAT-002"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bm-card text-sm"
              />
            </div>

            <div className="sm:w-44">
              <label
                htmlFor="new-student-group"
                className="block text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-1"
              >
                Grup Etiketi
              </label>
              <select
                id="new-student-group"
                value={newProfileGroup}
                onChange={(e) =>
                  setNewProfileGroup(e.target.value as StudentGroupTag)
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bm-card text-sm font-semibold"
              >
                <option value="Bireysel">Bireysel</option>
                <option value="Kontrol Grubu">Kontrol Grubu</option>
                <option value="Deney Grubu">Deney Grubu</option>
              </select>
            </div>

            <button
              type="submit"
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Profil Ekle</span>
            </button>
          </form>
        </div>

        {/* Turkish TTS Status & Controls */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-[#263854]">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Türkçe Sesli Anlatım ve Dokunsal Ses/Titreşim</span>
          </h2>

          {!ttsStatus.supported ? (
            <div className="p-4 rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03] border border-[#F59E0B] text-sm text-[#78350F] dark:text-[#FDE68A]">
              Tarayıcınız veya cihazınız Web Speech API ses sentezini desteklemiyor.
            </div>
          ) : !ttsStatus.hasTurkishVoice ? (
            <div className="p-4 rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03] border border-[#F59E0B] text-sm text-[#78350F] dark:text-[#FDE68A] flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-bold">Türkçe Ses Motoru Bulunamadı</div>
                <p className="mt-0.5">
                  Cihazınızda Türkçe (tr-TR) ses paketi yüklü görünmüyor. Android Ayarlar &gt; Erişilebilirlik &gt; Metin Okuma Çıktısı bölümünden Türkçe ses motoru indirebilirsiniz.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#DCFCE7] dark:bg-[#052E16] border border-[#22C55E] text-sm text-[#14532D] dark:text-[#BBF7D0] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                Aktif Türkçe ses motoru: <strong>{ttsStatus.activeVoiceName}</strong>
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center justify-between p-4 rounded-2xl bm-card-elevated cursor-pointer min-h-[56px]">
              <span className="text-sm font-semibold">Sesli Yönlendirme</span>
              <input
                type="checkbox"
                checked={settings.speechEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, speechEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-[#22D3EE]"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl bm-card-elevated cursor-pointer min-h-[56px]">
              <span className="text-sm font-semibold">Dersleri Otomatik Oku</span>
              <input
                type="checkbox"
                checked={settings.autoReadLessons}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    autoReadLessons: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-[#22D3EE]"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl bm-card-elevated cursor-pointer min-h-[56px]">
              <div>
                <div className="text-sm font-semibold">Nokta Bazlı Ses Tonu</div>
                <div className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                  Her nokta (1–6) için ayrı müzik frekansı çalar
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.dotSoundFeedback}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    dotSoundFeedback: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-[#22D3EE]"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl bm-card-elevated cursor-pointer min-h-[56px]">
              <div className="flex items-start gap-2">
                <Vibrate className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold">Titreşim Geri Bildirimi (Haptic)</div>
                  <div className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                    Dokunulan nokta konumuna göre farklı titreşim verir
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.hapticFeedback}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    hapticFeedback: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-[#22D3EE]"
              />
            </label>
          </div>

          <div className="p-4 rounded-2xl bm-card-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <label
                htmlFor="tts-rate-slider"
                className="block text-sm font-semibold"
              >
                Konuşma Hızı: {settings.speechRate.toFixed(2)}x
              </label>
              <input
                id="tts-rate-slider"
                type="range"
                min={0.65}
                max={1.4}
                step={0.05}
                value={settings.speechRate}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    speechRate: Number(e.target.value),
                  })
                }
                className="w-full mt-2 accent-[#22D3EE]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleTestTactile}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bm-card text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                Ton &amp; Titreşim Testi
              </button>
              <button
                type="button"
                onClick={handleTestSpeech}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                Sesi Test Et
              </button>
            </div>
          </div>
        </div>

        {/* Visual Accessibility: Theme, High Contrast, Font Size, Reduced Motion */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-[#263854]">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Görünüm ve Erişilebilirlik</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Theme */}
            <div className="p-4 rounded-2xl bm-card-elevated space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                Tema Seçimi
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                  className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-bold border cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-[#0891B2] text-white border-transparent'
                      : 'bm-card'
                  }`}
                >
                  <Sun className="w-4 h-4" aria-hidden="true" />
                  <span>Açık</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                  className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-bold border cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-[#22D3EE] text-[#06202B] border-transparent'
                      : 'bm-card'
                  }`}
                >
                  <Moon className="w-4 h-4" aria-hidden="true" />
                  <span>Koyu</span>
                </button>
              </div>
            </div>

            {/* High Contrast */}
            <div className="p-4 rounded-2xl bm-card-elevated flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                  Yüksek Kontrast
                </div>
                <p className="text-xs text-slate-600 dark:text-[#CBD5E1] mt-1">
                  Kenarlıkları ve siyah-beyaz ayrımını güçlendirir.
                </p>
              </div>
              <label className="mt-3 flex items-center justify-between cursor-pointer min-h-[40px]">
                <span className="text-sm font-semibold">Etkinleştir</span>
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      highContrast: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-[#22D3EE]"
                />
              </label>
            </div>

            {/* Reduced Motion */}
            <div className="p-4 rounded-2xl bm-card-elevated flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Animasyonları Azalt</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-[#CBD5E1] mt-1">
                  Hareket hassasiyeti ve düşük donanım için geçişleri kapatır.
                </p>
              </div>
              <label className="mt-3 flex items-center justify-between cursor-pointer min-h-[40px]">
                <span className="text-sm font-semibold">Sade Mod</span>
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      reducedMotion: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-[#22D3EE]"
                />
              </label>
            </div>

            {/* Font Size */}
            <div className="p-4 rounded-2xl bm-card-elevated space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                Yazı Boyutu
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'normal', label: 'Normal' },
                    { id: 'large', label: 'Büyük' },
                    { id: 'xlarge', label: 'Çok Büyük' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ ...settings, fontSize: opt.id })
                    }
                    className={`min-h-[46px] px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      settings.fontSize === opt.id
                        ? 'bg-[#0891B2] dark:bg-[#22D3EE] text-white dark:text-[#06202B] border-transparent'
                        : 'bm-card'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tactile Disclaimer & Android Studio Info */}
        <div className="pt-4 border-t border-slate-200 dark:border-[#263854] space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Android 7.1.2 Yerel Proje ve Erişilebilirlik Notu</span>
          </h2>
          <div className="p-4 rounded-2xl bm-card-elevated text-sm text-slate-700 dark:text-[#CBD5E1] space-y-2 leading-relaxed">
            <p>
              <strong>Dokunsal Braille Uyarısı:</strong> Ekranda gösterilen görsel Braille kareleri gerçek kabartma dokunsal Braille değildir; sesli öğretim ve fiziksel kabartma materyallerle birlikte kullanılmalıdır.
            </p>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Bu çalışma ortamında doğrudan derlenmiş .apk üretilememektedir. <code className="font-mono-tabular">android/</code> klasörü WebView olmadan Samsung Galaxy Tab E (Android 7.1.2 / API 25) uyumlu yerel Java + XML kaynak kodlarını içerir.
            </p>
          </div>
        </div>

        {/* Data Reset */}
        <div className="pt-4 border-t border-slate-200 dark:border-[#263854] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold">
              Aktif Öğrenci İlerlemesini Sıfırlama
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#CBD5E1] mt-0.5">
              Yalnızca aktif seçili öğrenci profilinin ders ilerlemesi ve Hata DNA&apos;sı kayıtları sıfırlanır.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EF4444] text-[#DC2626] dark:text-[#FCA5A5] text-sm font-bold cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>İlerlemeyi Sıfırla</span>
          </button>
        </div>

        {resetDoneBanner && (
          <div
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-[#DCFCE7] dark:bg-[#052E16] border border-[#22C55E] text-sm font-semibold text-[#14532D] dark:text-[#BBF7D0]"
          >
            Aktif öğrencinin tüm alıştırma ve ders ilerleme verileri sıfırlandı.
          </div>
        )}
      </section>

      {/* Accessible Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed top-0 right-0 bottom-0 left-0 z-50 flex items-center justify-center bg-[#0B1220]/80 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bm-card p-6 shadow-xl space-y-4">
            <h3 id="reset-dialog-title" className="text-lg font-bold">
              İlerlemeyi Sıfırla
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#CBD5E1]">
              Aktif öğrenci profilinin tamamlanan dersleri, Hata DNA&apos;sı istatistikleri ve deneme geçmişi cihazınızdan silinecektir. Devam etmek istiyor musunuz?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bm-card-elevated text-sm font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmResetOpen(false);
                  setResetDoneBanner(true);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EF4444] text-white text-sm font-bold cursor-pointer"
              >
                Evet, Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
