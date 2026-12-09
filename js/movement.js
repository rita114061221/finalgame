export const PLAYER_RADIUS = 12;
export function direction(keys) {
  const has = (...names) => names.some(name => keys.has(name));
  const x = Number(has('d', 'ArrowRight')) - Number(has('a', 'ArrowLeft'));
  const y = Number(has('s', 'ArrowDown')) - Number(has('w', 'ArrowUp'));
  const length = Math.hypot(x, y);
  return length ? { x: x / length, y: y / length } : { x: 0, y: 0 };
}
export function blocked({x,y}, room, radius = PLAYER_RADIUS) {
  const b = room.bounds;
  if (x < b.x + radius || x > b.x + b.w - radius || y < b.y + radius || y > b.y + b.h - radius) return true;
  return room.objects.some(({ bounds: r }) => Math.hypot(x-Math.max(r.x,Math.min(x,r.x+r.w)),y-Math.max(r.y,Math.min(y,r.y+r.h))) < radius);
}
export function move(position, vector, seconds, room, speed = 155) {
  const distance = speed * Math.min(seconds, .1), steps = Math.max(1, Math.ceil(distance / 5));
  const result = { ...position };
  for (let i = 0; i < steps; i++) {
    const x = { x: result.x + vector.x * distance / steps, y: result.y };
    if (!blocked(x, room)) result.x = x.x;
    const y = { x: result.x, y: result.y + vector.y * distance / steps };
    if (!blocked(y, room)) result.y = y.y;
  }
  return result;
}
