// The rooftop stage at dusk: sky, sun, skyline, floor and lanterns.

const W = 1280;
const H = 860;
export const GROUND_Y = 720;

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function drawLantern(ctx, x, y, frame) {
  const sway = Math.sin(frame * 0.02 + x) * 4;
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x + sway, y);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 180, 80, 0.2)';
  ctx.beginPath();
  ctx.arc(x + sway, y + 34, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d45';
  ctx.beginPath();
  ctx.roundRect(x + sway - 22, y + 8, 44, 52, 18);
  ctx.fill();
  ctx.fillStyle = '#c24e00';
  ctx.fillRect(x + sway - 22, y + 26, 44, 4);
  ctx.fillRect(x + sway - 22, y + 40, 44, 4);
}

export function drawStage(ctx, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#1c1038');
  sky.addColorStop(0.55, '#57204a');
  sky.addColorStop(0.85, '#b34724');
  sky.addColorStop(1, '#e8823a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.25)';
  ctx.beginPath();
  ctx.arc(640, 560, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(640, 560, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(hash(i) * W, hash(i + 100) * 220, 2, 2);
  }
  // Distant birds, drifting slowly across the dusk sky.
  ctx.strokeStyle = 'rgba(20, 12, 32, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const bx = ((hash(i + 300) * W + frame * 0.25) % (W + 80)) - 40;
    const by = 120 + hash(i + 310) * 130;
    const flap = Math.sin(frame * 0.1 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + flap);
    ctx.quadraticCurveTo(bx, by - 6, bx + 8, by + flap);
    ctx.stroke();
  }
  ctx.fillStyle = '#241a3a';
  for (let i = 0; i < 14; i++) {
    const w = 60 + hash(i + 7) * 90;
    const h = 120 + hash(i + 21) * 200;
    ctx.fillRect(i * 95 - 20, GROUND_Y - h, w, h);
  }
  ctx.fillStyle = '#17102a';
  for (let i = 0; i < 10; i++) {
    const w = 90 + hash(i + 40) * 110;
    const h = 60 + hash(i + 55) * 130;
    ctx.fillRect(i * 135 - 30, GROUND_Y - h, w, h);
  }
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = '#2c1f19';
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  // Plank seams run from the left edge, evenly spaced.
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 10);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  drawLantern(ctx, 120, 90, frame);
  drawLantern(ctx, 1160, 90, frame);
}
