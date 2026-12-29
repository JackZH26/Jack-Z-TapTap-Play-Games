export const limit = 18
export function sector(i, angle) {
  const stage = Math.min(2, Math.floor(i / 6))
  const range = [0.76, 0.61, 0.51][stage],
    center = [0.223, 0.19, 0.155][stage]
  const delta = Math.atan2(Math.sin(angle), Math.cos(angle))
  const points = Math.abs(delta) > range ? 0 : Math.abs(delta) <= center ? 200 : 100
  return {
    range,
    center,
    delta,
    points,
  }
}
export function reward(medals, i, midway, streak, lives) {
  const heal = streak > 0 && streak % 3 === 0 && lives < 3
  streak && void 0
  heal && void 0
  18 !== i || midway || void 0
  return heal
}

