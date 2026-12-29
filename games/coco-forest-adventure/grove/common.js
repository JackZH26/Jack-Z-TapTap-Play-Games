import * as T from 'three'
import gust from '../vendor/woolgathering/gust.glsl'

export const oakOnly = new URLSearchParams(location.search).has('oak')
export const world = new T.Scene(),
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  C = (c) => new T.Color(c)
export const pi = Math.PI,
  tau = 2 * pi,
  { sin, cos, sqrt, abs, pow, exp, max, min } = Math
export const clamp = (x) => Math.min(1, Math.max(0, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
let rng = 673381
export function rand(a = 0, b = 1) {
  rng = (Math.imul(1664525, rng) + 1013904223) >>> 0
  return a + ((b - a) * rng) / 4294967296
}
export const pick = (a) => a[Math.floor(rand() * a.length)]
export const U = {
  clock: { value: 0 },
  sway: { value: 1 },
  hand: { value: new T.Vector4(0, 0, 0, 0) },
  day: { value: 1 },
  sunset: { value: 0 },
  sun: { value: V(0, 1, 0) },
  uWindDir: { value: new T.Vector2(0.89, 0.456) },
}
export function group(parent, name, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  g.name = name
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
const cache = new Map()
export function matte(color) {
  if (color?.isMaterial) return color
  if (!cache.has(color)) cache.set(color, new T.MeshLambertMaterial({ color }))
  return cache.get(color)
}
export function object(parent, name, geometry, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  let m = new T.Mesh(geometry, matte(mat))
  m.name = name
  m.position.set(x, y, z)
  m.castShadow = cast
  m.receiveShadow = receive
  parent.add(m)
  return m
}
const orb = new T.SphereGeometry(1, 24, 16),
  pebble = new T.IcosahedronGeometry(1, 1)
export function oval(parent, name, color, x, y, z, a, b = a, c = a, low = false) {
  let o = object(parent, name, low ? pebble : orb, color, x, y, z)
  o.scale.set(a, b, c)
  return o
}
export function rod(parent, name, color, A, B, a, b = a, sides = 10) {
  let d = B.clone().sub(A),
    p = A.clone().lerp(B, 0.5)
  let o = object(parent, name, new T.CylinderGeometry(b, a, d.length(), sides), color, p.x, p.y, p.z)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
  return o
}
export function cord(parent, name, color, points, r, segments = 20) {
  return object(
    parent,
    name,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, r, 7, false),
    color,
  )
}
export function lit(family) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  mat.name = family
  mat.customProgramCacheKey = () => family
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    const grass = family === 'blades',
      organic = grass || family === 'flowers' || family === 'leaves'
    s.vertexShader =
      `
  uniform vec3 sun;
  uniform float clock,sway,day;
  uniform vec4 hand;
  uniform vec2 uWindDir;
  varying vec3 vGarden;
  ${organic ? 'attribute float flex;' : ''}
  ${grass ? gust : ''}
  ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   vec3 transformed=position;
   vGarden=position;
   ${
     organic
       ? `
    float breeze=sin(position.x*1.63+position.z*.91-clock*1.93)+.5*sin(position.z*3.43-clock*3.1+position.x*.6);
    vec2 push=position.xz-hand.xy;
    float force=hand.z*exp(-dot(push,push)*1.9);
    ${
      grass
        ? `
     float wave=gustAt(position.xz*2.7,clock*1.42);
     float flow=(.07+breeze*.14+.65*wave)*sway;
     transformed.xz+=flex*(uWindDir*flow+vec2(.14,-.12)*sin(clock*3.5+position.x*7.2)*sway+push*force*1.9);
     transformed.y-=flex*(flow*flow*.24+force*.25);
     vColor.rgb*=1.+wave*.22*sway;
    `
        : `
     transformed.xz+=flex*(uWindDir*breeze*.54*sway+push*force*1.5);
     transformed.y+=flex*.26*sin(clock*2.3+position.z*3.6+position.x)*sway;
    `
    }
   `
       : ''
   }
  `,
      )
    s.fragmentShader =
      `
   uniform vec3 sun;
   uniform float day,clock;
   varying vec3 vGarden;
  ` +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_begin>',
          '#include <normal_fragment_begin>\nnormal*=faceDirection;',
        )
        .replace(
          '#include <opaque_fragment>',
          `
   ${
     organic
       ? `
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    float facing=pow(max(0.,dot(normalize(vGarden-cameraPosition),sun)),3.);
    outgoingLight+=day*(.083+facing*.5)*diffuseColor.rgb*vec3(1.15,1.,.33)*(edge+.29);
   `
       : ''
   }
   ${
     family === 'leaves'
       ? `
    vec3 p=vGarden*15.;
    vec3 leafNoise=sin(p.xyz+2.16*sin(p.zxy*1.92)+sin(2.54*p.yzx));
    float bright=sin(2.2*leafNoise.x+.8*leafNoise.z+1.5*leafNoise.y);
    outgoingLight*=.95+.15*bright+.11*leafNoise.x;
   `
       : ''
   }
   ${
     family === 'soil'
       ? `
    vec3 g=vGarden;
    float sand=sin(253.*g.x+sin(48.*g.z)+cos(g.z*94.+g.x*83.)*5.);
    float speck=sin(32.*g.x-56.*g.z+sin(34.*g.x+29.*g.z)*2.6);
    outgoingLight*=.98+.05*sand+.05*speck+.058*sin(g.x*8.+cos(g.z*11.)+sin(g.x*10.-g.z*12.)*1.6);
   `
       : ''
   }
   ${
     family === 'bark'
       ? `
    vec3 b=vGarden;
    float streak=sin(b.x*34.+b.z*23.+sin(b.y*2.4+b.x*4.)*1.7+sin(b.x*7.-b.z*8.+b.y)*3.);
    outgoingLight*=.97+.075*streak+.026*sin(3.7*streak+b.x*120.);
   `
       : ''
   }
   #include <opaque_fragment>
  `,
        )
  }
  return mat
}
// World-space batches hold actual vertices and indices, including both sides of each grove.
export class Batch {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.f = []
    this.i = []
  }
  add(p, n, c, f = 0) {
    const k = this.p.length / 3
    this.p.push(p.x, p.y, p.z)
    this.n.push(n.x, n.y, n.z)
    this.c.push(c.r, c.g, c.b)
    this.f.push(f)
    return k
  }
  tri(a, b, c) {
    this.i.push(a, b, c)
  }
  quad(a, b, c, d) {
    this.i.push(a, b, c, a, c, d)
  }
  build(parent, name, family, cast = true, receive = true) {
    const g = new T.BufferGeometry()
    for (let [key, data, size] of [
      ['position', this.p, 3],
      ['normal', this.n, 3],
      ['color', this.c, 3],
      ['flex', this.f, 1],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, size))
    g.setIndex(this.i)
    g.computeBoundingSphere()
    let m = object(parent, name, g, typeof family === 'string' ? lit(family) : family, 0, 0, 0, cast, receive)
    this.p = this.n = this.f = this.c = this.i = null
    return m
  }
}
const stamp = new T.PlaneGeometry(2, 2)
export function contact(parent, x, y, z, w, l, opacity = 0.54) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { weight: { value: opacity } },
    vertexShader: `varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;uniform float weight;void main(){gl_FragColor=vec4(.015,.009,.025,weight*pow(max(0.,1.-dot(q,q)),2.));}`,
  })
  let m = object(parent, 'Contact shadow', stamp, mat, x, y, z, false, false)
  m.scale.set(w, l, 1)
  m.rotation.x = -pi / 2
  m.userData.fx = true
  return m
}
export let landscape = null
export function useLandscape(config) {
  landscape = config
}
export const floor = (x, z) => {
  if (landscape) return landscape.height(x, z)
  let r = Math.hypot(x, z)
  if (oakOnly)
    return (
      -1.84 * smooth((z - 0.5) / 11) +
      0.42 * smooth((z - 7) / 4) -
      0.68 * smooth((r - 7) / 9) +
      0.093 * sin(x * 1.7 + z * 0.29) +
      0.078 * cos(z * 1.23 - x * 0.41) +
      0.14 * sin(0.87 * x + 0.53 * z) +
      0.34 * cos(0.45 * z + 0.27 * x) +
      0.07 * cos(x * 2.1 - z * 0.7) -
      4.12 * smooth((r - 14.5) / 2.1) +
      0.34 * smooth((z - 9) / 2.8)
    )
  return (
    smooth((r - 2.45) / 4) *
      (0.23 * sin(0.66 * x - 0.31 * z) +
        0.21 * cos(0.86 * z) +
        0.09 * cos(1.4 * x + 1.53 * z) +
        0.047 * sin(x * 3 + z * 1.4)) -
    0.055 * max(0, r - 6) ** 1.75 -
    0.55 * smooth((-z - 5.4) / 2.2)
  )
}
const bends = [1.48, 2.13, 3.25, 3.97, 4.12, 3.48, 2.25, 0.24, -1.93, -3.55, -4.94, -6.7, -7, -7, -7]
export function bend(z) {
  if (z < 0) return 1.48 + 0.49 * z
  if (z >= bends.length - 2) return -7
  let i = Math.floor(z),
    u = z - i,
    a = bends[Math.max(0, i - 1)],
    b = bends[i],
    c = bends[i + 1],
    d = bends[i + 2]
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * b - a - 3 * c + d)))
}
export const path = (x, z) => (landscape ? landscape.path(x, z, basePath(x, z)) : basePath(x, z))
const basePath = (x, z) =>
  oakOnly
    ? abs(x - bend(z)) - (0.88 + 0.09 * z + 0.15 * sin(z * 1.59))
    : min(
        Math.hypot(x * 0.76, z) - 1.7,
        z > 0 ? abs(x - 1.42 * sin(z * 0.61) + 0.23) - 0.55 : abs(x + 1.6 * sin(-z * 0.55)) - 0.38,
      )
export function tint(c, k) {
  return c.clone().multiplyScalar(k)
}
export const up = V(0, 1, 0)
