/* ==========================================================
   RETRO MUSIC PLAYER — script.js
   To change songs: edit the PLAYLIST list below. That's all.
   ========================================================== */

// ---------- 1. PLAYLIST (edit me) ----------
const PLAYLIST = [
  { title: "Dusk Drive",     artist: "Eight miles",   src: "assets/audio/dusk-drive.mp3",     art: "assets/art/cover-1.png" },
  { title: "Paper Lanterns", artist: "Morning Static", src: "assets/audio/paper-lanterns.mp3", art: "assets/art/cover-2.png" },
  { title: "Glass Harbor",   artist: "Low Tide Radio", src: "assets/audio/glass-harbor.mp3",   art: "assets/art/cover-3.png" },
  { title: "Neon Rain",      artist: "Night Ferry",    src: "assets/audio/neon-rain.mp3",      art: "assets/art/cover-4.png" },
  { title: "Slow Orbit",     artist: "Velvet Sun",     src: "assets/audio/slow-orbit.mp3",     art: "assets/art/cover-5.png" },
  { title: "Last Light",     artist: "Copper Fields",  src: "assets/audio/last-light.mp3",     art: "assets/art/cover-6.png" },
];

// ---------- 2. ELEMENTS ----------
const $ = (id) => document.getElementById(id);
const deviceEl = $("device"), coverEl = $("cover"), titleEl = $("trackTitle"), artistEl = $("trackArtist");
const playBtn = $("playBtn"), prevBtn = $("prevBtn"), nextBtn = $("nextBtn"), replayBtn = $("replayBtn"), shuffleBtn = $("shuffleBtn");
const sliderEl = $("slider"), timeCurrentEl = $("timeCurrent"), timeTotalEl = $("timeTotal"), canvas = $("visualizer");
const waveformEl = $("custom-audio-wave");

// Speaker grille dots (6 x 9, as in Figma)
$("device").querySelector(".grille").innerHTML = "<i></i>".repeat(54);

// ---------- 3. STATE ----------
const audio = new Audio();
audio.preload = "auto";
let trackIndex = 0;
let isPlaying = false;       // what the user wants (play / pause)
let shuffleOn = false;
let isDragging = false;
let loadToken = 0;           // protects against fast repeated Next/Prev clicks

// ---------- 4. AUDIO ENGINE (Web Audio API) ----------
let ctx, fader, analyser, sfxGain;
const canAnalyse = location.protocol !== "file:";   // browsers silence analysed audio on file:// (see README)

function ensureAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    fader = ctx.createGain();                 // used for smooth fades (no clicks / sudden volume jumps)
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    if (canAnalyse) {
      ctx.createMediaElementSource(audio).connect(fader);
      fader.connect(analyser);
      analyser.connect(ctx.destination);
    }
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
}
function fadeTo(value, seconds) {
  if (!fader) return;
  const now = ctx.currentTime;
  fader.gain.cancelScheduledValues(now);
  fader.gain.setValueAtTime(fader.gain.value, now);
  fader.gain.linearRampToValueAtTime(value, now + seconds);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- 5. SOUND EFFECTS (tiny synthesised clicks, no files needed) ----------
function blip(freq, length = 0.05, volume = 0.07, delay = 0, slideTo = freq, type = "triangle") {
  if (!ctx) return;
  const t = ctx.currentTime + delay, osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(g).connect(sfxGain);
  osc.start(t); osc.stop(t + length + 0.02);
}
const SFX = {
  play:    () => { blip(520, .06, .07, 0, 760); },
  pause:   () => { blip(620, .06, .07, 0, 380); },
  next:    () => { blip(700, .04, .06); blip(940, .05, .05, .045); },
  prev:    () => { blip(940, .04, .06); blip(700, .05, .05, .045); },
  replay:  () => { blip(560, .04, .06); blip(560, .04, .06, .07); },
  shuffleOn:  () => { blip(600, .05, .06); blip(900, .06, .05, .06); },
  shuffleOff: () => { blip(900, .05, .06); blip(600, .06, .05, .06); },
};

// ---------- 6. TRACK LOADING ----------
const formatTime = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

function showTrackInfo(track) {
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverEl.src = track.art;
  coverEl.alt = `${track.title} artwork`;
}

async function loadTrack(index, { animate = true } = {}) {
  const token = ++loadToken;
  trackIndex = index;
  const track = PLAYLIST[index];
  if (animate) {                                   // fade out → swap → fade in
    deviceEl.classList.add("is-changing");
    fadeTo(0, 0.12);
    await wait(160);
    if (token !== loadToken) return;
  }
  showTrackInfo(track);
  audio.src = track.src;
  timeCurrentEl.textContent = "0:00";
  setProgress(0);
  await new Promise((resolve) => {
    audio.addEventListener("loadedmetadata", resolve, { once: true });
    audio.addEventListener("error", resolve, { once: true });
    audio.load();
  });
  if (token !== loadToken) return;
  timeTotalEl.textContent = formatTime(audio.duration);
  deviceEl.classList.remove("is-changing");
  if (isPlaying) {
    try { await audio.play(); fadeTo(1, 0.25); } catch (e) { setPlayingUI(false); }
  } else {
    fadeTo(1, 0.01);
  }
}

function randomOtherIndex() {
  let i;
  do { i = Math.floor(Math.random() * PLAYLIST.length); } while (i === trackIndex && PLAYLIST.length > 1);
  return i;
}
const nextIndex = () => (shuffleOn ? randomOtherIndex() : (trackIndex + 1) % PLAYLIST.length);   // wraps 6 → 1
const prevIndex = () => (trackIndex - 1 + PLAYLIST.length) % PLAYLIST.length;

// ---------- 7. CONTROLS ----------
function setPlayingUI(playing) {
  isPlaying = playing;
  deviceEl.classList.toggle("is-playing", playing);
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  waveformEl?.dispatchEvent(new CustomEvent("playbackstatechange", { detail: { playing } }));
}

async function togglePlay() {
  ensureAudio();
  if (!isPlaying) {
    SFX.play();
    setPlayingUI(true);
    try { fader && (fader.gain.value = 0); await audio.play(); fadeTo(1, 0.15); }
    catch (e) { setPlayingUI(false); }
  } else {
    SFX.pause();
    setPlayingUI(false);
    fadeTo(0, 0.1);
    await wait(110);
    if (!isPlaying) { audio.pause(); fadeTo(1, 0.01); }
  }
}
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", () => { ensureAudio(); SFX.next(); loadTrack(nextIndex()); });
prevBtn.addEventListener("click", () => { ensureAudio(); SFX.prev(); loadTrack(prevIndex()); });
replayBtn.addEventListener("click", () => {
  ensureAudio(); SFX.replay();
  audio.currentTime = 0;                          // keeps playing if it was playing
});
shuffleBtn.addEventListener("click", () => {
  ensureAudio();
  shuffleOn = !shuffleOn;
  shuffleBtn.setAttribute("aria-pressed", String(shuffleOn));
  (shuffleOn ? SFX.shuffleOn : SFX.shuffleOff)();
});
audio.addEventListener("ended", () => loadTrack(nextIndex()));

// ---------- 8. PROGRESS SLIDER ----------
function setProgress(fraction) {
  const f = Math.min(1, Math.max(0, fraction || 0));
  sliderEl.style.setProperty("--p", f);
  sliderEl.setAttribute("aria-valuenow", Math.round(f * 100));
}
function fractionFromPointer(e) {
  const r = sliderEl.getBoundingClientRect();
  return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
}
sliderEl.addEventListener("pointerdown", (e) => {
  isDragging = true; sliderEl.classList.add("dragging");
  sliderEl.setPointerCapture(e.pointerId);
  const f = fractionFromPointer(e); setProgress(f); timeCurrentEl.textContent = formatTime(f * audio.duration);
});
sliderEl.addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  const f = fractionFromPointer(e); setProgress(f); timeCurrentEl.textContent = formatTime(f * audio.duration);
});
const endDrag = (e) => {
  if (!isDragging) return;
  isDragging = false; sliderEl.classList.remove("dragging");
  if (isFinite(audio.duration)) audio.currentTime = fractionFromPointer(e) * audio.duration;   // seek on release; playback continues
};
sliderEl.addEventListener("pointerup", endDrag);
sliderEl.addEventListener("pointercancel", () => { isDragging = false; sliderEl.classList.remove("dragging"); });
sliderEl.addEventListener("keydown", (e) => {                       // keyboard seeking
  const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
  if (step && isFinite(audio.duration)) { audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + step)); e.preventDefault(); }
});

// ---------- 9. AUDIO WAVEFORM VISUALIZER ----------
// A dense row of fine, rounded bars mapped from real frequency-band energy.
const BAR_COUNT = 96;
const WAVEFORM_LIGHT = "#d7d7d7";
const WAVEFORM_ORANGE = "#ff8a00";
const waveformLevels = new Float32Array(BAR_COUNT);
const waveformData = new Uint8Array(1024);
const c2d = canvas?.getContext("2d");
let cw = 0, ch = 0, dpr = 1;

