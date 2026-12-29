import * as T from 'three'
import { faultMap } from './fault.js'
import { portents, portentVert, portentFrag } from './portents.js'
import { TAU, rng, heading, distance } from '../game/dungeon.js'

// A casting owns a single indexed mesh. Vertex colour is scene-linear light.
// A brush can therefore wrap around a column, disappear into a stair, or pass
// behind an actor. The spell's geometry never feeds back into the simulation.
const { sin, cos, pow, PI } = Math
const polar = (a, r, y) => [sin(a) * r, y, cos(a) * r]
const mix = (a, b, p) => a.map((x, i) => x + (b[i] - x) * p)
const mul = (a, m) => a.map((x, i) => (i < 3 ? x * m : x))
const palette = {
  ember: [3.17, 0.146, 0.043, 0.81],
  blood: [0.49, 0.003, 0.033, 0.56],
  bright: [5.42, 2.46, 0.87, 0.91],
  snow: [1.42, 3.7, 4.68, 0.94],
  rime: [0.036, 1.07, 2.84, 0.81],
  indigo: [0.006, 0.013, 0.156, 0.67],
  brass: [0.55, 0.176, 0.017, 0.61],
  gold: [3.14, 1.27, 0.123, 0.88],
  light: [6.34, 4.02, 1.44, 0.94],
  black: [0.005, 0.002, 0.011, 0.92],
  night: [0.075, 0.018, 0.233, 0.73],
  mist: [0.516, 0.295, 2.651, 0.72],
  pearl: [2.5, 3.551, 4.122, 0.93],
  violet: [2.11, 0.432, 3.42, 0.76],
}
const { ember, blood, bright, snow, rime, indigo, brass, gold, light, black, night, mist, pearl, violet } =
  palette
