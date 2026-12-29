import * as T from 'three'
import { workshop } from './workshop.js'
import { garden } from './garden.js'
import { buildPalace } from './palace.js'
import { army } from './army.js'
import { rider } from './riders.js'
import { atmosphere } from './atmosphere.js'
import { cfg, sin, cos, clamp, dist, delta, bearing, revolutions } from './sim.js'
import { V } from './sculpt.js'

export function stage(canvas, streamed = false) {
  const scene = new T.Scene()
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance', alpha: false })
  const gl = renderer.getContext()
  const debug = streamed && gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    !!debug &&
    /swiftshader|llvmpipe|software|basic render|lavapipe|warp\b/i.test(
      gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    )
  // Small embedded windows can have a mouse and a high pixel ratio.
  const mobile =
    matchMedia('(pointer:coarse)').matches ||
    software ||
    (streamed && Math.min(innerWidth, innerHeight) <= 540)
  const camera = new T.PerspectiveCamera(54, 1, 0.18, 240)
  const w = workshop(scene, mobile)
  w.economy = software
  buildPalace(w, scene)
  garden(w)
  w.finish()
  const crowd = army(scene, software ? camera : null),
    cast = [0, 1, 2, 3].map((id) => rider(scene, id))
  const draw = atmosphere(scene, renderer, camera, mobile, software)
  const gallery = { id: 0, theta: 0.78, zoom: 0, hold: 0, clip: -1, start: 0 }
  const fill = new T.DirectionalLight(0xffdfbf, 0.63)
  scene.add(fill)
  const rig = { shot: null, h: 0, y: 0, ttl: 0, shake: 0, offset: 0, track: 0, whirl: 0, finish: 0 }
  let portrait = false,
    ratio = 1
  const limit = software ? 240000 : mobile ? 960000 : 2240000
  let budget = limit,
    submitted = 0,
    fence = null,
    slow = 0,
    fast = 0
  let width = 0,
    height = 0,
    pixelRatio = 0
  function size() {
    const density = Math.min(
      devicePixelRatio,
      Math.sqrt(budget / (innerWidth * innerHeight)),
      software ? 1 : 2,
    )
    if (width === innerWidth && height === innerHeight && pixelRatio === density) return
    width = innerWidth
    height = innerHeight
    pixelRatio = density
    // Resizing clears the canvas. A paused game only paints once on rotation,
    // so the previous buffer's fence must not suppress that paint.
    if (fence) {
      gl.deleteSync(fence)
      fence = null
    }
    ratio = innerWidth / innerHeight
    portrait = ratio < 0.88
    camera.aspect = ratio
    renderer.setDrawingBufferSize(innerWidth, innerHeight, density)
    camera.updateProjectionMatrix()
  }
  // Poll once, never wait for the GPU on the UI thread. Keep the simulation,
  // HUD and camera running while the compositor displays the preceding frame.
  function canDraw() {
    if (!fence) return true
    if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return false
    gl.deleteSync(fence)
    fence = null
    const ms = performance.now() - submitted
    slow = ms > 65 ? slow + 1 : 0
    fast = ms < 23 ? fast + 1 : 0
    if (slow >= 3 || fast >= 120) {
      const pixels = canvas.width * canvas.height
      const next = slow ? Math.max(150000, Math.min(pixels, budget) * 0.64) : Math.min(limit, budget * 1.25)
      if (next !== budget) {
        budget = next
        size()
      }
      slow = fast = 0
    }
    return true
  }
  function reset(h = 0) {
    Object.assign(rig, { shot: null, h, y: 0, ttl: 0, shake: 0, offset: 0, track: 0, whirl: 0, finish: 0 })
  }
  function drag(dx, dy) {
    rig.h += (dx / innerHeight) * 2.95
    rig.y = clamp(rig.y + (dy / innerHeight) * 1.42, -0.24, 0.73)
    rig.ttl = 2.15
  }
  function view(g, t, d, mode) {
    const p = g.p,
      r = rig,
      play = mode === 'play',
      home = mode === 'home'
    let q = g.target
    const threat = g.enemies.find((a) => a.move && !a.move.launched)
    if (!g.lock && threat && (g.guard || (!p.move && p.speed < 2 && dist(p, q) > 4.4))) q = threat
    const exp = (f) => 1 - Math.exp(-f * d)
    const viewing = mode === 'gallery'
    camera.userData.cinema = 0
    r.close = null
    camera.userData.focus = 0
    fill.intensity = 0.62
    if (home || viewing) {
      const arc = sin(t * 0.243) * 0.126
      let a = portrait ? -0.79 + arc : -0.66 + arc
      let len = portrait ? 4.87 : 3.57
      let high = portrait ? 2.043 : 2.275,
        offset = portrait ? 0 : -(0.354 * ratio + 0.047)
      camera.fov = portrait ? 39.1 : 30
      if (viewing) {
        gallery.hold = Math.max(0, gallery.hold - d)
        if (!gallery.hold) gallery.theta += d * 0.124
        a = gallery.theta
        len = (portrait ? 9.51 : innerHeight < 500 ? 9.63 : 8.34) * (1 - gallery.zoom * 0.742)
        camera.fov = portrait ? 38 : 35
        high = (portrait ? 1.97 : 1.67) + (portrait ? 0.436 : 0.735) * gallery.zoom
        offset = 0
      }
      let x = p.x,
        z = p.z
      camera.position.set(x + len * sin(a), high - 0.17 + 0.115 * cos(0.41 * t), z - len * cos(a))
      camera.lookAt(x + offset * cos(a), high, z + offset * sin(a))
      camera.userData.focus = len
      fill.position.set(-1, 4, -7)
      fill.intensity = 1.49
    } else {
      if (play) {
        r.ttl -= d
        const spinning = p.move?.k === 3
        r.whirl += ((spinning ? 1 : 0) - r.whirl) * exp(spinning ? 4.7 : 5.9)
        r.finish +=
          ((spinning ? clamp((revolutions(p.move) - 5.92) * 1.4) : 0) - r.finish) * exp(spinning ? 9 : 5.9)
        if (q && r.ttl <= 0 && !spinning) {
          const gap = dist(p, q),
            angle = bearing(p, q)
          const desired = gap < 3.1 && !g.lock ? r.h + clamp(delta(r.h, angle), -1.67, 1.67) : angle
          const error = delta(r.h, desired)
          const rate = gap < 3 ? 1.65 : 2.69
          const need = g.lock || gap > 5 || Math.abs(error) > (portrait ? 0.17 : 0.44)
          if (need && (g.time > 0.9 || g.lock) && p.move?.k !== 4)
            r.h += clamp(error * exp(g.lock ? 5 : 2.85), -rate * d, rate * d)
          r.y *= Math.exp(-3 * d)
        }
        r.shake *= Math.exp(-13 * d)
        r.track += ((p.move?.k === 4 ? 1 : 0) - r.track) * exp(8)
        r.offset += ((q ? clamp((9 - dist(p, q)) / 7) : 0) - r.offset) * exp(3.1)
      }
      const f = r.h,
        s = sin(f),
        c = cos(f)
      const len =
        (portrait ? 8.93 : 7.35) +
        r.track * 0.76 +
        r.whirl * (portrait ? 6.75 : 3.38) +
        r.finish * (portrait ? 5.8 : 2.95)
      const pitch = 0.49 + r.y + r.offset * 0.182 + r.whirl * (0.31 - 0.13 * r.offset)
      const off = (portrait ? 0.72 : 1.48) * (1 - r.whirl)
      const base = 1.49 + len * sin(pitch)
      const j = play ? r.shake : 0
      camera.fov = (portrait ? 65 : 52) + r.track * 8 + r.offset * 4 + r.whirl * (portrait ? 7 : 9)
      const X = p.x + off * c,
        Z = p.z + off * s
      camera.position.set(
        X - s * len * cos(pitch) + j * sin(221 * t),
        base + j * cos(173 * t),
        Z + c * len * cos(pitch),
      )
      const lead = 3.48 - 2.67 * r.whirl
      camera.lookAt(X + s * lead, 1.03 + 0.41 * r.y, Z - c * lead)
      fill.position.set(-s, 1.4, c)
      const cut = r.shot
      if (cut && play) {
        const t = (g.time - cut.start) / cut.duration
        if (t >= 1 || t < 0 || !g.units[cut.id].hp) r.shot = null
        else {
          const a = g.units[cut.id],
            strong = cut.strong
          const safe = g.enemies.some(
            (e) => e.move && !e.move.launched && e.move.t + 0.3 > cfg[e.move.k].wind,
          )
          const strength = (safe && !cut.id ? 0.21 : 1) * (strong ? 1 : 0.139)
          const ramp = strong ? clamp(t * 13) * clamp((1 - t) * 10) : sin(t * Math.PI) ** 2
          const u = ramp * ramp * (3 - 2 * ramp) * strength
          if (strong && u > 0.25) r.close = cut.id
          const angle = a.yaw + (cut.id ? 1.077 : -0.817) + (t - 0.5) * 0.349
          const anchor = V(a.x, portrait ? 2.13 : 2.29, a.z)
          const radius = portrait ? 6.35 : 4.85
          const target = V(a.x + sin(angle) * radius, 2.06 + t * 0.36, a.z - cos(angle) * radius)
          // Use spherical interpolation so a camera crossing the front half
          // of the orbit never runs straight through a rider.
          const deltaP = camera.position.clone().sub(anchor),
            yaw0 = Math.atan2(deltaP.x, -deltaP.z)
          const arc = yaw0 + delta(yaw0, angle) * u,
            distance = Math.hypot(deltaP.x, deltaP.z) * (1 - u) + radius * u
          const gaze = V(X + s * 3.48, 1.03 + 0.41 * r.y, Z - c * 3.48).lerp(
            anchor,
            Math.min(1, u * (strong ? 1.36 : 1)),
          )
          camera.position.set(
            a.x + distance * sin(arc),
            camera.position.y + (target.y - camera.position.y) * u,
            a.z - distance * cos(arc),
          )
          const side = (cut.id ? 1 : -1) * (portrait ? 0.48 : 0.73) * u
          gaze.x -= cos(arc) * side
          gaze.z -= sin(arc) * side
          camera.lookAt(gaze)
          camera.rotateZ((cut.id ? -0.039 : 0.048) * u)
          camera.fov += ((portrait ? 46 : 34) - camera.fov) * u
          camera.userData.focus = strong && u > 0.33 ? radius + 1.4 : 0
          camera.userData.cinema = u
          fill.position.set(sin(arc) * 3, 5, -cos(arc) * 3)
          fill.intensity = 0.65 + u * 1.5
        }
      }
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function render(g, t, d, mode, effects) {
    view(g, t, d, mode)
    for (const a of g.units) {
      if (mode === 'gallery') {
        cast[a.id].root.visible = a.id === gallery.id
        if (a.id !== gallery.id) continue
        const k = gallery.clip,
          s = cfg[k],
          u = (t - gallery.start) * 0.74
        if (s && u > s.wind + s.live + s.recover) gallery.clip = -1
        cast[a.id].pose(
          {
            ...a,
            x: g.p.x,
            z: g.p.z,
            yaw: 0,
            walk: t * 8,
            gait: k === 4 ? 1 : 0,
            move: k >= 0 ? { k, t: u } : null,
          },
          t,
        )
      } else
        cast[a.id].pose(a, t, a.id ? a.brace > 0 : g.guard, !a.id && mode === 'home', a.id ? 0 : g.fervor)
    }
    effects?.()
    if (rig.close !== null) for (const [i, c] of cast.entries()) if (i !== rig.close) c.root.visible = false
    crowd(t)
    if (!canDraw()) return
    submitted = performance.now()
    const info = draw(t)
    if (streamed) fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    return info
  }
  function project(a, height = 3.45) {
    const pt = V(a.x, height, a.z).project(camera)
    return { x: (innerWidth * (pt.x + 1)) / 2, y: (innerHeight * (1 - pt.y)) / 2, z: pt.z }
  }
  size()
  return { render, reset, drag, size, rig, project, cast, gallery, draw, scene, camera, renderer, crowd }
}
