export type SpeechSpeed = 'normal' | 'slow';

function pickItalianVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const italianVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('it-it') || v.lang.toLowerCase() === 'it'
  );
  if (italianVoices.length === 0) return null;

  // Prioriza vozes neurais/naturais disponíveis no Windows, Chrome, Android e iOS
  const preferredKeywords = ['natural', 'elsa', 'isabella', 'google', 'alice', 'federica', 'luca'];
  for (const keyword of preferredKeywords) {
    const match = italianVoices.find((v) => v.name.toLowerCase().includes(keyword));
    if (match) return match;
  }

  return italianVoices[0];
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopItalianSpeech(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakItalian(
  text: string,
  speed: SpeechSpeed = 'normal',
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
): void {
  if (!isSpeechSupported()) {
    callbacks?.onError?.();
    return;
  }

  // Remove lacunas sublinhadas caso o áudio seja acionado em enunciados com "______"
  const cleanText = text.replace(/_{2,}/g, ' ... ').replace(/<[^>]*>/g, '').trim();
  if (!cleanText) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'it-IT';
  utterance.rate = speed === 'slow' ? 0.68 : 0.95;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const chosenVoice = pickItalianVoice(voices);
  if (chosenVoice) {
    utterance.voice = chosenVoice;
  }

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onError?.();

  window.speechSynthesis.speak(utterance);
}
