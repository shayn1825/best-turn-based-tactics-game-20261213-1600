// render-board.js — the floating island: meadow, pines, hills, bridge, void, gate.
import { tileCharAt } from './board-terrain.js';
import { drawUnitFigure, drawHpBar } from './render-units.js';

export const LAYOUT = {
  width: 1280, height: 800, boardX: 24, boardY: 108, tile: 64, cols: 12, rows: 9,
  panelX: 808, panelW: 448,
};

export function tileCenter(x, y) {
  return { cx: LAYOUT.boardX + x * LAYOUT.tile + LAYOUT.tile / 2,
    cy: LAYOUT.boardY + y * LAYOUT.tile + LAYOUT.tile / 2 };
}

export function pixelToTile(px, py) {
  const x = Math.floor((px - LAYOUT.boardX) / LAYOUT.tile);
  const y = Math.floor((py - LAYOUT.boardY) / LAYOUT.tile);
  if (x < 0 || y < 0 || x >= LAYOUT.cols || y >= LAYOUT.rows) return null;
  return { x, y };
}

function pineTree(ctx, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = '#7a4a2b'; ctx.fillRect(-2, 8, 4, 8);
  for (let i = 0; i < 3; i++) {
    const w = 15 - i * 3.6, y = 10 - i * 9;
    ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(0, y - 15); ctx.lineTo(w, y);
    ctx.closePath(); ctx.fillStyle = i % 2 ? '#2d6a4f' : '#1b4332'; ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,30,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.restore();
}

function cloudPuff(ctx, cx, cy, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#ffffff';
  for (const [dx, dy, r] of [[-16, 3, 12], [0, -3, 16], [16, 3, 12], [0, 6, 14]]) {
    ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawTerrainTile(ctx, map, x, y) {
  const { boardX, boardY, tile } = LAYOUT;
  const px = boardX + x * tile, py = boardY + y * tile;
  const c = tileCharAt(map, x, y);
  const checker = (x + y) % 2 === 0;
  ctx.save();
  if (c === '~') {
    const grad = ctx.createLinearGradient(px, py, px, py + tile);
    grad.addColorStop(0, '#a8dcff'); grad.addColorStop(1, '#dff4ff');
    ctx.fillStyle = grad; ctx.fillRect(px, py, tile, tile);
    if ((x * 7 + y * 13) % 3 === 0) cloudPuff(ctx, px + 32, py + 34, 0.8, 0.75);
  } else {
    // island soil edge under every land tile
    ctx.fillStyle = '#b07d4f'; ctx.fillRect(px, py + tile - 7, tile, 7);
    ctx.fillStyle = checker ? '#9ed67e' : '#8fce6e';
    if (c === 'F') ctx.fillStyle = checker ? '#6ab86a' : '#5da85e';
    if (c === 'H') ctx.fillStyle = checker ? '#e8cf8f' : '#dfc27c';
    if (c === 'G') ctx.fillStyle = '#ffe9a8';
    if (c === 'W') ctx.fillStyle = '#7fd4e8';
    if (c === 'B') ctx.fillStyle = '#a8dcff';
    ctx.fillRect(px, py, tile, tile - (c === 'B' ? 0 : 5));
    if (c === 'F') { pineTree(ctx, px + 20, py + 34, 0.95); pineTree(ctx, px + 44, py + 40, 0.75); }
    if (c === 'H') {
      ctx.strokeStyle = 'rgba(146,104,40,0.8)'; ctx.lineWidth = 2.4;
      for (const r of [10, 18, 26]) {
        ctx.beginPath(); ctx.arc(px + 32, py + 40, r, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      }
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(px + 32, py + 16, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (c === 'W') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4;
      for (const dy of [20, 34, 46]) {
        ctx.beginPath(); ctx.arc(px + 22, py + dy, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(px + 44, py + dy, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    if (c === 'B') {
      ctx.fillStyle = '#c68b59';
      for (let i = 0; i < 4; i++) ctx.fillRect(px + 3 + i * 15, py + 14, 12, 36);
      ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, py + 13); ctx.lineTo(px + tile, py + 13);
      ctx.moveTo(px, py + 51); ctx.lineTo(px + tile, py + 51); ctx.stroke();
    }
    if (c === 'G') {
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px + 12, py + 56); ctx.lineTo(px + 12, py + 26);
      ctx.quadraticCurveTo(px + 32, py + 2, px + 52, py + 26);
      ctx.lineTo(px + 52, py + 56); ctx.stroke();
      ctx.fillStyle = '#ffcf3f';
      ctx.beginPath(); ctx.arc(px + 32, py + 18, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(160,110,0,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    if (c === '.' && (x * 5 + y * 11) % 4 === 0) {
      ctx.fillStyle = '#fff7ae';
      for (const [dx, dy] of [[14, 16], [46, 44], [30, 52]]) {
        ctx.beginPath(); ctx.arc(px + dx, py + dy, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.strokeStyle = 'rgba(38,64,48,0.35)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(px + 0.7, py + 0.7, tile - 1.4, tile - 1.4);
  ctx.restore();
}

export function drawRangeOverlays(ctx, state) {
  const { boardX, boardY, tile } = LAYOUT;
  const paint = (tiles, fill, stroke) => {
    for (const t of tiles) {
      const px = boardX + t.x * tile, py = boardY + t.y * tile;
      ctx.fillStyle = fill; ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
      ctx.strokeStyle = stroke; ctx.lineWidth = 2.4;
      ctx.strokeRect(px + 2.5, py + 2.5, tile - 5, tile - 5);
    }
  };
  paint(state.moveTiles, 'rgba(47,127,208,0.34)', 'rgba(23,84,150,0.95)');
  // attack reach is a red frame with a whisper of fill, so the board stays readable
  paint(state.attackTiles, 'rgba(230,57,70,0.10)', 'rgba(200,25,40,0.98)');
  paint(state.splashTiles, 'rgba(255,150,30,0.45)', 'rgba(190,90,0,0.98)');
  if (state.cursor && state.phase === 'player') {
    const px = boardX + state.cursor.x * tile, py = boardY + state.cursor.y * tile;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4;
    ctx.strokeRect(px + 3, py + 3, tile - 6, tile - 6);
    ctx.strokeStyle = '#26303b'; ctx.lineWidth = 1.4;
    ctx.strokeRect(px + 6, py + 6, tile - 12, tile - 12);
  }
}

export function drawBoardUnits(ctx, state, now) {
  const sorted = state.units.filter((u) => u.alive).slice().sort((a, b) => a.y - b.y);
  for (const unit of sorted) {
    const { cx, cy } = tileCenter(unit.x, unit.y);
    const bob = unit.spent ? 0 : Math.sin(now / 420 + unit.id * 1.7) * 1.6;
    if (state.selectedId === unit.id) {
      ctx.save();
      ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(cx, cy + 24, 27, 11, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffcf3f';
      ctx.beginPath(); ctx.moveTo(cx - 8, cy - 46); ctx.lineTo(cx + 8, cy - 46);
      ctx.lineTo(cx, cy - 34); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#26303b'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }
    drawUnitFigure(ctx, unit, cx, cy + bob, 62, { grey: unit.spent && unit.side === 'player' });
    drawHpBar(ctx, unit, cx, Math.max(112, cy - 34 + bob), 44);
    ctx.save();
    ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    const label = unit.name;
    const w = ctx.measureText(label).width + 8;
    ctx.fillRect(cx - w / 2, cy + 26, w, 14);
    ctx.fillStyle = unit.side === 'player' ? '#14508c' : '#8c1d18';
    ctx.fillText(label, cx, cy + 37);
    ctx.restore();
  }
}

export function drawFloatingTexts(ctx, floats, now) {
  ctx.save(); ctx.textAlign = 'center';
  for (const f of floats) {
    const age = (now - f.born) / 1400;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age * age;
    ctx.font = 'bold ' + (f.big ? 30 : 22) + 'px system-ui, sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,28,36,0.9)';
    const y = f.y - age * 44;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.restore();
}
