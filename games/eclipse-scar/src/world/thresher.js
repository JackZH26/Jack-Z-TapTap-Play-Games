// The end of the scythe carries the broken clapper from the bell tower.
// Drive one end from the posed hand, solve the other in world coordinates.
// Contact with basalt, not a timer, leaves trails of fading heat.
import * as T from 'three'
import { clamp, TAU } from '../game/dungeon.js'
import { v, Batch } from './geometry.js'
import { vitrify } from './obsidian.js'
import { faultMap } from './fault.js'
const { sin, cos, PI, abs, max, min } = Math
const { smoothstep, lerp } = T.MathUtils
const up = v(0, 1, 0),
  M = new T.Matrix4(),
  q = new T.Quaternion(),
  roll = new T.Quaternion()
const p = v(),
  axis = v(),
  k = v(),
  scale = v()
const N = 30,
  section = 0.316
// Keep the upright spikes inside the announced arc even during overshoot.
// Rotate the last sections along the rim in XZ. Neither the contact height
// nor link length changes, and the render pose never rewrites solver history.
function rim(origin, prev, step, r, dir) {
  const x = prev.x - origin.x,
    z = prev.z - origin.z
  const rr = r * r,
    step2 = step.x * step.x + step.z * step.z
  if ((x + step.x) ** 2 + (z + step.z) ** 2 <= rr || step2 < 1e-14) return
  const d = Math.hypot(x, z)
  if (d < 0.001) return
  const dot = clamp((rr - d * d - step2) / (2 * d), -Math.sqrt(step2), Math.sqrt(step2))
  const tangent = dir * Math.sqrt(max(0, step2 - dot * dot))
  step.x = (x * dot + z * tangent) / d
  step.z = (z * dot - x * tangent) / d
}
function steel() {
  const b = new Batch()
  // Alternating twisted links, ridges worn back to the metal along one edge.
  const iron = 0x564454
  const z = (i) => v(0.089 * sin((i * TAU) / 14), 0.148 * cos((i * TAU) / 14), 0)
  for (let i = 0; i < 14; i++) {
    const a = z(i),
      c = z(i + 1)
    b.rod(a, c, 0.033, i % 7 ? iron : 0xcd8c4a, 13, 0.033, 6)
    if (i % 7 < 5)
      b.rod(a.add(v(0.023, 0.007, 0.013)), c.add(v(0.023, 0.007, 0.013)), 0.012, 0xff6411, 14, 0.011, 4)
  }
  b.cyl(0.089, 0, 0, 0.043, 0.034, 0.052, 0xc1883b, 13, 8)
  const mat = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    metalness: 0.69,
    roughness: 0.34,
  })
  mat.userData.hot = { value: 1 }
  mat.onBeforeCompile = (s) => {
    s.uniforms.uFlash = mat.userData.hot
    s.vertexShader =
      'attribute vec3 tile;varying float leak;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nleak=step(13.5,tile.z);')
    s.fragmentShader =
      'uniform float uFlash;varying float leak;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float f=1.-abs(dot(normalize(vViewPosition),normal));
   outgoingLight+=mix(vec3(.36,.096,.013)*f*f,vec3(2.56,.76,.061),leak)*uFlash;
   #include <opaque_fragment>`,
      )
  }
  mat.customProgramCacheKey = () => 'clapper-heat'
  const mesh = new T.InstancedMesh(b.geometry(), mat, N)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  return mesh
}
function clapper() {
  const b = new Batch()
  b.ell(0, 0, 0, 0.245, 0.427, 0.245, 0x322e3b, 18, 0, 0, 0, 12)
  for (let j = 0; j < 9; j++) {
    b.with(0, 0, 0, (TAU * j) / 9, () => {
      b.rock(0, -0.093, 0.243, 0.113, 0.316, 0.155, 0x59473c, 13, -0.21)
      b.rod(v(0, 0.024, 0.293), v(0, -0.28, 0.517), 0.087, 0xb28054, 13, 0.007, 6)
      b.rod(v(0, 0.154, 0.237), v(0, -0.312, 0.378), 0.023, 0xff9231, 14, 0.011, 5)
    })
  }
  for (const d of [-0.204, 0.095, 0.174]) b.ring(0, d, 0, 0.236, 0.029, 0xc8975c, 13, 1.571, 0, 0, 24)
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.37, metalness: 0.66 })
  const tip = b.mesh(vitrify(mat, 0.54, 1))
  tip.frustumCulled = false
  return tip
}
// Two interlocking shells of fire, always following the centre of the
// chain even when it is pointing directly at the camera or lying flat.
function furnace() {
  const g = new T.BufferGeometry(),
    V = 10,
    S = V + 1
  const count = 2 * (N + 1) * S,
    idx = []
  const set = (n, d) =>
    g.setAttribute(n, new T.BufferAttribute(new Float32Array(count * d), d).setUsage(T.DynamicDrawUsage))
  set('position', 3)
  set('axis', 3)
  set('orbit', 3)
  const { position, axis, orbit } = g.attributes
  for (let k = 0; k < 2; k++)
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= V; j++) {
        const p = (k * (N + 1) + i) * S + j
        orbit.setXYZ(p, i / N, (j * TAU) / V, k)
        if (i < N && j < V) idx.push(p, p + 1, p + S, p + 1, p + S + 1, p + S)
      }
  g.setIndex(idx)
  const cfg = { value: new T.Vector3() },
    fields = { value: faultMap() }
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    blending: T.AdditiveBlending,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { cfg, fields },
    vertexShader: `attribute vec3 orbit,axis;
  varying vec3 line;
  varying vec3 radial;
  uniform vec3 cfg;
  void main(){
   float u=orbit.x,d=orbit.z,t=cfg.x;
   float w=orbit.y+t*3.641+d*1.047;
   vec3 right=normalize(cross(axis,abs(axis.y)<.991?vec3(0.,1.,0.):vec3(1.,0.,0.)));
   vec3 tangent=normalize(cross(right,axis));
   vec3 p=right*sin(w)+tangent*cos(w);
   float pulse=.53+.28*sin(31.*u-t*11.)+.155*cos(17.*u+t*7.+d*2.4);
   float r=(.142+.176*d)*(.82+.38*pulse)*mix(.636,1.196,cfg.y);
   float height=max(.0,p.y+.177);
   vec3 vertex=position+r*p;
   vertex.y+=r*d*height*(.646+1.56*pulse);
   line=orbit;radial=p;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(vertex,1.);
  }`,
    fragmentShader: `uniform sampler2D fields;
  uniform vec3 cfg;
  varying vec3 line,radial;
  void main(){
   float t=cfg.x,d=line.z,flow=line.x;
   vec2 tex=vec2(flow*2.38-t*.648,.282*radial.y+.217*radial.x-.57*t+d*.494);
   vec4 a=texture2D(fields,tex);
   vec4 b=texture2D(fields,tex*vec2(2.6,1.73)+vec2(.13*a.g,t*.361));
   float n=.5*a.g+.32*a.a+.31*b.g+.17*b.a-.31*d*max(.0,radial.y);
   float mask=smoothstep(.26+.23*d,.878,n)*mix(1.,.54,d);
   float heat=clamp(.357+.83*cfg.y+.327*flow,0.,1.);
   vec3 hue=mix(vec3(1.73,.058,.006),vec3(3.71,1.13,.043),smoothstep(.53,1.,n)*heat);
   gl_FragColor=vec4(hue,mask*heat*cfg.z*.843);
  }`,
  })
  const mesh = new T.Mesh(g, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 9
  const dir = v()
  mesh.userData.frame = (t, nodes, power, fade) => {
    cfg.value.set(t, power, 1 - fade)
    for (let i = 0; i <= N; i++) {
      dir.subVectors(nodes[Math.min(N, i + 1)], nodes[Math.max(0, i - 1)])
      if (dir.lengthSq() < 1e-8) dir.set(0, 0, 1)
      dir.normalize()
      const a = nodes[i]
      for (let k = 0; k <= 1; k++) {
        const start = (k * (N + 1) + i) * S
        for (let j = start; j < start + S; j++) {
          position.setXYZ(j, a.x, a.y, a.z)
          axis.setXYZ(j, dir.x, dir.y, dir.z)
        }
      }
    }
    position.needsUpdate = axis.needsUpdate = true
  }
  return mesh
}
const pt = () => Array.from({ length: N + 1 }, () => v(0, 0, 0))
export class Thresher {
  constructor(group, stage, fx) {
    this.stage = stage
    this.traces = fx
    this.anchor = v()
    this.ultimate = v()
    this.dir = v()
    this.change = v()
    this.old = pt()
    this.solver = pt()
    this.nodes = pt()
    this.track = pt()
    this.elapsed = 0
    this.wet = 0
    this.mesh = steel()
    this.head = clapper()
    this.fire = furnace()
    group.add(this.mesh, this.head, this.fire)
  }
  // Soft target constraints launch the clapper. The slack side of the chain
  // is free to sag, rebound and drag when it is no longer under tension.
  pose(s, dt) {
    const b = s.boss,
      m = b.motion
    const weapon = this.stage.activeCast?.rows
      .get(b)
      ?.pivot?.children.find((a) => a.userData.key === 'demon' && a.visible)
    const fade =
      s.won || b.hp <= 0 || s.final ? smoothstep(b.death || s.clock - s.finishAt || 0, 0.022, 0.58) : 0
    if (fade >= 0.995 || !weapon) {
      this.traces.heat?.shine?.(null)
      this.mesh.visible = this.fire.visible = this.head.visible = false
      return
    }
    this.mesh.visible = this.fire.visible = this.head.visible = true
    const A = this.anchor
    weapon.localToWorld(A.set(0, 1.26, 0))
    const time = s.time - (m?.start || 0),
      w = m?.wind || 0
    const sweeping = m?.name === 'sweep',
      thrust = m?.name === 'thrust',
      casting = m?.name === 'cast'
    const swing = sweeping ? smoothstep(time, w - 0.162, w + 0.13) : 0
    const returning = !!m?.returning
    const force = m
      ? (returning ? 1 : smoothstep(time, 0, w * 0.61)) * (1 - smoothstep(time, w + 0.21, w + 0.69))
      : 0
    const reachLimit = m?.sector?.r ?? (returning ? 8.28 : 10.75)
    const rimRadius =
      (returning ? lerp(m.sector?.from ?? 10.75, reachLimit, smoothstep(time, 0, w * 0.73)) : reachLimit) -
      0.589
    const radius = sweeping ? rimRadius - 0.076 : thrust ? 7.1 : 5.46
    const phase = (swing - 0.5) * (m?.sector?.arc ?? 3.1) * (returning ? -1 : 1)
    const angle = b.a + lerp(-1.11, sweeping ? phase : casting ? time * 4.29 - 0.76 : 0, force)
    const d = lerp(3.56 + sin(s.time * 1.7) * 0.27, radius, force)
    const lift =
      force *
      (sweeping
        ? (1 - smoothstep(time, w - 0.34, w + 0.006)) *
          (returning ? 0.24 + 1.74 * smoothstep(time, 0, w * 0.61) : 2.71)
        : thrust
          ? 3.44 * (1 - smoothstep(time, w - 0.17, w + 0.07))
          : 3.1)
    this.ultimate.set(
      clamp(b.x + d * sin(angle), -15.37, 15.37),
      0.32 + lift,
      clamp(b.z + d * cos(angle), -15.37, 15.37),
    )
    this.dir.subVectors(this.ultimate, A)
    const len = this.dir.length()
    this.dir.normalize()
    const arch = max(0, 1 - len / (section * N)),
      reach = min(len, section * N)
    for (let i = 0; i <= N; i++) {
      const amount = i / N
      const arc = sin(amount * PI)
      const sag = arc * (1 - force) * 3.51
      const wave = arc * arch * (sin(amount * 6.1 - s.time * 2.27) * 1.31 + 2.28)
      const d = this.track[i]
      d.copy(A).addScaledVector(this.dir, reach * amount)
      d.x += cos(angle) * wave
      d.z -= sin(angle) * wave
      d.y = max(0.123, d.y - sag + arc * force * (0.47 + sin(amount * 9 - s.time * 7) * 0.78))
      if (!this.hasInit) {
        this.old[i].copy(d)
        this.solver[i].copy(d)
      }
    }
    this.hasInit = true
    this.elapsed = min(0.115, this.elapsed + dt)
    const h = 1 / 100
    while (this.elapsed >= h) {
      this.elapsed -= h
      this.step(h, force, phase, sweeping)
    }
    // Rendering may run faster than the fixed solver. Re-attach at every
    // pose and project from the fresh grip, consuming solver slack in order.
    // Do not feed these frame-rate dependent projections back into Verlet.
    this.nodes[0].copy(A)
    for (let i = 1; i <= N; i++) {
      const a = this.nodes[i - 1],
        b = this.nodes[i],
        floor = i === N ? 0.341 : 0.115
      k.subVectors(this.solver[i], a)
      if (k.lengthSq() < 1e-9) k.set(0, 0, 1)
      k.setLength(section)
      if (k.y + a.y < floor) {
        const y = clamp(floor - a.y, -section, section)
        if (k.x * k.x + k.z * k.z < 1e-10) k.x = 1
        k.y = 0
        k.setLength(Math.sqrt(Math.max(0, section * section - y * y)))
        k.y = y
      }
      if (sweeping) rim(s.boss, a, k, rimRadius, returning ? -1 : 1)
      b.addVectors(a, k)
    }
    this.fire.userData.frame(s.clock, this.nodes, force, fade)
    const intensity = 1.03 + force * 1.21 + b.phase * 0.23
    this.traces.heat?.shine?.(b, this.nodes, (1 - fade) * intensity, s.clock, this.stage.q)
    this.mesh.material.userData.hot.value = intensity
    this.head.material.userData.kiln.value.set(s.clock, intensity, 0.54, 1)
    const end = this.nodes[N]
    this.head.position.copy(end)
    this.head.scale.setScalar(1 - fade)
    this.head.rotation.set(1.61 * s.clock, angle, -s.clock * 0.51)
    this.wet += dt * (44 + force * 87) * this.traces.rate
    const R = this.traces.rand
    for (let i = 0; i < N; i++) {
      p.copy(this.nodes[i]).lerp(this.nodes[i + 1], 0.5)
      axis.subVectors(this.nodes[i], this.nodes[i + 1])
      const l = axis.length()
      q.setFromUnitVectors(up, axis.normalize())
      q.multiply(roll.setFromAxisAngle(up, 0.42 * sin(s.clock * 3.14 - i * 0.26) + i * 1.53))
      scale.set(1, max(0.5, l / section), 1).multiplyScalar(1 - fade)
      this.mesh.setMatrixAt(i, M.compose(p, q, scale))
    }
    this.mesh.instanceMatrix.needsUpdate = true
    while (this.wet >= 1) {
      this.wet--
      const i = R() > 0.65 ? N : Math.floor(N * R())
      const y = this.nodes[i],
        a = angle + PI * 0.5 + R()
      if (y.y < 0.29) {
        this.traces.trail(s.clock, a, y.x, y.z, 0.61 + force * 0.39)
      } else if (R() < 0.56) {
        this.traces.flame(s.clock, y.x, y.y, y.z, a, 0.48 + force * 0.47, 0.79)
      } else this.traces.spray(s.clock, y.x, y.y, y.z, a, 2, 1.23, 0xff6e09)
    }
    if (sweeping && swing > 0.16 && swing < 0.984 && force > 0.5 && this.traces.heat) {
      for (let i = 1; i <= N; i++)
        if (this.nodes[i].y < 0.86) {
          const a = this.nodes[i]
          this.traces.heat.print(a.x, a.z, 0.553, 1.338)
        }
    }
  }
  step(dt, force, phase, wide) {
    const pts = this.solver,
      prev = this.old
    pts[0].copy(this.anchor)
    for (let i = 1; i <= N; i++) {
      const a = pts[i],
        b = prev[i],
        guide = this.track[i]
      k.subVectors(a, b).multiplyScalar(a.y < 0.126 ? 0.781 : 0.923)
      b.copy(a)
      a.add(k)
      a.y -= dt * dt * 24.62
      const grab = i === N ? 0.042 + 0.163 * force : 0.009 + force * (wide ? 0.056 : 0.044)
      a.lerp(guide, grab)
      if (a.y < 0.116) {
        a.y = 0.116
        b.y = a.y + min(0, k.y) * 0.186
      }
    }
    const correct = this.change
    for (let n = 0; n < 7; n++) {
      for (let j = 1; j <= N; j++) {
        const i = n % 2 === 1 ? N + 1 - j : j
        const a = pts[i - 1],
          b = pts[i]
        correct.subVectors(b, a)
        const d = max(0.0001, correct.length())
        correct.multiplyScalar(((d - section) / d) * (i === 1 ? 1 : 0.5))
        if (i !== 1) {
          a.add(correct)
          a.y = max(0.115, a.y)
        }
        b.sub(correct)
        b.y = max(i === N ? 0.341 : 0.113, b.y)
      }
    }
  }
}
