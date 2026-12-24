// The Christmas scene on the home page: its drawings and where each one stands.
// Everything is measured in scene units. x = 0 is the middle of the main tree and
// the scene shows y -71 to 764. styles.css turns units into pixels (--u).
const folder = "/christmas-art";

export const STAR = { x: 0, y: 222 }; // where the star sits on the tree
const GRIP = -10; // moves the elf closer to the star, so the hands hold it

// [x, y, width, height] of each drawing, measured from its own anchor: the top of a
// tree, the middle of the star, or the middle of the star the elf is carrying.
// Every tree also has a "Lit" drawing: the same tree in the light of the star.
const drawings = {
  main: [-239.6, 273.5, 483.5, 604.7],
  teal: [-163.8, 5.9, 325.9, 424.7],
  olive: [-176.8, 5.9, 345.9, 467.1],
  pine: [-150.3, 5.9, 301.2, 490.6],
  dusk: [-155.3, 5.9, 311.8, 421.2],
  far: [-129.4, 5.9, 260, 300],
  star: [-68.4, -71.9, 137.1, 130.6],
  halo: [-190, -190, 380, 380],
  stars1: [-1055, -48.5, 1968.3, 395], // tiny stars, measured from the main tree
  stars2: [-1053.3, -59.3, 2062.5, 396.7],
  stars3: [-1026.7, -61.8, 2050.8, 369.2],
  thigh: [161.2, -29.2, 47.8, 33.3],
  shin: [197.2, -42.6, 68.1, 47.1],
  tail: [104.1, -89, 56.5, 47.1],
  body: [96, -57.8, 86.2, 60.9],
  armFar: [13.8, -47.7, 100, 29],
  armNear: [39.9, -44.6, 83.3, 79],
  head: [46, -132.8, 102.2, 96.4],
  collar: [69.1, -54.5, 47.1, 29],
};

function piece(name, { x = 0, y = 0, scale = 1, flip = false } = {}) {
  const [left, top, width, height] = drawings[name];
  return {
    src: `${folder}/${name}.webp`,
    style: {
      "--x": x + (flip ? -(left + width) : left) * scale,
      "--y": y + top * scale,
      "--w": width * scale,
      "--h": height * scale,
      transform: flip ? "scaleX(-1)" : undefined,
    },
  };
}

// The trees are drawn with the light on their right, so the ones to the right of the
// star are mirrored. Further away the light arrives later and is weaker.
function tree([name, x, y, scale]) {
  const dark = piece(name, { x, y, scale, flip: x > 0 });
  const distance = name === "main" ? 0 : Math.hypot(x, (y - STAR.y) * 2);
  return {
    x,
    dark,
    lit: {
      src: `${folder}/${name}Lit.webp`,
      style: {
        ...dark.style,
        "--light": Math.max(0.4, Math.min(1, 1.08 - distance / 2200)).toFixed(2),
        "--wait": `${Math.round(distance * 0.32)}ms`,
      },
    },
  };
}

// Trees from back to front: [drawing, x and y of its top, scale]
const backTrees = [
  ["far", -166, 356, 0.9], ["far", 128, 322, 1.05], ["far", -540, 338, 1.1], ["far", 655, 346, 1],
  ["far", -795, 372, 0.9], ["far", 945, 350, 1.05], ["far", -1040, 330, 1.1], ["far", 1190, 366, 0.95],
  ["dusk", -325, 300, 1.1], ["dusk", 226, 404, 1], ["dusk", -668, 402, 0.95], ["dusk", 570, 316, 1.12],
  ["dusk", -925, 306, 1.15], ["dusk", 838, 398, 0.95], ["dusk", 1090, 300, 1.15], ["dusk", -1190, 400, 0.95],
  ["pine", 440, 346, 1.08], ["olive", -512, 368, 1], ["pine", -770, 440, 1.1], ["olive", 740, 424, 1.1],
  ["olive", -1062, 384, 1.12], ["pine", 985, 360, 1.1], ["olive", 1230, 432, 1.1],
  ["olive", -284, 498, 1], ["pine", 578, 520, 1], ["olive", 1110, 560, 1], ["pine", -905, 540, 1],
  ["olive", -1200, 560, 1.05],
];
const mainTree = ["main", 0, 0, 1];
const frontTrees = [
  ["teal", 272, 534, 0.98], ["olive", 770, 580, 1.25], ["olive", -610, 574, 1.25], ["teal", -196, 652, 0.82],
  ["teal", 945, 556, 1.05], ["teal", -1030, 566, 1], ["teal", 462, 672, 0.8], ["teal", -815, 660, 0.85],
];

const elfParts = ["thigh", "shin", "tail", "body", "armFar", "armNear", "head", "collar"];

export const christmasArt = {
  backTrees: backTrees.map(tree),
  mainTree: tree(mainTree),
  frontTrees: frontTrees.map(tree),
  // Three groups of tiny stars, so they don't all twinkle together
  stars: ["stars1", "stars2", "stars3"].map((group) => piece(group)),
  elf: Object.fromEntries(elfParts.map((part) => [part, piece(part, { x: GRIP })])),
  star: piece("star"),
  halo: piece("halo"),
};

// The points the elf's parts turn around, [x, y]
export const joints = {
  hip: [168.3 + GRIP, -21.7],
  knee: [202.3 + GRIP, -1.3],
  neck: [93.3 + GRIP, -41.7],
  scarf: [108.3 + GRIP, -48.3],
  shoulder: [110.3 + GRIP, -38],
};

// Have every drawing ready before the scene opens, so nothing pops in halfway.
let ready;
export function loadChristmasArt() {
  const art = christmasArt;
  const trees = [...art.backTrees, art.mainTree, ...art.frontTrees].flatMap(({ dark, lit }) => [dark, lit]);
  const files = new Set([...trees, ...art.stars, art.star, art.halo, ...Object.values(art.elf)].map(({ src }) => src));
  ready ||= Promise.allSettled([...files].map((src) => {
    const image = new Image();
    image.src = src;
    return image.decode();
  }));
  return ready;
}
