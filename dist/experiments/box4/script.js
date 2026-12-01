// =========================================================
// PROMPT STUDIO — INTERACTIONS
// The functions below are kept small and descriptive so
// you can find and edit them without needing advanced code.
// =========================================================

const composer = document.getElementById("composer");
const promptInput = document.getElementById("promptInput");
const attachmentsArea = document.getElementById("attachments");
const addButton = document.getElementById("addButton");
const toolbarAddButton = document.getElementById("toolbarAddButton");
const fileInput = document.getElementById("fileInput");
const suggestionsWrap = document.getElementById("suggestionsWrap");
const attachmentsClip = document.getElementById("attachmentsClip");
const sendContent = document.getElementById("sendContent");
const enhanceButton = document.getElementById("enhanceButton");
const sendButton = document.getElementById("sendButton");
const sendIcon = document.getElementById("sendIcon");
const sendLabel = document.getElementById("sendLabel");
const statusMessage = document.getElementById("statusMessage");

const MAX_ATTACHMENTS = 8;

let attachments = [];
let selectedMode = "text";
let messageTimer = null;
let speechRecognition = null;
let dragCounter = 0;
let isSent = false;
let sendShownAsSent = false;

const EASE = "cubic-bezier(.22, 1, .36, 1)";
const MAX_PROMPT_HEIGHT = 220;

// Two reference thumbnails are included with the download.
const startingImages = [
  { name: "Golden flowing reference", url: "reference-01.jpg", isStarter: true },
  { name: "Golden geometric reference", url: "reference-02.jpg", isStarter: true }
];

// Small inline SVGs used for button state changes.
const icons = {
  arrow: '<path d="M12 19V5m-7 7 7-7 7 7"/>',
  spinner: '<circle cx="12" cy="12" r="8" stroke-dasharray="34 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>'
};

// Show a small temporary message at the bottom of the card.
function showMessage(message) {
  statusMessage.textContent = message;
  statusMessage.classList.add("visible");
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    statusMessage.classList.remove("visible");
  }, 2300);
}

// Small synthesized UI sounds. No audio files or sound toggle are needed.
let audioContext = null;
function playSound(type = "click") {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();

    const sounds = {
      click: [520, 0.045, "sine"],
      switch: [680, 0.075, "sine"],
      open: [740, 0.11, "triangle"],
      add: [820, 0.09, "sine"],
      remove: [390, 0.07, "sine"],
      success: [920, 0.16, "sine"]
    };
    const [frequency, duration, wave] = sounds[type] || sounds.click;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.015);
  } catch (error) {
    // Sound is optional; the component still works if audio is unavailable.
  }
}

// Keep the textarea height matched to its content, animating between heights.
// The card itself has height:auto, so it simply follows the content every frame.
let promptAnimation = null;
function resizePrompt(animate = true) {
  const startHeight = promptInput.getBoundingClientRect().height;
  if (promptAnimation) {
    promptAnimation.cancel();
    promptAnimation = null;
  }

  promptInput.style.height = "auto";
  const minHeight = parseFloat(getComputedStyle(promptInput).minHeight) || 0;
  const contentHeight = promptInput.scrollHeight;
  const endHeight = Math.min(Math.max(contentHeight, minHeight), MAX_PROMPT_HEIGHT);
  promptInput.style.overflowY = contentHeight > MAX_PROMPT_HEIGHT ? "auto" : "hidden";
  promptInput.style.height = endHeight + "px";

  if (!animate || Math.abs(startHeight - endHeight) < 1) return;

  const anim = promptInput.animate(
    [{ height: startHeight + "px" }, { height: endHeight + "px" }],
    { duration: 340, easing: EASE }
  );
  promptAnimation = anim;
  anim.onfinish = () => { if (promptAnimation === anim) promptAnimation = null; };

  // Stop the browser scrolling the text up while the box is still growing.
  const holdTop = () => {
    if (promptAnimation !== anim) return;
    if (promptInput.style.overflowY === "hidden") promptInput.scrollTop = 0;
    requestAnimationFrame(holdTop);
  };
  requestAnimationFrame(holdTop);
}

function hasContent() {
  return promptInput.value.trim().length > 0 || attachments.length > 0;
}

