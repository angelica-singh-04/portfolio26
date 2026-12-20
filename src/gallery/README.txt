Images for the words in the last paragraph of the About page.

  sketches/       opens from "sketch"
  paintings/      opens from "paint"
  illustrations/  opens from "illustrate"
  photographs/    opens from "photographs"

Drop images (jpg, png, webp, avif) into a folder and they appear by themselves.
The file name becomes the caption, and a number at the start sets the order:

  01 Pen sketch, 2024.jpg   ->  first image, caption "Pen sketch, 2024"

On hover the first image is the middle card, the second is on the right and the third
on the left. With more than three images a "5+ more" card shows too; its label is at the top of src/components/ArtWord.jsx.

Clicking a word opens its board (the spots are in src/photoBoards.js):
  sketches       3 portrait
  photographs    7 portrait, 3 landscape
  paintings      8 portrait, 2 landscape
Illustrations has no board: hovering "illustrate" deals through all its images, and a
click opens the large view.

On a board each image goes to a spot of its own shape. The published site shows the
board once there are more than three images.

Camera names such as IMG_2041.jpg get no caption. Keep each image under about
500 KB and 2000px wide so the page stays quick.

An empty folder shows grey sample cards while you work on the site. On the
published site its word is plain text until you add images.
