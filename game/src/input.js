// Lantern Brawl — keyboard + mouse input.
// P1: A/D move, W jump, S block, J light, K heavy, L special, U super.
// P2: arrows move/jump/block, , light, . heavy, / special, M super.
// Enter confirms, Esc goes back. Mouse clicks work on title and select.

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  light: 'KeyJ', heavy: 'KeyK', special: 'KeyL', super: 'KeyU',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  light: 'Comma', heavy: 'Period', special: 'Slash', super: 'KeyM',
};

export function makeInput() {
  return {
    keys: new Set(),
    pressed: new Set(), // edge-triggered this frame
    mouse: { x: 0, y: 0, clicked: false },
  };
}

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.code));
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.pressed.clear();
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * 1280;
    input.mouse.y = ((e.clientY - r.top) / r.height) * 720;
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * 1280;
    input.mouse.y = ((e.clientY - r.top) / r.height) * 720;
    input.mouse.clicked = true;
  });
}

/** Consume the per-frame edge set (call once per logic step). */
export function endFrameInput(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}

export function keyDown(input, code) {
  return input.keys.has(code);
}
export function keyPressed(input, code) {
  return input.pressed.has(code);
}

/** Read one player's held / pressed actions from the key map. */
export function readPlayerKeys(input, map) {
  return {
    left: keyDown(input, map.left),
    right: keyDown(input, map.right),
    jump: keyPressed(input, map.jump),
    block: keyDown(input, map.block),
    light: keyPressed(input, map.light),
    heavy: keyPressed(input, map.heavy),
    special: keyPressed(input, map.special),
    super: keyPressed(input, map.super),
  };
}
