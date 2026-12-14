// Japanese pronunciation through the browser's own text-to-speech (the "Web Speech API").
// No sound files needed: the computer or phone reads the kana out loud with a Japanese voice it has installed.
// If it has none, Voice.available() stays false and the app hides the sound buttons and explains why.
(function (root) {
  let voice = null;

  // Pick the best Japanese voice. Online/"natural" voices (Edge, Chrome's Google voice) sound much better
  // than the old built-in ones, so those come first.
  function chooseVoice() {
    if (!root.speechSynthesis) return;
    const ja = speechSynthesis.getVoices().filter(v => /^ja([-_]|$)/i.test(v.lang));
    const score = v => (/natural|online|neural/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
    ja.sort((a, b) => score(b) - score(a));
    voice = ja[0] || null;
  }
  if (root.speechSynthesis) {
    chooseVoice();
    // Browsers load their voice list a moment after the page; they announce it with this event.
    speechSynthesis.addEventListener('voiceschanged', () => { chooseVoice(); if (api.onchange) api.onchange(); });
  }

  // A single hiragana like は or へ can be read as a grammar particle ("wa", "e").
  // The katakana twin is always read as its plain sound, so we speak that instead.
  function toKatakana(kana) {
    return kana.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  }

  // onEnd (optional) is called when the voice has finished speaking.
  // asIs: speak the text exactly as written (whole words: no particle problem there, and the
  // hiragana spelling gives the voice the most natural reading).
  function speak(kana, onEnd, asIs) {
    if (!voice) return false;
    speechSynthesis.cancel();             // stop whatever is still being said
    const u = new SpeechSynthesisUtterance(asIs ? kana : toKatakana(kana));
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.8;                         // a bit slower than normal, so the sound is clear
    if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
    speechSynthesis.speak(u);
    return true;
  }

  const api = {
    speak,
    toKatakana,
    available: () => !!voice,
    supported: () => !!root.speechSynthesis,
    name: () => (voice ? voice.name : ''),
    onchange: null,
  };
  root.Voice = api;
})(typeof window !== 'undefined' ? window : globalThis);
