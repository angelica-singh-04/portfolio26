import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowClockwise, ArrowCounterClockwise, ArrowUp } from "@phosphor-icons/react";
import { doodleTools, getBlend, redraw, settle, Stroker, toPicture, wipe } from "../doodle.js";

const COLORS = [
  { name: "orange", value: "#FF7037" },
  { name: "pink", value: "#F26FA8" },
  { name: "green", value: "#35A46B" },
];
// The rainbow swatch opens a small picker: these colours, plus a hue slider for any other.
const MORE_COLORS = [
  "#E5484D", "#FF7037", "#F5A524", "#F2C94C", "#35A46B",
  "#2BB0A6", "#3B82F6", "#6E56CF", "#F26FA8", "#222222",
];
function hueToHex(hue, saturation = 0.78, lightness = 0.58) {
  const k = (n) => (n + hue / 30) % 12;
  const a = saturation * Math.min(lightness, 1 - lightness);
  const channel = (n) => lightness - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return `#${[0, 8, 4].map((n) => Math.round(channel(n) * 255).toString(16).padStart(2, "0")).join("")}`;
}
const KEEP_EVERY = 10; // strokes between saved copies, so undo never redraws much
const TRAY = 84; // the tools step aside when a stroke comes this close to the bottom

// Each tool stands on the bottom edge; `tip` takes the chosen colour.
const DRAWINGS = {
  pencil: (
    <>
      <path d="M8 34 16 6l8 28v76H8Z" />
      <path className="tip" d="M13.1 16 16 6l2.9 10c-2 1-3.8 1-5.8 0Z" />
      <path d="M8 34c2.6 2.4 5.3 2.4 8 0 2.7 2.4 5.4 2.4 8 0M13 36v74M19 36v74" />
    </>
  ),
  pen: (
    <>
      <path className="tip" d="M14.6 6h2.8v9h-2.8Z" />
      <path d="M13 14h6l1.5 11h-9ZM11.5 25h9l3.5 11v74H8V36ZM8 42h16" />
      <path className="tip" d="M8 48h16v6H8Z" />
    </>
  ),
  brush: (
    <>
      <path className="tip" d="M16 4c1 8 7 15 6.5 25-.2 3-1.5 5-2.5 7h-8c-1-2-2.3-4-2.5-7C9 19 15 12 16 4Z" />
      <path d="M11 36h10l2 18H9ZM10.4 42h11.2M9.7 48h12.6M10 54h12l-1.5 56h-9Z" />
    </>
  ),
  marker: (
    <>
      <path className="tip" d="M11 18 21 9v15H11Z" />
      <path d="M9 24h14v10H9ZM9 34h14l4 8v68H5V42ZM5 48h22" />
      <path className="tip" d="M5 56h22v10H5Z" />
    </>
  ),
  crayon: (
    <>
      <path className="tip" d="M12.5 13c0-3 7-3 7 0L22 32H10Z" />
      <path className="tip" d="M6 32h20v8H6Z" />
      <path d="M6 40h20v70H6Z" />
      <path d="M6 47c3.3-3 6.7 3 10 0s6.7 3 10 0M6 52c3.3-3 6.7 3 10 0s6.7 3 10 0" />
    </>
  ),
  eraser: (
    <>
      <path className="rubber" d="M5 22c0-6 3-9 8-9h6c5 0 8 3 8 9v16H5Z" />
      <path d="M5 38h22v72H5ZM5 44h22M5 50h22M5 64h22" />
    </>
  ),
};

function Tip({ children }) {
  return <span className="about-tool-tooltip doodle-tooltip" aria-hidden="true">{children}</span>;
}

