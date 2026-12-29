// Uniform offsets between the breath and gait keys. For attacks, cluster the
// samples on both sides of contact. The millisecond knot is the real hit time.
export const opening = {
  dead: [0, 215, 527, 842, 1045, 1170, 1225, 1264, 1325, 1437, 1640],
  archer: [0, 194, 517, 832, 1057, 1160, 1208, 1243, 1304, 1411, 1590],
}
export const palette = 21

// 4 loadouts. Two quiet breaths (looped), 8 gait phases and 4 attacks.
// Compact non-uniform knots leave extra samples around the strike.
export const strikes = [0, 0.41, 0.64, 0.831, 0.927, 1, 1.24, 1.59, 2]
export const kitSize = 3 + 9 + 4 * strikes.length
export const stance = kitSize * 4
