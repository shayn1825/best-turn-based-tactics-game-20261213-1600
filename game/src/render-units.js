// render-units.js — paper-craft silhouettes: plume, bow, hat, halo, wings, horns.
export function drawUnitFigure(ctx, unit, cx, cy, size, opts = {}) {
  const s = size / 64;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (opts.grey) ctx.globalAlpha = 0.45;
  const ink = '#26303b';
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';

  // team base disc
  ctx.beginPath();
  ctx.ellipse(0, 24, 21, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = unit.side === 'player' ? '#2f7fd0' : '#d64541';
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 22, 15, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();

  const body = (w, h, color) => {
    ctx.beginPath();
    ctx.moveTo(-w, 22); ctx.lineTo(-w * 0.7, 22 - h);
    ctx.quadraticCurveTo(0, 16 - h, w * 0.7, 22 - h);
    ctx.lineTo(w, 22); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  };
  const head = (y = -8, r = 9) => {
    ctx.beginPath(); ctx.arc(0, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd9b3'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(-3, y, 1.4, 0, Math.PI * 2); ctx.arc(3, y, 1.4, 0, Math.PI * 2); ctx.fill();
  };
  const wing = (dir, color) => {
    ctx.beginPath();
    ctx.moveTo(dir * 6, 2);
    ctx.quadraticCurveTo(dir * 30, -16, dir * 33, 2);
    ctx.quadraticCurveTo(dir * 22, 0, dir * 24, 10);
    ctx.quadraticCurveTo(dir * 14, 6, dir * 8, 12);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  };

  switch (unit.classKey) {
    case 'knight': {
      body(13, 30, unit.color); head(-12);
      ctx.beginPath(); ctx.arc(0, -16, 10, Math.PI, 0); ctx.fillStyle = '#c9d6e3'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(14, -34, 12, -18);
      ctx.quadraticCurveTo(5, -24, 0, -20); ctx.closePath();
      ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(-6, -4); ctx.lineTo(-7, 14);
      ctx.quadraticCurveTo(-13, 20, -19, 14); ctx.closePath();
      ctx.fillStyle = '#e8b64c'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 10); ctx.lineTo(26, -14); ctx.lineWidth = 4;
      ctx.strokeStyle = '#dfe9f2'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      break;
    }
    case 'archer': case 'sniper': {
      body(11, 29, unit.color); head(-11);
      ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(0, -26); ctx.lineTo(10, -14);
      ctx.quadraticCurveTo(0, -18, -10, -14); ctx.closePath();
      ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(17, 0, 17, -1.25, 1.25);
      ctx.lineWidth = 3.4; ctx.strokeStyle = '#8a5a33'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, -16); ctx.lineTo(22, 16);
      ctx.lineWidth = 1.4; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(27, 0);
      ctx.lineWidth = 2.2; ctx.strokeStyle = ink; ctx.stroke(); ctx.lineWidth = 2.4;
      break;
    }
    case 'mage': case 'hexer': {
      body(13, 30, unit.color); head(-9);
      ctx.beginPath(); ctx.moveTo(-13, -14); ctx.lineTo(3, -38); ctx.lineTo(11, -14);
      ctx.closePath(); ctx.fillStyle = unit.color; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -13, 15, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 20); ctx.lineTo(16, -16); ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#8a5a33'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.arc(16, -21, 7, 0, Math.PI * 2);
      ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(13.5, -24, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      break;
    }
    case 'cleric': {
      body(12, 30, unit.color); head(-11);
      ctx.beginPath(); ctx.ellipse(0, -25, 10, 3.6, 0, 0, Math.PI * 2);
      ctx.lineWidth = 3.4; ctx.strokeStyle = unit.accent; ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.moveTo(15, 20); ctx.lineTo(15, -14); ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#c9a227'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.moveTo(15, -22); ctx.lineTo(15, -8);
      ctx.moveTo(9, -16); ctx.lineTo(21, -16); ctx.lineWidth = 3.6;
      ctx.strokeStyle = unit.accent; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      break;
    }
    case 'flyer': case 'imp': {
      wing(-1, unit.classKey === 'imp' ? '#c77dff' : '#ffffff');
      wing(1, unit.classKey === 'imp' ? '#c77dff' : '#ffffff');
      body(10, 27, unit.color); head(-10);
      if (unit.classKey === 'imp') {
        for (const d of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(d * 6, -17);
          ctx.quadraticCurveTo(d * 13, -26, d * 9, -13); ctx.closePath();
          ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
        }
      } else {
        ctx.beginPath(); ctx.arc(0, -15, 9, Math.PI, 0);
        ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(13, 12); ctx.lineTo(25, -10); ctx.lineWidth = 3.4;
        ctx.strokeStyle = '#dfe9f2'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      }
      break;
    }
    case 'lancer': {
      body(12, 30, unit.color); head(-12);
      ctx.beginPath(); ctx.arc(0, -15, 10, Math.PI, 0);
      ctx.fillStyle = '#e3d5ca'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(0, -33); ctx.lineWidth = 4;
      ctx.strokeStyle = unit.accent; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.moveTo(-16, 18); ctx.lineTo(24, -26); ctx.lineWidth = 3.6;
      ctx.strokeStyle = '#8a5a33'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.moveTo(24, -26); ctx.lineTo(30, -33); ctx.lineTo(27, -21);
      ctx.closePath(); ctx.fillStyle = '#dfe9f2'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(18, -16); ctx.lineTo(15, -4);
      ctx.closePath(); ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      break;
    }
    case 'brute': {
      body(17, 30, unit.color); head(-13, 10);
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(d * 8, -19);
        ctx.quadraticCurveTo(d * 20, -28, d * 17, -12); ctx.closePath();
        ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(d * 17, 6, 7, 0, Math.PI * 2);
        ctx.fillStyle = unit.color; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(18, 8); ctx.lineTo(27, -16); ctx.lineWidth = 7;
      ctx.strokeStyle = '#6f4a2f'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      break;
    }
    case 'raider': {
      body(10, 27, unit.color); head(-11);
      ctx.beginPath(); ctx.arc(0, -13, 11, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(0, -22, -11, -13); ctx.closePath();
      ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(-8, -9, 16, 5);
      ctx.fillStyle = '#26303b'; ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-3.4, -6.5, 1.5, 0, Math.PI * 2);
      ctx.arc(3.4, -6.5, 1.5, 0, Math.PI * 2); ctx.fill();
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(d * 9, 6); ctx.lineTo(d * 17, 12);
        ctx.lineWidth = 4; ctx.strokeStyle = unit.color; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d * 17, 12); ctx.lineTo(d * 27, 2);
        ctx.lineTo(d * 20, 14); ctx.closePath();
        ctx.fillStyle = '#dfe9f2'; ctx.fill();
        ctx.lineWidth = 1.8; ctx.strokeStyle = ink; ctx.stroke();
      }
      ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      break;
    }
    case 'boss': {
      ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-24, 22); ctx.lineTo(0, 22);
      ctx.closePath(); ctx.fillStyle = '#5f0f12'; ctx.fill(); ctx.stroke();
      body(15, 32, unit.color); head(-13, 10);
      ctx.beginPath();
      ctx.moveTo(-11, -19); ctx.lineTo(-11, -29); ctx.lineTo(-5, -22); ctx.lineTo(0, -31);
      ctx.lineTo(5, -22); ctx.lineTo(11, -29); ctx.lineTo(11, -19); ctx.closePath();
      ctx.fillStyle = unit.accent; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 14); ctx.lineTo(29, -18); ctx.lineWidth = 5;
      ctx.strokeStyle = '#dfe9f2'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = ink;
      break;
    }
    default: body(12, 29, unit.color); head(-11);
  }
  ctx.restore();
}

export function drawHpBar(ctx, unit, cx, topY, width) {
  const ratio = Math.max(0, unit.hp / unit.maxHp);
  ctx.save();
  ctx.fillStyle = 'rgba(20,28,36,0.85)';
  ctx.fillRect(cx - width / 2 - 1, topY - 1, width + 2, 9);
  ctx.fillStyle = ratio > 0.5 ? '#57cc5e' : ratio > 0.25 ? '#ffb703' : '#ef476f';
  ctx.fillRect(cx - width / 2, topY, width * ratio, 7);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(unit.hp + '/' + unit.maxHp, cx, topY + 7);
  ctx.restore();
}