// Send is enabled when there is content. Once sent, the button stays enabled
// (it never looks disabled) but clicking it does nothing.
function updateSendButton() {
  sendButton.disabled = !isSent && !hasContent();
}

// Cross-fade the icon/label and fade the button to green (or back).
function renderSendState() {
  if (sendShownAsSent === isSent) return;
  sendShownAsSent = isSent;
  sendButton.classList.toggle("success", isSent);

  sendContent.getAnimations().forEach((a) => a.cancel());
  const out = sendContent.animate(
    [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-4px)" }],
    { duration: 110, easing: "ease-in" }
  );
  out.onfinish = () => {
    sendIcon.innerHTML = isSent ? icons.check : icons.arrow;
    sendLabel.textContent = isSent ? "Sent" : "Send";
    sendContent.animate(
      [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 240, easing: EASE }
    );
  };
}

// Add the two example images that appear in the supplied Figma screens.
function addStarterImages() {
  startingImages.forEach((image) => {
    attachments.push({ ...image, id: crypto.randomUUID(), type: "starter" });
  });
  renderAttachments(false);
  updateSendButton();
}

// ---------------------------------------------------------
// Attachments. Thumbnails are kept (not rebuilt) between renders:
// new ones fade in, removed ones fade out in place, the rest glide
// to their new spot (FLIP), and the row height animates smoothly.
// ---------------------------------------------------------
const thumbElements = new Map();
const attachmentsClipEl = attachmentsClip;

function createThumb(item) {
  const imageButton = document.createElement("button");
  imageButton.type = "button";
  imageButton.className = "attachment image-attachment";
  imageButton.setAttribute("aria-label", "Preview " + item.name);

  const image = document.createElement("img");
  image.src = item.url;
  image.alt = item.name;
  image.draggable = false;

  const removeButton = document.createElement("span");
  removeButton.className = "remove-attachment";
  removeButton.textContent = "×";
  removeButton.setAttribute("role", "button");
  removeButton.setAttribute("aria-label", "Remove " + item.name);
  removeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    removeAttachment(item.id);
  });

  imageButton.append(image, removeButton);
  imageButton.addEventListener("click", () => openPreview(item.url));

  // Allow users to reorder thumbnails by dragging them.
  imageButton.draggable = true;
  imageButton.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData("text/plain", item.id);
    event.dataTransfer.effectAllowed = "move";
  });
  imageButton.addEventListener("dragover", (event) => event.preventDefault());
  imageButton.addEventListener("drop", (event) => {
    event.preventDefault();
    moveAttachment(event.dataTransfer.getData("text/plain"), item.id);
  });
  return imageButton;
}

function nextStableSibling(el) {
  let next = el.nextElementSibling;
  while (next && next.classList.contains("is-leaving")) next = next.nextElementSibling;
  return next;
}

// Fade a removed thumbnail out where it is, without holding up the layout.
function leaveThumb(el) {
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = el;
  el.getAnimations().forEach((a) => a.cancel());
  el.classList.add("is-leaving");
  el.tabIndex = -1;
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    position: "absolute",
    left: offsetLeft + "px",
    top: offsetTop + "px",
    width: offsetWidth + "px",
    height: offsetHeight + "px",
    margin: "0"
  });
  const fade = el.animate(
    [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.8)" }],
    { duration: 260, easing: EASE, fill: "forwards" }
  );
  fade.onfinish = () => el.remove();
}

