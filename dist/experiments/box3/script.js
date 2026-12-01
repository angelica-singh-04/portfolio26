/* =========================================================
   CD TURNTABLE – INTERACTION
   1. Track list (CD image + music file for each CD)
   2. Dragging a small CD
   3. Dropping it on the platter (snap, tonearm, spin, music)
   4. Spinning + music helpers
   ========================================================= */

/* ---------- 1. Tracks: index matches the order of the small CDs ---------- */
const TRACKS = [
  { title: "Neon Rain", image: "assets/covers/cd-1.png", audio: "assets/music/neon-rain.mp3" },
  { title: "Paper Lanterns", image: "assets/covers/cd-2.png", audio: "assets/music/paper-lanterns.mp3" },
  { title: "Dusk Drive", image: "assets/covers/cd-3.png", audio: "assets/music/dusk-drive.mp3" },
  { title: "Last Light", image: "assets/covers/cd-4.png", audio: "assets/music/last-light.mp3" },
];

/* ---------- Settings you can tweak ---------- */
const SETTINGS = {
  dragSmoothing: 0.28,       // 0–1, lower = floatier drag
  dragStartDistance: 6,      // pixels before a press becomes a drag
  flyDuration: 650,          // ms: CD flying onto the platter
  returnDuration: 450,       // ms: CD flying back if dropped elsewhere
  armSwingDelay: 150,        // ms: wait after landing before the arm moves
  musicStartDelay: 650,      // ms: after arm starts moving, music fades in
  spinSpeed: 150,            // degrees per second while playing
  spinEase: 2.2,             // how fast the vinyl speeds up / slows down
  musicVolume: 0.8,
  fadeInMs: 900,
  fadeOutMs: 600,
  dropZoneExtra: 1.1,        // drop area = platter radius × this
};

/* ---------- Elements ---------- */
const card = document.getElementById("card");
const platter = document.getElementById("platter");
const disc = document.getElementById("disc");
const discImage = document.getElementById("discImage");
const playbackToggle = document.getElementById("playbackToggle");
const thumbs = Array.from(document.querySelectorAll(".cd-thumb"));

/* ---------- State ---------- */
let activeIndex = -1;       // which CD is on the platter (-1 = none)
let isPaused = false;
let playbackRequestId = 0;
let isBusy = false;         // true while a CD is flying onto the platter
let spinAngle = 0;
let spinSpeed = 0;
let spinTarget = 0;
let pendingMusicTimer = null;
const audioPlayers = TRACKS.map((track) => {
  const audio = new Audio(track.audio);
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;
  audio.addEventListener("error", () => {
    console.warn(`Could not load audio for ${track.title}: ${track.audio}`);
  });
  return audio;
});