function sizeCanvas() {
  if (!canvas) return;
  dpr = window.devicePixelRatio || 1;
  const r = canvas.getBoundingClientRect();
  cw = Math.round(r.width * dpr);
  ch = Math.round(r.height * dpr);
  canvas.width = cw;
  canvas.height = ch;
}
if (canvas) {
  new ResizeObserver(sizeCanvas).observe(canvas);
  sizeCanvas();
}

function frequencyAt(index) {
  const binCount = waveformData.length;
  if (!binCount) return 0;

  // Logarithmic frequency spacing gives bass, mids and highs an even visual presence.
  const minHz = 35;
  const maxHz = Math.min(16000, ctx ? ctx.sampleRate / 2 : 16000);
  const logMin = Math.log(minHz);
  const logMax = Math.log(maxHz);
  const startHz = Math.exp(logMin + (logMax - logMin) * (index / BAR_COUNT));
  const endHz = Math.exp(logMin + (logMax - logMin) * ((index + 1) / BAR_COUNT));
  const hzPerBin = ctx ? ctx.sampleRate / (analyser ? analyser.fftSize : 1024) : 43;

  const firstBin = Math.max(0, Math.floor(startHz / hzPerBin));
  const lastBin = Math.min(binCount - 1, Math.max(firstBin, Math.ceil(endHz / hzPerBin)));
  let sum = 0;
  let peak = 0;
  let count = 0;

  for (let bin = firstBin; bin <= lastBin; bin++) {
    const value = waveformData[bin] / 255;
    sum += value;
    if (value > peak) peak = value;
    count++;
  }

  const average = count ? sum / count : 0;
  // Blend the band average with its local peak for musical transient detail.
  return average * 0.58 + peak * 0.42;
}

function readWaveform(dt) {
  const live = analyser && canAnalyse && isPlaying && !audio.paused;

  if (live) {
    analyser.getByteFrequencyData(waveformData);
  }

  for (let i = 0; i < BAR_COUNT; i++) {
    let target;

    if (live) {
      const band = frequencyAt(i);
      const position = i / (BAR_COUNT - 1);
      const centreWeight = 0.92 - Math.abs(position - 0.5) * 0.16;
      const microShape = 0.88 + 0.12 * Math.sin(i * 0.71);
      target = Math.min(1, band * centreWeight * microShape * 1.24);

      // Keep inactive upper-frequency bands visually quiet instead of jittering.
      if (target < 0.035) target = 0.035;
    } else {
      target = 0.025;
    }

    // Fast attack preserves beats; a slower release produces graceful decay.
    const speed = target > waveformLevels[i] ? 14 : 4.5;
    waveformLevels[i] += (target - waveformLevels[i]) * (1 - Math.exp(-speed * dt));
  }
}

function roundedBar(x, y, width, height) {
  const radius = Math.min(width / 2, height / 2);
  c2d.beginPath();
  c2d.moveTo(x + radius, y);
  c2d.arcTo(x + width, y, x + width, y + height, radius);
  c2d.arcTo(x + width, y + height, x, y + height, radius);
  c2d.arcTo(x, y + height, x, y, radius);
  c2d.arcTo(x, y, x + width, y, radius);
  c2d.closePath();
  c2d.fill();
}

function drawWaveform() {
  if (!c2d) return;
  c2d.clearRect(0, 0, cw, ch);

  const step = cw / BAR_COUNT;
  const barWidth = Math.max(1 * dpr, 1.18 * dpr);
  const centerY = ch / 2;
  const maxHalfHeight = ch * 0.36;

  for (let i = 0; i < BAR_COUNT; i++) {
    const level = waveformLevels[i];
    const height = Math.max(1.25 * dpr, level * maxHalfHeight * 2);
    const x = i * step + (step - barWidth) / 2;
    const y = centerY - height / 2;

    // Orange accents are reserved for genuinely strong local peaks in the centre bands.
    const isWarmPeak = i >= 35 && i <= 60 && level > 0.62;
    c2d.fillStyle = isWarmPeak ? WAVEFORM_ORANGE : WAVEFORM_LIGHT;
    c2d.globalAlpha = 0.92;
    roundedBar(x, y, barWidth, height);
  }

  c2d.globalAlpha = 1;
}

// ---------- 10. MAIN ANIMATION LOOP ----------
let lastFrame = performance.now(), lastShownSecond = -1;
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
  if (!isDragging && audio.duration) {
    setProgress(audio.currentTime / audio.duration);
    const s = Math.floor(audio.currentTime);
    if (s !== lastShownSecond) { lastShownSecond = s; timeCurrentEl.textContent = formatTime(audio.currentTime); }
  }
  readWaveform(dt);
  drawWaveform();
  requestAnimationFrame(frame);
}

// ---------- 11. START ----------
loadTrack(0, { animate: false });
requestAnimationFrame(frame);
