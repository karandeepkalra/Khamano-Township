/**
 * Text-to-Speech wrapper around window.speechSynthesis.
 */
export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function stopSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakInstruction(text, { lang = 'en-US', rate = 1, voiceURI = '', isMuted = false } = {}) {
  if (!isSpeechSynthesisSupported() || isMuted || !text) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;

  if (voiceURI) {
    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) => v.voiceURI === voiceURI);
    if (matched) utterance.voice = matched;
  }

  window.speechSynthesis.speak(utterance);
}
