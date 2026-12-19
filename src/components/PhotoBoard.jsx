import { useCallback, useEffect, useState } from "react";
import ArtLightbox from "./ArtLightbox.jsx";
import useModal from "./useModal.js";
import { photoBoards } from "../photoBoards.js";

const CLOSE_MS = 240;
const PHONE_COLUMNS = { landscape: [110, 268], square: [101, 264], portrait: [96, 262] };
const HAS_ROOM_BESIDE = "(min-width: 1230px)"; // same width in styles.css

function measure(image) {
  return new Promise((resolve) => {
    const probe = new Image();
    probe.onload = () => resolve({ ...image, ratio: probe.naturalWidth / probe.naturalHeight });
    probe.onerror = () => resolve({ ...image, ratio: 0.7 });
    probe.src = image.src;
  });
}

// Nearly square images only count as square on boards that have square spots.
function shapeOf({ ratio }, board) {
  if (board.square && ratio > 0.85 && ratio < 1.18) return "square";
  return ratio > 1 ? "landscape" : "portrait";
}

// Puts each photo in a spot of its own shape.
// While working on the site, spots without a photo show a grey sample card.
function arrange(photos, board) {
  const fill = (shape) => {
    const { size, spots } = board[shape] ?? { spots: [] };
    const matching = photos.filter((photo) => shapeOf(photo, board) === shape);
    return spots
      .map((spot, index) => ({ ...spot, size, shape, photo: matching[index], id: `${shape}-${index}` }))
      .filter((spot) => spot.photo || import.meta.env.DEV);
  };
  const wide = [...fill("landscape"), ...fill("square")];
  const tall = fill("portrait");

  // Phones show two loose columns instead: wide and square ones each pair up with a tall one.
  const rows = [];
  const wideLeft = [...wide];
  const tallLeft = [...tall];
  while (wideLeft.length || tallLeft.length) {
    rows.push([wideLeft.shift() ?? tallLeft.shift(), tallLeft.shift()].filter(Boolean));
  }
  rows.forEach((pair, row) => {
    const columns = pair.length === 1 ? [180] : PHONE_COLUMNS[pair[0].shape];
    pair.forEach((spot, column) => {
      const x = columns[column];
      spot.phoneX = row % 2 ? 360 - x : x; // every other row is mirrored
      spot.phoneRow = row;
    });
  });
  return { rows: rows.length, spots: [...wide, ...tall].sort((a, b) => a.x - b.x) };
}

// The white panel with the scattered photos on it.
function BoardPanel({ gallery, onOpenPhoto, onClose }) {
  const { images } = gallery;
  const board = photoBoards[gallery.board];
  const [{ spots, rows }, setLayout] = useState({ spots: [], rows: 1 });

  useEffect(() => {
    let isCurrent = true;
    Promise.all(images.map((image, index) => measure({ ...image, index }))).then((photos) => {
      if (isCurrent) setLayout(arrange(photos, board));
    });
    return () => { isCurrent = false; };
  }, [images, board]);

  return (
    <div className="photo-board-panel" style={{ "--board-w": board.width, "--board-h": board.height }}>
      <div className="photo-board-scroll">
        <div className="photo-board-canvas" style={{ "--rows": rows }}>
          {spots.map(({ id, x, y, tilt, layer, size, phoneX, phoneRow, shape, photo }, order) => {
            const className = `photo-card is-${shape}`;
            const style = {
              "--x": x,
              "--y": y,
              "--w": size[0],
              "--h": size[1],
              "--tilt": `${tilt}deg`,
              "--layer": layer,
              "--order": order,
              "--phone-x": phoneX,
              "--phone-row": phoneRow,
            };
            return photo ? (
              <button
                type="button"
                key={id}
                className={className}
                style={style}
                aria-label={`Open ${photo.caption || `image ${photo.index + 1}`}`}
                onClick={() => onOpenPhoto(photo.index)}
              >
                <img src={photo.src} alt="" draggable="false" />
              </button>
            ) : (
              <span key={id} className={`${className} is-sample`} style={style} aria-hidden="true">
                {shape}
              </span>
            );
          })}
        </div>
        {board.note && <p className="photo-board-note">{board.note}</p>}
      </div>
      {/* Only appears for people moving through the page with the Tab key. */}
      <button type="button" className="photo-board-close" onClick={onClose}>Close</button>
    </div>
  );
}

// Wide windows: the board sits beside the text and the page stays usable.
function BoardBeside({ label, side, isClosing, onHide, onClosed, children }) {
  useEffect(() => {
    if (!isClosing) return undefined;
    const timer = setTimeout(onClosed, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [isClosing, onClosed]);

  useEffect(() => {
    const onKeyDown = (event) => {
      // A photo opened large closes first.
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) onHide();
    };
    // A click anywhere else puts the board away; the words handle their own clicks.
    const onClick = (event) => {
      if (!event.target.closest?.(".photo-board-beside, .art-word, dialog")) onHide();
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, [onHide]);

  return (
    <aside className={`photo-board-beside${side === "left" ? " is-left" : ""}${isClosing ? " is-closing" : ""}`} aria-label={label}>
      {children(onHide)}
    </aside>
  );
}

// Narrow windows and phones have no room beside the text, so it opens over the page.
function BoardOver({ label, onClosed, children }) {
  const { dialogRef, isClosing, close } = useModal(onClosed, CLOSE_MS);
  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      className={`photo-board${isClosing ? " is-closing" : ""}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      {children(close)}
    </dialog>
  );
}

// All the images of one word, scattered on a board. Clicking one shows it large.
export default function PhotoBoard({ gallery, isClosing, onHide, onClosed }) {
  const [hasRoom, setHasRoom] = useState(() => window.matchMedia(HAS_ROOM_BESIDE).matches);
  const [largeIndex, setLargeIndex] = useState(null);
  const closeLarge = useCallback(() => setLargeIndex(null), []);

  useEffect(() => {
    const query = window.matchMedia(HAS_ROOM_BESIDE);
    const onChange = () => setHasRoom(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const Frame = hasRoom ? BoardBeside : BoardOver;
  return (
    <>
      <Frame label={`All ${gallery.title.toLowerCase()}`} side={photoBoards[gallery.board].side} isClosing={isClosing} onHide={onHide} onClosed={onClosed}>
        {(close) => <BoardPanel gallery={gallery} onOpenPhoto={setLargeIndex} onClose={close} />}
      </Frame>
      {largeIndex !== null && (
        <ArtLightbox gallery={gallery} startIndex={largeIndex} onClose={closeLarge} />
      )}
    </>
  );
}