function renderAttachments(animate = true) {
  // FIRST: remember where everything is right now (including mid-animation).
  const firstRects = new Map();
  thumbElements.forEach((el, id) => firstRects.set(id, el.getBoundingClientRect()));
  const startHeight = attachmentsClipEl.getBoundingClientRect().height;
  attachmentsClipEl.getAnimations().forEach((a) => a.cancel());
  thumbElements.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

  // Removed items fade out; new items are created.
  const keepIds = new Set(attachments.map((a) => a.id));
  thumbElements.forEach((el, id) => {
    if (!keepIds.has(id)) {
      thumbElements.delete(id);
      leaveThumb(el);
    }
  });
  const entering = [];
  attachments.forEach((item) => {
    if (!thumbElements.has(item.id)) {
      const el = createThumb(item);
      thumbElements.set(item.id, el);
      entering.push(el);
    }
  });

  // Put the live thumbnails in order (only moves what is out of place).
  const ordered = attachments.map((item) => thumbElements.get(item.id));
  for (let i = ordered.length - 1; i >= 0; i--) {
    const ref = i === ordered.length - 1 ? addButton : ordered[i + 1];
    if (nextStableSibling(ordered[i]) !== ref) attachmentsArea.insertBefore(ordered[i], ref);
  }
  attachmentsArea.classList.toggle("is-empty", attachments.length === 0);

  const endHeight = attachmentsClipEl.getBoundingClientRect().height;
  if (!animate) return;

  // LAST + PLAY: glide survivors from their old spot to the new one.
  attachments.forEach((item) => {
    const first = firstRects.get(item.id);
    if (!first) return;
    const el = thumbElements.get(item.id);
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
      { duration: 480, easing: EASE }
    );
  });

  entering.forEach((el, i) => {
    el.animate(
      [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 420, delay: i * 45, easing: EASE, fill: "backwards" }
    );
  });

  if (Math.abs(startHeight - endHeight) > 1) {
    attachmentsClipEl.animate(
      [{ height: startHeight + "px" }, { height: endHeight + "px" }],
      { duration: 480, easing: EASE }
    );
  }
}

// Free a temporary image URL a moment later, once its thumbnail has faded out.
function releaseUrl(item) {
  if (item.type === "upload" && item.url.startsWith("blob:")) {
    setTimeout(() => URL.revokeObjectURL(item.url), 700);
  }
}

// Remove one attachment.
function removeAttachment(id) {
  const index = attachments.findIndex((item) => item.id === id);
  if (index === -1) return;
  const [removed] = attachments.splice(index, 1);
  releaseUrl(removed);
  renderAttachments();
  updateSendButton();
  playSound("remove");
}

// Move an attachment to another position.
function moveAttachment(fromId, toId) {
  const fromIndex = attachments.findIndex((item) => item.id === fromId);
  const toIndex = attachments.findIndex((item) => item.id === toId);
  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;
  const [movedItem] = attachments.splice(fromIndex, 1);
  attachments.splice(toIndex, 0, movedItem);
  renderAttachments();
  playSound("click");
}

// Open the image preview overlay (waits for the image so the card doesn't pop).
async function openPreview(url) {
  playSound("click");
  const modal = document.getElementById("previewModal");
  const previewImage = document.getElementById("previewImage");
  previewImage.src = url;
  try { await previewImage.decode(); } catch (error) { /* show it anyway */ }
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

// Close the image preview overlay.
function closePreview() {
  const modal = document.getElementById("previewModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    if (!modal.classList.contains("open")) {
      document.getElementById("previewImage").src = "";
    }
  }, 450);
}

// Open the native file picker.
function openFilePicker() {
  playSound("click");
  if (attachments.length >= MAX_ATTACHMENTS) {
    showMessage("You can attach up to 8 images.");
    return;
  }
  fileInput.click();
}

// Read selected images and add them to the attachment list.
function addFiles(fileList) {
  const imageFiles = Array.from(fileList).filter((file) => file.type.startsWith("image/"));
  const availableSlots = MAX_ATTACHMENTS - attachments.length;
  const filesToAdd = imageFiles.slice(0, availableSlots);

  filesToAdd.forEach((file) => {
    attachments.push({
      id: crypto.randomUUID(),
      name: file.name,
      url: URL.createObjectURL(file),
      type: "upload"
    });
  });

  if (filesToAdd.length > 0) {
    renderAttachments();
    updateSendButton();
    playSound("add");
    showMessage(filesToAdd.length + " image" + (filesToAdd.length === 1 ? "" : "s") + " added");
  }

  if (imageFiles.length === 0) {
    showMessage("Please choose an image file.");
  } else if (imageFiles.length > availableSlots) {
    showMessage("Only 8 attachments can be added.");
  }
  fileInput.value = "";
}