class Form {
  pos = []
  color = []
  uv = []
  motion = []
  faces = []
  point(p, c, mode = 0, delay = 0, x = 0, y = 0) {
    const i = this.pos.length / 3
    this.pos.push(...p)
    this.color.push(...c)
    this.uv.push(x, y)
    this.motion.push(mode, delay)
    return i
  }
  // A narrow strip may be tapered, twisted or torn along either edge.
  sweep(n, fn, mode = 0, delay = 0) {
    for (let i = 0; i <= n; i++) {
      const u = i / n
      for (let side = 0; side <= 1; side++) {
        const [p, c, birth = delay] = fn(u, side, i)
        const k = this.point(p, c, mode, birth, u, side)
        if (i && side) this.faces.push(k - 3, k - 2, k - 1, k - 1, k - 2, k)
      }
    }
  }
  crystal(center, w, tip, side, bottom, top, mode, delay) {
    // Split vertices at facets. Alternating values make the thin silhouette
    // visible even on the lowest setting without reflections or bloom.
    for (let i = 0; i < side; i++) {
      const a = (TAU * i) / side,
        f = 0.51 + 0.49 * cos(1.97 * i)
      const depth = mode === 3 ? 0.053 * w : 0.72 * w
      const edge = (t, amt, y) => [
        center[0] + w * amt * sin(t),
        center[1] + y,
        center[2] + depth * amt * cos(t),
      ]
      const h = (tip[1] - center[1]) * 0.58
      const lo = mul(bottom, 0.61 + f),
        hi = mul(mix(bottom, top, 0.37), 0.29 + 1.33 * f)
      const b = this.point(edge(a, 0.68, 0), lo, mode, delay)
      this.point(edge(a + TAU / side, 0.68, 0), lo, mode, delay)
      this.point(
        mix(edge(a, 1, 0), [tip[0] + w * sin(a), center[1] + h * 2, tip[2] + depth * cos(a)], 0.5),
        hi,
        mode,
        delay,
      )
      this.point(
        mix(
          edge(a + TAU / side, 1, 0),
          [tip[0] + w * sin(a + TAU / side), center[1] + h * 2, tip[2] + depth * cos(a + TAU / side)],
          0.5,
        ),
        hi,
        mode,
        delay,
      )
      this.point(tip, mul(top, 0.62 + f), mode, delay)
      this.faces.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4)
    }
  }
  build() {
    const g = new T.BufferGeometry()
    for (const [name, list, n] of [
      ['position', this.pos, 3],
      ['radiance', this.color, 4],
      ['uv', this.uv, 2],
      ['movement', this.motion, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(list, n))
    g.setIndex(this.faces)
    return g
  }
}
// This initial cut is present on the damage frame, including at coarse
// frame rates. The two heavier arcs and loose sparks are its afterimage.
// All three layers share one draw and the same radius as the combat query.
function pressure(g, blade, heat, mode) {
  for (let edge = 0; edge < 3; edge++) {
    g.sweep(
      144,
      (t, v) => {
        const a = t * TAU,
          y = 0.158 + 0.034 * cos(3 * a)
        const drift = 0.047 * sin(13 * a) + 0.028 * cos(17 * a + 0.94)
        const crest = edge === 2 ? 0.56 + 0.21 * cos(2 * a + 0.48) + drift : y
        const r =
          edge === 0 ? 1 - v * 0.013 : edge === 1 ? 0.987 - v * (0.083 + drift * 0.69) : 0.985 - v * 0.007
        const c =
          edge === 0
            ? blade
            : edge === 1
              ? v
                ? [0.051, 0.003, 0.016, 0.017]
                : heat
              : mul(heat, 0.59 + 0.49 * cos(2 * a))
        return [polar(a, r, crest), c]
      },
      mode,
    )
  }
}
function roses(g, random) {
  pressure(g, [4.87, 3.18, 1.54, 0.91], [3.49, 0.7, 0.23, 0.66], 14)
  for (let j = 0; j < 13; j++) {
    const start = (j * TAU) / 13,
      y = 0.38 + 0.13 * cos(j * 3.31)
    g.sweep(
      18,
      (t, v) => {
        const a = start + 0.48 * t + 0.17 * t * t,
          r = 0.274 + 0.711 * t - 0.022 * v * sin(t * PI)
        const c = j % 3 === 1 ? bright : ember
        return [
          polar(a, r, 1.21 - y * t + 0.136 * cos(a * 2)),
          [c[0], c[1], c[2], (0.08 + 0.65 * t) * sin(t * PI)],
        ]
      },
      16,
    )
  }
  // Paired crescent edges, hooked tails, independent ribbons of ash.
  for (const side of [0, 1]) {
    for (let b = 0; b < 11; b++) {
      const off = b < 3 ? 0 : random() * 0.166 - 0.041
      const elev = b < 3 ? 0 : (random() - 0.5) * 0.5
      const extent = b < 3 ? 1 : 0.42 + random() * 0.58
      const start = (1 - extent) * random(),
        strength = 0.32 + random() * 0.83
      g.sweep(
        80,
        (t, v) => {
          const u = start + extent * t
          const a = side * PI + u * 3.94 + off
          const width = pow(Math.max(0, sin(u * PI)), 0.63)
          const delta =
            b === 0 ? 0.022 * v : b === 1 ? 0.023 + 0.095 * v : b === 2 ? 0.117 + 0.171 * v : off + 0.009 * v
          const rad = 0.91 + 0.104 * u - 0.282 * (1 - u) ** 3 - delta * width
          const y = 1.13 + 0.589 * sin(a * 2 + 0.5) + (0.5 - delta * 2) * 0.34 + elev + 0.123 * sin(5 * a)
          const shade =
            b === 0
              ? bright
              : b === 1
                ? v
                  ? ember
                  : bright
                : b === 2
                  ? v
                    ? [0.196, 0.001, 0.037, 0.09]
                    : blood
                  : mul(ember, strength)
          return [polar(a, rad, y), shade]
        },
        1,
      )
    }
    for (let k = 0; k < 54; k++) {
      const a = side * PI + random() * 3.54,
        r = 0.67 + random() * 0.32,
        y = 0.29 + random() * 1.58
      const span = 0.024 + random() * 0.15,
        clr = mix(blood, bright, random())
      g.sweep(
        3,
        (t, v) => [polar(a + t * span, r + v * 0.012 * sin(t * PI), y + 0.36 * t), clr],
        2,
        random() * 0.36,
      )
    }
  }
}
function frost(g, random) {
  for (let j = 0; j < 2; j++) {
    const s = j ? 1 : -1
    for (let i = 0; i < 11; i++) {
      const u = 0.087 + (i + random() * 0.76) / 12.61,
        x = s * (0.56 + random() * 0.42)
      const h = 0.337 + random() ** 2 * 1.217 + 0.028 * i
      g.crystal(
        [x, -0.29, u],
        0.086 + h * 0.068,
        [x + s * (0.17 + h * 0.24), h, u + 0.029 * h],
        5,
        indigo,
        i % 3 ? snow : rime,
        3,
        u * 0.34,
      )
      if (i % 2 === 0)
        g.crystal(
          [x * 0.86, 0.02, u + 0.018],
          0.067,
          [x * 0.89, 0.42 + random() * 0.49, u + 0.022],
          4,
          rime,
          snow,
          3,
          u * 0.34 + 0.067,
        )
    }
  }
  for (let i = 0; i < 7; i++) {
    const seed = (TAU * i) / 7,
      w = i === 0 ? 0.074 : 0.019
    g.sweep(
      124,
      (t, v) => {
        const a = seed + TAU * 2.876 * t,
          r = i === 0 ? 0 : (0.24 + 0.76 * t) * (0.89 + 0.21 * cos(a * 2))
        return [[sin(a) * r + v * w, 1.06 + cos(a) * r * 0.79, t], i === 0 || i === 2 ? snow : rime, t * 0.19]
      },
      4,
    )
  }
  for (const s of [1, -1])
    g.sweep(
      27,
      (u, v, i) => [
        [s * (v ? 0.7 : 0.02), 0.13, u],
        v ? [0.025, 0.072, 0.53, 0.02] : [0.19, 1.92, 4.7, 0.69],
        u * 0.29,
      ],
      3,
    )
}
function knell(g, random) {
  pressure(g, light, gold, 15)
  // Hollow bronze bell. Its ridges and theatre of pointed arches are part
  // of the mesh rather than a camera-facing sprite over the victim.
  const profile = [
    [1.46, 0.14],
    [1.53, 0.23],
    [1.52, 0.31],
    [1.23, 0.58],
    [1.2, 0.67],
    [1.117, 0.72],
    [0.94, 1.34],
    [0.83, 2.34],
    [0.79, 2.44],
    [0.67, 2.58],
    [0.45, 2.68],
    [0.22, 2.74],
    [0.16, 2.86],
    [0, 2.89],
  ]
  const shell = ([r, y], a) => polar(a, r, y)
  for (let i = 1; i < profile.length; i++) {
    const band = [1, 4, 8, 12].includes(i)
    g.sweep(
      84,
      (t, v) => {
        const a = t * TAU,
          rib = 0.26 + 0.74 * pow(0.5 + 0.5 * cos(a * 18), 3)
        const shade = band ? mix(gold, light, rib) : [0.42 + rib * 1.1, 0.096 + 0.28 * rib, 0.026, 0.127]
        return [shell(profile[i - 1 + v], a), shade]
      },
      5,
    )
  }
  for (const [r, y] of [
    [1.51, 0.18],
    [1.41, 0.411],
    [1.27, 0.561],
    [1.24, 0.658],
    [1.031, 1.1],
    [0.941, 1.46],
    [0.879, 2.14],
    [0.865, 2.22],
    [0.71, 2.57],
  ]) {
    g.sweep(84, (u, v) => [polar(u * TAU, r, y + v * 0.029), v ? brass : light], 5)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    for (let k of [-1, 1]) {
      g.sweep(
        18,
        (u, v) => {
          const theta = a + k * (0.239 * (1 - u ** 3) - 0.019 * v)
          return [polar(theta, 0.965 - u * 0.094, 1.41 + 0.74 * u), i % 3 === 0 ? light : gold]
        },
        5,
      )
      g.sweep(
        17,
        (u, v) => [
          polar(a + k * (u * 0.253), 1.129 - 0.058 * sin(u * PI), 0.768 + 0.19 * sin(u * PI) + v * 0.051),
          gold,
        ],
        5,
      )
    }
    g.crystal(polar(a, 0.956, 1.529), 0.056, polar(a, 0.933, 1.88), 4, brass, light, 5, 0)
  }
  for (const a of [0, PI * 0.5]) {
    g.sweep(
      36,
      (t, v) => [polar(a, (0.201 + v * 0.069) * sin(t * TAU), 2.98 + 0.296 * cos(t * TAU)), gold],
      5,
    )
  }
  // Gilded fissures propagate along the floor. Each branch keeps its own
  // pair of edges so the same crack does not change shape as it recedes.
  for (let i = 0; i < 17; i++) {
    const a = ((i + 0.62 * random()) * TAU) / 17,
      points = []
    for (let j = 0; j <= 10; j++)
      points.push(polar(a + random() * 0.19, (j + 1) / 11, 0.125 + random() * 0.079))
    g.sweep(
      10,
      (t, v, k) => {
        const [x, y, z] = points[k],
          w = v * (0.023 - 0.02 * t)
        return [[x + w * cos(a), y, z - w * sin(a)], v ? gold : light, t * 0.23]
      },
      6,
    )
    for (let j = 0; j < 4; j++) {
      const angle = a + 0.032 * j,
        d = 0.46 + random() * 0.55,
        h = 0.27 + random() * 1.35
      const [x, y, z] = polar(angle, d, 0.093)
      g.crystal(
        [x, -0.14, z],
        0.026 + random() * 0.037,
        polar(angle, d + 0.046, h),
        5,
        black,
        j === 0 ? gold : brass,
        7,
        d * 0.21,
      )
    }
  }
}
function eventide(g, random) {
  // The event horizon is an actual sphere, visible edge-on as well as above.
  // A tilted disc and five streams orbit it independently of the camera.
  for (let j = 0; j < 21; j++) {
    g.sweep(
      40,
      (u, v) => {
        const a = u * TAU,
          b = ((j + v) / 21) * PI,
          t = sin(b)
        const edge = 0.08 + pow(Math.max(0, sin(9 * b + 3 * a)), 6) * 0.23
        return [polar(a, t * 0.65, 1.48 + cos(b) * 0.65), mul(night, edge)]
      },
      8,
    )
  }
  for (let i = 0; i < 23; i++) {
    const radius = 0.679 + pow(i / 22, 1.45) * 1.41,
      thickness = 0.028 + random() * 0.059
    const offset = random(),
      span = i < 4 ? 1 : 0.68 + random() * 0.32
    const color = i < 3 ? pearl : i % 7 === 0 ? violet : i % 3 === 0 ? mist : night
    g.sweep(
      84,
      (t, v) => {
        const a = (t * span + offset) * TAU,
          r = radius + thickness * v
        const [x, _, z] = polar(a, r, 0)
        return [[x, 1.48 - 0.394 * x + 0.217 * z + 0.079 * sin(3 * a + offset), z], color]
      },
      9,
    )
  }
  for (let j = 0; j < 5; j++) {
    const a = (TAU * j) / 5
    for (let k = 0; k < 5; k++) {
      const start = random() * 0.25,
        w = k === 0 ? 0.064 : 0.007,
        off = random() * 0.207
      g.sweep(
        63,
        (t, v) => {
          const u = start + (1 - start) * t
          const theta = a + 4.19 * (1 - u) + off
          const r = 0.124 + u * 0.868 + w * v * sin(u * PI)
          return [
            polar(theta, r, 0.19 + 0.827 * pow(1 - u, 3) + 0.162 * sin(theta * 2)),
            k === 0 ? (v ? [0.074, 0.011, 0.416, 0.09] : mist) : k === 1 ? violet : mist,
          ]
        },
        10,
      )
    }
  }
  for (let i = 0; i < 70; i++) {
    const a = random() * TAU,
      l = 0.03 + random() * 0.106,
      y = 0.21 + random() * 1.04
    g.sweep(
      4,
      (u, v) => [polar(a + u * l, 0.97 + v * 0.007 * sin(PI * u), y + u * 0.075), i % 5 ? mist : pearl],
      11,
      random(),
    )
  }
}
function thread(g, random) {
  for (let i = 0; i < 7; i++) {
    const seed = i === 0 ? 0 : random() - 0.5,
      width = i === 0 ? 0.292 : random() * 0.036
    const start = random() * 0.09,
      length = 0.865 + random() * 0.125
    g.sweep(
      32,
      (t, v) => {
        const u = start + length * t,
          s = sin(PI * t)
        const x = (seed * 0.716 + 0.245 + 0.034 * i) * s
        return [
          [x + v * width * s, 0.66 + 0.557 * s + 0.26 * u + seed + v * width * s, u],
          i === 0 ? (!v ? pearl : [0.041, 0.346, 0.631, 0.014]) : mul(snow, 0.32 + 0.061 * i),
        ]
      },
      12,
    )
  }
}
function riposte(g, random) {
  for (const d of [-1, 1]) {
    const a = PI * 0.277 * d
    for (let j = 0; j < 5; j++) {
      const off = (random() - 0.5) * 0.185,
        cap = j === 0 ? light : gold
      g.sweep(
        32,
        (t, v) => {
          const r = (2 * t - 1) * 2.04,
            w = v * (j === 0 ? 0.195 : 0.032) * sin(PI * t)
          return [
            [sin(a) * r + off + w, 1.72 + cos(a) * r + off - w, 0.16 * r],
            j === 0 && v ? [0.54, 0.094, 0.011, 0.09] : cap,
          ]
        },
        13,
      )
    }
  }
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399,
      span = 0.097 + random() * 0.541,
      r = 0.35 + random() * 2.66,
      y = random() * 0.97
    g.sweep(
      3,
      (t, v) => [polar(a + 0.03 * v * sin(t * PI), r + span * t, y + t * span * 0.8), i % 3 ? gold : light],
      13,
    )
  }
}
const vertexShader = `
attribute vec4 radiance;
attribute vec2 movement;
uniform float age,reach,width,handed,inner;
varying vec4 ray;
varying vec2 pen;
varying vec3 shard;
varying float mode;
vec2 turn(vec2 p,float a){
 float s=sin(a),c=cos(a);
 return vec2(p.x*c+p.y*s,-p.x*s+p.y*c);
}
void main(){
 vec3 p=position;
 float u=age,d=movement.y;
 mode=movement.x;
 ray=radiance;
 pen=uv;
 shard=position;
 float t=max(0.,u-d);
 float k=smoothstep(0.,.123,t);
 float v=1.-smoothstep(.42,1.,u);
 float a=1.;
 if(mode>15.5){
  float t=smoothstep(0.,.249,u);
  float r=length(p.xz);
  float radius=mix(r,1.,t)*reach;
  if(inner>0.)radius=inner+(reach-inner)*radius/reach;
  p.xz=turn(normalize(p.xz),handed*(.18+t*.763))*radius;
  p.y+=t*.46;
  a=1.-t;
 }else if(mode>13.5){
  float metal=step(14.5,mode);
  p.xz=turn(p.xz,handed*u*1.64)*reach;
  p.y+=u*mix(.77,.31,metal);
  a=(1.-smoothstep(.038,.425,u))*mix(.794,.57,metal);
  float stream=.52+.48*cos(pen.x*12.566371-.34-6.4*u);
  a*=.39+.61*smoothstep(.05,.91,stream);
 }else if(mode<2.5){
  float r=.247+.753*(1.-pow(1.-smoothstep(0.,.691,u),2.6));
  p.xz=turn(p.xz,handed*(u*3.891+1.23*r))*reach*r;
  if(inner>0.)p.xz=normalize(p.xz)*(inner+(reach-inner)*length(p.xz)/reach);
  p.y*=.64+.36*k;
  if(mode>1.5){
   p.y+=t*1.38;
   p.xz*=1.+t*.281;
  }
  a=k*v;
 }else if(mode<4.5){
  float f=k*(1.-smoothstep(.265,.684,t));
  p.z*=reach;
  p.x*=width*.445;
  if(mode<3.5){
   p.y=p.y*f-.87*(1.-f);
   a=.7*f;
   ray.rgb*=vec3(.128,.379,.61);
  }else{
   a=(1.-smoothstep(.057,.49,t))*max(smoothstep(0.,.074,t),1.-smoothstep(.038,.115,abs(shard.x)+abs(shard.y-1.06)));
   p.x*=.3+.7*a;
  }
 }else if(mode<7.5){
  if(mode<5.5){
   p.y+=.81*(1.-k)+u*u*.844;
   p.xz=turn(p.xz,.11*u)*(1.+u*.144);
   a=1.-smoothstep(.358,.91,u);
  }else{
   p.xz*=reach;
   a=(1.-smoothstep(.33,1.,u))*k;
   if(mode>6.5){
    p.y=p.y*sin(3.14159*t*1.28)-.31+1.24*t-1.31*t*t;
    p.xz*=.86+.21*t;
   }
  }
 }else if(mode<11.5){
  float grow=.194+.806*smoothstep(0.,.127,u),collapse=smoothstep(.775,1.,u);
  float r=(.08+.92*grow)*(1.-collapse);
  if(mode<9.5){
   p.xz=turn(p.xz,mode>8.5?3.6*u:0.)*r;
   p.y=1.48+(p.y-1.48)*r;
  }else{
   float h=fract(d+u*1.647);
   p.xz=turn(p.xz,u*5.89+collapse+3.*h*step(10.5,mode))*r*reach;
   if(mode>10.5){p.xz*=1.-h;p.y+=h*.49;}
  }
  a=grow*(1.-collapse);
 }else if(mode<12.5){
  p.z*=reach;
  p.x*=handed;
  p.y+=u*.37;
  a=v;
 }else{
  p*=(.596+.404*k+u*.28);
  a=v;
 }
 ray.a*=a;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader = `
uniform float age,visibility;
varying vec4 ray;
varying vec2 pen;
varying vec3 shard;
varying float mode;
void main(){
 vec4 c=ray;
 if(mode<2.5||mode>8.5){
  float grain=pen.x*94.+pen.y*17.+age*39.;
  float marks=sin(grain+.61*sin(grain*.712))+sin(pen.y*42.-pen.x*19.+age*22.);
  c.a*=.811+.155*marks;
  if(mode<1.5)c.a*=smoothstep(0.,.31,pen.x)*(1.-smoothstep(.92,1.,pen.x));
  if(mode>9.5&&mode<10.5)c.a*=.187+.49*pow(max(0.,1.-pen.x),1.42);
  if(mode>11.5&&mode<12.5)c.a*=1.-smoothstep(age*5.-.22,age*5.+.09,pen.x);
 }
 if(mode>2.5&&mode<3.5){
  vec3 q=shard*vec3(1.,1.,14.);
  vec3 n=normalize(cross(dFdx(q),dFdy(q)));
  float shine=pow(max(0.,abs(dot(n,vec3(.273,.735,.619)))),12.);
  float cut=pow(max(0.,cos(31.*q.y+23.*q.x+16.*q.z+5.*sin(5.*q.x+6.*q.z))),24.);
  c.rgb+=vec3(.83,1.62,1.63)*(shine+.21*cut);
  c.rgb+=vec3(.12,.38,.44)*smoothstep(.63,1.19,q.y);
 }
 if(c.a<.009)discard;
 gl_FragColor=vec4(c.rgb,clamp(c.a,0.,1.)*visibility);
}`
const shapes = [roses, frost, knell, eventide, thread, riposte, ...portents]
export class Invocations {
  constructor(parent) {
    this.parent = parent
    this.bins = []
    this.pressure = 0
  }
  begin(pressure = 0) {
    this.pressure = pressure
    for (const b of this.bins) if (b) b.count = 0
  }
  obtain(id) {
    let bin = this.bins[id]
    if (!bin) {
      const g = new Form()
      shapes[id](g, rng(17002 + 97 * id))
      bin = this.bins[id] = { geometry: g.build(), items: [], count: 0 }
    }
    const i = bin.count++
    if (!bin.items[i]) {
      const uniforms = {
        age: { value: 0 },
        reach: { value: 1 },
        width: { value: 1 },
        handed: { value: 1 },
        inner: { value: 0 },
      }
      if (id >= 6) uniforms.fissures = { value: faultMap() }
      else uniforms.visibility = { value: 1 }
      const material = new T.ShaderMaterial({
        vertexShader: id >= 6 ? portentVert : vertexShader,
        fragmentShader: id >= 6 ? portentFrag : fragmentShader,
        uniforms,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
      })
      material.forceSinglePass = true
      const m = new T.Mesh(bin.geometry, material)
      m.renderOrder = id === 4 || id === 5 ? 7 : 2
      m.frustumCulled = false
      this.parent.add(m)
      bin.items.push(m)
    }
    return bin.items[i]
  }
  draw(id, p, u, a = 0, r = 1, w = 1, hand = 1, inner = 0) {
    const obj = this.obtain(id),
      v = obj.material.uniforms
    obj.visible = true
    obj.position.set(p.x, 0, p.z)
    obj.rotation.y = a
    // Persistent, floor-level player fields recede under a major windup.
    // Counters, collected trails and boss impacts keep their original strength.
    if (id < 6)
      v.visibility.value = 1 - this.pressure * (id === 3 ? 0.74 : id === 2 ? 0.54 : id < 2 ? 0.19 : 0)
    v.age.value = u
    v.reach.value = r
    v.width.value = w
    v.handed.value = hand
    v.inner.value = inner
  }
  cast(e, u) {
    if (e.trace !== undefined) {
      this.draw(
        e.trace,
        e,
        u,
        e.a,
        e.r,
        e.width,
        e.shape === 'line' ? -1 : e.shape === 'cone' ? e.arc : TAU,
        e.inner,
      )
    } else if (e.type === 'reeve') {
      for (let i = 1; i < e.nodes.length; i++) {
        const t = (u * e.life - 0.088 * (i - 1)) / 0.489,
          a = e.nodes[i - 1],
          b = e.nodes[i]
        if (t >= 0 && t < 1 && distance(a, b) > 0.064)
          this.draw(4, a, t, heading(a, b), distance(a, b), 1, i % 2 ? -1 : 1)
      }
    } else if (e.type === 'counter') this.draw(5, e.to, u, heading(e, e.to))
    else this.draw(e.art, e, u, e.a, e.r, e.width, e.hand, e.inner)
  }
  end() {
    for (const b of this.bins)
      if (b) for (let i = b.count; i < b.items.length; i++) b.items[i].visible = false
  }
}
