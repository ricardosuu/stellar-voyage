// Stellar Voyage — input.js
// One job: keyboard and mouse state. The game loop reads this, never the DOM
// directly, so keys and clicks stay testable and in one place.

function createVoyageInput(canvas) {
  const input = {
    keys: {},
    // Keys pressed since the last frame, consumed once by the game loop.
    // A quick tap must not be lost if keyup lands before the next frame.
    pressed: {},
    // Last mouse click in canvas pixels, consumed once by the game loop.
    click: null,
    mouse: { x: 0, y: 0 },
    // True until the first real gesture; audio unlocks on it.
    interacted: false,
  };

  window.addEventListener('keydown', function (event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    input.keys[event.key.toLowerCase()] = true;
    input.pressed[event.key.toLowerCase()] = true;
    input.interacted = true;
  });
  window.addEventListener('keyup', function (event) {
    input.keys[event.key.toLowerCase()] = false;
  });

  canvas.addEventListener('mousemove', function (event) {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('click', function (event) {
    const rect = canvas.getBoundingClientRect();
    input.click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
    input.interacted = true;
  });

  return input;
}

function voyageKey(input, key) {
  return !!input.keys[key];
}

// True while any thrust key is held: W / Up arrow.
function voyageThrustHeld(input) {
  return voyageKey(input, 'w') || voyageKey(input, 'arrowup');
}

// True while a turn key is held: -1 left, +1 right, 0 none.
function voyageTurnHeld(input) {
  const left = voyageKey(input, 'a') || voyageKey(input, 'arrowleft');
  const right = voyageKey(input, 'd') || voyageKey(input, 'arrowright');
  return (right ? 1 : 0) - (left ? 1 : 0);
}

// Take the pending click, if any, and clear it.
function voyageTakeClick(input) {
  const click = input.click;
  input.click = null;
  return click;
}

// True once if the key was pressed since the last call; consumes the press.
function voyageTakePressed(input, key) {
  if (input.pressed[key]) {
    input.pressed[key] = false;
    return true;
  }
  return false;
}
