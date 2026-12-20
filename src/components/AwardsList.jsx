import { useCallback, useEffect, useRef, useState } from "react";

const CARD = { width: 252, height: 184 }; // same size in styles.css
const PICTURE = { width: 240, height: 172 };
const FRAME = 5; // the band around the picture
const GAP = 28; // between the cursor and the picture
const EDGE = 12; // the preview keeps this far from the window's edges
const FOLLOW_MS = 38; // how softly the picture trails the cursor
const DISSOLVE_MS = 260;
const PIXEL = 1;

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (value, low, high) => Math.max(low, Math.min(value, Math.max(low, high)));

// These small canvases are redrawn every frame; keeping them off the graphics card
// avoids a hitch while it sets them up.
const pen = (canvas) => canvas.getContext("2d", { willReadFrequently: true });

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// When each pixel turns: soft patches with some grain, so it breaks up unevenly.
function makeTurnOrder(columns, rows) {
  const size = 24 / PIXEL; // patches of about 24px
  const across = Math.ceil(columns / size) + 2;
  const points = Array.from({ length: across * (Math.ceil(rows / size) + 2) }, Math.random);
  const smooth = (t) => t * t * (3 - 2 * t);
  const order = new Float32Array(columns * rows);
  let low = 1;
  let high = 0;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const left = Math.floor(x / size);
      const top = Math.floor(y / size);
      const u = smooth(x / size - left);
      const v = smooth(y / size - top);
      const at = (dx, dy) => points[(top + dy) * across + left + dx];
      const patch = (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
      const value = patch * 0.75 + Math.random() * 0.25;
      order[y * columns + x] = value;
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  }
  return order.map((value) => (value - low) / (high - low));
}

// The picture, cropped to fill the card and shrunk once, with care, to exactly the
// screen pixels it covers. Shrinking it while drawing would make it soft.
async function makeSharp(image, width, height) {
  await image.decode();
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = width / scale;
  const h = height / scale;
  const x = (image.naturalWidth - w) / 2;
  const y = (image.naturalHeight - h) / 2;
  const canvas = makeCanvas(width, height);
  const context = pen(canvas);
  try {
    const bitmap = await createImageBitmap(image, x, y, w, h, {
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: "high",
    });
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
  } catch {
    context.imageSmoothingQuality = "high";
    context.drawImage(image, x, y, w, h, 0, 0, width, height);
  }
  return canvas;
}

// Moves a length to the nearest whole screen pixel; in between, the picture would blur.
const snap = (value) => {
  const ratio = window.devicePixelRatio || 1;
  return Math.round(value * ratio) / ratio;
};

// The canvas has one pixel for every screen pixel.
const screenSize = () => {
  const ratio = window.devicePixelRatio || 1;
  return { ratio, width: Math.round(PICTURE.width * ratio), height: Math.round(PICTURE.height * ratio) };
};

