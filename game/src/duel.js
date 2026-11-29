// The two fighters' shared space: overlap tests, facing and body collision.

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function faceEachOther(p1, p2) {
  for (const [self, other] of [[p1, p2], [p2, p1]]) {
    if (!self.busy) self.facing = self.facingTo(other.x);
  }
}

export function pushApart(p1, p2) {
  const a = p1.bodyBox();
  const b = p2.bodyBox();
  if (!boxesOverlap(a, b)) return;
  if (!p1.onGround || !p2.onGround) return;
  const overlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  if (overlap <= 0) return;
  const push = overlap / 2 + 1;
  const dir = p1.x <= p2.x ? -1 : 1;
  // Same bounds as the fighters' own movement clamp, so a shove never
  // wedges a fighter further inside than walking could.
  p1.x = Math.max(60, Math.min(1220, p1.x + dir * push));
  p2.x = Math.max(60, Math.min(1220, p2.x - dir * push));
}