export default function DoodleBoard() {
  const [tool, setTool] = useState("pencil");
  const [color, setColor] = useState(COLORS[0].value);
  const [custom, setCustom] = useState(null);
  const [isPickerOpen, setPickerOpen] = useState(false);
  const [hue, setHue] = useState(18);
  const pickerRef = useRef(null);
  // The picker closes on a click outside it or on Escape.
  useEffect(() => {
    if (!isPickerOpen) return undefined;
    const onPointer = (event) => { if (!pickerRef.current?.contains(event.target)) setPickerOpen(false); };
    const onKey = (event) => { if (event.key === "Escape") setPickerOpen(false); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isPickerOpen]);
  const [counts, setCounts] = useState({ undo: 0, redo: 0, isEmpty: true });
  const [isDucking, setIsDucking] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const boardRef = useRef(null);
  const paperRef = useRef(null);
  const artRef = useRef(null);
  const baseRef = useRef(null); // finished strokes
  const liveRef = useRef(null); // the stroke being drawn
  const cursorRef = useRef(null);
  const lastToolRef = useRef("pencil"); // what to go back to after the eraser
  const strokesRef = useRef([]);
  const undoneRef = useRef([]);
  const copiesRef = useRef([]); // [{ count, canvas }]
  const drawingRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const timerRef = useRef(null);

  const contexts = () => [baseRef.current.getContext("2d"), liveRef.current.getContext("2d")];

  function refreshCounts() {
    const strokes = strokesRef.current;
    // Only rubbing out is still an empty page.
    const start = strokes.map((stroke) => Boolean(stroke.clear)).lastIndexOf(true) + 1;
    setCounts({
      undo: strokes.length,
      redo: undoneRef.current.length,
      isEmpty: !strokes.slice(start).some((stroke) => stroke.tool !== "eraser"),
    });
  }

  const repaint = useCallback(() => {
    const [base, live] = contexts();
    const strokes = strokesRef.current;
    copiesRef.current = copiesRef.current.filter((copy) => copy.count <= strokes.length);
    const copy = copiesRef.current.at(-1);
    wipe(base);
    wipe(live);
    if (copy) {
      base.save();
      base.setTransform(1, 0, 0, 1, 0, 0);
      base.drawImage(copy.canvas, 0, 0);
      base.restore();
    }
    redraw(base, live, strokes.slice(copy?.count ?? 0));
  }, []);

  function remember(stroke) {
    const strokes = strokesRef.current;
    strokes.push(stroke);
    undoneRef.current = [];
    if (strokes.length % KEEP_EVERY === 0) {
      const canvas = document.createElement("canvas");
      canvas.width = baseRef.current.width;
      canvas.height = baseRef.current.height;
      canvas.getContext("2d").drawImage(baseRef.current, 0, 0);
      copiesRef.current.push({ count: strokes.length, canvas });
      if (copiesRef.current.length > 6) copiesRef.current.shift();
    }
    refreshCounts();
  }

  function moveCursor(event) {
    if (event.pointerType === "touch") return;
    const bounds = paperRef.current.getBoundingClientRect();
    cursorRef.current.style.translate = `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`;
  }

  function addPoint(event) {
    const { bounds, stroke, stroker } = drawingRef.current;
    const zoom = sizeRef.current.width / bounds.width;
    const point = {
      x: (event.clientX - bounds.left) * zoom,
      y: (event.clientY - bounds.top) * zoom,
      t: event.timeStamp,
      p: event.pointerType === "pen" ? event.pressure : undefined,
    };
    stroke.points.push(point);
    stroker.add(point);
    if (event.clientY > bounds.bottom - TRAY) setIsDucking(true);
  }

  function startStroke(event) {
    if (drawingRef.current || event.button !== 0 || status === "sending") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const [base, live] = contexts();
    const erasing = tool === "eraser";
    const context = erasing ? base : live;
    context.save();
    if (erasing) context.globalCompositeOperation = "destination-out";
    liveRef.current.style.opacity = doodleTools[tool].alpha ?? 1;
    liveRef.current.style.mixBlendMode = getBlend(tool).replace("source-over", "normal");
    const stroke = { tool, color, points: [] };
    drawingRef.current = {
      id: event.pointerId,
      bounds: event.currentTarget.getBoundingClientRect(),
      context,
      stroke,
      stroker: new Stroker(context, stroke),
    };
    addPoint(event);
    if (status !== "idle") {
      window.clearTimeout(timerRef.current);
      setStatus("idle");
    }
    if (!erasing) setCounts((now) => ({ ...now, isEmpty: false }));
  }

  function continueStroke(event) {
    moveCursor(event);
    if (drawingRef.current?.id !== event.pointerId) return;
    // Fast movements arrive as several points at once; using them all keeps curves round.
    const points = event.nativeEvent.getCoalescedEvents?.() ?? [];
    (points.length ? points : [event.nativeEvent]).forEach(addPoint);
  }

  function finishStroke(event) {
    const drawing = drawingRef.current;
    if (!drawing || (event && drawing.id !== event.pointerId)) return;
    drawingRef.current = null;
    drawing.stroker.end();
    drawing.context.restore();
    if (drawing.stroke.tool !== "eraser") {
      const [base, live] = contexts();
      settle(base, live.canvas, drawing.stroke.tool);
      wipe(live);
    }
    setIsDucking(false);
    remember(drawing.stroke);
  }

  // Match the canvases to the screen's real pixels, and redraw when that changes.
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth, clientHeight } = artRef.current;
      if (!clientWidth) return;
      const isUntouched =
        !drawingRef.current && strokesRef.current.length + undoneRef.current.length === 0;
      // The drawing keeps the width it was started at, and is scaled to fit.
      const width = isUntouched ? clientWidth : sizeRef.current.width;
      const zoom = clientWidth / width;
      const scale = zoom * Math.min(2, window.devicePixelRatio || 1);
      const pixelWidth = Math.round(width * scale);
      const pixelHeight = Math.round((clientHeight / zoom) * scale);
      if (baseRef.current.width === pixelWidth && baseRef.current.height === pixelHeight) return;
      finishStroke();
      sizeRef.current = { width, height: clientHeight / zoom };
      contexts().forEach((context) => {
        context.canvas.width = pixelWidth;
        context.canvas.height = pixelHeight;
        context.setTransform(scale, 0, 0, scale, 0, 0);
      });
      copiesRef.current = [];
      repaint();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(artRef.current);
    window.addEventListener("resize", fit); // zooming changes the pixels, not the size
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [repaint]);

  // Overlapping marker strokes mix differently on the light and dark canvas.
  useEffect(() => {
    const observer = new MutationObserver(() => {
      copiesRef.current = [];
      repaint();
    });
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [repaint]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function undo() {
    if (drawingRef.current || status === "sending" || !strokesRef.current.length) return;
    undoneRef.current.push(strokesRef.current.pop());
    repaint();
    refreshCounts();
  }

  function redo() {
    if (drawingRef.current || status === "sending" || !undoneRef.current.length) return;
    const stroke = undoneRef.current.pop();
    strokesRef.current.push(stroke);
    redraw(...contexts(), [stroke]);
    refreshCounts();
  }

  // Lets the old drawing leave while the page underneath is already blank.
  function liftOff(frames, options) {
    const ghost = document.createElement("canvas");
    ghost.width = baseRef.current.width;
    ghost.height = baseRef.current.height;
    ghost.className = "doodle-canvas";
    ghost.getContext("2d").drawImage(baseRef.current, 0, 0);
    artRef.current.append(ghost);
    const animation = ghost.animate(frames, { fill: "forwards", ...options });
    animation.onfinish = () => ghost.remove();
    contexts().forEach(wipe);
  }

  function clearAll() {
    if (drawingRef.current || status === "sending" || counts.isEmpty) return;
    liftOff([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out" });
    remember({ clear: true }); // so that it can be undone
  }

  // Ctrl/Cmd+Z while the pointer is over the board, or something in it is selected.
  const shortcutRef = useRef(null);
  shortcutRef.current = (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    if (!boardRef.current.matches(":hover, :focus-within")) return;
    const key = event.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    event.preventDefault();
    if (key === "y" || event.shiftKey) redo();
    else undo();
  };
  useEffect(() => {
    const onKeyDown = (event) => shortcutRef.current(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function send() {
    if (counts.isEmpty || status === "sending") return;
    window.clearTimeout(timerRef.current);
    setStatus("sending");
    try {
      const { width, height } = sizeRef.current;
      const picture = await toPicture(strokesRef.current, width, height);
      const response = await fetch("/api/doodle", {
        method: "POST",
        headers: { "Content-Type": "image/png" },
        body: picture,
        signal: AbortSignal.timeout(15000),
      });
      if (!(await response.json()).ok) throw new Error("not sent");
    } catch {
      if (!baseRef.current) return; // left the page meanwhile
      setStatus("failed"); // the doodle stays, to try again
      return;
    }
    if (!baseRef.current) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    liftOff(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: isStill ? "none" : "translateY(-70px) scale(.9) rotate(-2deg)" },
      ],
      { duration: 700, easing: "cubic-bezier(.5, 0, .2, 1)" }
    );
    strokesRef.current = [];
    undoneRef.current = [];
    copiesRef.current = [];
    refreshCounts();
    setStatus("sent");
    timerRef.current = window.setTimeout(() => setStatus("idle"), 4500);
  }

  function pickTool(name) {
    if (name !== "eraser") lastToolRef.current = name;
    setTool(name);
  }

  function pickColor(value) {
    setColor(value);
    if (tool === "eraser") setTool(lastToolRef.current);
  }

  function pickCustom(value) {
    setCustom(value);
    pickColor(value);
  }

  const isCustom = custom !== null && color === custom;
  const actions = [
    { label: "undo", icon: ArrowCounterClockwise, run: undo, isOff: !counts.undo },
    { label: "redo", icon: ArrowClockwise, run: redo, isOff: !counts.redo },
    { label: "all clear", text: "AC", run: clearAll, isOff: counts.isEmpty },
  ];

  return (
    <div className="doodle" ref={boardRef} style={{ "--ink": color }}>
      <div
        className={`doodle-paper${isDucking ? " is-ducking" : ""}`}
        ref={paperRef}
        style={{ "--cursor": `${doodleTools[tool].size}px` }}
      >
        <p className={`doodle-thanks${status === "sent" ? " is-shown" : ""}`} role="status">
          {status === "sent" && "thank you! it's on its way to me :)"}
        </p>
        <div
          className="doodle-art"
          ref={artRef}
          role="img"
          aria-label="Drawing area. Draw with a mouse, finger or stylus."
          onPointerDown={startStroke}
          onPointerMove={continueStroke}
          onPointerEnter={moveCursor}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onLostPointerCapture={finishStroke}
          onClick={(event) => event.stopPropagation()} // no click sound after every stroke
        >
          <canvas className="doodle-canvas" ref={baseRef} />
          <canvas className="doodle-canvas" ref={liveRef} />
        </div>
        <span className={`doodle-cursor is-${tool}`} ref={cursorRef} aria-hidden="true" />

        <div className="doodle-actions">
          {actions.map(({ label, icon: Icon, text, run, isOff }) => (
            <span className="doodle-action" key={label}>
              {/* aria-disabled keeps the keyboard here when the last step is undone */}
              <button type="button" aria-label={label} aria-disabled={isOff} onClick={run}>
                {Icon ? <Icon size={17} /> : text}
              </button>
              <Tip>{label}</Tip>
            </span>
          ))}
        </div>

        <div className="doodle-tools" role="group" aria-label="Drawing tools">
          {Object.entries(doodleTools).map(([name, { label }]) => (
            <span className="doodle-tool" key={name}>
              <button type="button" aria-label={label} aria-pressed={tool === name} onClick={() => pickTool(name)}>
                <svg viewBox="0 0 32 110" aria-hidden="true">{DRAWINGS[name]}</svg>
              </button>
              <Tip>{label}</Tip>
            </span>
          ))}
        </div>

        <div className="doodle-colors" role="group" aria-label="Colours">
          {COLORS.map(({ name, value }) => (
            <button
              type="button"
              className="doodle-color"
              key={name}
              aria-label={name}
              aria-pressed={color === value && !isCustom}
              style={{ "--swatch": value }}
              onClick={() => pickColor(value)}
            />
          ))}
          <div className="doodle-picker-anchor" ref={pickerRef}>
            <button
              type="button"
              className={`doodle-color doodle-color-any${isCustom ? " is-picked" : ""}`}
              style={{ "--swatch": custom ?? "#ffffff" }}
              aria-label="more colours"
              aria-expanded={isPickerOpen}
              onClick={() => setPickerOpen((open) => !open)}
            />
            {isPickerOpen && (
              <div className="doodle-picker" role="dialog" aria-label="Pick a colour">
                <div className="doodle-picker-grid">
                  {MORE_COLORS.map((value) => (
                    <button
                      type="button"
                      key={value}
                      className="doodle-picker-swatch"
                      style={{ "--swatch": value }}
                      aria-label={value}
                      aria-pressed={color === value}
                      onClick={() => {
                        pickCustom(value);
                        setPickerOpen(false);
                      }}
                    />
                  ))}
                </div>
                <label className="doodle-picker-hue" style={{ "--thumb": hueToHex(hue) }}>
                  <span className="visually-hidden">any colour</span>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={hue}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      setHue(next);
                      pickCustom(hueToHex(next));
                    }}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className={`doodle-send${counts.isEmpty ? " is-hidden" : ""}`}
          aria-disabled={status === "sending"}
          aria-label={status === "sending" ? "Sending doodle" : "Send doodle"}
          onClick={send}
        >
          <ArrowUp size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <div className={`doodle-note${status === "failed" ? " is-shown" : ""}`} aria-live="polite">
        <p>{status === "failed" && "that didn't go through. your doodle is still here, try sending it again"}</p>
      </div>
    </div>
  );
}
