export interface TtsStatus {
  supported: boolean;
  hasTurkishVoice: boolean;
  activeVoiceName: string | null;
  availableTurkishVoices: string[];
}

class TurkishTtsEngine {
  private rate = 0.95;
  private enabled = true;
  private listeners: Set<() => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        this.notify();
      });
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  setConfig(enabled: boolean, rate: number): void {
    this.enabled = enabled;
    this.rate = Math.min(1.5, Math.max(0.6, rate));
  }

  getStatus(): TtsStatus {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return {
        supported: false,
        hasTurkishVoice: false,
        activeVoiceName: null,
        availableTurkishVoices: [],
      };
    }

    const voices = window.speechSynthesis.getVoices();
    const trVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith('tr')
    );

    const preferred =
      trVoices.find((v) => v.lang.toLowerCase() === 'tr-tr') ?? trVoices[0] ?? null;

    return {
      supported: true,
      hasTurkishVoice: trVoices.length > 0,
      activeVoiceName: preferred ? `${preferred.name} (${preferred.lang})` : null,
      availableTurkishVoices: trVoices.map((v) => `${v.name} (${v.lang})`),
    };
  }

  speak(text: string, force = false): boolean {
    if (!force && !this.enabled) return false;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'tr-TR';
      utterance.rate = this.rate;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const trVoice =
        voices.find((v) => v.lang.toLowerCase() === 'tr-tr') ??
        voices.find((v) => v.lang.toLowerCase().startsWith('tr'));

      if (trVoice) {
        utterance.voice = trVoice;
      }

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const ttsEngine = new TurkishTtsEngine();
