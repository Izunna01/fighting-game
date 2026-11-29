// Everything drawn on the stage: the fighters and the sparks.
// No game logic here: every function takes plain values and draws them.

import { GROUND_Y } from './stage.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}


// Pose: where the hands and feet go for a fighter's state this frame.
function poseFor(f, frame) {
  const moving = f.state === 'walk' ? Math.sin(frame * 0.35) * 12 : 0;
  const pose = {
    lean: 0,
    bob: f.state === 'idle' ? Math.sin(frame * 0.08) * 3 : 0,
    armFront: [20, -104],
    armBack: [-16, -100],
    legFront: [16, 0],
    legBack: [-14, 0],
  };
  if (f.state === 'walk') {
    pose.legFront = [16 + moving, 0];
    pose.legBack = [-14 - moving, 0];
    pose.armFront = [20 - moving * 0.5, -104];
    pose.armBack = [-16 + moving * 0.5, -100];
  } else if (f.state === 'jump') {
    pose.legFront = [22, -18];
    pose.legBack = [-10, -26];
    pose.armFront = [26, -150];
    pose.armBack = [-20, -146];
  } else if (f.state === 'block') {
    pose.armFront = [30, -132];
    pose.armBack = [34, -108];
    pose.lean = -0.06;
  } else if (f.state === 'hit' || f.state === 'blockstun') {
    pose.lean = -0.22;
    pose.armFront = [6, -168];
    pose.armBack = [-24, -160];
  } else if (f.state === 'attack') {
    if (f.moveKind === 'light') {
      pose.armFront = [64, -136];
      pose.lean = 0.12;
    } else if (f.moveKind === 'heavy') {
      pose.legFront = [84, -84];
      pose.lean = -0.12;
      pose.armFront = [30, -120];
    } else {
      pose.armFront = [28, -196];
      pose.lean = -0.1;
    }
  } else if (f.state === 'win') {
    pose.armFront = [18, -200];
    pose.bob = -Math.abs(Math.sin(frame * 0.15)) * 8;
  }
  return pose;
}

