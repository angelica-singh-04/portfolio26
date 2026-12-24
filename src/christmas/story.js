// The Christmas story: the elf swoops in from the top right, pops the star on the tree,
// hops over it and swings away to the top left. One smooth curve runs through all of it.
import { STAR } from "./layout.js";

const START_MS = 450; // a short moment with the dark tree
const PLACE = 2.7; // seconds into the flight: the star touches the tree
const LET_GO = 2.86;
const LENGTH = 6.2;
const STEPS_PER_SECOND = 60;

// The flight: [seconds, x, y, stands still], in scene units from the star's place.
const path = [
  [0, 900, -470], [0.4, 735, -300], [0.8, 560, -178], [1.2, 385, -112], [1.55, 240, -82], [1.9, 112, -84],
  [2.2, 32, -104], [2.44, 5, -76], [PLACE, 0, 0, true], [LET_GO, 0, 3, true],
  [3.12, 38, -40], [3.38, 50, -10], [3.6, 48, 4], // springs back, then crouches for the jump
  [3.95, -24, -132], [4.25, -152, -172], [4.6, -330, -112], [4.95, -505, -84], [5.3, -680, -128],
  [5.65, -870, -226], [6, -1060, -390], [LENGTH, -1170, -500],
];
const BODY = { x: 70, y: -20 }; // the elf tilts around its middle (see .xmas-elf)
const SCENE = { height: 835, halfWidth: 1145 }; // in units, on a wide screen
const TREE_HEIGHT = 490;
// The bounce of the tree when the star lands: how deep, how fast and how soon it calms down
const BOUNCE = { depth: 0.045, speed: 17, calm: 5 };
const LANDING_SPEED = BOUNCE.depth * BOUNCE.speed * TREE_HEIGHT; // so landing runs straight into the bounce

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
// A spring that starts at rest, swings and settles
const spring = (time, speed, calm) => (time <= 0 ? 0 : Math.exp(-calm * time) * Math.sin(speed * time));

// Speed at every point of the path, so the pieces between them join smoothly.
const speeds = path.map(([time, x, y, isStill], index) => {
  if (isStill) return [0, 0];
  const before = path[index - 1];
  const after = path[index + 1];
  const slope = (axis, here) => {
    const into = before && (here - before[axis]) / (time - before[0]);
    const out = after && (after[axis] - here) / (after[0] - time);
    if (!before) return out;
    if (!after) return into;
    return (into * (after[0] - time) + out * (time - before[0])) / (after[0] - before[0]);
  };
  return [slope(1, x), slope(2, y)];
});

function flightAt(time) {
  const next = Math.max(1, path.findIndex(([at]) => at >= time));
  const [t0, x0, y0] = path[next - 1];
  const [t1, x1, y1] = path[next];
  const span = t1 - t0;
  const t = (time - t0) / span;
  const curve = (from, to, speedFrom, speedTo) =>
    (2 * t ** 3 - 3 * t ** 2 + 1) * from + (t ** 3 - 2 * t ** 2 + t) * span * speedFrom +
    (3 * t ** 2 - 2 * t ** 3) * to + (t ** 3 - t ** 2) * span * speedTo;
  const [a, b] = [speeds[next - 1], t1 === PLACE ? [0, LANDING_SPEED] : speeds[next]];
  return { x: curve(x0, x1, a[0], b[0]), y: curve(y0, y1, a[1], b[1]) };
}

// How far the tree is squashed: it bounces when the star lands.
const squashAt = (time) => BOUNCE.depth * spring(time - PLACE, BOUNCE.speed, BOUNCE.calm);

