const { hypot, min, max, exp, abs } = Math

export function panScale(prefs, z, gear, travel) {
  const sensitivity = z > 1.09 ? prefs.closePan : prefs.pan
  const boost = 10 === gear ? 0.78 : 11 === gear ? 1 + 0.35 * min(1, max(0, (travel - 22) / 58)) : 1
  return ((prefs.reverse ? -1 : 1) * sensitivity * 0.01 * boost) / z
}

export function smoothView(cam, aim, dt, dragging, reduce) {
  const follow = reduce ? 1 : 1 - exp(-min(0.2, dt) * (dragging ? 85 : 30))
  for (const key of ['x', 'y', 'z']) {
    const delta = aim[key] - cam[key]
    cam[key] += abs(delta) < ('z' === key ? 0.0002 : 0.015) ? delta : delta * follow
  }
}

export function pinchStart(a, b, aim, X, Y) {
  const length = max(10, hypot(a.x - b.x, a.y - b.y))
  return {
    length,
    z: aim.z,
    x: aim.x + (0.5 * (a.x + b.x) - X) / aim.z,
    y: aim.y + (0.5 * (a.y + b.y) - Y) / aim.z,
  }
}

export function pinchView(start, a, b, X, Y) {
  const z = min(4, max(1, (start.z * hypot(a.x - b.x, a.y - b.y)) / start.length))
  return {
    z,
    x: start.x - (0.5 * (a.x + b.x) - X) / z,
    y: start.y - (0.5 * (a.y + b.y) - Y) / z,
  }
}