function drawDown(ctx, f, frame) {
  const c = f.stats.color;
  const d = f.stats.dark;
  const h = f.stats.height;
  ctx.fillStyle = c;
  rr(ctx, -h / 2, -40, h, 40, 18);
  ctx.fill();
  ctx.fillStyle = f.stats.light;
  ctx.beginPath();
  ctx.arc(h / 2 + 12, -18, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = d;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(h / 2 + 4, -26);
  ctx.lineTo(h / 2 + 20, -10);
  ctx.moveTo(h / 2 + 20, -26);
  ctx.lineTo(h / 2 + 4, -10);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = frame * 0.05 + (i * Math.PI * 2) / 3;
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(h / 2 + 12 + Math.cos(a) * 34, -52 + Math.sin(a) * 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEmber(ctx, f, pose) {
  const c = f.stats.color;
  const d = f.stats.dark;
  const l = f.stats.light;
  const wag = Math.sin(pose.bob * 2 + 1) * 8;
  limb(ctx, -18, -90, -64 - wag, -128, 14, c);
  ctx.fillStyle = l;
  ctx.beginPath();
  ctx.arc(-64 - wag, -128, 9, 0, Math.PI * 2);
  ctx.fill();
  limb(ctx, -6, -70, pose.legBack[0], pose.legBack[1], 13, d);
  limb(ctx, 6, -70, pose.legFront[0], pose.legFront[1], 13, c);
  ctx.save();
  ctx.translate(0, pose.bob);
  ctx.rotate(pose.lean);
  ctx.fillStyle = c;
  rr(ctx, -18, -152, 36, 86, 16);
  ctx.fill();
  ctx.fillStyle = l;
  ctx.beginPath();
  ctx.ellipse(6, -108, 10, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(8, -168, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -182);
  ctx.lineTo(-14, -206);
  ctx.lineTo(4, -188);
  ctx.closePath();
  ctx.moveTo(12, -186);
  ctx.lineTo(14, -210);
  ctx.lineTo(26, -190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = l;
  ctx.beginPath();
  ctx.moveTo(24, -168);
  ctx.lineTo(40, -160);
  ctx.lineTo(24, -156);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(14, -172, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14100a';
  ctx.beginPath();
  ctx.arc(16, -172, 2.5, 0, Math.PI * 2);
  ctx.fill();
  limb(ctx, 0, -138, pose.armBack[0], pose.armBack[1], 11, d);
  limb(ctx, 0, -138, pose.armFront[0], pose.armFront[1], 11, c);
  if (f.state === 'special' || (f.state === 'attack' && f.moveKind === 'special')) {
    ctx.fillStyle = 'rgba(255, 190, 60, 0.85)';
    ctx.beginPath();
    ctx.arc(pose.armFront[0] + 6, pose.armFront[1] - 8, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(pose.armFront[0] + 6, pose.armFront[1] - 8, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSlate(ctx, f, pose) {
  const c = f.stats.color;
  const d = f.stats.dark;
  const l = f.stats.light;
  limb(ctx, -16, -66, pose.legBack[0], pose.legBack[1], 17, d);
  limb(ctx, 16, -66, pose.legFront[0], pose.legFront[1], 17, c);
  ctx.save();
  ctx.translate(0, pose.bob);
  ctx.rotate(pose.lean);
  ctx.fillStyle = c;
  rr(ctx, -42, -162, 84, 100, 20);
  ctx.fill();
  ctx.fillStyle = d;
  rr(ctx, -42, -162, 84, 26, 12);
  ctx.fill();
  ctx.fillStyle = l;
  ctx.beginPath();
  ctx.arc(-40, -150, 14, 0, Math.PI * 2);
  ctx.arc(40, -150, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 30, 45, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -140);
  ctx.lineTo(-4, -116);
  ctx.lineTo(-18, -96);
  ctx.moveTo(20, -150);
  ctx.lineTo(12, -120);
  ctx.stroke();
  ctx.fillStyle = c;
  rr(ctx, -16, -188, 34, 30, 9);
  ctx.fill();
  ctx.fillStyle = '#8ff5ff';
  ctx.beginPath();
  ctx.arc(-6, -174, 4, 0, Math.PI * 2);
  ctx.arc(10, -174, 4, 0, Math.PI * 2);
  ctx.fill();
  limb(ctx, -30, -146, pose.armBack[0], pose.armBack[1], 15, d);
  limb(ctx, 30, -146, pose.armFront[0], pose.armFront[1], 15, c);
  if (f.state === 'special' || (f.state === 'attack' && f.moveKind === 'special')) {
    ctx.fillStyle = 'rgba(140, 220, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(pose.armFront[0] + 6, pose.armFront[1] - 8, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pose.armFront[0] + 6, pose.armFront[1] - 8, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (f.state === 'block' || f.state === 'blockstun') {
    ctx.strokeStyle = 'rgba(180, 230, 255, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(34, -120, 44, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFighter(ctx, f, frame) {
  ctx.save();
  // The shadow stays on the ground and shrinks as the fighter rises.
  const air = Math.max(0, GROUND_Y - f.y);
  const shadowScale = Math.max(0.4, 1 - air / 600);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 12, f.stats.width * 0.7 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  if (f.state === 'ko') {
    drawDown(ctx, f, frame);
  } else if (f.id === 'ember') {
    drawEmber(ctx, f, poseFor(f, frame));
  } else {
    drawSlate(ctx, f, poseFor(f, frame));
  }
  ctx.restore();
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const alpha = Math.max(0, s.life / s.max);
    if (s.kind === 'block') {
      ctx.strokeStyle = `rgba(180, 230, 255, ${alpha})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (1.6 - alpha * 0.6), 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    ctx.strokeStyle = `rgba(255, 220, 90, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + s.seed;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * 4, s.y + Math.sin(a) * 4);
      ctx.lineTo(s.x + Math.cos(a) * s.size, s.y + Math.sin(a) * s.size);
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(255, 250, 220, ${alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}
