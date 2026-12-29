import {
  BufferGeometry,
  Float32BufferAttribute,
  DynamicDrawUsage,
  Mesh,
  ShaderMaterial,
  AdditiveBlending,
  DoubleSide,
  Vector3,
  Color,
} from 'three'
import { clamp } from '../game/dungeon.js'

const tau = 2 * Math.PI
const tip = new Vector3(),
  hand = tip.clone(),
  o = tip.clone(),
  aim = tip.clone(),
  q = tip.clone(),
  n = tip.clone()
const c = new Color(),
  rim = new Color()

// Thin traces around the held prop. Expand each line in view space so the
// spear stays legible end-on. The whole batch is one draw even in the well.
export class Focus {
  constructor(parent) {
    const g = (this.geom = new BufferGeometry())
    for (const k of ['position', 'other', 'tint', 'stroke']) {
      const a = new Float32BufferAttribute(2048 * (k === 'stroke' ? 2 : 3), k === 'stroke' ? 2 : 3)
      a.setUsage(DynamicDrawUsage)
      g.setAttribute(k, a)
    }
    const ids = []
    for (let i = 0; i < 2048; i += 4) ids.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
    g.setIndex(ids)
    const shader = new ShaderMaterial({
      transparent: true,
      side: DoubleSide,
      forceSinglePass: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `attribute vec3 other,tint;attribute vec2 stroke;
    varying float x;varying vec3 hue;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     vec2 d=(modelViewMatrix*vec4(other-position,0.)).xy;
     p.xy+=vec2(-d.y,d.x)*stroke.x*stroke.y/max(.00001,length(d));
     gl_Position=projectionMatrix*p;
     x=sign(stroke.x);hue=tint;
    }`,
      fragmentShader: `varying float x;varying vec3 hue;
    void main(){
     float core=1.-abs(x);
     gl_FragColor=vec4(hue*(.68+pow(core,5.)*1.81),core*core);
    }`,
    })
    const mesh = (this.mesh = new Mesh(g, shader))
    mesh.frustumCulled = false
    mesh.visible = false
    mesh.renderOrder = 12
    parent.add(mesh)
    this.size = 0
  }
  line(a, b, width, color, gain, end = gain) {
    const A = this.geom.attributes
    if (this.size >= 2048) return
    for (let j = 0; j < 4; j++) {
      const i = this.size++,
        u = j < 2 ? a : b,
        v = j < 2 ? b : a,
        g = (j < 2 ? gain : end) * this.bright
      A.position.setXYZ(i, u.x, u.y, u.z)
      A.other.setXYZ(i, v.x, v.y, v.z)
      A.tint.setXYZ(i, color.r * g, color.g * g, color.b * g)
      A.stroke.setXY(i, j % 2 ? width : -width, j < 2 ? 1 : -1)
    }
  }
  end() {
    this.mesh.visible = this.size > 0
    if (this.size) {
      this.geom.setDrawRange(0, this.size * 1.5)
      for (const a of Object.values(this.geom.attributes)) {
        a.clearUpdateRanges()
        a.addUpdateRange(0, this.size * a.itemSize)
        a.needsUpdate = true
      }
    }
    this.size = 0
  }
  // Also used on the first contact frame, after the arm constraints have run.
  anchor(actor, tag, out) {
    const w = actor?.held
    if (!w?.visible || w.userData.key !== tag) return false
    w.localToWorld(out.set(0, [1.61, 1.934, 1.236, 1.22][tag], 0))
    return true
  }
  rush(s, e) {
    this.bearing = e.a
    this.wake = [{ t: s.time, x: e.x, z: e.z, h: 0.72 }]
    this.dash = true
  }
  // Record where the body actually travelled, including a wall slide. A
  // projection of the initial dash would run through a shut door.
  travel(fx, s, actor) {
    const wake = this.wake,
      p = s.p,
      t = s.time
    if (!wake) return
    const prev = wake.at(-1),
      speed = Math.hypot(p.x - prev.x, p.z - prev.z)
    if (this.dash && speed > 0.065) {
      const h = actor?.spine?.getWorldPosition(q).y ?? 1
      wake.push({ x: p.x, z: p.z, t, h })
      if (s.save.motion && speed < 1.48) {
        const dir = p.move + Math.PI
        o.set(p.x, 0.16, p.z)
        fx.sparks.add(
          s.clock,
          o,
          c.set(0x73ccff),
          0.149,
          0.259,
          Math.sin(dir) * 2,
          0.76 + Math.random(),
          Math.cos(dir) * 2,
          1,
        )
      }
    }
    if (this.dash && p.dash <= 0) {
      this.dash = false
      if (wake.length > 1) fx.burst(s.clock, p, s.save.motion ? 8 : 2, 0.21, 1.02, 0xa2dfff)
    }
    while (wake.length > 1 && t - wake[0].t > 0.21) wake.shift()
    if (!this.dash && wake.length <= 1) {
      this.wake = null
      return
    }
    c.set(0x4da2ff)
    rim.set(0xdaffff)
    for (let j = 0; j < (this.lite ? 2 : 4); j++) {
      for (let i = 0; i < wake.length; i++) {
        const e = wake[i],
          u = clamp((t - e.t) / 0.211, 0, 1)
        const w = Math.sin(Math.PI * u),
          side = (j % 2 ? -1 : 1) * (0.093 + w * (j < 2 ? 0.25 : 0.45))
        q.set(
          e.x + side * Math.cos(this.bearing),
          0.87 * e.h + (j < 2 ? 0.06 : -0.456) + w * 0.166 * Math.sin(9 * u + j),
          e.z - side * Math.sin(this.bearing),
        )
        if (i) {
          this.line(n, q, 0.119, c, 0.43 * w)
          this.line(n, q, 0.036, rim, 0.74 * w)
        }
        n.copy(q)
      }
    }
  }
  paint(fx, s, actor) {
    const motion = s.p.motion,
      p = actor?.pose
    this.bright = (s.save.motion === 0 ? 0.32 : 1) * (1 - 0.33 * fx.pressure)
    this.lite = fx.stage.q === 0 || s.save.motion === 0
    this.travel(fx, s, actor)
    if (!p || !motion || s.failed || !this.anchor(actor, p.tag, tip)) return
    const tag = p.tag,
      skill = motion.skill,
      k = motion.turn || 0,
      active = p.load,
      hot = p.flare
    const f = clamp(active * 0.78 + hot, 0, 1) * (skill ? 1 : 0.73)
    if (f < 0.012) return
    const weapon = actor.held
    weapon.getWorldPosition(o)
    const a = motion.a ?? actor.angle,
      t = s.time,
      steps = this.lite ? 12 : 25
    const tint = weapon.userData.tint
    c.set(tint)
    rim.set(tag === 0 || tag === 2 ? 0xffdfac : 0xbcefff)
    const point = (x, y, z) => q.set(x, y, z).applyMatrix4(weapon.matrixWorld)
    const arc = (j, r, y, start, span, width, color, g) => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps,
          ang = start + span * u
        point(r * Math.sin(ang), y + j * Math.sin(ang + 0.3), r * Math.cos(ang))
        if (i) this.line(n, q, width, color, g * Math.sin(u * 2.67 + 0.34))
        n.copy(q)
      }
    }
    fx.glow(tip, tip.y, (tag === 3 ? 1.18 : 0.47) + hot * 0.53, tint, 0.48 * f * this.bright)
    if (tag === 0) {
      // Two incandescent edges run up the fuller, followed by the thrust.
      for (const side of [-1, 1]) {
        n.copy(point(side * 0.044, 0.31, 0.009))
        for (let i = 1; i <= 8; i++) {
          const u = i / 8,
            reach = u * clamp(0.14 + p.time * 1.09, 0, 1)
          point(side * 0.044 * (1 - reach * reach), 0.31 + 1.3 * reach, 0.011)
          this.line(n, q, 0.03, i === 8 ? rim : c, f * (0.25 + 0.85 * u))
          n.copy(q)
        }
      }
      if (k === 2 || skill) arc(0, 0.2 - 0.1 * f, 1.33, t * 19, 4.17, 0.026, rim, active * 0.59)
    } else if (tag === 1) {
      for (let b = 0; b < 2; b++) {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps,
            h = t * 16 + u * 9.47 + b * Math.PI,
            r = (0.067 + 0.161 * active) * Math.sin(Math.PI * u)
          point(r * Math.sin(h), 0.53 + 1.39 * u, r * Math.cos(h))
          if (i) this.line(n, q, 0.032, b ? rim : c, f * Math.sin(Math.PI * u))
          n.copy(q)
        }
      }
    } else if (tag === 2) {
      arc(0.016, 0.371, 0.766, t * 7, 5.89, 0.049, c, f * 0.93)
      arc(0.016, 0.272, 1.103, -t * 11, 5.63, 0.032, rim, f * 0.7)
      if (skill) arc(0.04, 0.289 + 0.28 * active, 0.95, t * 9, 5.7, 0.042, c, f * 0.53)
    } else {
      // The supporting hand draws light out of the censer. Its thread ends
      // at the fixed centre of the well even if the caster keeps moving.
      arc(0.13, 0.24 + active * 0.15, 1.22, t * 11, 5.73, 0.043, c, f)
      arc(-0.22, 0.293, 1.22, -t * 13, 4.66, 0.029, rim, f * 0.78)
      if (actor.delivery && skill && motion.loc) {
        actor.delivery.getWorldPosition(hand)
        aim.set(motion.loc.x, 0.24, motion.loc.z)
        fx.glow(hand, hand.y, 0.91, tint, 0.63 * f * this.bright)
        this.thread(tip, hand, t, 0.172, 0.04, c, active * 0.69)
        this.thread(hand, aim, t, 0.28, 0.042, c, hot * 0.69)
        this.thread(hand, aim, t + 1, -0.19, 0.023, rim, hot * 0.51)
      }
    }
    if (hot > 0.13) {
      const length = (tag === 3 ? 0.36 : 0.19) * hot
      const width = 0.044 + 0.023 * hot
      for (let j = 0; j < 2; j++) {
        n.set(j ? 0 : Math.cos(a), j ? 1 : 0, j ? 0 : -Math.sin(a))
        q.copy(tip).addScaledVector(n, length)
        o.copy(tip).addScaledVector(n, -length)
        this.line(q, tip, width, rim, 0, hot * 0.91)
        this.line(tip, o, width, rim, hot * 0.91, 0)
      }
    }
  }
  thread(start, end, t, r, w, color, g) {
    if (g < 0.019) return
    const length = Math.max(start.distanceTo(end), 0.001)
    const x = (end.z - start.z) / length,
      z = (start.x - end.x) / length,
      count = this.lite ? 8 : 19
    n.copy(start)
    for (let i = 1; i <= count; i++) {
      const u = i / count,
        v = r * Math.sin(u * Math.PI),
        theta = 9.2 * u + t * 18
      q.lerpVectors(start, end, u)
      q.x += v * x * Math.sin(theta)
      q.z += v * z * Math.sin(theta)
      q.y += v * (Math.cos(theta) + 0.42)
      this.line(n, q, w, color, g * (0.77 + 0.23 * Math.cos(33 * u - 39 * t)))
      n.copy(q)
    }
  }
  echo(e, u, g) {
    const tag = e.tag,
      f = 1 - u,
      w = e.heavy ? 0.053 : 0.034
    c.set(e.tint)
    rim.set(tag === 0 || tag === 2 ? 0xffedae : 0xc2eeff)
    const target = e.to,
      out = e.startPoint
    if (!out) return
    if (tag === 3 || tag === 1 || (tag === 0 && e.turn === 2)) {
      const h = tag === 3 ? e.level : out.y,
        r = tag === 3 ? 0.21 : 0.083
      aim.set(target.x, h, target.z)
      // A hit scan reaches the target on its first frame. Let the tail
      // withdraw from the weapon, leaving a brief incandescent afterimage.
      tip.lerpVectors(out, aim, u * u)
      this.line(tip, aim, w * 1.74, rim, f * 0.98 * g, f * 0.48 * g)
      this.line(tip, aim, w * 5, c, f * f * 0.41 * g, f * 0.18 * g)
      for (let j = 0; j < 2; j++) this.thread(tip, aim, u + j, r * (j ? 1 : -1), w, c, f * g)
      return
    }
    const sign = e.turn === 1 ? -1 : 1
    const rad = e.r * (tag === 2 ? 0.51 : 0.61)
    const angle = e.arc * (tag === 2 ? 0.389 : 0.42)
    const count = this.lite ? 13 : 24
    for (let j = 0; j < (this.lite ? 1 : 2); j++) {
      for (let i = 0; i <= count; i++) {
        const a = i / count,
          b = sign * (a - 0.5 + u * 0.38) * 2 * angle,
          theta = e.a + b
        const rr = rad * (0.73 + 0.367 * u + 0.15 * a - 0.055 * j)
        const y =
          tag === 2
            ? Math.max(0.19, out.y + 0.14 + sign * (a - 0.5) * 0.38)
            : out.y + (a - 0.5) * sign * (-0.71 + j * 0.15)
        q.set(e.x + Math.sin(theta) * rr, y, e.z + Math.cos(theta) * rr)
        if (i)
          this.line(n, q, j ? 0.026 : 0.094, j ? rim : c, Math.sin(Math.PI * a) * f * g * (j ? 0.83 : 0.61))
        n.copy(q)
      }
    }
  }
}
