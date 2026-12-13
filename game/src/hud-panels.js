// hud-panels.js — turn-order ribbon, objective card, damage forecast, banners.
import { LAYOUT } from './render-board.js';
import { drawUnitFigure } from './render-units.js';
import { initiativeOrder, phaseLabel, livingSide } from './turn-order.js';
import { terrainLegend } from './board-terrain.js';

export function roundedCard(ctx, x, y, w, h, fill, stroke = 'rgba(38,48,59,0.35)') {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

export function drawTopRibbon(ctx, state) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, 100);
  grad.addColorStop(0, '#fff7e0'); grad.addColorStop(1, '#ffe9bd');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, LAYOUT.width, 100);
  ctx.fillStyle = '#26303b';
  ctx.font = '900 27px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SKYBOUND ISLES TACTICS', 24, 36);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = state.phase === 'enemy' ? '#b02318' : '#14508c';
  ctx.fillText(phaseLabel(state.phase) + '  ·  ROUND ' + state.round, 24, 64);
  ctx.font = '600 14px system-ui, sans-serif'; ctx.fillStyle = '#5a6a78';
  ctx.fillText(state.map.title, 24, 86);

  ctx.fillStyle = '#26303b';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText('TURN ORDER →', 428, 28);
  const order = initiativeOrder(state.units);
  order.forEach((unit, i) => {
    const cx = 452 + i * 57, cy = 62;
    ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fillStyle = unit.side === 'player' ? '#d6ecff' : '#ffd9d4';
    ctx.fill();
    ctx.lineWidth = state.selectedId === unit.id ? 4 : 2;
    ctx.strokeStyle = state.selectedId === unit.id ? '#e9a800'
      : unit.side === 'player' ? '#2f7fd0' : '#d64541';
    ctx.stroke();
    drawUnitFigure(ctx, unit, cx, cy + 4, 44, { grey: unit.spent });
    if (unit.spent) {
      ctx.fillStyle = 'rgba(38,48,59,0.75)';
      ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('DONE', cx, cy + 4);
    }
  });
  ctx.restore();
}

export function drawSidePanel(ctx, state) {
  const x = LAYOUT.panelX, w = LAYOUT.panelW;
  ctx.save();
  roundedCard(ctx, x, 108, w, 104, '#fffdf4');
  ctx.fillStyle = '#26303b'; ctx.textAlign = 'left';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText('🎯 OBJECTIVE', x + 18, 136);
  ctx.font = '600 16px system-ui, sans-serif';
  wrapText(ctx, state.map.objective, x + 18, 160, w - 36, 20);
  const foes = livingSide(state.units, 'enemy').length;
  const heroes = livingSide(state.units, 'player').length;
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#14508c'; ctx.fillText('Heroes standing: ' + heroes, x + 18, 198);
  ctx.fillStyle = '#b02318'; ctx.fillText('Raiders left: ' + foes, x + 238, 198);

  const sel = state.units.find((u) => u.id === state.selectedId && u.alive)
    || state.units.find((u) => u.id === state.inspectId && u.alive);
  roundedCard(ctx, x, 224, w, 150, sel && sel.side === 'enemy' ? '#fff1ee' : '#eef7ff');
  if (sel) {
    drawUnitFigure(ctx, sel, x + 52, 300, 86, { grey: sel.spent });
    ctx.fillStyle = '#26303b';
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.fillText(sel.name + ' · ' + sel.label, x + 104, 256);
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText('HP ' + sel.hp + '/' + sel.maxHp + '   ATK ' + sel.atk + '   DEF ' + sel.def, x + 104, 284);
    ctx.fillText('MOVE ' + sel.move + '   RANGE ' + sel.minRange + '-' + sel.maxRange
      + (sel.flying ? '   ✈ FLIES' : ''), x + 104, 308);
    ctx.font = '600 15px system-ui, sans-serif'; ctx.fillStyle = '#44566a';
    wrapText(ctx, '★ ' + sel.ability, x + 104, 334, w - 124, 19);
  } else {
    ctx.fillStyle = '#26303b';
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillText('Pick a hero to command', x + 18, 262);
    ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#44566a';
    wrapText(ctx, 'Blue tiles = move. Red tiles = attack range. '
      + 'Click a foe in range to preview damage before you commit.', x + 18, 292, w - 36, 21);
  }

  if (state.forecast) drawForecastCard(ctx, state, x, 386, w);
  else {
    roundedCard(ctx, x, 386, w, 168, '#fffdf4');
    ctx.fillStyle = '#26303b';
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText('COMBOS TO TRY', x + 18, 414);
    ctx.font = '600 15.5px system-ui, sans-serif'; ctx.fillStyle = '#44566a';
    const tips = [
      '• Theo shoves foes into Sola’s splash — or off the sky!',
      '• Wren on a hill: range 4. Forest: +20 evade.',
      '• Allies beside Bram take -3 damage.',
      '• Mira mends 12 HP + blesses. Gate heals 6.',
    ];
    tips.forEach((tip, i) => ctx.fillText(tip, x + 18, 444 + i * 28));
  }
  ctx.restore();
}