/* ---------- Small helpers ---------- */
function cardOrigin() {
  const rect = card.getBoundingClientRect();
  return { x: rect.left + card.clientLeft, y: rect.top + card.clientTop };
}
function centerOf(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
function ghostTransform(ghostSize, centerX, centerY, scale) {
  const origin = cardOrigin();
  const x = centerX - origin.x - (ghostSize * scale) / 2;
  const y = centerY - origin.y - (ghostSize * scale) / 2;
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

/* ---------- 2. Dragging ---------- */
thumbs.forEach((thumb) => {
  const index = Number(thumb.dataset.index);
  let pressed = false;
  let dragging = false;
  let startX = 0, startY = 0;
  let ghost = null, ghostSize = 0, thumbScale = 1;
  let target = { x: 0, y: 0 }, current = { x: 0, y: 0 };
  let frameId = null;

  thumb.addEventListener("pointerdown", (event) => {
    if (isBusy || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (!isPaused) unlockAudio(audioPlayers[index]);
    pressed = true;
    dragging = false;
    startX = event.clientX;
    startY = event.clientY;
    thumb.setPointerCapture(event.pointerId);
  });

  thumb.addEventListener("pointermove", (event) => {
    if (!pressed) return;
    if (!dragging) {
      const moved = Math.hypot(event.clientX - startX, event.clientY - startY);
      if (moved < SETTINGS.dragStartDistance) return;
      dragging = true;
      startDrag(event);
    }
    target.x = event.clientX;
    target.y = event.clientY;
  });

  thumb.addEventListener("pointerup", (event) => finishPress(event, false));
  thumb.addEventListener("pointercancel", (event) => finishPress(event, true));

  // Keyboard: Enter / Space places the CD (accessibility)
  thumb.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && !isBusy) {
      event.preventDefault();
      placeCd(index, makeGhost(), centerOf(thumb));
    }
  });

  function makeGhost() {
    const discRect = disc.getBoundingClientRect();
    const art = thumb.querySelector(".cd-art").getBoundingClientRect();
    ghostSize = discRect.width;                 // built at full size so it stays sharp
    thumbScale = art.width / ghostSize;
    const element = document.createElement("div");
    element.className = "drag-ghost";
    element.style.width = element.style.height = ghostSize + "px";
    element.innerHTML = `<img src="${TRACKS[index].image}" alt="" draggable="false"><span class="cd-hub"></span>`;
    card.appendChild(element);
    element.style.transform = ghostTransform(ghostSize, centerOf(thumb).x, centerOf(thumb).y, thumbScale);
    ghost = element;
    return element;
  }

  function startDrag(event) {
    makeGhost();
    thumb.classList.add("is-lifted");
    current = { x: centerOf(thumb).x, y: centerOf(thumb).y };
    target = { x: event.clientX, y: event.clientY };
    const loop = () => {
      // ease the ghost towards the pointer for a smooth, floaty feel
      current.x += (target.x - current.x) * SETTINGS.dragSmoothing;
      current.y += (target.y - current.y) * SETTINGS.dragSmoothing;
      ghost.style.transform = ghostTransform(ghostSize, current.x, current.y, thumbScale * 1.08);
      frameId = requestAnimationFrame(loop);
    };
    loop();
  }

  function finishPress(event, cancelled) {
    if (!pressed) return;
    pressed = false;
    if (thumb.hasPointerCapture(event.pointerId)) thumb.releasePointerCapture(event.pointerId);

    // A simple tap (no drag) also places the CD
    if (!dragging) {
      if (!cancelled && !isBusy) placeCd(index, makeGhost(), centerOf(thumb));
      return;
    }

    dragging = false;
    cancelAnimationFrame(frameId);
    const dropPoint = { x: current.x, y: current.y };
    thumb.classList.remove("is-lifted");

    if (!cancelled && isOverPlatter(dropPoint)) {
      placeCd(index, ghost, dropPoint, thumbScale * 1.08);
    } else {
      returnGhost(ghost, ghostSize, dropPoint, centerOf(thumb), thumbScale * 1.08, thumbScale);
    }
    ghost = null;
  }

  // Remember the thumb's lifted style should be removed after placing too
  thumb._clearLift = () => thumb.classList.remove("is-lifted");
});

function isOverPlatter(point) {
  const center = centerOf(platter);
  const radius = (disc.getBoundingClientRect().width / 2) * SETTINGS.dropZoneExtra;
  return Math.hypot(point.x - center.x, point.y - center.y) < radius;
}

/* Fly the ghost back to its small CD if it was dropped elsewhere */
function returnGhost(ghost, size, from, to, fromScale, toScale) {
  const animation = ghost.animate(
    [
      { transform: ghostTransform(size, from.x, from.y, fromScale) },
      { transform: ghostTransform(size, to.x, to.y, toScale) },
    ],
    { duration: SETTINGS.returnDuration, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)", fill: "forwards" }
  );
  animation.finished.then(() => ghost.remove()).catch(() => ghost.remove());
}

/* ---------- 3. Placing a CD on the platter ---------- */
async function placeCd(index, ghost, fromPoint, fromScaleOverride) {
  if (isBusy) { ghost.remove(); return; }
  isBusy = true;

  const ghostSize = parseFloat(ghost.style.width);
  const discRect = disc.getBoundingClientRect();
  const platterCenter = centerOf(platter);
  const startScale = fromScaleOverride ||
    thumbs[index].querySelector(".cd-art").getBoundingClientRect().width / ghostSize;

  // If something is already playing: lift the arm, fade the old music, slow the vinyl
  playbackRequestId += 1;
  clearTimeout(pendingMusicTimer);
  card.classList.remove("is-playing");
  spinTarget = 0;
  if (activeIndex !== -1) fadeAudio(audioPlayers[activeIndex], 0, SETTINGS.fadeOutMs, true);

  // Fly the CD to the platter (hub fades so the platter's spindle takes over)
  const hub = ghost.querySelector(".cd-hub");
  hub.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SETTINGS.flyDuration * 0.6, fill: "forwards" });
  const flight = ghost.animate(
    [
      { transform: ghostTransform(ghostSize, fromPoint.x, fromPoint.y, startScale) },
      { transform: ghostTransform(ghostSize, platterCenter.x, platterCenter.y, discRect.width / ghostSize) },
    ],
    { duration: SETTINGS.flyDuration, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)", fill: "forwards" }
  );
  try { await flight.finished; } catch (e) { /* animation cancelled */ }

  // Swap in the real disc under the ghost, then remove the ghost (no visible jump)
  discImage.src = TRACKS[index].image;
  disc.classList.remove("is-empty");
  spinAngle = 0;
  disc.style.transform = "translate(-50%, -50%) rotate(0deg)";
  requestAnimationFrame(() => ghost.remove());

  // Active-state styling on the small CD
  thumbs.forEach((thumb, i) => {
    thumb.classList.toggle("is-active", i === index);
    thumb._clearLift();
  });
  activeIndex = index;
  prepareAudio(audioPlayers[index]);
  card.classList.add("has-track");
  updatePlaybackToggle();

  // Tonearm swings onto the CD, then music + spin start
  setTimeout(() => card.classList.add("is-playing"), SETTINGS.armSwingDelay);
  pendingMusicTimer = setTimeout(() => {
    spinTarget = SETTINGS.spinSpeed;
    if (!isPaused) startAudio(audioPlayers[index]);
  }, SETTINGS.armSwingDelay + SETTINGS.musicStartDelay);

  isBusy = false;
}

