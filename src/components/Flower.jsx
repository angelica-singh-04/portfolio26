import { flowerVariations } from "../data.js";

// PNG flower asset used in the header and work list.
export default function Flower({ variation = 0, size = 40, showStem = false }) {
  const look = flowerVariations[variation % flowerVariations.length];

  return (
    <img
      src={showStem ? look.headerSrc : look.src}
      alt=""
      width={size}
      height={showStem ? size * 1.3 : size}
      className="flower-image"
    />
  );
}