export function drawForecastCard(ctx, state, x, y, w) {
  const { attacker, defender, fc, kind } = state.forecast;
  ctx.save();
  roundedCard(ctx, x, y, w, 168, '#fff3d6', '#e9a800');
  ctx.fillStyle = '#26303b'; ctx.textAlign = 'left';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText(kind === 'heal' ? '✚ MEND FORECAST' : '⚔ DAMAGE FORECAST', x + 18, y + 30);
  drawUnitFigure(ctx, attacker, x + 48, y + 84, 62);
  ctx.font = '900 26px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('➜', x + 104, y + 92);
  drawUnitFigure(ctx, defender, x + 158, y + 84, 62);
  ctx.textAlign = 'left';
  ctx.font = '800 17px system-ui, sans-serif';
  if (kind === 'heal') {
    ctx.fillText(attacker.name + ' mends ' + defender.name, x + 204, y + 66);
    ctx.font = '900 24px system-ui, sans-serif'; ctx.fillStyle = '#1e7d32';
    ctx.fillText('+' + fc.heal + ' HP', x + 204, y + 98);
  } else {
    ctx.fillText(attacker.name + ' → ' + defender.name, x + 204, y + 58);
    ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillStyle = '#b02318';
    ctx.fillText(fc.damage + ' dmg · ' + fc.hit + '% hit', x + 204, y + 88);
    ctx.font = '700 15px system-ui, sans-serif'; ctx.fillStyle = '#44566a';
    ctx.fillText('crit ' + fc.crit + '%' + (fc.splash ? ' · splash ' + fc.splash : '')
      + (fc.lethal ? ' · LETHAL!' : ''), x + 204, y + 112);
    ctx.fillText(fc.counter
      ? 'Counter: ' + fc.counter.damage + ' dmg · ' + fc.counter.hit + '%'
      : 'No counterattack', x + 204, y + 134);
    ctx.fillText('on ' + fc.defTerrain + (fc.guard ? ' · Bram guard -3' : ''), x + 18, y + 152);
  }
  ctx.restore();
}

export function drawButtons(ctx, state) {
  ctx.save();
  for (const b of state.buttons) {
    const fill = b.disabled ? '#c8d2db' : b.kind === 'primary' ? '#2f7fd0'
      : b.kind === 'danger' ? '#d64541' : b.kind === 'gold' ? '#e9a800' : '#ffffff';
    roundedCard(ctx, b.x, b.y, b.w, b.h, fill, 'rgba(38,48,59,0.5)');
    ctx.fillStyle = b.disabled ? '#71808e' : (b.kind === 'plain' ? '#26303b' : '#ffffff');
    ctx.font = '900 ' + (b.font || 17) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6);
  }
  ctx.restore();
}

