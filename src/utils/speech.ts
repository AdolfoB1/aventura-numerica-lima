import type { Language } from '../types/curriculum';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  type: 'click' | 'correct' | 'gentle' | 'fanfare' | 'coin',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playNote = (freq: number, start: number, dur: number, wave: OscillatorType = 'sine', gainVal = 0.12) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur);
  };

  if (type === 'click') {
    playNote(520, now, 0.07, 'triangle', 0.08);
  } else if (type === 'coin') {
    playNote(880, now, 0.08, 'sine', 0.1);
    playNote(1174, now + 0.07, 0.14, 'sine', 0.1);
  } else if (type === 'correct') {
    playNote(523.25, now, 0.12, 'triangle', 0.12);
    playNote(659.25, now + 0.1, 0.14, 'triangle', 0.12);
    playNote(783.99, now + 0.2, 0.22, 'triangle', 0.14);
  } else if (type === 'gentle') {
    playNote(330, now, 0.14, 'sine', 0.09);
    playNote(294, now + 0.13, 0.18, 'sine', 0.09);
  } else if (type === 'fanfare') {
    playNote(523.25, now, 0.12, 'triangle', 0.13);
    playNote(659.25, now + 0.11, 0.12, 'triangle', 0.13);
    playNote(783.99, now + 0.22, 0.14, 'triangle', 0.13);
    playNote(1046.5, now + 0.35, 0.32, 'triangle', 0.16);
  }
}

export function speakText(text: string, lang: Language, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'es' ? 'es-PE' : 'en-US';
    utterance.rate = 0.94;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) =>
      lang === 'es'
        ? v.lang.toLowerCase().startsWith('es-pe') ||
          v.lang.toLowerCase().startsWith('es-419') ||
          v.lang.toLowerCase().startsWith('es')
        : v.lang.toLowerCase().startsWith('en-us') || v.lang.toLowerCase().startsWith('en')
    );
    if (preferred) {
      utterance.voice = preferred;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful fallback when speech synthesis is unavailable
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
