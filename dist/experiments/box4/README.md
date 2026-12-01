# Prompt Studio

A small responsive prompt-composer component built with plain HTML, CSS and JavaScript.

## Run it

1. Extract the project folder.
2. Keep `index.html`, `style.css`, `script.js` and the `assets` folder together.
3. Open `index.html` in a modern browser. If your browser restricts local file features, run a simple local server (for example, VS Code Live Server).

## Included interactions

- Starts with the placeholder text and two bundled reference thumbnails.
- Add images with the plus button or drag and drop them onto the card.
- Click a thumbnail to preview it; remove uploaded images using the small remove control.
- Switch between Image and Text modes.
- Expand and collapse prompt suggestions with the lightning button.
- The textarea, attachment row and suggestion row each animate their own height, so the card grows and shrinks smoothly with its content.
- Clear resets the prompt and attachments.
- Send changes to a green checkmark and `Sent` state. The Sent button stays enabled; clicking it again does nothing. Clear resets it. This is a front-end demo; no AI service is connected.
- Subtle synthesized button sounds play after the first user interaction. There is no mute control.
- The close icon is intentionally inert, as requested.

## Easy customisation

Most visual values are CSS variables near the top of `style.css`. The two starter images are listed in `startingImages` near the top of `script.js`.

## Notes

The project uses no external JavaScript libraries. Browser speech recognition code is not connected to a visible control in this version.
