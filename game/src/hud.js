// HUD, banners and the title screen: the chrome around the fight.
import { FIGHTER_STATS, MAX_HP, MAX_METER, SPECIAL_COST } from './moves.js';

function drawHealthBar(ctx, x, y, w, alignRight, hp, shown, color, name, roundsWon) {
  ctx.fillStyle = '#14101e';
  ctx.fillRect(x - 3, y - 3, w + 6, 32);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, 32);
  const ghostW = Math.max(0, (w * shown) / MAX_HP);
  const fillW = Math.max(0, (w * hp) / MAX_HP);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  if (alignRight) ctx.fillRect(x + w - ghostW, y, ghostW, 26);
  else ctx.fillRect(x, y, ghostW, 26);
  ctx.fillStyle = color;
  if (alignRight) ctx.fillRect(x + w - fillW, y, fillW, 26);
  else ctx.fillRect(x, y, fillW, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillText(name, alignRight ? x + w : x, y - 8);
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(alignRight ? x + w - 12 - i * 22 : x + 12 + i * 22, y + 42, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < roundsWon ? '#ffd24a' : 'rgba(255, 255, 255, 0.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawMeter(ctx, x, y, w, alignRight, meter) {
  ctx.fillStyle = '#14101e';
  ctx.fillRect(x - 2, y - 2, w + 4, 11);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 2, y - 2, w + 4, 11);
  const fillW = Math.max(0, (w * meter) / MAX_METER);
  ctx.fillStyle = meter >= SPECIAL_COST ? '#37e0ff' : '#2a7d99';
  if (alignRight) ctx.fillRect(x + w - fillW, y, fillW, 7);
  else ctx.fillRect(x, y, fillW, 7);
  if (meter >= SPECIAL_COST) {
    ctx.fillStyle = '#37e0ff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = alignRight ? 'right' : 'left';
    // Beside the bar, not under it: the lanterns hang over the bar's ends.
    ctx.fillText('SPECIAL READY', alignRight ? x - 10 : x + w + 10, y + 10);
  }
}

export function drawHUD(ctx, p1, p2, seconds, shown1, shown2) {
  drawHealthBar(ctx, 40, 30, 520, false, p1.hp, shown1, p1.stats.color, p1.stats.name, p1.rounds);
  drawHealthBar(ctx, 720, 30, 520, true, p2.hp, shown2, p2.stats.color, p2.stats.name, p2.rounds);
  drawMeter(ctx, 40, 86, 200, false, p1.meter);
  drawMeter(ctx, 1040, 86, 200, true, p2.meter);
  ctx.fillStyle = '#141021';
  ctx.beginPath();
  ctx.arc(640, 46, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(seconds), 640, 56);
}

export function drawBanner(ctx, text, sub, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#14100a';
  ctx.strokeText(text, 640, 340);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 340);
  if (sub) {
    ctx.font = 'bold 28px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 640, 392);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, 640, 392);
  }
  ctx.restore();
}

export function drawTitle(ctx, frame) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
  ctx.fillRect(0, 0, 1280, 860);
  ctx.textAlign = 'center';
  const logo = ctx.createLinearGradient(320, 180, 960, 180);
  logo.addColorStop(0, '#ff7a1a');
  logo.addColorStop(0.5, '#ffd24a');
  logo.addColorStop(1, '#7fa8c9');
  ctx.font = 'bold 108px sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#14100a';
  ctx.strokeText('EMBER CLASH', 640, 250);
  ctx.fillStyle = logo;
  ctx.fillText('EMBER CLASH', 640, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('A TWO-PLAYER FIGHTING GAME', 640, 300);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe0b3';
  ctx.fillText(`${FIGHTER_STATS.ember.name} — ${FIGHTER_STATS.ember.title}`, 420, 790);
  ctx.fillStyle = '#d7e6f2';
  ctx.fillText(`${FIGHTER_STATS.slate.name} — ${FIGHTER_STATS.slate.title}`, 860, 790);
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  // Under the subtitle, in open sky: the fighters stand below and stay clear.
  ctx.fillText('P1 — MOVE A/D · JUMP W · BLOCK S', 120, 340);
  ctx.fillText('PUNCH F · KICK G · SPECIAL R', 120, 368);
  ctx.textAlign = 'right';
  ctx.fillText('P2 — MOVE ←/→ · JUMP ↑ · BLOCK ↓', 1160, 340);
  ctx.fillText('PUNCH K · KICK L · SPECIAL P', 1160, 368);
  const blink = frame % 70 < 45 ? 1 : 0.3;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 700);
  ctx.restore();
}
