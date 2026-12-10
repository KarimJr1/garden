# A Garden for Maryam

A 2D top-down pixel-art garden game built with plain HTML, CSS and JavaScript.

## How to play

Open the deployed game link, or double-click `index.html` to run it locally in a modern browser. No installation is required.

## Controls

- Computer: `W A S D` or the arrow keys.
- Phone or tablet: use the on-screen D-pad in the bottom-left corner. Slide your finger across it to change direction without lifting it.
- To test the D-pad on a computer, add `?touch=1` to the page address.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Main page and script loading order. |
| `css/style.css` | Responsive layout, HUD, music controls and touch D-pad styling. |
| `js/config.js` | Game settings, character dimensions, movement speed and color palette. |
| `js/input.js` | Keyboard and touch input handling. |
| `js/character.js` | Maryam's pixel-art sprite and animations. |
| `js/game.js` | World, camera, movement, flowers, animals, day/night cycle and effects. |
| `js/music.js` | Background music playback and volume controls. |
| `js/main.js` | Starts the game. |
| `music/snowman.mp3` | Background music audio file. |

## Maryam

Maryam is a 24 x 32 pixel character wearing an olive-green hijab and a black outfit. Her sprite has separate directional poses and smooth idle/walking animations. Character colors can be adjusted in `js/config.js`.

## Current features

- Mobile-first touch controls and desktop keyboard controls.
- Collectible flowers with saved progress.
- Birds, butterflies, cats, dogs and clouds.
- Full day/night cycle, stars, fireflies, moon reflection and lanterns.
- Hidden discovery locations and messages.
- Optional Snowman background music with adjustable volume.
