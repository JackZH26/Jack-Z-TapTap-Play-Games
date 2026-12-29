import { beatMotion } from './acting.js'

import { T } from './shapes.js'

import { finishFrame, contacts } from './sunset.js'

import { puppet } from './heroes.js'

import { valley } from './bay.js'

import { lights, horizon } from './daylight.js'

import { cap, len } from './sim.js'

const { sin, cos, PI } = Math

export function* scene(canvas, low, context, options) {
  let gl = new T.WebGLRenderer({
      canvas,
      context,
      ...options,
    }),
    s = new T.Scene(),
    cam = new T.OrthographicCamera(-12, 12, 20, -20, 0.1, 125)
  gl.shadowMap.enabled = !low
  gl.shadowMap.type = T.PCFSoftShadowMap
  s.background = new T.Color(0xd2c0d1)
  s.fog = new T.Fog(0xffecd8, 58, 76)
  const light = lights(s, low),
    sky = horizon(s)
  const introCam = new T.PerspectiveCamera(32, 1, 0.1, 250)
  yield
  const update = yield* valley(s, low, gl)
  const heroes = []
  for (let i = 1; i <= 8; i++) {
    yield
    const actor = puppet(i, !1, low)
    s.add(actor.root)
    heroes.push(actor)
  }
  yield
  const finish = finishFrame(gl, low),
    shadow = contacts(s)
  return {
    gl,
    resize: function resize({ W, H, P, X, Y, dpr }) {
      let scale = Math.min(low ? 1.3 : 2.25, dpr, (low ? 540 : 920) / Math.min(W, H))
      gl.setPixelRatio(scale)
      gl.setSize(W, H, !1)
      Object.assign(cam, {
        left: -X / P,
        right: (W - X) / P,
        top: Y / P,
        bottom: -(H - Y) / P,
      })
      cam.updateProjectionMatrix()
    },
    render: function render(g, t, { W, H, P, sx, sy, tilt }, blend, cover, photo) {
      const player = g.me
      cam.position.set(player.x, 44 * sin(tilt), player.y + 44 * cos(tilt))
      cam.lookAt(player.x, 0, player.y)
      for (let p of heroes) {
        p.root.visible = !1
        p.focus.value = 0
      }
      for (let a of g.alive) {
        if (
          g.visible(player, a) &&
          Math.abs(sx(a.x) - W / 2) < W / 2 + 80 &&
          Math.abs(sy(a.y) - H / 2) < H / 2 + 80
        ) {
          let p = heroes[a.id - 1],
            o = p.root
          p.edge && (p.edge.visible = blend < 0.18)
          p.focus.value = a !== player || cover ? 0 : 1
          o.renderOrder = 0
          o.visible = !cover
          o.position.set(a.x, 0, a.y)
          let ang = PI / 2 - a.face
          let dtTurn = cap(t - (p.lastPose ?? t - 0.024), 0.001, 0.092)
          if (p.owner !== a) {
            p.owner = a
            o.rotation.y = ang
            p.rush = p.pace = p.brake = p.bank = 0
          }
          p.lastPose = t
          const diff = Math.atan2(sin(ang - o.rotation.y), cos(ang - o.rotation.y))
          const damp = 1 - Math.exp(-16 * dtTurn),
            pace = len(a.vx, a.vy) / 5
          const charge = g.power(a),
            elapsed = g.t - a.shoot
          const strike = a.shoot
            ? cap(1 - elapsed / [0, 0.21, 0.39, 0.31, 0.35, 0.29, 0.27, 0.24, 0.32][a.id])
            : 0
          const wind = a.fire ? 0.74 * cap((g.t - a.fire.start) / (a.fire.at - a.fire.start)) + 0.26 : 0
          blend >= 0.999
            ? (o.rotation.y = 0.24 * sin(0.76 * t))
            : (o.rotation.y += diff * (1 - Math.exp(-(a.fire || a.hold || strike > 0.72 ? 34 : 19) * dtTurn)))
          const anim = beatMotion(a, p, g, pace, dtTurn, diff)
          p.brake = Math.max(p.brake * Math.exp(-10 * dtTurn), cap(1.86 * (p.pace - pace)))
          p.pace += (pace - p.pace) * damp
          p.bank += (cap(diff, -1, 1) - p.bank) * damp
          const face = PI / 2 - o.rotation.y,
            speed = Math.max(0.71 * pace, p.pace)
          const side = (sin(face) * a.vx - cos(face) * a.vy) / Math.max(1, 5 * pace)
          const forward = (cos(face) * a.vx + sin(face) * a.vy) / Math.max(1, 5 * pace)
          const hurt = cap(1 - 5.6 * (g.t - a.hurt))
          const motion = {
            anim,
            charge,
            bank: p.bank,
            brake: p.brake,
            dash: a.dash ? Math.sin(PI * cap((g.t - a.dash.start) / a.dash.duration)) : 0,
            force: a.strength || 0,
            hand: a.swing % 2 === 0 ? -1 : 1,
            impact: (a.impact || 0) * hurt * Math.sin(hurt * PI),
            hitDir: (a.recoil ?? face) - face,
          }
          p.pose(
            t,
            speed,
            3.04 * a.walk,
            strike,
            cap(1 - 1.68 * (g.t - a.cast)),
            hurt,
            blend > 0.6,
            Math.max(wind, charge),
            side,
            forward,
            motion,
          )
        }
      }
      let camera = cam
      if (blend > 0) {
        camera = introCam
        let a = tilt * (1 - blend) + 0.099 * blend,
          height = (H / P) * (1 - blend) + Math.max(7.7, (4.5 * H) / W) * blend
        camera.aspect = W / H
        camera.fov = 11 + 24 * blend
        camera.far = 450
        let range = (0.5 * height) / Math.tan((camera.fov * Math.PI) / 360),
          aim = 1.89 * blend
        camera.position.set(player.x, aim + range * sin(a), player.y + range * cos(a))
        if (cover) {
          camera.position.set(-0.89, 3.41, -6.8)
          camera.fov = 64
          camera.lookAt(0.069, 3.641, -28)
          if (photo) {
            camera.position.set(...photo.eye)
            camera.lookAt(...photo.look)
            camera.fov = photo.fov
          }
        } else {
          camera.lookAt(player.x, aim, player.y)
        }
        camera.near = 0.1
        camera.updateProjectionMatrix()
      }
      camera.updateMatrixWorld()
      update(g, t, camera, tilt)
      sky(camera, t)
      light(cap(1.14 * (W / H - 0.73)))
      s.fog.near = cover ? 26 : blend ? 12 + camera.position.distanceTo(heroes[player.id - 1].root) : 57
      s.fog.far = s.fog.near + (cover ? 25 : blend ? 32 : 21)
      if (photo) {
        s.fog.near = photo.fog || 26
        s.fog.far = s.fog.near + 22
      }
      shadow(g, cover)
      finish(s, camera, blend)
    },
  }
}
