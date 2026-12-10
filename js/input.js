// input.js - reads the keyboard (WASD + arrow keys) and the on-screen D-pad.
// Both feed the same getDirection(), so game.js does not care which one you use.

(function () {
  // We use "event.code", which names the PHYSICAL key (KeyW is always the key
  // in the W position). This keeps WASD working on any keyboard language,
  // including Arabic, where the letter printed on that key is different.
  const KEYS_FOR_ACTION = {
    up:    ['KeyW', 'ArrowUp'],
    down:  ['KeyS', 'ArrowDown'],
    left:  ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight']
  };

  // A flat list of every key we care about, used to ignore all other keys.
  const GAME_KEYS = new Set([].concat(
    KEYS_FOR_ACTION.up, KEYS_FOR_ACTION.down, KEYS_FOR_ACTION.left, KEYS_FOR_ACTION.right
  ));

  // The physical keys held down right now. We store keys (not actions) so that
  // holding A and the left arrow together, then releasing only A, keeps moving left.
  const held = new Set();

  // The directions the finger is pressing on the D-pad, e.g. 'up' and 'right'.
  const padActions = new Set();

  // True if this direction is held on the keyboard OR on the D-pad.
  function isHeld(action) {
    return padActions.has(action) || KEYS_FOR_ACTION[action].some(function (code) {
      return held.has(code);
    });
  }

  // ---- Keyboard -----------------------------------------------------------

  window.addEventListener('keydown', function (event) {
    if (!GAME_KEYS.has(event.code)) return;
    held.add(event.code);
    event.preventDefault(); // stops arrow keys from scrolling the page
  });

  window.addEventListener('keyup', function (event) {
    held.delete(event.code);
  });

  // ---- On-screen D-pad ----------------------------------------------------

  const pad = document.getElementById('dpad');
  let padPointerId = null; // which finger (or mouse) is on the pad; null = nobody

  // Works out the directions from where the finger is, relative to the pad's
  // centre. Near the centre = no movement. Near a corner = two directions (diagonal).
  function updatePadFromPoint(clientX, clientY) {
    const box = pad.getBoundingClientRect();
    const dx = (clientX - (box.left + box.width / 2)) / (box.width / 2);   // -1 (left) to 1 (right)
    const dy = (clientY - (box.top + box.height / 2)) / (box.height / 2);  // -1 (top) to 1 (bottom)
    const zone = Garden.config.touchDeadZone;

    padActions.clear();
    if (dx > zone) padActions.add('right');
    if (dx < -zone) padActions.add('left');
    if (dy > zone) padActions.add('down');
    if (dy < -zone) padActions.add('up');
    showPadState();
  }

  // Lights up the arrows that are being pressed.
  function showPadState() {
    pad.querySelectorAll('[data-dir]').forEach(function (arrow) {
      arrow.classList.toggle('active', padActions.has(arrow.dataset.dir));
    });
  }

  function releasePad() {
    padPointerId = null;
    padActions.clear();
    showPadState();
  }

  if (pad) {
    pad.addEventListener('pointerdown', function (event) {
      if (padPointerId !== null) return; // already tracking one finger; ignore extra ones
      padPointerId = event.pointerId;
      try { pad.setPointerCapture(event.pointerId); } catch (e) { /* not needed to work */ }
      updatePadFromPoint(event.clientX, event.clientY);
      event.preventDefault();
    });

    // Sliding the finger across the pad changes direction without lifting it.
    pad.addEventListener('pointermove', function (event) {
      if (event.pointerId === padPointerId) updatePadFromPoint(event.clientX, event.clientY);
    });

    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
      pad.addEventListener(type, function (event) {
        if (event.pointerId === padPointerId) releasePad();
      });
    });
  }

  // ---- Show the pad on touch devices --------------------------------------

  // Most phones and tablets show the pad automatically (see style.css). These
  // two extras cover the rest: the first real touch, and "?touch=1" in the
  // address, which lets you try the pad on a desktop computer.
  if (/[?&]touch=1\b/.test(window.location.search)) {
    document.body.classList.add('show-touch');
  }
  window.addEventListener('touchstart', function () {
    document.body.classList.add('show-touch');
  }, { once: true, passive: true });

  // ---- No scrolling or accidental zooming while playing -------------------

  function stopDefault(event) { event.preventDefault(); }

  document.addEventListener('touchmove', stopDefault, { passive: false }); // no scrolling by swiping
  document.addEventListener('gesturestart', stopDefault);   // iPhone/iPad pinch-zoom
  document.addEventListener('gesturechange', stopDefault);
  document.addEventListener('gestureend', stopDefault);
  document.addEventListener('contextmenu', stopDefault);    // no long-press menu

  // Ctrl + mouse wheel (or trackpad pinch) zooms the page on desktop. We block
  // that gesture only; the normal wheel and Ctrl + / Ctrl - still work.
  window.addEventListener('wheel', function (event) {
    if (event.ctrlKey) event.preventDefault();
  }, { passive: false });

  // ---- Safety: let go of everything -------------------------------------

  // If the window loses focus while a key or finger is down, we would never see
  // it being released. Clearing everything avoids Maryam walking forever.
  function releaseEverything() {
    held.clear();
    releasePad();
  }
  window.addEventListener('blur', releaseEverything);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) releaseEverything();
  });

  // ---- What the rest of the game uses -------------------------------------

  Garden.Input = {
    // Returns which way to move: x and y are each between -1 and 1.
    // Example: holding D gives { x: 1, y: 0 }.
    getDirection: function () {
      let x = (isHeld('right') ? 1 : 0) - (isHeld('left') ? 1 : 0);
      let y = (isHeld('down') ? 1 : 0) - (isHeld('up') ? 1 : 0);

      // Walking diagonally would be about 41% faster than straight.
      // Scaling by 1/sqrt(2) makes every direction the same speed.
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x: x, y: y };
    }
  };
})();
