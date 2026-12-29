import { clamp, ease, mix } from './route.js'

// Lens, cat and vehicle tracks share one simulation clock. The cut through
// the door is a change of camera between two live views of the same kitten.
export const boardingTime = 4.22
export function pickupMotion(u) {
  const enter = ease(1.78, 2.65, u)
  const lift = ease(2.91, 4.16, u)
  const lower = ease(4.27, 5.37, u)
  const release = ease(5.41, 5.78, u)
  const cabin = u >= boardingTime
  const door = ease(1.52, 2.23, u) * (1 - ease(5.73, 5.97, u))
  const grip = cabin ? 1 - release : ease(2.12, 2.91, u)
  return {
    cabin,
    door,
    lift,
    lower,
    release,
    grip,
    carFront: -1.93 + 13.9 * (1 - clamp(u / 1.51)) ** 2,
    catX: cabin ? mix(-0.076, 0.007, lower) : -1.28 + 0.061 * lift,
    catY: cabin ? mix(0.871, 0.682, lower) : 0.761 * lift,
    catZ: cabin ? mix(-0.315, 0.061, ease(4.19, 5.186, u)) : 0.047 * lift,
    crowd: (0.48 + 0.52 * enter) * (1 - lift),
  }
}
