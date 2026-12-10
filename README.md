# A Garden for Maryam

A 2D top-down pixel-art garden game. Built with plain HTML, CSS and JavaScript.

## How to play

Double-click `index.html`. It opens in your browser (Chrome, Edge, Firefox or Safari).
No installation and no internet are needed.

## Controls

- Computer: `W A S D` or the arrow keys.
- Phone or tablet: the on-screen D-pad in the bottom-left corner. Slide your finger
  across it to change direction without lifting it.
- To try the D-pad on a computer, add `?touch=1` to the address (for example
  `index.html?touch=1`) and use the mouse.

## Files

| File | What it does |
|---|---|
| `index.html` | The page. Holds the canvas and the D-pad, and loads the scripts in order. |
| `css/style.css` | Full-window canvas, D-pad look, and the scroll/zoom lock. |
| `js/config.js` | All settings (speed, sizes, animation timing) and the colors of Maryam's sprite. Start here to tweak things. |
| `js/input.js` | Reads the keyboard and the D-pad. Blocks scrolling and zooming. |
| `js/character.js` | Maryam's pixel-art pictures (stand, walk, blink in every direction) and her animation. |
| `js/game.js` | Sizing, the game loop, update and draw. Moves Maryam and asks `character.js` to draw her. |
| `js/main.js` | Starts the game. |

## Maryam

She is a 24 x 32 pixel character in an olive-green hijab and a black outfit, with her own
pictures for facing down, up, left and right. Each direction has:

- **Standing:** a gentle "breathing" movement, and she blinks every few seconds.
- **Walking:** a four-picture step cycle that plays only while she is really moving.
  Pushing against the edge of the screen makes her stand and face it.

To recolor her, change the letters in `character.palette` in `js/config.js` (for example,
`G` is the main hijab color). Walking speed of the legs is `walkFrameSeconds`.

## Milestone 3 checklist

On a computer:
- [ ] Maryam replaces the square. She starts in the middle, facing you.
- [ ] `W A S D` and the arrow keys turn her to face up, left, down and right and make her walk.
- [ ] When you let go she stops walking and keeps facing the same way.
- [ ] Wait while she stands: she breathes gently and blinks now and then.
- [ ] Walk to the edge of the screen: she cannot leave it and her whole picture stays visible.
- [ ] Resize the window: she stays sharp and is never stretched.

On a phone or tablet:
- [ ] Each D-pad arrow turns her and makes her walk that way. Sliding your finger around the pad turns her.
- [ ] Lifting your finger makes her stand still.

## Milestone 2 checklist

On a computer:
- [ ] Everything from Milestone 1 still works (keys move Maryam, no console errors).
- [ ] No D-pad is visible.
- [ ] Open `index.html?touch=1`: the D-pad appears; holding the mouse on an arrow moves Maryam.
- [ ] Resize the window: the picture stays sharp and is never stretched.

On a phone or tablet:
- [ ] The D-pad is in the bottom-left and clear of rounded corners.
- [ ] Each arrow moves Maryam. Sliding a finger around the pad changes direction.
- [ ] Corners of the pad move diagonally. Lifting your finger stops her.
- [ ] Swiping elsewhere on the screen does not scroll the page.
- [ ] Pinching and double-tapping do not zoom.
- [ ] Rotate the phone: the picture re-fits and stays sharp.