// Breaks the picture on the canvas into small pixels that settle into the next one.
// Returns a function that stops it.
function dissolveTo(canvas, after) {
  const { width, height } = canvas;
  const context = pen(canvas);
  const before = makeCanvas(width, height); // whatever shows now, even mid-change
  pen(before).drawImage(canvas, 0, 0);

  const columns = Math.ceil(PICTURE.width / PIXEL);
  const rows = Math.ceil(PICTURE.height / PIXEL);
  const order = makeTurnOrder(columns, rows);
  const mask = makeCanvas(columns, rows);
  const specks = makeCanvas(columns, rows);
  const maskData = new ImageData(columns, rows);
  const speckData = new ImageData(columns, rows);
  speckData.data.fill(200);
  const isSpeck = Array.from(order, () => Math.random() < 0.16);
  const layer = makeCanvas(width, height);
  const layerContext = pen(layer);
  const cell = (width / PICTURE.width) * PIXEL;
  const band = 0.45; // how long a pixel takes to fade over
  const start = performance.now();
  let frame = 0;

  function draw(now) {
    const time = clamp((now - start) / DISSOLVE_MS, 0, 1);
    const progress = time * (2 - time) * (1 + band); // quick start, soft landing
    for (let i = 0; i < order.length; i += 1) {
      const age = progress - order[i];
      const part = clamp(age / band, 0, 1);
      maskData.data[i * 4 + 3] = 255 * part;
      speckData.data[i * 4 + 3] = isSpeck[i] ? 420 * part * (1 - part) : 0; // fades in and out
    }
    pen(mask).putImageData(maskData, 0, 0);
    pen(specks).putImageData(speckData, 0, 0);

    layerContext.globalCompositeOperation = "copy";
    layerContext.imageSmoothingEnabled = false;
    layerContext.drawImage(mask, 0, 0, columns * cell, rows * cell);
    layerContext.globalCompositeOperation = "source-in";
    layerContext.drawImage(after, 0, 0);

    context.clearRect(0, 0, width, height);
    context.drawImage(before, 0, 0);
    context.drawImage(layer, 0, 0);
    if (time < 1) {
      context.imageSmoothingEnabled = false;
      context.drawImage(specks, 0, 0, columns * cell, rows * cell);
      frame = requestAnimationFrame(draw);
    } else {
      context.drawImage(after, 0, 0);
    }
  }
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

// Awards with a highlight that glides between rows and a picture that trails the cursor.
export default function AwardsList({ awards }) {
  const [active, setActive] = useState(null);
  const [highlight, setHighlight] = useState(null);
  const wrapRef = useRef(null);
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const pictures = useRef({ images: [], sharp: new Map() });
  const shown = useRef(null); // the award on the canvas
  const stopDissolve = useRef(() => {});
  const motion = useRef({ x: 0, y: 0, toX: 0, toY: 0, frame: 0, last: 0 });

  useEffect(() => {
    const images = awards.map(({ image }) => {
      const picture = new Image();
      picture.src = image;
      return picture;
    });
    pictures.current = { images, sharp: new Map() };
    images.forEach((_, index) => getSharp(index).catch(() => {})); // ready before the first hover
    const moving = motion.current;
    return () => {
      stopDissolve.current();
      cancelAnimationFrame(moving.frame);
    };
  }, [awards]);

  // Made once for each picture and screen scale (which changes with the browser's zoom).
  function getSharp(index) {
    const { images, sharp } = pictures.current;
    const { width, height } = screenSize();
    const key = `${index}-${width}`;
    if (!sharp.has(key)) {
      const making = makeSharp(images[index], width, height);
      making.then((canvas) => { making.canvas = canvas; }, () => sharp.delete(key));
      sharp.set(key, making);
    }
    return sharp.get(key);
  }

  const place = () => {
    const { x, y } = motion.current;
    if (cardRef.current) cardRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  // Right of the cursor, or left of it near the window's edge.
  function aimAt(clientX, clientY, isJump) {
    const viewWidth = document.documentElement.clientWidth;
    const move = motion.current;
    let left = clientX + GAP;
    if (left + CARD.width + EDGE > viewWidth) left = clientX - GAP - CARD.width;
    left = clamp(left, EDGE, viewWidth - CARD.width - EDGE);
    const top = clamp(clientY - CARD.height / 2, EDGE, window.innerHeight - CARD.height - EDGE);
    move.toX = snap(left);
    move.toY = snap(top);

    if (isJump || prefersStill()) {
      cancelAnimationFrame(move.frame);
      move.frame = 0;
      move.x = move.toX;
      move.y = move.toY;
      place();
      return;
    }
    if (move.frame) return;
    move.last = performance.now();
    const follow = (now) => {
      const part = 1 - Math.exp(-Math.max(0, now - move.last) / FOLLOW_MS);
      move.last = now;
      move.x += (move.toX - move.x) * part;
      move.y += (move.toY - move.y) * part;
      const isThere = Math.abs(move.toX - move.x) + Math.abs(move.toY - move.y) < 0.2;
      if (isThere) {
        move.x = move.toX;
        move.y = move.toY;
      }
      place();
      move.frame = isThere ? 0 : requestAnimationFrame(follow);
    };
    move.frame = requestAnimationFrame(follow);
  }

  function showPicture(index, isFirst) {
    if (shown.current === index && !isFirst) return;
    shown.current = index;
    const draw = (picture) => {
      const canvas = canvasRef.current;
      if (shown.current !== index || !canvas) return;
      stopDissolve.current();
      if (isFirst || prefersStill()) {
        const context = pen(canvas);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(picture, 0, 0);
      } else {
        stopDissolve.current = dissolveTo(canvas, picture);
      }
    };
    const picture = getSharp(index);
    if (picture.canvas) draw(picture.canvas);
    else picture.then(draw, () => {});
  }

  function show(index, row, clientX, clientY) {
    const isFirst = active === null;
    if (isFirst) {
      const { ratio, width, height } = screenSize();
      const canvas = canvasRef.current;
      canvas.width = width;
      canvas.height = height;
      canvas.parentElement.style.padding = `${snap(FRAME)}px`;
      canvas.style.width = `${width / ratio}px`;
      canvas.style.height = `${height / ratio}px`;
    }
    showPicture(index, isFirst);
    aimAt(clientX, clientY, isFirst);
    setHighlight({ top: row.offsetTop, height: row.offsetHeight, isJump: isFirst });
    setActive(index);
  }

  const hide = useCallback(() => setActive(null), []);

  useEffect(() => {
    if (active === null) return undefined;
    // On touch screens a tap elsewhere or a scroll puts the picture away.
    const onPointerDown = (event) => { if (!wrapRef.current.contains(event.target)) hide(); };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", hide);
    };
  }, [active, hide]);

  return (
    <div className={`awards${active === null ? "" : " is-active"}`} ref={wrapRef}>
      <span
        className={`row-highlight${highlight?.isJump ? " is-jump" : ""}`}
        style={highlight ? { height: highlight.height, transform: `translateY(${highlight.top}px)` } : undefined}
        aria-hidden="true"
      />
      <ul
        className="awards-list"
        onPointerLeave={(event) => { if (event.pointerType !== "touch") hide(); }}
      >
        {awards.map(({ achievement, by, title, date, imageAlt }, index) => (
          <li key={title}>
            <button
              type="button"
              className="awards-row"
              onPointerMove={(event) => {
                if (event.pointerType === "touch") return;
                if (active === index) aimAt(event.clientX, event.clientY, false);
                else show(index, event.currentTarget, event.clientX, event.clientY);
              }}
              onFocus={(event) => {
                if (!event.currentTarget.matches(":focus-visible")) return;
                const box = event.currentTarget.getBoundingClientRect();
                show(index, event.currentTarget, box.right, box.top + box.height / 2);
              }}
              onBlur={hide}
              onClick={(event) => {
                // Taps; a mouse has already opened the picture by pointing at the row.
                if (active !== index && event.detail) {
                  const box = event.currentTarget.getBoundingClientRect();
                  show(index, event.currentTarget, box.right, box.top - CARD.height / 2 - 8);
                }
              }}
            >
              <span className="awards-text">
                <strong>{achievement}</strong>
                <i aria-hidden="true">·</i>
                {by}
                <i aria-hidden="true">·</i>
                <span className="awards-title">{title}</span>
              </span>
              <span className="awards-line" aria-hidden="true" />
              <span className="awards-date">{date}</span>
              <span className="visually-hidden">Picture: {imageAlt}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="awards-card" ref={cardRef} aria-hidden="true">
        <div className="awards-card-frame">
          <canvas ref={canvasRef} width={PICTURE.width} height={PICTURE.height} />
        </div>
      </div>
    </div>
  );
}
