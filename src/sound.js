let audioContext;

function prepareAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (AudioContextConstructor) audioContext ||= new AudioContextConstructor();
}

// Starting audio takes a moment the first time. Doing it as the button goes down
// keeps the click itself, and any page change it triggers, smooth.
window.addEventListener("pointerdown", prepareAudio, { once: true, passive: true });

export function playClick() {
  prepareAudio();
  if (!audioContext) return;
  if (audioContext.state === "suspended") audioContext.resume();

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(2100, now);
  oscillator.frequency.exponentialRampToValueAtTime(850, now + 0.018);
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.022);
}