// Where the elf is at a given time, with its tilt and a little floating on top.
// `narrow` pulls the far ends of the flight in on phones, where the scene is less wide.
function elfAt(time, narrow) {
  // Nose down when sinking, up when climbing. Averaged, so it turns gently.
  let tilt = 0;
  for (let i = -3; i <= 3; i += 1) {
    const middle = clamp(time + i * 0.045, 0.02, LENGTH - 0.02);
    const from = flightAt(middle - 0.02);
    const to = flightAt(middle + 0.02);
    const [across, down] = [(to.x - from.x) / 0.04, (to.y - from.y) / 0.04];
    tilt -= (Math.atan2(down, Math.abs(across) + 220) * 180) / Math.PI / 7;
  }
  // Steady hands while the star is being placed
  const loose = time < PLACE ? 1 - smooth(PLACE - 0.6, PLACE - 0.05, time) : smooth(LET_GO, LET_GO + 0.35, time);
  const { x, y } = flightAt(time);
  const far = Math.max(0, Math.abs(x) - 100);
  return {
    x: x - Math.sign(x) * far * (1 - narrow),
    y: y + loose * 5 * Math.sin(time * 7) + (1 - smooth(LET_GO, LET_GO + 0.25, time)) * squashAt(time) * TREE_HEIGHT,
    tilt: loose * clamp(tilt * 0.62, -22, 26),
  };
}

// The star stays in the elf's hands until it is placed, then rides on the bouncing tree.
function starAt(time, narrow) {
  if (time >= PLACE) {
    const after = time - PLACE;
    return { x: 0, y: squashAt(time) * TREE_HEIGHT, tilt: 11 * spring(after, 13, 4.2) };
  }
  const { x, y, tilt } = elfAt(time, narrow);
  const angle = (tilt * Math.PI) / 180;
  return {
    x: x + BODY.x - BODY.x * Math.cos(angle) + BODY.y * Math.sin(angle),
    y: y + BODY.y - BODY.x * Math.sin(angle) - BODY.y * Math.cos(angle),
    tilt: tilt + (1 - smooth(PLACE - 0.7, PLACE - 0.05, time)) * 5 * Math.sin(time * 6),
  };
}

