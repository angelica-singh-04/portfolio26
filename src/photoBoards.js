// How the cards are scattered on each "show all" board (see PhotoBoard.jsx).
// x and y are the middle of a card on a board of the given width and height, tilt is
// in degrees, and a higher layer lies on top. Photos fill the spots in this order.
// side: "left" puts a board left of the text instead of right, and note is a small
// line at the bottom of the board.
export const photoBoards = {
  sketches: {
    note: "Still learning this",
    width: 371,
    height: 186,
    portrait: {
      size: [102, 144],
      spots: [
        { x: 185, y: 98, tilt: 3, layer: 2 }, // middle
        { x: 298, y: 102, tilt: 6, layer: 1 }, // right
        { x: 73, y: 101, tilt: -5, layer: 1 }, // left
      ],
    },
  },
  illustrations: {
    width: 371,
    height: 426,
    portrait: {
      size: [86, 122],
      spots: [
        { x: 222, y: 84, tilt: 4, layer: 2 }, // row 1, third
        { x: 148, y: 211, tilt: 5, layer: 2 }, // row 2, second
        { x: 305, y: 213, tilt: 5, layer: 2 }, // row 2, fourth
        { x: 66, y: 82, tilt: -5, layer: 2 }, // row 1, first
        { x: 65, y: 341, tilt: 5, layer: 2 }, // row 3, first
        { x: 229, y: 345, tilt: -4, layer: 1 }, // row 3, third
        { x: 307, y: 341, tilt: 5, layer: 2 }, // row 3, fourth
      ],
    },
    square: {
      size: [96, 96],
      spots: [
        { x: 144, y: 80, tilt: 3, layer: 1 }, // row 1, second
        { x: 302, y: 82, tilt: -5, layer: 1 }, // row 1, fourth
        { x: 70, y: 211, tilt: -5, layer: 1 }, // row 2, first
        { x: 227, y: 209, tilt: -4, layer: 1 }, // row 2, third
        { x: 146, y: 342, tilt: -5, layer: 2 }, // row 3, second
      ],
    },
  },
  photographs: {
    side: "left",
    width: 371,
    height: 426,
    portrait: {
      size: [86, 122],
      spots: [
        { x: 206, y: 82, tilt: 4, layer: 2 }, // row 1, middle
        { x: 64, y: 208, tilt: -5, layer: 2 }, // row 2, left
        { x: 300, y: 212, tilt: 6, layer: 2 }, // row 2, right
        { x: 297, y: 86, tilt: -4, layer: 1 }, // row 1, right
        { x: 64, y: 341, tilt: 5, layer: 2 }, // row 3, first
        { x: 141, y: 343, tilt: -6, layer: 2 }, // row 3, second
        { x: 311, y: 343, tilt: 5, layer: 2 }, // row 3, fourth
      ],
    },
    landscape: {
      size: [142, 98],
      spots: [
        { x: 92, y: 80, tilt: -5, layer: 1 }, // row 1, left
        { x: 181, y: 211, tilt: 4, layer: 1 }, // row 2, middle
        { x: 231, y: 339, tilt: -4, layer: 1 }, // row 3, third
      ],
    },
  },
  paintings: {
    width: 371,
    height: 426,
    portrait: {
      size: [86, 122],
      spots: [
        { x: 64, y: 337, tilt: -6, layer: 1 }, // row 3, first
        { x: 147, y: 346, tilt: 5, layer: 2 }, // row 3, second
        { x: 302, y: 207, tilt: -4, layer: 1 }, // row 2, right
        { x: 65, y: 88, tilt: -4, layer: 1 }, // row 1, left
        { x: 150, y: 78, tilt: 3, layer: 2 }, // row 1, middle
        { x: 209, y: 209, tilt: 7, layer: 2 }, // row 2, middle
        { x: 226, y: 341, tilt: -3, layer: 1 }, // row 3, third
        { x: 310, y: 343, tilt: 7, layer: 2 }, // row 3, fourth
      ],
    },
    landscape: {
      size: [142, 98],
      spots: [
        { x: 269, y: 78, tilt: -6, layer: 1 }, // row 1, right
        { x: 91, y: 209, tilt: -6, layer: 1 }, // row 2, left
      ],
    },
  },
};
