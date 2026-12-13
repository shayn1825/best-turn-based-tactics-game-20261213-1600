// input-controls.js — mouse and keyboard, translated into plain game intents.
import { pixelToTile } from './render-board.js';

export function attachInput(canvas, handlers) {
  function toCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvasPoint(event);
    handlers.onHover(p, pixelToTile(p.x, p.y));
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvasPoint(event);
    handlers.onPress(p, pixelToTile(p.x, p.y));
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const moves = {
      arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    };
    if (moves[key]) { event.preventDefault(); handlers.onCursorMove(moves[key][0], moves[key][1]); }
    else if (key === 'enter' || key === ' ') { event.preventDefault(); handlers.onConfirmKey(); }
    else if (key === 'escape') handlers.onCancelKey();
    else if (key === 'e') handlers.onEndTurnKey();
    else if (key === 'tab') { event.preventDefault(); handlers.onNextUnitKey(); }
    else if (key === '1' || key === '2') handlers.onMapKey(Number(key) - 1);
    else if (key === 'r') handlers.onRestartKey();
  });
}
