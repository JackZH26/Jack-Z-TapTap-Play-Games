import { delta, lerp, clamp, passable } from '../game/dungeon.js'
import { combatRange, frameShift, shoulderSpan, containHero } from './span.js'

function smoothstep(v, lo, hi) {
  const u = clamp((v - lo) / (hi - lo), 0, 1)
  return u * u * (3 - 2 * u)
}
// Both rendering levels share the same camera, framing and manual orbit.
export function compose(s, dt) {
  const { p, room: r } = s,
    C = this.camera,
    W = C.aspect
  const pMode = W < 0.95
  const { width: available, height: safeHeight } = this.playArea || this
  const short = !pMode && safeHeight < 590
  // A right thumb rests on the four combat controls on a short display.
  // Allocate space to the controls before fitting the two silhouettes.
  const inset = short ? clamp(136 / Math.max(320, available), 0.08, 0.24) : 0
  this.manual = Math.max(0, this.manual - dt)
  let follow = 0,
    aim = null
  if (s.won && !this.manual && s.save?.motion) {
    for (const g of r.doors) {
      const u = g.x - p.x,
        v = g.z - p.z,
        d = Math.hypot(u, v)
      const lateral = Math.abs(v * g.dx - u * g.dz)
      if (d > 6.31 || lateral > 2.84 || !passable(s, g)) continue
      const facing = Math.cos(p.move) * g.dz + Math.sin(p.move) * g.dx
      if (!((p.running && facing > 0.54) || (this.aim === g && (!p.running || facing > -0.46)))) continue
      aim = g
      this.facing = Math.atan2(-g.dx, -g.dz)
      follow = smoothstep(6.31 - d, 0, 4.38) * (1 - smoothstep(lateral, 1.46, 3.34))
      break
    }
  }
  if (!aim) this.facing = this.preference
  this.aim = aim
  this.gateBlend += (follow - this.gateBlend) * (1 - Math.exp(-dt * (follow > this.gateBlend ? 16 : 5.4)))
  const doorway = this.gateBlend
  const spin = 1 - Math.exp(-dt * (aim ? 6.8 : 9.5))
  this.orbit += delta(this.orbit, this.facing) * spin
  const yaw = this.orbit
  this.intro +=
    ((s.started === false && (!s.won || (s.room.id === 6 && s.clock < 3.25 && s.stat.steps < 0.12)) ? 1 : 0) -
      this.intro) *
    (1 - Math.exp(-dt * 5.6))
  const hall = (s.from && !s.won && !s.boss) || (r.id === 6 && s.from)
  const cut =
    this.intro * (s.save?.motion ?? 1) * (1 - smoothstep(s.clock, hall ? 0.56 : 0, hall ? 2.92 : 1.45))
  const reveal = r.boss || r.id === 3 || r.id === 6
  const lift = cut * (reveal ? 0.058 : 0.012)
  const pitch = lerp(Math.max(0.34, (pMode ? 0.858 : 0.887) - this.look - cut * 0.163 - lift), 0.192, doorway)
  const focus = s.boss && !s.won ? 1.25 : 0.8
  // Horizontal footprint at the focus plane. Compensate for the tapered perspective frustum.
  const fov = lerp(
    clamp(28 / Math.sqrt(W), 19.8, 27.4) + cut * (pMode ? 5 : 6) + lift * 20,
    pMode ? 46 : 40,
    doorway,
  )
  const k = Math.tan((fov * Math.PI) / 360),
    sn = Math.sin(pitch),
    cs = Math.cos(pitch)
  let d = combatRange(r, k, sn, W, pitch, pMode, focus) * this.zoom
  const z = Math.cos(yaw),
    x = Math.sin(yaw)
  let dx = p.x,
    dz = p.z
  if (s.boss?.hp > 0 && !s.won) {
    const dxB = s.boss.x - p.x,
      dzB = s.boss.z - p.z,
      len = Math.hypot(dxB, dzB)
    const f = 0.34 + 0.13 * smoothstep(len, 4.1, 10.1)
    const across = dxB * z - dzB * x
    const ease = smoothstep(Math.abs(across), 2, 7)
    const shift =
      frameShift(r, p, s.boss, x, z, f, sn, cs, k * W, d) + ease * inset * (0.62 * Math.abs(across) + 0.5)
    dx += dxB * f + z * shift
    dz += dzB * f - x * shift
  } else if (hall && cut > 0.001) {
    // Frame the interior across the threshold on first entry. Let movement
    // dissolve this composition immediately without rotating the input axes.
    const center = cut * (pMode ? 0.234 : 0.322)
    dx *= 1 - center
    dz *= 1 - center
  } else if (p.running) {
    dx += 0.53 * Math.sin(p.a)
    dz += 0.53 * Math.cos(p.a)
  }
  const blend = 1 - Math.exp(-dt * (p.dash > 0 ? 22 : 9))
  const wake = r.id === 1 && !s.from && !s.won ? this.intro : 0
  const lead =
    lerp(
      s.boss && !s.won ? 0.27 : (pMode ? 1.33 : 0.88) * (hall ? 1 - cut : 1),
      pMode ? 2.29 - cut * 0.6 : 2.89 - cut * 0.57,
      wake,
    ) * Math.min(this.zoom, 1)
  this.target.x += (dx - x * lead - this.target.x) * blend
  this.target.z += (dz - z * lead - this.target.z) * blend
  this.target.y = lerp(
    (s.boss && !s.won ? 1.25 + (p.elevation || 0) * 0.162 : 0.8) + cut * 0.43 + lift * 2.92,
    1.86,
    doorway,
  )
  if (cut > 0) {
    const entry = d * (hall ? (pMode ? 1.26 : 1.36) : 0.829)
    d += (entry - d) * cut
  }
  if (wake) {
    // Reserve the strip below the title for all three enemies on ultrawide screens.
    const fit = ((5.72 * sn + 2.12 * cs) / (k * (pMode ? 0.85 : 1.05))) * this.zoom
    d += (Math.max(d, fit) - d) * wake
  }
  if (s.boss?.hp > 0 && !s.won) {
    let need = d
    const pad = pMode ? 0.526 : clamp(0.695 - Math.max(0, 460 - this.height) * 0.00095, 0.54, 0.695)
    containHero(this.target, p, x, z, k * W * 0.78, k * pad * 0.83, cs, sn, d * 2.43)
    for (const a of [p, s.boss]) {
      const vx = a.x - this.target.x,
        vz = a.z - this.target.z
      for (const y of [0.1, a === p ? 2 + (p.elevation || 0) : a.height + 0.42 + (a.elevation || 0)]) {
        const depth = vx * x + vz * z,
          vy = y - this.target.y
        const z0 = depth * cs + vy * sn
        const side = vx * z - vz * x
        const limit = 0.918 - (side > 0 ? 1.87 * inset : 0)
        const sx = (Math.abs(side) + shoulderSpan(r, a)) / (k * W * limit)
        const sy = Math.abs(-depth * sn + vy * cs) / (k * pad)
        need = Math.max(need, z0 + Math.max(sx, sy))
      }
    }
    const zoom = Math.min(2.43, need / d)
    this.framing = Math.max(
      zoom * 0.966,
      this.framing + (zoom - this.framing) * (1 - Math.exp(-dt * (zoom > this.framing ? 9 : 2.85))),
    )
  } else this.framing += (1 - this.framing) * (1 - Math.exp(-dt * 4))
  d = lerp(d * this.framing, pMode ? 9.56 : 8.97, doorway)
  this.range = d
  if (s.warp?.reveal != null) d *= s.warp.reveal
  const shake = (s.shake || 0) * (s.save?.motion ?? 1)
  this.current.scene.fog.density = 0.014 * Math.min(1, 14 / d)
  C.fov = fov
  C.updateProjectionMatrix()
  C.position.set(
    this.target.x + x * d * cs + shake * Math.sin(75 * s.clock),
    this.target.y + d * sn + shake * Math.cos(94 * s.clock),
    this.target.z + z * d * cs,
  )
  C.lookAt(this.target)
  C.updateMatrixWorld()
}
