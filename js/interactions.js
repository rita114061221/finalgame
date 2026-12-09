export const INTERACTION_RADIUS = 72;
export function nearestObject(room, position) {
  return room.objects.map(object => ({ object, distance: Math.hypot(position.x - object.x, position.y - object.y) }))
    .filter(entry => entry.distance <= INTERACTION_RADIUS)
    .sort((a, b) => a.distance - b.distance)[0]?.object || null;
}
export const canInteract = (object, position) => Math.hypot(position.x - object.x, position.y - object.y) <= INTERACTION_RADIUS;
