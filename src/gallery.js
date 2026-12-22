import { photoBoards } from "./photoBoards.js";

// Collects the images in src/gallery/<folder>. See src/gallery/README.txt.
const files = import.meta.glob(
  "./gallery/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}",
  { eager: true, query: "?url", import: "default" }
);

const CAMERA_NAME = /^(img|dsc|dscf|dscn|pxl|mvimg|_|\d{5,})/i;

function captionFrom(fileName) {
  const name = fileName.replace(/\.\w+$/, "");
  return CAMERA_NAME.test(name) ? "" : name.replace(/^\d{1,3}[\s._-]+/, "").trim();
}

// Grey sample cards, only while working on the site.
function samples(label) {
  return ["#d8d8dc", "#c9c9cf", "#e2e2e5", "#bdbdc4", "#d0d0d5", "#dcdce0"].map((tone, index) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1273"><rect width="900" height="1273" fill="${tone}"/><text x="450" y="660" font-family="sans-serif" font-size="100" font-weight="600" fill="#77777f" text-anchor="middle">${label} ${index + 1}</text></svg>`;
    return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, caption: "Sample image" };
  });
}

// The published site waits for more than three images (or every spot of a smaller
// board), so visitors never see a nearly empty board.
function isBoardReady({ portrait, landscape, square }, count) {
  const spots = [portrait, landscape, square].reduce((sum, shape) => sum + (shape?.spots.length ?? 0), 0);
  return import.meta.env.DEV || count >= Math.min(4, spots);
}

// Clicking a word opens the large viewer straight away, like Illustrations. Set this
// to true to open the scattered boards (photoBoards.js) instead.
const SHOW_BOARDS = false;

function gallery(folder, title, label, isSlider = false) {
  const board = photoBoards[folder];
  const images = Object.entries(files)
    .filter(([path]) => path.startsWith(`./gallery/${folder}/`))
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([path, src]) => ({ src, caption: captionFrom(path.split("/").pop()) }));
  return {
    title,
    isSlider, // hovering the word keeps changing the images (ArtWord.jsx)
    images: images.length || !import.meta.env.DEV ? images : samples(label),
    // Clicking the word opens the scattered board (PhotoBoard.jsx).
    board: SHOW_BOARDS && board && isBoardReady(board, images.length) ? folder : null,
  };
}

export const artGalleries = {
  sketches: gallery("sketches", "Sketches", "sketch", true),
  paintings: gallery("paintings", "Paintings", "painting", true),
  illustrations: gallery("illustrations", "Illustrations", "illustration", true),
  photographs: gallery("photographs", "Photographs", "photo", true),
};
