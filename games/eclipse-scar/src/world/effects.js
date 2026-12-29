import * as T from 'three'
import { rapture } from './fracture.js'
import { markedDoor, pavingRoute, trace } from '../game/wayfinding.js'
import { Thresher } from './thresher.js'
import { Squall } from './squall.js'
import { omen } from './portents.js'
import { finalBeat, BRACE_LEAD } from '../game/foes.js'
import { Focus } from './focus.js'
import { Glance } from './contact.js'
import { Invocations } from './invocations.js'
import { v, destroy, TAU } from './geometry.js'
import { clamp, heading, at, distance } from '../game/dungeon.js'
import { lastOath } from './helios.js'
import { vowLights } from './votive.js'
import { machinery } from './mechanisms.js'
import { Runes, Sparks } from './runes.js'
import { weapons, gradeColor, grade } from '../game/arsenal.js'
const U = (value) => ({ value }),
  pi = Math.PI
const smooth = (x) => 1 - (1 - x) ** 3
const base = v(),
  head = v(),
  q = v(),
  direction = v(),
  up = v(0, 1, 0)
const flare = new T.Color(),
  socket = v(),
  cinder = v(),
  knuckle = v(),
  thread = v()
const warm = (value) => {
  const a = clamp(value, 0, 1)
  return a * a * (3 - 2 * a)
}
function pointOf(actor, out, second = false) {
  if (!actor) return false
  const weapon = actor.held
  if ((second || !weapon) && actor.delivery) {
    actor.delivery.getWorldPosition(out)
  } else if (weapon) {
    const k = weapon.userData.key,
      reach =
        k === 'archer'
          ? 0.78
          : k === 'heavy' || k === 'dead'
            ? 1.02
            : (weapon.userData.end / weapon.scale.y) * 0.893
    weapon.localToWorld(out.set(0, reach, k === 'archer' ? -0.068 : 0))
  } else return false
  return true
}
function stripe() {
  const geom = new T.PlaneGeometry(1, 1, 48, 1)
  const p = geom.attributes.position
  for (let i = 0; i <= 48; i++)
    for (let side of [0, 1]) {
      const a = (i / 48 - 0.5) * pi
      const r = 1 - side * 0.27 * Math.sqrt(Math.max(0, Math.sin((i * pi) / 48)))
      p.setXYZ(i + side * 49, r * Math.sin(a), 0, r * Math.cos(a))
    }
  geom.computeBoundingSphere()
  return geom
}
const effects = {
  loop: () => new T.TorusGeometry(1, 0.011, 5, 72),
  halo: () => new T.TorusGeometry(1, 0.033, 5, 72),
  sphere: () => new T.SphereGeometry(1, 20, 12),
  wall: () => new T.CylinderGeometry(1, 1, 1, 56, 1, true),
  spike: () => new T.OctahedronGeometry(1),
  rod: () => new T.CylinderGeometry(1, 1, 1, 6, 1),
  disk: () => new T.CircleGeometry(1, 56),
  stripe,
  banner: () => new T.PlaneGeometry(1, 1),
  flame: () => new T.ConeGeometry(0.45, 1, 9, 1, true),
}
const softVert = `varying vec2 t;varying vec3 n;varying vec3 eye;
void main(){t=uv;n=normalize(normalMatrix*normal);vec4 view=modelViewMatrix*vec4(position,1.);eye=-view.xyz;gl_Position=projectionMatrix*view;}`
const softFrag = `varying vec2 t;varying vec3 n;varying vec3 eye;
uniform vec3 c;uniform float alpha,style,f;
void main(){
 float k=1.;
 if(style<.5){
  k=pow(max(0.,1.-2.*distance(t,vec2(.5))),2.);
 }else if(style<1.5){
  float rim=clamp(1.-abs(dot(normalize(n),normalize(eye))),0.,1.);
  k=.037+pow(rim,3.55)*.66+.063*pow(max(0.,sin(t.y*61.-f*3.)),12.);
 }else if(style<2.5){
  k=pow(max(0.,1.-t.y),2.)*(.31+.29*sin(t.x*188.+f*3.)+.48*pow(max(0.,sin(t.x*294.-f*7.)),6.));
 }else if(style<3.5){
  k=pow(max(0.,t.y),1.45)*pow(max(.001,sin(t.x*3.14159)),.5)*(.77+.34*sin(t.y*57.));
 }else{
  k=(1.-t.y)*(.47+.48*pow(max(.0,sin(37.*t.x+2.*f)),4.));
 }
 gl_FragColor=vec4(c+vec3(.29)*k*k,k*alpha);
}`
const softness = { banner: 0, sphere: 1, wall: 2, stripe: 3, flame: 4 }
class Pool {
  constructor(group) {
    this.parent = group
    this.batches = {}
    this.frame = 0
  }
  begin(t) {
    this.t = t
    this.frame++
    for (const b of Object.values(this.batches)) b.count = 0
  }
  get(key, color, opacity, x, y, z) {
    const b = (this.batches[key] ||= { count: 0, items: [], geom: effects[key]() })
    let m = b.items[b.count]
    if (!m) {
      const flags = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }
      const mat =
        key in softness
          ? new T.ShaderMaterial({
              ...flags,
              uniforms: { c: U(new T.Color()), alpha: U(1), style: U(softness[key]), f: U(0) },
              vertexShader: softVert,
              fragmentShader: softFrag,
            })
          : new T.MeshBasicMaterial(flags)
      mat.forceSinglePass = true
      m = new T.Mesh(b.geom, mat)
      m.renderOrder = 8
      b.items.push(m)
      this.parent.add(m)
    }
    b.count++
    const k = m.material
    m.visible = true
    m.position.set(x, y, z)
    m.rotation.set(0, 0, 0)
    m.scale.setScalar(1)
    if (k.uniforms) {
      k.uniforms.c.value.set(color)
      k.uniforms.alpha.value = opacity
      k.uniforms.f.value = this.t
    } else {
      k.color.set(color)
      k.opacity = opacity
    }
    return m
  }
  end() {
    for (const b of Object.values(this.batches))
      for (let j = b.count; j < b.items.length; j++) b.items[j].visible = false
  }
}
export class Effects {
  constructor(stage) {
    this.stage = stage
    const g = (this.group = new T.Group())
    stage.current.scene.add(g)
    this.pool = new Pool(g)
    this.runes = new Runes(g)
    this.sparks = new Sparks(g)
    this.invocations = new Invocations(g)
    this.focus = new Focus(g)
    this.particles = stage.current.r.boss ? new Squall(g, stage) : null
    this.glance = this.particles ? new Glance() : null
    this.thresher = stage.current.r.id === 16 ? new Thresher(g, stage, this.particles) : null
    this.shards = stage.current.r.boss ? rapture(g, stage) : null
    this.dawn = stage.current.r.id === 16 ? lastOath(g) : null
    this.votive = this.dawn ? vowLights(g) : null
    this.light = stage.current.slash
    this.light.intensity = 0
    this.inks = []
  }
  prime() {
    // One invisible representative of each pooled material, reused on demand.
    this.pool.begin(0)
    for (const key of ['loop', 'banner']) this.pool.get(key, 0, 0, 0, 0, 0).visible = false
  }
  burst(t, e, n = 24, height = 0.81, power = 3.2, color = e.tint) {
    this.sparks.shower(t, v(e.x, height, e.z), color || 0xffc877, n, power)
  }
  shine(e, w) {
    const l = this.light
    if (l.intensity > w) return
    l.intensity = w
    l.position.set(e.x, 1.35, e.z)
    l.color.set(e.tint || 0xffb875)
  }
  emit(e, s) {
    const t = s.clock,
      p = s.p,
      k = e.type
    // Simulation can issue several events before the next render. Delay the
    // socket lookup until the actor for this frame has actually been posed.
    if (
      !e.placed &&
      (k === 'foot' || k === 'edge' || (e.tag != null && ['bolt', 'pike', 'rend'].includes(k)))
    ) {
      ;(this.contacts ??= []).push(e)
      return
    }
    this.particles?.emit(e, s)
    const save = (life, props = {}) => this.inks.push({ ...e, start: t, life, ...props })
    switch (k) {
      case 'foot': {
        const speed = clamp(e.speed * 0.146, 0.33, 1.16)
        if (e.wet) save(0.61, { r: 0.38 + 0.15 * speed, tint: 0xafd5ed })
        if (s.save.motion && (e.wet || !this.particles)) {
          socket.set(e.x, 0.143, e.z)
          for (let j = 0; j < (e.wet ? 6 : 3); j++) {
            const a = e.a + pi + (Math.random() - 0.5) * 1.95,
              z = (0.46 + Math.random()) * speed
            this.sparks.add(
              t,
              socket,
              flare.set(e.wet ? 0xa5cfeb : 0xb6a896),
              e.wet ? 0.083 : 0.22,
              0.15 + Math.random() * 0.132,
              z * Math.sin(a),
              z * (e.wet ? 1.44 : 0.42),
              z * Math.cos(a),
              e.wet ? 1 : 4,
            )
          }
        }
        break
      }
      case 'edge': {
        const bell = e.tag === 2,
          shards = s.save.motion ? (bell || e.skill ? 17 : 6) : 2
        socket.set(e.x, e.y, e.z)
        for (let j = 0; j < shards; j++) {
          const a = e.a + (Math.random() - 0.5) * (bell ? 5.9 : 1.75),
            z = (bell ? 4.26 : 2.04) * (0.17 + Math.random())
          const up = bell ? Math.random() * 3.32 : Math.random() * 1.46 - 0.45
          this.sparks.add(
            t,
            socket,
            flare.set(j % 3 ? e.tint : 0xfff0c6),
            0.065 + Math.random() * 0.122,
            0.16 + Math.random() * 0.192,
            z * Math.sin(a),
            up,
            z * Math.cos(a),
            e.tag === 3 ? 2 : 1,
          )
        }
        const l = this.light,
          power = (s.save.motion ? 1 : 0.32) * (e.skill ? 12 : bell ? 7 : 4)
        if (l.intensity < power) {
          l.color.set(e.tint)
          l.position.copy(socket)
          l.intensity = power
        }
        if (bell && e.y < 0.84 && s.save.motion) {
          this.particles?.dust(t, e.x, 0.16, e.z, e.a, 1.43, 2.26, 0.43)
          save(0.284, { r: 1.29, type: 'pulse' })
        }
        break
      }
      case 'releaseStroke': {
        if (e.kind === 'archer' || e.kind === 'hound') break
        const model = this.stage.activeCast?.rows
        if (!model) break
        for (const [who, actor] of model)
          if (who.id === e.owner && pointOf(actor, socket, e.kind === 'witch')) {
            const n = s.save.motion === 0 ? 3 : who.boss ? 17 : 7
            this.burst(t, socket, n, socket.y, 1.32, e.tint)
            break
          }
        break
      }
      case 'lift':
      case 'land':
        if (e.name === 'pounce') {
          const landing = k === 'land'
          if (landing) save(0.162)
          for (let i = 0; i < (s.save.motion === 0 ? 3 : 13); i++) {
            const dir = e.a + (landing ? 0 : pi) + (Math.random() - 0.5) * 1.677
            const velocity = 1.98 + Math.random() * 3.29
            this.sparks.add(
              t,
              v(e.x, 0.196, e.z),
              flare.set(0xf5dcbe),
              0.136,
              0.211 + Math.random() * 0.15,
              Math.sin(dir) * velocity,
              1.18 + Math.random() * 2.24,
              Math.cos(dir) * velocity,
              4,
            )
          }
        }
        break
      case 'swing':
      case 'wind':
      case 'tell':
      case 'start':
      case 'wave':
      case 'approach':
      case 'early':
      case 'proc':
        return
      case 'hit':
        this.burst(t, e, e.heavy ? 26 : 11, e.height * 0.49, e.heavy ? 3.3 : 1.94)
        this.shine(e, e.heavy ? 14 : 4)
        break
      case 'hurt':
      case 'absorb':
        this.burst(t, e, 22, 1.08, 2.04)
        this.shine(e, 11)
        break
      case 'death':
        this.burst(t, e, e.boss ? 110 : 34, e.boss ? 1.51 : 0.81, e.boss ? 5.3 : 2.14)
        if (e.boss) {
          this.shine(e, 40)
          save(1.36)
        }
        break
      case 'mark':
        this.burst(t, e, 9, 0.93, 1.55)
        save(0.39)
        break
      case 'swap':
        this.burst(t, e, 9, 1.21, 1.19)
        break
      case 'cast':
        return
      case 'heal':
        this.burst(t, e, 21, 1.13, 1.81)
        save(0.45)
        break
      case 'arrival':
      case 'shatter':
      case 'phase':
      case 'finish':
        this.burst(t, e, 88, 1.84, 4.8)
        this.shine(e, 24)
        save(0.69, { r: 5.4 })
        break
      case 'vault':
        this.burst(t, e, 37, 0.58, 2.6)
        this.shine(e, 23)
        save(0.26, { r: 1.51, type: 'pulse' })
        break
      case 'plunge':
        this.burst(t, e, 49, 0.133, 4.68)
        this.shine(e, 48)
        save(0.39, { type: 'pulse' })
        break
      case 'dash':
        this.focus.rush(s, e)
        this.burst(t, e, s.save.motion ? 9 : 3, 0.17, 1.1, 0xa3d8ec)
        break
      case 'evade':
        save(0.27)
        this.burst(t, e, 9, 0.47, 1.47, 0x7edcfc)
        break
      case 'well':
      case 'orbit':
      case 'burn':
        save(e.life)
        break
      case 'comet':
      case 'echo':
      case 'nova':
      case 'counter':
        this.burst(t, e, 33, 0.37, 3.19)
        this.shine(e, k === 'counter' ? 39 : 23)
        save(e.life || 0.42)
        break
      case 'released':
        this.burst(t, e, 27, 1.21, 1.93)
        save(0.49, { type: 'pulse' })
        break
      case 'recovered':
        this.burst(t, e, 17, 1.25, 1.51)
        break
      case 'weights':
        this.burst(t, e, 66, 0.36, 4.46)
        this.shine(e, 20)
        save(0.62, { type: 'nova' })
        break
      case 'victory':
        if (e.wonGame) break
        for (const [i, a] of e.prizes.entries()) {
          const theta = 0.77 + i * 2.3989,
            tint = gradeColor[grade(a)]
          const spot = at(e, theta, 0.85 + i * 0.34)
          save(2.14, { ...spot, type: 'prize', delay: i * 0.12, tint, index: i, start: t + i * 0.12 })
          this.burst(t + i * 0.12, { ...spot, tint }, 23, 0.46, 2.71, tint)
        }
        break
      case 'impact': {
        if (e.shot) {
          const actor = this.stage.activeCast?.rows
          if (actor)
            for (const [owner, a] of actor)
              if (owner.id === e.sender && pointOf(a, socket)) {
                e = { ...e, socket: socket.clone() }
                break
              }
        }
        const trace = omen(e)
        if (trace) save(trace.life, { trace: trace.id })
        else save(0.344)
        if (e.shape === 'circle') {
          this.burst(t, e, e.major ? 42 : 21, 0.13, 2.81)
          this.shine(e, 17)
        } else {
          const n = e.major ? 34 : 16
          for (let j = 0; j < n; j++) {
            const unit = j / n
            const spot =
              e.shape === 'line'
                ? at(e, e.a, unit * Math.min(e.r, 19))
                : at(e, e.a + (unit - 0.5) * e.arc, e.r * (0.79 + Math.random() * 0.22))
            this.sparks.add(
              t,
              v(spot.x, 0.23, spot.z),
              flare.set(e.tint),
              0.19,
              0.31 + Math.random() * 0.2,
              0,
              2.3 + 3 * Math.random(),
              0,
              1,
            )
          }
        }
        break
      }
      case 'rend':
      case 'pike':
      case 'bolt':
      case 'arc':
      case 'reeve':
      case 'pulse':
        save(e.life || 0.28)
        break
    }
  }
  loop(p, r, tint, alpha = 0.71, y = 0.166, wide = false) {
    const m = this.pool.get(wide ? 'halo' : 'loop', tint, alpha, p.x, y, p.z)
    m.rotation.x = pi / 2
    m.scale.setScalar(Math.max(0.001, r))
    return m
  }
  glow(p, y, r, tint, alpha) {
    const m = this.pool.get('banner', tint, alpha, p.x, y, p.z)
    m.quaternion.copy(this.stage.camera.quaternion)
    m.scale.setScalar(r)
    return m
  }
  rod(a, b, tint, w = 0.02, alpha = 0.52) {
    const m = this.pool.get('rod', tint, alpha, (a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5)
    direction.subVectors(b, a)
    m.scale.set(w, direction.length(), w)
    m.quaternion.setFromUnitVectors(up, direction.normalize())
    return m
  }
  wire(a, b, start, end, tint, w, alpha, amount = 0.2, seed = 0) {
    const t = this.pool.t
    const n = this.stage.q === 0 ? 4 : 8
    base.set(a.x, start, a.z)
    const d = distance(a, b)
    if (!d) return
    const x = (b.z - a.z) / d,
      z = -(b.x - a.x) / d
    for (let k = 1; k <= n; k++) {
      const f = k / n,
        r = Math.sin(f * pi),
        j = (amount + Math.sin(f * 14 + seed + t * 5) * 0.026) * r
      head.set(
        a.x + (b.x - a.x) * f + x * j,
        start + (end - start) * f + 0.29 * r,
        b.z * f + a.z * (1 - f) + z * j,
      )
      this.rod(base, head, tint, w, alpha)
      base.copy(head)
    }
  }
  take(e, p, u) {
    const { pool } = this,
      t = pool.t,
      k = e.type,
      a = e.a || 0,
      r = e.r || 2.03,
      tint = e.tint || 0xffdd88
    const f = 1 - u,
      progress = smooth(u)
    if (e.startPoint) {
      this.focus.echo(e, u, 1 - 0.28 * this.pressure)
      return
    }
    if (e.trace !== undefined) {
      this.invocations.cast(e, u)
      return
    }
    if (e.art !== undefined || k === 'counter' || k === 'reeve') {
      this.invocations.cast(e, u)
      if (k === 'reeve' || e.art === 1) return
      if (e.art === 3) {
        this.loop(e, r, tint, 0.53 * f * (1 - 0.62 * this.pressure), 0.153)
        return
      }
      if (e.art === 0 || e.art === 2) {
        this.loop(
          e,
          (e.inner || 0) + (r - (e.inner || 0)) * (0.064 + progress * 0.95),
          tint,
          0.63 * f * (1 - 0.42 * this.pressure),
          0.187,
        )
        if (e.inner) this.loop(e, e.inner, tint, 0.86 * f * (1 - 0.42 * this.pressure))
        return
      }
    }
    if (k === 'land') {
      this.loop(e, 0.35 + 0.691 * progress, 0xecd3b1, f * 0.49, 0.139)
      return
    }
    if (k === 'impact') {
      const color = e.major ? 0xff6532 : 0xf45a2b
      if (e.shape === 'line') {
        const length = e.r
        const m = pool.get(
          'banner',
          color,
          0.93 * f,
          e.x + Math.sin(a) * length * 0.5,
          0.162,
          e.z + Math.cos(a) * length * 0.5,
        )
        m.rotation.order = 'YXZ'
        m.rotation.x = -pi / 2
        m.rotation.y = a
        m.scale.set(e.width * 2.3, length * 1.4, 1)
        const q = at(e, a, length)
        this.rod(base.set(e.x, 0.34, e.z), head.set(q.x, 0.34, q.z), tint, 0.04, f)
        if (e.shot) {
          const tip = e.socket || base.set(e.x, 1.42, e.z)
          this.rod(tip, head.set(q.x, 0.94, q.z), 0xd1edff, 0.026, f * 0.81)
          this.glow(tip, tip.y, 0.77 + 0.36 * f, 0xceeeff, f * 0.92)
        }
      } else if (e.shape === 'cone') {
        const m = pool.get('stripe', color, f, e.x, 0.35 + u * 0.45, e.z)
        m.scale.setScalar(r * (0.38 + 0.67 * progress))
        m.rotation.y = a
        if (e.arc < pi) m.scale.x *= e.arc / pi
      } else {
        const n = e.shape === 'circle' ? 1.18 : 1.56
        pool.get('wall', tint, 0.83 * f, e.x, n * 0.5, e.z).scale.set(r, n, r)
        this.loop(e, r, color, 0.81 * f, 0.173, true)
        if (e.inner) this.loop(e, e.inner, color, 0.68 * f)
      }
    } else if (k === 'rend') {
      const m = pool.get('stripe', tint, 0.87 * f, e.x, 0.95 + 0.43 * u, e.z)
      m.rotation.order = 'YXZ'
      m.rotation.y = a + (e.turn === 1 ? 1 : -1) * (0.63 - 1.31 * progress)
      m.rotation.z = (e.turn === 1 ? 1 : -1) * (0.31 - 0.53 * u)
      m.scale.setScalar(r * (0.58 + 0.43 * progress))
      if (e.heavy) {
        const blade = pool.get('stripe', 0xffdead, 0.67 * f, e.x, 1.056, e.z)
        blade.rotation.copy(m.rotation)
        blade.scale.copy(m.scale).multiplyScalar(0.914)
      }
    } else if (k === 'bolt' || k === 'arc' || k === 'pike') {
      const target = e.to || at(e, a, r),
        reach = distance(e, target)
      if (k === 'pike') {
        const center = at(e, a, 0.49 * reach)
        const m = pool.get('spike', tint, 0.91 * f, center.x, 0.85, center.z)
        m.rotation.y = a
        m.scale.set(Math.max(0.022, e.width * 0.151 * f), 0.104 * f, 0.53 * reach * progress)
        if (e.heavy)
          for (let i = 1; i <= 3; i++) {
            const q = at(e, a, reach * 0.23 * i)
            const n = this.loop(q, e.width * (0.51 - 0.18 * u), tint, 0.76 * f, 0.865)
            n.rotation.set(0, a, t * 3)
          }
      }
      const end =
        k === 'pike' ? target : { x: e.x + (target.x - e.x) * progress, z: e.z + (target.z - e.z) * progress }
      this.rod(base.set(e.x, 1.27, e.z), head.set(end.x, 1.04, end.z), tint, 0.044 * f, 0.87 * f)
      if (k === 'arc')
        for (let i of [-1, 1]) this.wire(e, target, 1.25, 1.11, tint, 0.018, 0.72 * f, i * 0.26)
      this.glow(end, 1, 0.94, tint, f)
    } else if (k === 'mark') {
      this.wire(e, p, 0.87, 1.22, tint, 0.012, 0.6 * f)
      const q = { x: e.x + (p.x - e.x) * progress, z: e.z + (p.z - e.z) * progress }
      this.glow(q, 0.94 + 0.41 * Math.sin(u * pi), 0.98, tint, f)
    } else if (k === 'comet' || k === 'counter') {
      const n = Math.min(1, u * 6)
      const height = (1 - n) * 6 + 1
      this.rod(base.set(e.x, height, e.z), head.set(e.x, height + 5, e.z), tint, f * 0.13, f)
      if (k === 'counter') this.wire(e, e.to, 1.4, 1.61, tint, 0.09, f)
      this.glow(e, 1.13, 3.42, tint, f)
    } else if (k === 'well' || k === 'orbit') {
      const isWell = k === 'well',
        v = isWell ? e : p
      const n = e.n || 6,
        ringR = r * (isWell ? 0.33 + 0.61 * f : 0.88)
      const a = t * (isWell ? 3.42 : 4.18)
      for (let j = 0; j < n; j++) {
        const theta = a + (j * TAU) / n,
          spot = at(v, theta, ringR)
        const m = pool.get('spike', tint, 0.75, spot.x, 0.71 + 0.4 * Math.sin(theta * 3), spot.z)
        m.scale.set(0.079, 0.075, 0.69)
        m.rotation.y = theta + pi / 2
      }
      if (isWell) {
        for (let j = 0; j < 3; j++) {
          const m = pool.get('stripe', tint, 0.465, v.x, 0.178 + j * 0.178, v.z)
          m.rotation.set(0.046 * j, a + j * 2, 0.027 * j)
          m.scale.setScalar(ringR * (1 - j * 0.21))
        }
        this.glow(e, 1.1, 3.12, tint, 0.74)
      }
    } else if (k === 'evade') {
      const q = at(e, a, 1.33)
      for (const i of [-1, 1]) {
        this.wire(e, q, 0.48, 0.67, tint, 0.019, 0.68 * f, i * 0.45)
        this.wire(e, q, 0.88, 0.92, 0xffffff, 0.008, 0.51 * f, i * 0.5)
      }
    } else if (k === 'prize') {
      const n = smooth(clamp((u - 0.39) * 1.89, 0, 1))
      const spot = { x: e.x + (p.x - e.x) * n, z: e.z + (p.z - e.z) * n }
      const y = 0.25 + 0.76 * Math.min(1, u * 5.4) + 0.31 * Math.sin(7 * t + e.index)
      const m = pool.get('spike', tint, 1 - n * 0.7, spot.x, y, spot.z)
      m.scale.set(0.141, 0.27, 0.141)
      m.rotation.set(0.35, t * 2, 0)
      this.glow(spot, y, 1.86, tint, f)
      this.rod(base.set(spot.x, 0.1, spot.z), head.set(spot.x, 2.83, spot.z), tint, 0.024 * f, f)
      this.loop(spot, 0.59, tint, f)
    } else if (k === 'burn') {
      const m = pool.get('flame', tint, 0.8 * f, e.x, 0.64, e.z)
      m.scale.set(r * 2, 1.64, r * 2)
      m.rotation.y = t * 0.27
      this.loop(e, r, tint, 0.57)
    } else {
      const ash = k === 'foot',
        spark = k === 'heal' || k === 'cast' || k === 'swap'
      if (spark) {
        this.glow(p, 1.13, 2.31, tint, 0.48 * f)
        this.loop(p, 1.22 - f * 0.32, tint, 0.74 * f, 1.61 * u + 0.16)
      } else {
        this.loop(e, r * (0.064 + progress * 0.95), tint, (ash ? 0.27 : 0.92) * f, 0.13 + 0.084 * u)
        if (k === 'nova' || k === 'echo' || k === 'phase' || k === 'death') {
          const m = pool.get('wall', tint, f, e.x, 0.57, e.z)
          m.scale.set(r * progress, 1.97 * f + 0.23, r * progress)
          m.rotation.y = t * 2
          for (let j = 0; j < 3; j++) {
            const blade = pool.get('stripe', tint, 0.68 * f, e.x, 0.29 + 0.26 * j, e.z)
            blade.scale.setScalar((1 - 0.08 * j) * r * progress)
            blade.rotation.set(0.095 * j, pi * j + progress * pi, 0.071 * j)
          }
        }
      }
    }
  }
  // Localize the cue on the leading hand. The floor remains the authoritative
  // hit area. A thin airborne thread terminates there, never on the player.
  accent(s, e, actor) {
    const m = e.motion,
      pose = actor?.pose
    if (!m && !pose?.flare) return
    const magic = e.model === 'severin' || e.model === 'mother' || e.kind === 'witch'
    const palm = e.kind === 'witch',
      bite = e.kind === 'hound'
    const u = m ? clamp((s.time - m.start) / m.wind, 0, 1) : 1
    const age = m ? s.time - m.start - m.wind : 1
    const charge = warm((u - 0.15) / 0.74) * warm((0.129 - age) / 0.201)
    const amount = Math.max(charge, pose?.flare || 0)
    if (amount <= 0.01) return
    const bright = 0xffab60,
      tint = magic ? e.tint : 0xff622b
    if (!pointOf(actor, socket, palm)) {
      this.glow(e, e.height * 0.78 + (e.elevation || 0), 0.93, tint, 0.33 * amount)
      return
    }
    const beam = e.boss ? 1.4 : bite ? 0.624 : 1.02
    this.glow(socket, socket.y, beam * (0.722 + amount * 0.86), tint, amount * 0.81)
    if (s.save.motion === 0) return
    this.glow(socket, socket.y, 0.532 * beam, 0xffebc1, 0.864 * amount)
    if (magic && pointOf(actor, knuckle, !palm)) {
      this.glow(knuckle, knuckle.y, beam * (0.48 + 0.55 * amount), e.tint, 0.61 * amount)
      const sigil = this.pool.get('loop', tint, 0.68 * amount, socket.x, socket.y, socket.z)
      sigil.rotation.set(1.091 + Math.sin(s.time * 4.81) * 0.41, e.a + s.time * 1.36, e.a * 0.5)
      sigil.scale.setScalar((0.29 + 0.108 * amount) * beam)
      if (this.stage.q !== 0) {
        const small = this.pool.get('loop', bright, 0.56 * amount, socket.x, socket.y, socket.z)
        small.rotation.set(0.43, 1.834 - s.time * 3.2, s.time * 1.54)
        small.scale.setScalar(0.246 * beam)
      }
    }
    if (bite && u < 0.93) {
      const y = socket.y
      this.rod(
        cinder.set(socket.x - 0.133 * Math.cos(e.a), y + 0.136, socket.z + 0.133 * Math.sin(e.a)),
        thread.set(socket.x + 0.133 * Math.cos(e.a), y + 0.136, socket.z - 0.133 * Math.sin(e.a)),
        bright,
        0.012,
        amount * 0.72,
      )
    }
    if (!magic || !m) return
    for (const h of s.haz)
      if (h.owner === e && h.shape === 'circle') {
        const remain = h.len - h.age
        if (remain > 0.23 || remain < 0) continue
        const p = 1 - remain / 0.23
        cinder.set(h.x, 0.417, h.z)
        thread.copy(socket).lerp(cinder, p)
        thread.y += Math.sin(pi * p) * 2.86
        const power = warm(p * 4)
        this.glow(thread, thread.y, 1.45, tint, power)
        if (this.stage.q !== 0) {
          const q = Math.max(0, p - 0.19)
          cinder.lerpVectors(socket, cinder, q)
          cinder.y += Math.sin(pi * q) * 2.86
          this.rod(cinder, thread, 0xffefc4, 0.026, power * 0.874)
        }
        break
      }
  }
  frame(s, dt) {
    const t = s.clock,
      p = s.p,
      pool = this.pool
    if (s.room.id === 15) {
      this.mechanism ??= machinery(this.group)
      this.mechanism(s)
    }
    this.runes.draw(s)
    // The falling lines outlive the main impact. Keep the floor readable until the last one resolves.
    const urgent = s.haz.some((h) => h.major || h.owner?.boss)
    const elapsed = clamp(dt || 0, 0, 0.12)
    this.pressure = urgent
      ? Math.min(1, (this.pressure || 0) + elapsed * 10)
      : Math.max(0, (this.pressure || 0) - elapsed * 4)
    pool.begin(t)
    this.invocations.begin(this.pressure)
    const hero = this.stage.activeCast?.rows.get(p)
    this.focus.paint(this, s, hero)
    if (this.contacts?.length) {
      for (const e of this.contacts) {
        if (e.type === 'foot') {
          const toe = hero?.shoes?.[e.side > 0 ? 1 : 0]
          if (toe) {
            toe.getWorldPosition(socket)
            e.x = socket.x
            e.z = socket.z
          }
        } else if (this.focus.anchor(hero, e.tag, socket)) {
          if (e.type === 'edge') {
            e.x = socket.x
            e.y = socket.y
            e.z = socket.z
          } else {
            e.startPoint = socket.clone()
            e.to ??= at(e, e.a, e.r)
          }
        } else if (e.type === 'edge') continue
        this.emit({ ...e, placed: true }, s)
      }
      this.contacts.length = 0
    }
    if (!s.started && !s.won && s.room.id === 1 && s.en[1] && !s.save.cleared.length && s.save.motion) {
      const a = heading(p, s.en[1])
      for (let i = 0; i < 3; i++) {
        const u = (t - 0.54 - i * 0.147) / 2.1
        if (u < 0 || u % 1 > 0.67) continue
        const life = (u % 1) / 0.67,
          fade = Math.sin(life * pi) * (0.8 - i * 0.17)
        const pt = at(p, a, 1.19 + life * 3.91)
        this.glow(pt, 0.19, 0.47, 0x6ec5ff, fade)
        this.glow(pt, 0.19, 0.16, 0xedffff, fade)
      }
    }
    const guiding = markedDoor(s)
    if (guiding && distance(p, guiding) > 2.22) {
      if (this.trailGate !== guiding || !this.trail?.length || distance(p, this.trail[0]) > 0.27) {
        this.trailGate = guiding
        this.trail = pavingRoute(s.room, p, guiding)
      }
      for (let i = 0; i < 8; i++) {
        const pulse = s.save.motion ? 0.5 - 0.5 * Math.cos(t * 4.67 - i * 1.1) : 0.7
        const dot = trace(this.trail, 1.19 + i * 0.877)
        if (!dot) break
        if (distance(dot, guiding) < 1.38) continue
        const y = 0.135 + 0.078 * pulse,
          alpha = (0.35 + 0.65 * pulse) * (1 - 0.049 * i)
        pool.get('spike', 0xadffff, alpha, dot.x, y, dot.z).scale.set(0.046, 0.112, 0.046)
        this.glow(dot, y, 0.692, 0x37ddff, alpha * 0.94)
      }
    }
    this.light.intensity *= Math.exp(-dt * 9)
    this.shards?.(s, this)
    this.dawn?.(s, this)
    if (s.boss) this.thresher?.pose(s, dt)
    this.glance?.frame(s, this)
    this.particles?.frame(s, dt)
    this.inks = this.inks.filter((e) => {
      const f = (t - e.start) / e.life
      if (f >= 0 && f <= 1) this.take(e, p, f)
      return f < 1
    })
    this.invocations.end()
    this.focus.end()
    for (const e of s.en) {
      if (e.hp <= 0 || e.appear < 0.54) continue
      if (e.veil) {
        pool
          .get('sphere', e.tint, 0.151, e.x, e.height * 0.52 + (e.elevation || 0), e.z)
          .scale.set(1.76, e.height * 0.612, 1.76)
      }
      if (e.guard) {
        this.wire(e, s.boss, 1.31, 1.86, e.tint, 0.024, 0.61, 0.5 * Math.sin(t))
      }
      if (e.brand > 0 || e.expose > 0) this.loop(e, e.radius + 1.09, 0xffd369, 0.79)
      if (!e.object) this.accent(s, e, this.stage.activeCast?.rows.get(e))
    }
    if (s.veil > 0 && !s.failed && !s.closing) {
      pool.get('sphere', 0x87ddef, 0.196, p.x, 1.04 + (p.elevation || 0), p.z).scale.set(0.93, 1.17, 0.93)
      this.loop(p, 1.069, 0x83e4ff, 0.64)
    }
    if (s.balance && !s.won && !s.balance.lock) {
      const z = s.balance
      this.glow(z, 0.19, 3.88, 0x59efed, 0.37)
      for (let j = 0; j < 3; j++) {
        const p = at(z, (TAU * j) / 3 + t * 0.58, 2.47),
          h = 0.23 + 0.09 * Math.sin(4 * t + j)
        pool.get('spike', 0x75fff1, 0.87, p.x, h, p.z).scale.set(0.063, 0.18, 0.063)
      }
    }
    if (s.lamp && !s.won) this.glow(s.lamp, 1.39 + 0.17 * Math.sin(t * 3), 2.36, 0x58ffcd, 0.81)
    const brace = s.brace
    const timeToAnswer = brace ? brace.len - brace.age - finalBeat(brace) : 1
    const answer = timeToAnswer <= 0
    const fold = brace ? clamp(timeToAnswer / BRACE_LEAD, 0, 1) : 1
    if (brace) {
      const shine = s.save.motion ? Math.max(0, 1 + timeToAnswer * 7) : 0
      const col = answer ? 0xfffcdc : 0x87dfff
      const radius = 1.11 + fold * 0.55
      for (let i = 0; i < 2; i++) {
        const sweep = pool.get('stripe', col, answer ? 0.896 : 0.46, p.x, 0.178, p.z)
        sweep.scale.setScalar(radius)
        sweep.rotation.y = this.stage.orbit + (i === 0 ? 1 : -1) * (pi / 2 + 0.367 * fold)
      }
      if (answer) {
        this.loop(p, 1.024, 0xd9faff, 0.95, 0.235, true)
        this.glow(p, 0.56, 1.82 + shine * 1.88, 0xacdfff, 0.5 + shine * 0.22)
      }
    }
    for (const [i, m] of s.marks.entries()) {
      const a = brace
        ? this.stage.orbit + (i === 0 ? 1 : -1) * (1.105 + 0.765 * fold)
        : t * 2.25 + (TAU * i) / 3
      const point = at(p, a, brace ? 1.12 + 0.55 * fold : 0.926)
      const tint = answer ? 0xfff6d8 : s.marks.length === 3 ? 0xffcd79 : 0xb0efff
      const n = pool.get('spike', tint, 0.98, point.x, 1.05 + 0.38 * Math.sin(a * 1.94), point.z)
      n.scale.set(0.05, 0.172, 0.073)
      n.rotation.set(0.42, -a, 0.38)
      if (brace) {
        n.scale.multiplyScalar(answer ? 1.88 : 1.35)
        n.position.y = 0.76
        n.rotation.set(0, a, 0)
      }
      this.glow(point, n.position.y, 0.76, tint, 0.63)
      if (distance(m, p) < 13.8) {
        this.wire(p, m, 0.83, 0.42, tint, 0.012, 0.49, 0.36, i)
        this.loop(m, 0.39, tint, 0.66, 0.165)
      }
    }
    this.votive?.(s)
    for (const m of s.remnants) {
      this.loop(m, 1.74, 0xeaeaff, 0.83)
      this.glow(m, 1.35, 2.85, 0x85e1ff, 0.91)
    }
    pool.end()
    this.sparks.tick(t, this.stage)
  }
  dispose() {
    this.light.intensity = 0
    destroy(this.group)
  }
}
