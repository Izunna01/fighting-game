// Hit sparks: small bursts that mark a landed move and fade fast.

// Deterministic pseudo-random for sparks: same seed, same sparks.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function spawnSparks(sparks, x, y, kind, seed, frame) {
  const rand = mulberry32(seed * 7919 + frame);
  const count = kind === 'block' ? 5 : 9;
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const speed = 2 + rand() * 5;
    // max starts at life so the fade begins at full strength.
    const life = 14 + Math.floor(rand() * 8);
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life,
      max: life,
      size: 14 + rand() * 14,
      kind,
      seed: rand() * Math.PI * 2,
    });
  }
}

export function updateSparks(sparks) {
  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.15;
    s.life -= 1;
  }
  return sparks.filter((s) => s.life > 0);
}
