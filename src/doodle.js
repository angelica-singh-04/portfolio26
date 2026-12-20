// The drawing engine behind the doodle board on the about page.
// A drawing is a list of strokes, so it can be undone, redrawn at any size and
// saved sharply. Sizes are in page pixels: change them to make a tool thicker.

export const doodleTools = {
  pencil: { label: "pencil", size: 2.4, alpha: 0.9, grain: 0.62 },
  pen: { label: "pen", size: 3 },
  brush: { label: "brush", size: 15, thin: 2.5, alpha: 0.95 }, // thinner the faster it moves
  marker: { label: "marker", size: 17, alpha: 0.5, slanted: true },
  crayon: { label: "crayon", size: 10, grain: 0.42 },
  eraser: { label: "eraser", size: 26 },
};

// The canvas follows the theme: its colour here matches `--surface-fff` in styles.css.
const papers = {
  light: { color: "#ffffff", blend: "multiply" },
  dark: { color: "#1b1b1b", blend: "screen" },
};
const getPaper = () => papers[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];

// How a tool's colour mixes with what is under it.
export const getBlend = (tool) => (tool === "marker" ? getPaper().blend : "source-over");

const mix = (from, to, amount) => from + (to - from) * amount;
const GRAIN = 160;
const grains = new Map();

// A tile of the colour with tiny specks missing, like wax or graphite on canvas.
function grainPattern(context, color, density) {
  const key = `${color}-${density}`;
  if (!grains.has(key)) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = GRAIN;
    const tileContext = tile.getContext("2d");
    tileContext.fillStyle = color;
    tileContext.fillRect(0, 0, GRAIN, GRAIN);
    const image = tileContext.getImageData(0, 0, GRAIN, GRAIN);
    for (let i = 3; i < image.data.length; i += 4) {
      const roll = Math.random();
      image.data[i] = roll < density ? 255 : roll < density + 0.2 ? 110 : 12;
    }
    tileContext.putImageData(image, 0, 0);
    grains.set(key, tile);
  }
  return context.createPattern(grains.get(key), "repeat");
}

// Draws one stroke as its points arrive, rounding the corners between them.
export class Stroker {
  constructor(context, { tool, color }) {
    this.context = context;
    this.tool = doodleTools[tool];
    const paint = this.tool.grain ? grainPattern(context, color, this.tool.grain) : color;
    context.strokeStyle = paint;
    context.fillStyle = paint;
    context.lineCap = "round";
    context.lineJoin = "round";
    this.width = this.tool.thin ? this.tool.size * 0.45 : this.tool.size;
  }

  add(point) {
    if (!this.last) {
      this.last = this.middle = this.raw = point;
      if (this.tool.slanted) this.slab(point, { x: point.x + 0.1, y: point.y });
      else this.dot(point);
      return;
    }
    const last = this.last;
    // Following the hand slightly loosely irons out the jitter.
    const next = { x: mix(last.x, point.x, 0.7), y: mix(last.y, point.y, 0.7) };
    const from = this.width;
    if (this.tool.thin) {
      const { size, thin } = this.tool;
      const distance = Math.hypot(point.x - this.raw.x, point.y - this.raw.y);
      const speed = distance / Math.max(1, point.t - this.raw.t);
      const target = point.p === undefined
        ? mix(size, thin, Math.min(1, speed / 1.8))
        : mix(thin, size, point.p); // a stylus reports how hard it is pressed
      this.width = mix(from, target, 0.16);
    }
    const middle = { x: (last.x + next.x) / 2, y: (last.y + next.y) / 2 };
    this.curve(this.middle, last, middle, from, this.width);
    this.last = next;
    this.middle = middle;
    this.raw = point;
  }

  // The last bit, up to where the pointer was lifted.
  end() {
    if (!this.last || this.raw === this.middle) return;
    this.curve(this.middle, this.last, this.raw, this.width, this.tool.thin ?? this.width);
  }

  curve(from, bend, to, startWidth, endWidth) {
    const { context } = this;
    if (startWidth === endWidth && !this.tool.slanted) {
      context.lineWidth = startWidth;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.quadraticCurveTo(bend.x, bend.y, to.x, to.y);
      context.stroke();
      return;
    }
    const length = Math.hypot(bend.x - from.x, bend.y - from.y) + Math.hypot(to.x - bend.x, to.y - bend.y);
    const steps = Math.max(1, Math.ceil(length / 2));
    let previous = from;
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      const here = {
        x: mix(mix(from.x, bend.x, t), mix(bend.x, to.x, t), t),
        y: mix(mix(from.y, bend.y, t), mix(bend.y, to.y, t), t),
      };
      if (this.tool.slanted) this.slab(previous, here);
      else {
        context.lineWidth = mix(startWidth, endWidth, t);
        context.beginPath();
        context.moveTo(previous.x, previous.y);
        context.lineTo(here.x, here.y);
        context.stroke();
      }
      previous = here;
    }
  }

  dot({ x, y }) {
    this.context.beginPath();
    this.context.arc(x, y, this.width / 2, 0, Math.PI * 2);
    this.context.fill();
  }

  // A marker's flat, slanted tip swept from one place to the next.
  slab(a, b) {
    const { context } = this;
    const x = this.tool.size * 0.2;
    const y = this.tool.size * 0.42;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(a.x - x, a.y - y);
    context.lineTo(b.x - x, b.y - y);
    context.lineTo(b.x + x, b.y + y);
    context.lineTo(a.x + x, a.y + y);
    context.closePath();
    context.fill();
    context.stroke();
  }
}

// Lays the finished stroke from the top layer onto the drawing. See-through
// tools only build up where separate strokes cross, as real ones do.
export function settle(context, layer, tool) {
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = doodleTools[tool].alpha ?? 1;
  context.globalCompositeOperation = getBlend(tool);
  context.drawImage(layer, 0, 0);
  context.restore();
}

export function wipe(context) {
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.restore();
}

// Draws saved strokes again. `layerContext` is a spare canvas of the same size.
export function redraw(context, layerContext, strokes) {
  strokes.forEach((stroke) => {
    if (stroke.clear) return wipe(context);
    const erasing = stroke.tool === "eraser";
    const target = erasing ? context : layerContext;
    target.save();
    if (erasing) target.globalCompositeOperation = "destination-out";
    const stroker = new Stroker(target, stroke);
    stroke.points.forEach((point) => stroker.add(point));
    stroker.end();
    target.restore();
    if (!erasing) {
      settle(context, layerContext.canvas, stroke.tool);
      wipe(layerContext);
    }
  });
}

function makeContext(width, height, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  context.setTransform(scale, 0, 0, scale, 0, 0);
  return context;
}

// The doodle as a PNG on the canvas colour it was drawn on, twice the size it was drawn at.
export function toPicture(strokes, width, height) {
  const drawing = makeContext(width, height, 2);
  redraw(drawing, makeContext(width, height, 2), strokes);
  drawing.globalCompositeOperation = "destination-over";
  drawing.fillStyle = getPaper().color;
  drawing.fillRect(0, 0, width, height);
  return new Promise((resolve, reject) => {
    drawing.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no picture"))), "image/png");
  });
}
