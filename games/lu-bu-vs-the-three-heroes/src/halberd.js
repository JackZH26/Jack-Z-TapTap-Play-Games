import * as T from 'three'
import { V, pi } from './sculpt.js'
import {
  cfg,
  clamp,
  sin,
  cos,
  liveFraction,
  spinHeading,
  spinRadius,
  isFinal,
  revolutions,
  crescentAngle,
  riftLength,
} from './sim.js'

// World-space strips. Their leading edges use the same animation clock and
// distances as the fixed-step hit tests. No tween survives a cancelled cast.
const full = pi * 2,
  steps = 72
const vert = `
 varying vec2 stroke;
 void main(){
   stroke=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const frag = `
 uniform sampler2D paper;
 uniform vec3 ink;
 uniform float power,phase,gilt;
 varying vec2 stroke;
 void main(){
   vec2 uv=stroke;
   float grain=texture2D(paper,vec2(uv.x*.43-phase*.043,uv.y*.29),-1.8).r;
   float hair=texture2D(paper,vec2(uv.x*.047+phase*.008,uv.y*.23),-1.3).r;
   float wash=texture2D(paper,vec2(uv.x*.053,uv.y*.019-phase*.014),-1.).r;
   float y=uv.y+.24*(grain-.5)+.13*(hair-.5)+.34*(wash-.5);
   float tip=smoothstep(0.,.26,uv.x+.26*(hair-.5))*(1.-smoothstep(.90,1.03,uv.x));
   float a=smoothstep(.015,.29,y)*(1.-smoothstep(.84,1.,y));
   a*=mix(.075,1.,smoothstep(.26,.46,hair*.53+grain*.29+uv.x*.18));
   float edge=1.-smoothstep(.012,.056,abs(y-.81));
   vec3 black=vec3(.009,.002,.006);
   vec3 c=mix(black,ink,smoothstep(.39,.77,y+.52*(hair-.5)));
   c+=gilt*(vec3(4.,1.25,.52)*edge+vec3(.41,.018,.01)*pow(y*y,2.));
   float alpha=power*tip*a;
   if(alpha<.012)discard;
   gl_FragColor=vec4(c,alpha);
 }`
const shades = [V(0.026, 0.007, 0.016), V(1.38, 0.011, 0.008), V(3.3, 0.045, 0.009), V(0.49, 0.003, 0.009)]
function sheet(scene, paper, index) {
  const geo = new T.BufferGeometry(),
    idx = [],
    uv = []
  const buf = new T.BufferAttribute(new Float32Array((steps + 1) * 6), 3).setUsage(T.DynamicDrawUsage)
  for (let j = 0; j <= steps; j++) {
    const k = 2 * j
    uv.push(j / steps, 0, j / steps, 1)
    if (j) idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  geo.setAttribute('position', buf)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  const u = {
    paper: { value: paper },
    ink: { value: shades[1] },
    power: { value: 1 },
    phase: { value: 0 },
    gilt: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms: u,
    side: T.DoubleSide,
    depthWrite: false,
    transparent: true,
  })
  mat.forceSinglePass = true
  const o = new T.Mesh(geo, mat)
  o.renderOrder = 6 + index * 0.064
  o.visible = false
  o.frustumCulled = false
  scene.add(o)
  return { o, u, buf }
}
export function halberd(stage, paper, dust) {
  const pool = [],
    blade = V()
  let used = 0,
    clock = 0,
    lastSample = -1
  function stroke(hue, power, gilt, curve) {
    if (power < 0.012) return
    const { buf, u, o } = pool[used] ?? (pool[used] = sheet(stage.scene, paper, used))
    o.visible = true
    u.ink.value = shades[hue]
    u.gilt.value = gilt
    u.power.value = power
    u.phase.value = clock + used++ * 3.7
    for (let j = 0; j <= steps; j++) {
      const x = j / steps,
        w = Math.sqrt(Math.max(0, sin(pi * x)))
      curve(buf, 2 * j, x, w)
    }
    buf.needsUpdate = true
  }
  function arc(buf, i, x, z, h, r, y, width, height, lean = 0) {
    const s = sin(h),
      c = cos(h)
    buf.setXYZ(i, x + s * (r - width), y, z - c * (r - width))
    buf.setXYZ(i + 1, x + s * r + c * lean, y + height, z - c * r + s * lean)
  }
  function line(m, alpha, dt) {
    const s = sin(m.h),
      c = cos(m.h),
      l = cfg[5].range,
      w = cfg[5].width
    const t = m.t - cfg[5].wind,
      v = liveFraction(m),
      tip = riftLength(m)
    const point = (b, i, along, right, y) =>
      b.setXYZ(i, m.x + s * along + c * right, y, m.z - c * along + s * right)
    // The split in the snow is narrow, with an upright leading edge.
    for (const side of [-1, 1]) {
      stroke(3, alpha * (t < 0 ? 0.5 : 0.72), 0.22, (b, i, u, k) => {
        const y = 0.052,
          z = l * u,
          a = side * w
        point(b, i, z, a, y)
        point(b, i + 1, z, a - side * k * 0.14, y + 0.016)
      })
    }
    if (t < 0) return
    const jag = (u) => 0.126 * sin(u * 47) + 0.059 * sin(110 * u) + 0.038 * sin(269 * u)
    for (const side of [-1, 1]) {
      stroke(0, 0.95 * alpha, 0, (b, i, u, k) => {
        const z = u * tip,
          a = jag(z / l),
          r = side * k * (1.28 + 0.21 * sin(u * 91 + side))
        point(b, i, z, a, 0.065)
        point(b, i + 1, z, a + r, 0.071)
      })
      stroke(2, alpha, 0.87, (b, i, u, k) => {
        const z = u * tip,
          a = jag(z / l),
          r = side * k * (0.42 + 0.19 * sin(44 * u))
        point(b, i, z, a + r, 0.08)
        point(b, i + 1, z, a, 0.098)
      })
      stroke(1, 0.87 * alpha, 0.44, (b, i, u, k) => {
        const z = u * tip,
          r = side * (0.1 + 1.29 * k),
          y = (0.6 + 0.66 * u) * k
        point(b, i, z, r * 0.38, 0.1)
        point(b, i + 1, z, r, y * (1.18 + 0.43 * sin(u * 84 + side)))
      })
    }
    stroke(2, alpha, 0.94, (b, i, u, k) => {
      const z = tip * u,
        y = k * (0.59 + 3.67 * u * u) * (1.38 - 0.88 * v)
      point(b, i, z, 0, 0.08)
      point(b, i + 1, z + y * 0.24, jag(z / l) * 0.5, y)
    })
    stroke(2, alpha * (1 - v), 1, (b, i, u, k) => {
      const a = pi * (u * 0.98 - 0.31),
        r = 2.4 + v * 2.1
      point(b, i, 1.16 + cos(a) * r, 0.05, 1.25 + sin(a) * r)
      point(b, i + 1, 1.16 + cos(a) * (r + k * 0.65), 0.08, 1.25 + sin(a) * (r + k * 0.65))
    })
    if (dt > 0 && v < 1) {
      dust.puff(m.x + s * tip, 0.13, m.z - c * tip, Math.ceil(dt * 355), 7.2)
      dust.puff(m.x + s * tip, 0.23, m.z - c * tip, Math.ceil(dt * 210), 5.1, 1)
    }
  }
  function fan(m, alpha, dt) {
    const s = cfg[2],
      v = liveFraction(m),
      angle = crescentAngle(m),
      right = v > 0.5
    const x = m.x,
      z = m.z,
      r = s.range,
      open = clamp(m.t / s.wind)
    stroke(0, alpha * 0.56, 0, (b, i, u, k) =>
      arc(b, i, x, z, m.h + (2 * u - 1) * s.width * open, r, 0.058, k * 0.25, 0.008),
    )
    if (m.t < s.wind) return
    for (let pass = 0; pass <= 1; pass++) {
      const f = clamp((v - pass * 0.5) * 2),
        dir = pass ? -1 : 1
      if (f === 0) continue
      const fade = alpha * (pass ? 1 : 1 - clamp((v - 0.5) * 3.4))
      const reach = pass ? r - (1 - cos(pi * f)) * 0.93 : r
      const front = (cos(pi * f) * -dir + dir) * s.width
      for (let band = 0; band < 3; band++) {
        stroke(
          band === 0 ? 0 : pass ? 2 : 1,
          fade * (band === 2 ? 0.84 : 0.97),
          band === 0 ? 0 : pass ? 0.87 : 0.43,
          (b, i, u, k) => {
            const h = m.h - dir * s.width + front * u
            const radius = reach - (1 - u) * (pass ? 0.24 : 1.13) - band * 0.65
            const y = 0.32 + band * 0.37 + (pass ? 0.92 : 0.48) * (pass ? 1 - u : u) + 0.26 * sin(h * 3)
            arc(b, i, x, z, h, radius, y, k * (band ? 1.05 : 2.14), k * (band === 2 ? 0.13 : 0.51))
          },
        )
      }
    }
    if (v < 1) {
      const h = m.h + angle
      stroke(right ? 2 : 1, alpha, 0.85, (b, i, u, k) => {
        const a = h + sin(u * pi) * 0.48 * (right ? 1 : -1)
        arc(
          b,
          i,
          x,
          z,
          a,
          1.5 + u * (r - 1.5),
          1.86 - u * 1.38,
          k * 0.16,
          k * 0.94,
          (right ? -1 : 1) * k * 0.51,
        )
      })
      if (dt > 0) dust.puff(x + sin(h) * r, 0.56, z - cos(h) * r, Math.ceil(dt * 311), 4.8, right ? 0 : 1)
    }
  }
  function spin(m, alpha, dt) {
    const t = m.t - cfg[3].wind,
      rev = revolutions(m),
      h = spinHeading(m)
    const r = spinRadius(m),
      final = isFinal(m),
      x = m.x,
      z = m.z
    const load = clamp(m.t / cfg[3].wind),
      lift = t < 0 ? load : 1
    const beat = rev % 1,
      fall = final ? clamp((rev - 7) * 4) : 0
    const outer = r * lift
    // The dark outer lip and two broad dry-brush tails leave the centre clear.
    for (const side of [0, pi]) {
      const start = h + side
      stroke(0, alpha * 0.8, 0, (b, i, u, k) => {
        const a = start + u * 3.56
        arc(b, i, x, z, a, outer + 0.06 * sin(a * 17 + rev), 0.051, k * (0.34 + 0.38 * beat), 0.046)
      })
      stroke(1, alpha * 0.93, 0.58, (b, i, u, k) => {
        const a = start + u * 3.72
        arc(b, i, x, z, a, outer - 0.09, 0.105, k * (0.17 + 0.06 * sin(17 * u)), 0.045)
      })
      if (t < 0) continue
      stroke(0, alpha * 0.92, 0, (b, i, u, k) => {
        const a = start - 4.36 * (1 - u),
          y = 0.14 + 0.28 * cos(a * 3 + rev) + 0.61 * u
        const flare = 0.39 * sin(u * 24 + 0.21 * rev) + 0.22 * sin(u * 53) + 0.23 * cos(u * 81)
        arc(
          b,
          i,
          x,
          z,
          a,
          r - 0.15 - 0.42 * (1 - u) + k * flare,
          Math.max(0.085, y),
          k * 1.72,
          (0.91 + flare + 0.57 * fall) * k,
        )
      })
      stroke(side === 0 ? 2 : 1, alpha * 0.94, 0.69, (b, i, u, k) => {
        const a = start - 4.18 * (1 - u),
          y = 0.41 + 0.23 * cos(a * 3 + rev) + 0.63 * u
        arc(
          b,
          i,
          x,
          z,
          a,
          r - 0.32 - 0.62 * (1 - u),
          y,
          k * (0.89 + 0.18 * sin(28 * u)),
          k * (0.56 + 0.59 * fall),
        )
      })
      // Tangent whips break into the snow at the ends of the dry brush.
      stroke(0, alpha * 0.91, 0, (b, i, u, k) => {
        const a = start - 2.43 * (1 - u),
          j = 0.13 * sin(76 * u + rev) + 0.09 * sin(117 * u)
        const rad = r - 0.23 + 0.62 * (1 - u) + j
        arc(
          b,
          i,
          x,
          z,
          a,
          rad,
          0.1 + k * (0.52 + 0.48 * cos(u * 11)),
          k * (0.57 + j),
          k * (0.38 + j),
          -0.42 * k,
        )
      })
      stroke(1, alpha * 0.87, 0.12, (b, i, u, k) => {
        const a = start - 3.74 * (1 - u)
        arc(
          b,
          i,
          x,
          z,
          a,
          r - 0.32 - 0.91 * (1 - u),
          0.14 + 0.48 * k + 0.2 * u,
          k * 0.49,
          k * (0.29 + 0.54 * sin(u * 4 + rev * 0.5) ** 2),
        )
      })
      stroke(2, alpha * 0.93, 0.93, (b, i, u, k) => {
        const a = start - 3.73 * (1 - u)
        arc(
          b,
          i,
          x,
          z,
          a,
          r - 1.19 - 0.82 * (1 - u),
          0.39 + 0.77 * u + 0.24 * sin(3 * a + rev),
          k * 0.21,
          k * 0.101,
        )
      })
    }
    if (t < 0) return
    // Start the spiral at the animated tip in world space, not at a
    // precomputed screen position. The helix then descends into the hoof ring.
    stage.cast[0].tip.getWorldPosition(blade)
    const base = Math.atan2(blade.x - x, z - blade.z),
      len = Math.hypot(blade.x - x, blade.z - z)
    for (let band = 0; band < 3; band++) {
      stroke([0, 1, 2][band], alpha * (band ? 0.91 : 0.71), [0, 0.32, 0.78][band], (b, i, u, k) => {
        const q = 1 - u,
          a = base - q * 4.92
        const rad = len + (r - len) * Math.pow(q, 0.82) + (0.24 - 0.29 * band) * k
        const y = blade.y * (1 - q) + q * 0.57 + 0.34 * k * sin(a * 2 + rev) + k * (band * 0.13 - 0.34)
        arc(b, i, x, z, a, rad, y, k * [0.82, 0.51, 0.15][band], k * [0.73, 0.51, 0.19][band])
      })
    }
    // Fine flying ink filaments and gold leaf separate the top and bottom arcs.
    for (let n = 0; n < 5; n++) {
      stroke(n % 2 ? 0 : 2, alpha * 0.93, n % 2 ? 0 : 0.8, (b, i, u, k) => {
        const a = h + (n * full) / 5 - (1 - u) * (1.5 + sin(n) * 0.61)
        const rad = r - (n % 3) * 0.4 + 0.18 * cos(a * 5 + n)
        const y = 1.41 + 0.47 * sin(a * 2 + n) + 0.74 * (1 - u) + 1.02 * k * fall
        arc(b, i, x, z, a, rad, y, 0.07 * k, 0.12 * k)
      })
    }
    if (dt > 0) {
      dust.puff(blade.x, blade.y, blade.z, Math.ceil(113 * dt), 2.9)
      for (const side of [-1, 1]) {
        const sx = x + side * sin(h) * r,
          sz = z - side * cos(h) * r
        dust.puff(sx, 0.16, sz, Math.ceil(141 * dt), 4.1, 1)
        dust.puff(sx, 0.74, sz, Math.ceil(166 * dt), final ? 7.6 : 4.7)
      }
    }
  }
  function tick(m, d) {
    used = 0
    if (m && [2, 3, 5].includes(m.k) && stage.rig.close == null) {
      const s = cfg[m.k]
      const alpha = clamp(m.t / 0.12) * clamp((s.wind + s.live + s.recover - m.t) / s.recover)
      clock = m.t
      const update = m.k === 5 ? line : m.k === 2 ? fan : spin
      update(m, alpha, lastSample !== clock ? d : 0)
      lastSample = clock
    } else lastSample = -1
    for (let n = used; n < pool.length; n++) pool[n].o.visible = false
  }
  return { tick }
}