// Switch between Image and Text modes.
function setMode(mode, shouldPlaySound = true) {
  selectedMode = mode;

  document.querySelectorAll(".mode-button").forEach((button) => {
    const isActive = button.dataset.mode === mode;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const indicator = document.getElementById("modeIndicator");
  indicator.style.transform = mode === "text" ? "translateX(100%)" : "translateX(0)";

  if (shouldPlaySound) playSound("switch");
}

// Open or close the suggestion chips (the row animates open via CSS).
function setSuggestions(open) {
  suggestionsWrap.classList.toggle("open", open);
  suggestionsWrap.inert = !open;
  composer.classList.toggle("suggestions-open", open);
  enhanceButton.setAttribute("aria-expanded", String(open));
}

function toggleSuggestions() {
  const isOpening = !suggestionsWrap.classList.contains("open");
  setSuggestions(isOpening);
  playSound(isOpening ? "open" : "click");
}

// Add the selected suggestion to the prompt.
function addSuggestion(text) {
  const currentText = promptInput.value.trim();
  if (currentText.toLowerCase().includes(text.toLowerCase())) {
    showMessage("That suggestion is already included.");
    return;
  }

  promptInput.value = currentText ? currentText + " " + text : text;
  resizePrompt();
  updateSendButton();
  promptInput.focus();
  playSound("add");
}

// Clear the prompt and attachments.
function clearComposer() {
  promptInput.value = "";
  attachments.forEach(releaseUrl);
  attachments = [];
  renderAttachments();
  isSent = false;
  renderSendState();
  updateSendButton();
  resizePrompt();
  setSuggestions(false);
  playSound("remove");
}

// Demo send: switch to the green Sent state. The button stays enabled, and
// clicking it again does nothing.
function sendPrompt() {
  if (isSent || !hasContent()) return;
  isSent = true;
  renderSendState();
  updateSendButton();
  playSound("success");
}

// Try browser speech recognition for voice input.
function startVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showMessage("Voice input is not supported in this browser.");
    return;
  }

  if (speechRecognition) {
    speechRecognition.stop();
    return;
  }

  speechRecognition = new SpeechRecognition();
  speechRecognition.lang = "en-IN";
  speechRecognition.interimResults = false;
  speechRecognition.continuous = false;

  showMessage("Listening… speak now.");
  speechRecognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;
    promptInput.value = (promptInput.value.trim() + " " + spokenText).trim();
    resizePrompt();
    updateSendButton();
    };
  speechRecognition.onerror = () => showMessage("Voice input could not be captured.");
  speechRecognition.onend = () => {
    speechRecognition = null;
    showMessage("Voice input stopped.");
  };

  speechRecognition.start();
}

// Button and input events.
addButton.addEventListener("click", openFilePicker);
toolbarAddButton.addEventListener("click", openFilePicker);
fileInput.addEventListener("change", (event) => addFiles(event.target.files));

document.getElementById("clearButton").addEventListener("click", clearComposer);
// The close icon is intentionally visually present but has no response.

enhanceButton.addEventListener("click", toggleSuggestions);
document.querySelectorAll(".suggestion-chip").forEach((button) => {
  button.addEventListener("click", () => addSuggestion(button.dataset.suggestion));
});

document.querySelectorAll(".mode-button").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

sendButton.addEventListener("click", sendPrompt);

promptInput.addEventListener("input", () => {
  resizePrompt();
  updateSendButton();
});

promptInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") sendPrompt();
});

document.getElementById("previewClose").addEventListener("click", closePreview);
document.getElementById("previewBackdrop").addEventListener("click", closePreview);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePreview();
});

// Allow files to be dropped anywhere over the composer.
const dragHasFiles = (event) => Array.from(event.dataTransfer?.types || []).includes("Files");
composer.addEventListener("dragenter", (event) => {
  event.preventDefault();
  if (!dragHasFiles(event)) return;
  dragCounter += 1;
  composer.classList.add("is-dragging");
});
composer.addEventListener("dragover", (event) => event.preventDefault());
composer.addEventListener("dragleave", (event) => {
  event.preventDefault();
  if (!dragHasFiles(event)) return;
  dragCounter -= 1;
  if (dragCounter <= 0) {
    dragCounter = 0;
    composer.classList.remove("is-dragging");
  }
});
composer.addEventListener("drop", (event) => {
  event.preventDefault();
  dragCounter = 0;
  composer.classList.remove("is-dragging");
  if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
});

// Keep the component's selected mode and indicator aligned after resizing.
window.addEventListener("resize", () => {
  setMode(selectedMode, false);
});

// Start the component in the same state as the supplied default design.
addStarterImages();
promptInput.value = "";
resizePrompt(false);
updateSendButton();