export function drawBottomStrip(ctx, state) {
  ctx.save();
  roundedCard(ctx, 24, 696, 768, 88, '#fffdf4');
  ctx.fillStyle = '#26303b'; ctx.textAlign = 'left';
  ctx.font = '900 14px system-ui, sans-serif';
  ctx.fillText('TERRAIN:', 40, 720);
  ctx.font = '600 13.5px system-ui, sans-serif';
  const legendX = [122, 228, 348, 448, 576, 656];
  terrainLegend().forEach(([ch, label], i) => {
    const lx = legendX[i];
    ctx.fillStyle = { '.': '#9ed67e', F: '#2d6a4f', H: '#e8cf8f', G: '#ffcf3f', B: '#c68b59', '~': '#a8dcff' }[ch];
    ctx.fillRect(lx, 708, 16, 16);
    ctx.strokeStyle = 'rgba(38,48,59,0.4)'; ctx.strokeRect(lx, 708, 16, 16);
    ctx.fillStyle = '#26303b';
    ctx.fillText(label, lx + 20, 721);
  });
  ctx.font = '600 15px system-ui, sans-serif'; ctx.fillStyle = '#33475c';
  state.log.slice(-2).forEach((line, i) => ctx.fillText(line, 40, 748 + i * 22));
  ctx.restore();
}

export function drawPhaseBanner(ctx, state, now) {
  if (!state.banner || now > state.banner.until) return;
  const remain = state.banner.until - now;
  const age = now - (state.banner.born || now);
  const alpha = Math.min(1, remain / 350, age / 180 + 0.15);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = state.phase === 'enemy' ? 'rgba(140,25,18,0.92)' : 'rgba(20,80,140,0.92)';
  ctx.fillRect(0, 330, LAYOUT.width, 118);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillText(state.banner.text, LAYOUT.width / 2, 388);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(state.banner.sub, LAYOUT.width / 2, 422);
  ctx.restore();
}

export function drawTitleOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,44,66,0.55)';
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  roundedCard(ctx, 290, 120, 700, 560, '#fff8e6', '#e9a800');
  ctx.textAlign = 'center'; ctx.fillStyle = '#26303b';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('SKYBOUND ISLES', 640, 196);
  ctx.font = '900 40px system-ui, sans-serif'; ctx.fillStyle = '#b06f00';
  ctx.fillText('T A C T I C S', 640, 244);
  ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#44566a';
  wrapText(ctx, 'Paper-craft heroes defend floating islands. Out-position the raiders, '
    + 'shove them into splash — or clean off the sky.', 380, 282, 520, 24, true);
  ctx.textAlign = 'left'; ctx.font = '600 16.5px system-ui, sans-serif'; ctx.fillStyle = '#26303b';
  const lines = [
    '🖱 Click a hero → blue move tiles, red attack range',
    '⚔ Click a foe → damage forecast, then confirm',
    '⌨ Arrows/WASD cursor · Enter select · Tab next hero',
    '⌨ E end turn · Esc cancel · R restart map',
    '🌲 Forest +20 evade · Hill +1 range · Gate heals 6',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 400, 392 + i * 30));
  ctx.restore();
}

export function drawEndOverlay(ctx, state) {
  const won = state.phase === 'won';
  ctx.save();
  ctx.fillStyle = won ? 'rgba(20,80,60,0.45)' : 'rgba(90,20,20,0.5)';
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  roundedCard(ctx, 340, 170, 600, 430, '#fff8e6', won ? '#2d9d6a' : '#b02318');
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#146c43' : '#8c1d18';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(won ? '★ VICTORY! ★' : 'DEFEAT', 640, 262);
  ctx.fillStyle = '#26303b';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(won ? 'The Sky-Gate flies your colours again.' : 'The raiders take the island… this time.', 640, 302);
  const standing = livingSide(state.units, 'player').length;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('Rounds used: ' + state.round + '    Heroes standing: ' + standing + '/6', 640, 356);
  if (won) {
    ctx.font = '900 44px system-ui, sans-serif'; ctx.fillStyle = '#b06f00';
    ctx.fillText('RANK  ' + state.rank, 640, 420);
  }
  ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#44566a';
  ctx.fillText(state.map.title + ' · objective complete', 640, 462);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, center = false) {
  const words = String(text).split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, center ? x + maxWidth / 2 : x, cy);
      line = word; cy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, center ? x + maxWidth / 2 : x, cy);
  return cy;
}