/* ---------- 4a. Music helpers ---------- */
function unlockAudio(audio) {
  audio.volume = 0;
  const playPromise = audio.play();
  if (playPromise) {
    playPromise.then(() => {
      audio.pause();
      audio.currentTime = 0;
    }).catch(() => {
      /* The browser may require an explicit play action; normal playback is retried on drop. */
    });
  }
}

function startAudio(audio) {
  const requestId = ++playbackRequestId;
  const selectedIndex = activeIndex;
  audio.currentTime = 0;
  audio.volume = 0;
  const playPromise = audio.play();
  if (playPromise) {
    playPromise.catch((error) => {
      if (requestId === playbackRequestId && selectedIndex === activeIndex && !isPaused) {
        isPaused = true;
        updatePlaybackToggle();
      }
      console.warn("Audio playback could not start.", error);
    });
  }
  fadeAudio(audio, SETTINGS.musicVolume, SETTINGS.fadeInMs, false);
}

function prepareAudio(audio) {
  cancelAnimationFrame(audio._fadeFrame);
  audio.pause();
  audio.currentTime = 0;
  audio.volume = 0;
}

function fadeAudio(audio, toVolume, duration, pauseAtEnd) {
  cancelAnimationFrame(audio._fadeFrame);
  const fromVolume = audio.volume;
  const startTime = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    audio.volume = Math.max(0, Math.min(1, fromVolume + (toVolume - fromVolume) * t));
    if (t < 1) {
      audio._fadeFrame = requestAnimationFrame(step);
    } else if (pauseAtEnd) {
      audio.pause();
    }
  };
  audio._fadeFrame = requestAnimationFrame(step);
}

function updatePlaybackToggle() {
  const label = isPaused ? "Play music" : "Pause music";
  playbackToggle.classList.toggle("is-paused", isPaused);
  playbackToggle.setAttribute("aria-label", label);
  playbackToggle.title = label;
}

playbackToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  if (activeIndex === -1) return;

  const selectedIndex = activeIndex;
  const audio = audioPlayers[selectedIndex];
  clearTimeout(pendingMusicTimer);
  pendingMusicTimer = null;

  if (isPaused) {
    const requestId = ++playbackRequestId;
    const playPromise = audio.play();
    isPaused = false;
    spinTarget = SETTINGS.spinSpeed;
    updatePlaybackToggle();
    if (playPromise) {
      playPromise.catch((error) => {
        if (requestId === playbackRequestId && selectedIndex === activeIndex) {
          isPaused = true;
          updatePlaybackToggle();
        }
        console.warn("Audio playback could not resume.", error);
      });
    }
    fadeAudio(audio, SETTINGS.musicVolume, SETTINGS.fadeInMs, false);
    return;
  }

  playbackRequestId += 1;
  cancelAnimationFrame(audio._fadeFrame);
  audio.pause();
  isPaused = true;
  updatePlaybackToggle();
});

/* ---------- 4b. Vinyl spinning (smoothly speeds up and slows down) ---------- */
let lastFrameTime = performance.now();
function spinLoop(now) {
  const seconds = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  if (!isPaused) {
    spinSpeed += (spinTarget - spinSpeed) * (1 - Math.exp(-seconds * SETTINGS.spinEase));
    if (Math.abs(spinSpeed) > 0.01) {
      spinAngle = (spinAngle + spinSpeed * seconds) % 360;
      disc.style.transform = `translate(-50%, -50%) rotate(${spinAngle}deg)`;
    }
  }
  requestAnimationFrame(spinLoop);
}
requestAnimationFrame(spinLoop);