// Keyframes for the whole flight, from a function of the time in seconds.
function track(frame) {
  const steps = Math.round(LENGTH * STEPS_PER_SECOND);
  return Array.from({ length: steps + 1 }, (_, step) => ({ offset: step / steps, ...frame((step / steps) * LENGTH) }));
}
// The moving boxes are 100 units wide, so 1% is one unit at every screen size.
const move = ({ x, y, tilt }, scaleX = 1, scaleY = scaleX) =>
  `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%) rotate(${tilt.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;

// One small light near the star. Everything is in units, also `size`.
function addLight(scene, { x, y, toX, toY, size, isSparkle, delay, duration }) {
  const light = document.createElement("i");
  light.className = `xmas-light${isSparkle ? " is-sparkle" : ""}`;
  light.style.cssText = `--x:${STAR.x + x - size / 2};--y:${STAR.y + y - size / 2};--w:${size};--h:${size}`;
  scene.querySelector("[data-part=lights]").append(light);
  const at = (part, scale, sink = 0) =>
    `translate(${((toX * part) / size) * 100}%, ${((toY * part + sink) / size) * 100}%) rotate(${50 * part}deg) scale(${scale})`;
  const animation = light.animate([
    { opacity: 0, transform: at(0, 0.2) },
    { offset: 0.15, opacity: 1, transform: at(0.55, 1) },
    { offset: 0.5, opacity: 0.9, transform: at(0.92, 0.85, 4) },
    { opacity: 0, transform: at(1, 0.2, 24) },
  ], { delay, duration, fill: "both" });
  const remove = () => light.remove();
  animation.finished.then(remove, remove);
  return animation;
}

// Sparkles flying out of the star
export function burst(scene, count, delay = 0) {
  return Array.from({ length: count }, (_, index) => {
    const angle = ((index + Math.random() * 0.7) / count) * Math.PI * 2;
    const distance = 70 + Math.random() * 90;
    const isSparkle = index % 3 === 0;
    return addLight(scene, {
      x: Math.cos(angle) * 44,
      y: Math.sin(angle) * 44,
      toX: Math.cos(angle) * distance,
      toY: Math.sin(angle) * distance,
      size: isSparkle ? 22 + Math.random() * 12 : 6 + Math.random() * 5,
      isSparkle,
      delay: delay + Math.random() * 90,
      duration: 900 + Math.random() * 700,
    });
  });
}

export function playStory(scene, onPlaced) {
  const part = (name) => scene.querySelector(`[data-part=${name}]`);
  const halfWidth = ((scene.offsetWidth / scene.offsetHeight) * SCENE.height) / 2;
  const narrow = clamp((halfWidth - 100) / (SCENE.halfWidth - 100), 0.4, 1);
  const flight = { delay: START_MS, duration: LENGTH * 1000, fill: "both" };
  const placedAt = START_MS + PLACE * 1000;
  const opened = (time) => clamp((time - PLACE) / 1.1); // the glow opening up

  // Not a movement, only the moment the light reaches the trees
  const placed = scene.animate(null, { duration: placedAt });
  placed.finished.then(onPlaced, () => {});

  const animations = [
    part("elf").animate(track((time) => ({ transform: move(elfAt(time, narrow)) })), flight),
    placed,
    part("star").animate(track((time) => {
      const squash = 0.3 * spring(time - PLACE, 19, 6);
      return { transform: move(starAt(time, narrow), 1 + squash * 0.7, 1 - squash) };
    }), flight),
    part("tree").animate(track((time) => {
      const squash = squashAt(time);
      return { transform: `scale(${(1 + squash * 0.7).toFixed(4)}, ${(1 - squash).toFixed(4)})` };
    }), flight),
    part("halo").animate(track((time) => {
      const t = opened(time);
      return {
        opacity: 0.45 + 0.55 * smooth(0, 0.25, t),
        transform: move(starAt(time, narrow), 0.6 + 0.4 * smooth(0, 0.35, t) + 0.3 * Math.sin(Math.PI * t) * (1 - t)),
      };
    }), flight),
    part("glow").animate(track((time) => {
      const t = opened(time);
      return {
        opacity: 0.3 + 0.4 * smooth(0, 0.15, t) + 0.6 * Math.sin(Math.PI * t) * (1 - t),
        transform: move(starAt(time, narrow), 0.5 + 0.5 * smooth(0, 0.4, t) + 1.3 * Math.sin(Math.PI * t) * (1 - t)),
      };
    }), flight),
    // The hands let go, then stretch forward for the jump.
    ...[["armNear", -16, 34], ["armFar", 9, 6]].map(([name, open, reach]) => part(name).animate([
      { transform: "rotate(0deg)", easing: "cubic-bezier(.3, 0, .2, 1)" },
      { offset: 0.3, transform: `rotate(${open}deg)`, easing: "ease-in-out" },
      { offset: 0.62, transform: `rotate(${open * 0.8}deg)`, easing: "cubic-bezier(.34, 1.5, .64, 1)" },
      { transform: `rotate(${reach}deg)` },
    ], { delay: START_MS + LET_GO * 1000 - 40, duration: 1150, fill: "both" })),
    ...burst(scene, 24, placedAt),
    // A little gold dust falls behind the star on its way in.
    ...Array.from({ length: 12 }, (_, index) => {
      const time = 0.35 + index * 0.18;
      const { x, y } = starAt(time, narrow);
      return addLight(scene, {
        x: x + (Math.random() - 0.3) * 60,
        y: y + (Math.random() - 0.2) * 50,
        toX: 14 + Math.random() * 16,
        toY: 34 + Math.random() * 30,
        size: 5.5 + Math.random() * 4,
        delay: START_MS + time * 1000,
        duration: 1100,
      });
    }),
  ];

  return {
    finished: animations[0].finished,
    cancel: () => animations.forEach((animation) => animation.cancel()),
  };
}
