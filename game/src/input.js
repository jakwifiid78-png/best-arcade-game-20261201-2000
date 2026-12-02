// Keyboard and mouse state, sampled fresh every frame so a press is felt
// in the same frame it lands. Also owns the one-shot "pressed" edges the
// menus use, so holding a key never skips past a screen by accident.

export function createInput(canvas) {
  const held = new Set();
  const pressedEdges = new Set();
  const mouse = { x: 0, y: 0, down: false };

  const code = (event) => event.code;

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!held.has(code(event))) pressedEdges.add(code(event));
    held.add(code(event));
  });
  window.addEventListener('keyup', (event) => held.delete(code(event)));
  window.addEventListener('blur', () => { held.clear(); mouse.down = false; });

  const track = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  };
  canvas.addEventListener('mousemove', track);
  canvas.addEventListener('mousedown', (event) => { track(event); mouse.down = true; pressedEdges.add('MouseDown'); });
  window.addEventListener('mouseup', () => { mouse.down = false; });

  return {
    mouse,
    isDown: (...codes) => codes.some((c) => held.has(c)),
    wasPressed: (...codes) => codes.some((c) => pressedEdges.has(c)),
    endFrame: () => pressedEdges.clear(),
    axis() {
      const x = (this.isDown('KeyD', 'ArrowRight') ? 1 : 0) - (this.isDown('KeyA', 'ArrowLeft') ? 1 : 0);
      const y = (this.isDown('KeyS', 'ArrowDown') ? 1 : 0) - (this.isDown('KeyW', 'ArrowUp') ? 1 : 0);
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len };
    },
  };
}
