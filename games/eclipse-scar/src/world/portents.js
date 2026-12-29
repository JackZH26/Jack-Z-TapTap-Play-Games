// The trace appears at resolution, under the next live warning. An angular
// coordinate maps onto the *same* wedge or annulus as the combat rule. On a
// corridor its first component instead runs across the width of the cut.
const { sin, cos, PI } = Math
const tau = 2 * PI
const ids = {
  vow: 0,
  cross: 1,
  afterglow: 0,
  bell: 2,
  ring: 3,
  chime: 3,
  crown: 4,
  sabre: 5,
  twin: 5,
  tide: 6,
  surge: 7,
  rip: 8,
  blackFire: 9,
  sickle: 10,
  backlash: 10,
  scar: 10,
  meridian: 11,
  falling: 11,
}
const spans = [0.533, 0.479, 0.628, 0.485, 0.561, 0.484, 0.574, 0.568, 0.414, 0.693, 0.582, 0.459]
export function omen(e) {
  const id = ids[e.name]
  return Number.isInteger(id) ? { id: id + 6, life: spans[id] } : null
}
const pale = [2.87, 3.44, 4.32, 0.92],
  snow = [0.13, 1.33, 2.93, 0.81],
  blue = [0.021, 0.092, 0.354, 0.57]
const champagne = [4.57, 2.81, 1.23, 0.92],
  gold = [2.91, 1.13, 0.152, 0.76],
  copper = [0.433, 0.105, 0.017, 0.71]
const glass = [0.01, 0.37, 1.79, 0.71],
  rose = [2.76, 0.127, 0.056, 0.63],
  ember = [3.71, 0.185, 0.014, 0.82]
const soot = [0.007, 0.004, 0.009, 0.94],
  red = [0.39, 0.004, 0.008, 0.67],
  aqua = [0.112, 2.39, 1.86, 0.85],
  green = [0.007, 0.232, 0.248, 0.57]
const light = (c, v) => [c[0] * v, c[1] * v, c[2] * v, c[3]]
const fade = (c, v) => [c[0], c[1], c[2], c[3] * v]

// Thin ribbons, reliefs and splinters share one draw, one clock, one depth test.
function fillet(g, a, b, h, tint, soft, style = 0, off = 0.015) {
  g.sweep(96, (u, d) => [[u - 0.5, h, d ? b : a], d ? soft : tint], style, off)
}
function boundary(g, line, color) {
  if (line) {
    for (const f of [-1, 1])
      g.sweep(16, (u, s) => [[f * (0.49 - 0.017 * s), 0.104, u], s ? fade(color, 0.11) : color], 0)
  } else {
    fillet(g, 0.986, 0.998, 0.104, color, fade(color, 0.03))
    fillet(g, 0.969, 0.91, 0.09, fade(color, 0.61), fade(color, 0.01))
  }
}
// A set of independently cut facets, in the local coordinates of the hit.
function shard(g, x, z, w, depth, height, lean, dz, lo, mid, hi, style, t, n = 4) {
  const p = (a, k, h) => [x + w * cos(a) * k + lean * h, h * height, z + depth * sin(a) * k + dz * h]
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = a + tau / n,
      f = 0.62 + 0.53 * cos(a + 0.38)
    const j = g.point(p(a, 0.72, -0.03), light(lo, f), style, t)
    g.point(p(b, 0.72, -0.03), light(lo, f), style, t)
    g.point(p(b, 1, 0.32), light(mid, f), style, t)
    g.point(p(a, 1, 0.32), light(mid, f), style, t)
    g.point(p(0, 0, 1), light(hi, f), style, t)
    g.faces.push(j, j + 1, j + 2, j + 2, j + 3, j, j + 2, j + 4, j + 3)
  }
}
function glasshouse(g, r, line) {
  // Two banks of broken lancets. Cobalt and amber meet just at the keystone.
  boundary(g, line, champagne)
  const n = line ? 24 : 22
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      side = i % 2 ? 1 : -1
    const c = line ? side === 1 : t > 0.5
    const tint = c ? (i % 3 ? gold : rose) : i % 3 ? glass : snow
    const white = c ? champagne : pale
    const x = line ? side * 0.334 : t - 0.5,
      z = line ? t : 0.81 + 0.067 * r()
    const h = 0.85 + 2.45 * r() + (i % 4 ? 0 : 0.92)
    const off = 0.041 + (line ? Math.abs(t - 0.5) * 0.22 : Math.abs(x) * 0.19)
    const wx = line ? 0.078 : 0.012,
      wz = line ? 0.021 : 0.083
    for (const d of [-1, 1]) {
      // The outline and coloured glass are different physical surfaces.
      g.sweep(
        9,
        (v, k) => {
          const sp = (1 - Math.pow(v, 4)) * (1 - 0.34 * cos(PI * v))
          const spread = d * sp * (0.05 + 0.95 * k)
          return [
            [x + wx * spread, h * v, z + wz * spread + (line ? 0 : -0.071 * v)],
            fade(tint, k ? 0.61 : 0.19),
          ]
        },
        1,
        off,
      )
      g.sweep(
        8,
        (v, k) => {
          const sp = (1 - Math.pow(v, 4)) * (1 - 0.34 * cos(PI * v))
          return [
            [x + wx * d * sp * (1 + 0.081 * k), 0.023 + h * v, z + wz * d * sp + (line ? 0 : -0.071 * v)],
            k ? white : fade(white, 0.23),
          ]
        },
        1,
        off,
      )
      g.sweep(
        4,
        (v, k) => [
          [x + wx * (0.21 + d * 0.043 * k), h * (v * 1.21 + 0.012), z + wz * d * 0.5],
          fade(white, 0.17 + 0.41 * k),
        ],
        1,
        off + 0.01,
      )
    }
    // Reflected panes spilling towards the centre.
    g.sweep(
      8,
      (v, k) => {
        const w = (k - 0.5) * (0.32 + 0.71 * v)
        return [
          [line ? side * v * 0.42 : x + 0.038 * w, 0.141, line ? z + wz * 3 * w : 0.14 + 0.66 * v],
          fade(tint, 0.16 + 0.27 * v),
        ]
      },
      0,
      off * 0.28,
    )
    for (let j = 0; j < 3; j++) {
      const q = x + (r() - 0.5) * (line ? 0.22 : 0.027),
        o = z + (r() - 0.5) * (line ? 0.021 : 0.165)
      shard(
        g,
        q,
        o,
        wx * 0.18,
        wz * 0.31,
        0.1 + r() * 0.38,
        wx * (r() - 0.5),
        -wz * 0.53,
        tint,
        white,
        tint,
        2,
        r() * 0.2,
        3,
      )
    }
  }
}
function peal(g, r, wide) {
  boundary(g, false, snow)
  const n = wide ? 38 : 18
  for (let k = 0; k < 3; k++) {
    const rad = 0.273 + k * 0.354
    // Discontinuous ice crests with a bright rim at each fractured lip.
    g.sweep(
      n * 3,
      (t, s) => {
        const bump = Math.pow(Math.abs(sin((t + 0.041 * k) * PI * n)), 5)
        return [
          [t - 0.5, 0.111 + s * (0.245 + 0.47 * bump), rad - 0.117 * s],
          s ? fade(pale, 0.57) : fade(snow, 0.125),
        ]
      },
      3,
      0.06 * k,
    )
    fillet(g, rad, rad - 0.033, 0.134, pale, blue, 3, 0.06 * k)
    fillet(g, rad + 0.006, rad - 0.122, 0.11, snow, fade(blue, 0.04), 3, 0.05 * k)
  }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n - 0.5,
      z = 0.769 + 0.136 * r()
    const h = 0.672 + 1.24 * r() + (i % 5 === 0 ? 0.761 : 0)
    const dx = ((r() - 0.5) * 0.63) / n,
      dz = 0.043 + r() * 0.06
    shard(g, x, z, 0.39 / n, 0.061, h, dx, dz, blue, snow, pale, 4, 0.047 + r() * 0.113, 5)
    shard(
      g,
      x,
      z - 0.133,
      0.25 / n,
      0.037,
      h * 0.52,
      -dx,
      dz * 0.62,
      blue,
      blue,
      pale,
      4,
      0.042 + r() * 0.078,
      4,
    )
    for (let j = 0; j < 2; j++)
      shard(
        g,
        x + 0.008 * r(),
        z - 0.42 * r(),
        0.11 / n,
        0.021,
        0.109 + r() * 0.32,
        dx,
        -dz,
        pale,
        snow,
        pale,
        2,
        r() * 0.26,
        3,
      )
    // Fine lightning on the floor, positioned inside the annulus throughout.
    let a = x
    g.sweep(
      8,
      (t, s, j) => {
        if (!s) a = x + ((r() - 0.5) * 0.91) / n
        return [[a + (s * 0.064) / n, 0.097, t > 0.97 ? z : 0.031 + 0.691 * t], j % 3 === 1 ? snow : pale]
      },
      0,
      r() * 0.13,
    )
  }
}
function fallen(g, r, line) {
  boundary(g, line, gold)
  const count = line ? 10 : 15
  for (let k = 0; k < count; k++) {
    const t = (k + 0.5) / count,
      d = k % 2 ? 1 : -1
    const x = line ? d * (0.263 + 0.11 * r()) : t - 0.5,
      z = line ? t : 0.718 + 0.164 * r()
    const h = (k % 2 ? 0.89 : 1.36) + 0.739 * r()
    const off = 0.014 + 0.213 * t
    const w = line ? 0.059 : 0.008,
      l = line ? 0.004 : 0.009
    const X = (p, y, z0 = 0) => [x + w * p + y * w * d * 0.711, h * y, z + z0 * l]
    // The dead king's swords strike point-first, then hang at their guards.
    for (const side of [-1, 1]) {
      g.sweep(
        4,
        (u, s, i) => {
          const b = [0, 0.93, 0.81, 1, 0.36][i]
          return [X(side * b * s, u * 0.696, 1 - s), s ? (side === 1 ? copper : gold) : champagne]
        },
        5,
        off,
      )
      g.sweep(
        4,
        (u, s) => [X(side * 2.4 * u, 0.677 + (1 - u) * 0.043 + 0.029 * s + 0.064 * u * u), s ? gold : copper],
        5,
        off,
      )
    }
    g.sweep(1, (u, s) => [X(0.74 * (s - 0.5), 0.71 + u * 0.23), s ? copper : champagne], 5, off)
    shard(
      g,
      x + 0.48 * w * d,
      z,
      w * 1.1,
      l * 1.43,
      0.092,
      0.017 * w,
      0.013 * l,
      copper,
      gold,
      champagne,
      6,
      off,
      4,
    )
    for (const f of [-1, 1]) {
      g.sweep(
        16,
        (u, s) => {
          const chord = 0.161 + 0.163 * sin(PI * u)
          const a = line ? d * chord : x + w * 5 * u
          return [
            [a + f * w * 4 * s, 0.186 + h * (0.31 + 0.34 * u), line ? t - 0.044 + 0.082 * u : z + 0.047 * u],
            fade(gold, (0.061 + 0.36 * (1 - s)) * sin(PI * u)),
          ]
        },
        7,
        off,
      )
    }
  }
  if (line)
    for (const d of [-1, 1]) {
      g.sweep(
        28,
        (u, s) => [[0.11 * d * s, 0.56 + 0.351 * sin(PI * u), u], s ? fade(gold, 0.014) : champagne],
        7,
      )
      g.sweep(32, (u, s) => [[0.43 * d * s, 0.146, u], s ? fade(copper, 0.03) : gold], 7)
    }
  else fillet(g, 0.72, 0.36, 0.132, champagne, fade(copper, 0.11), 3)
}
function estuary(g, r, wide, line) {
  boundary(g, line, aqua)
  const n = line ? 14 : wide ? 29 : 13
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      d = i % 2 ? 1 : -1
    const x = line ? 0.39 * d : t - 0.5,
      z = line ? t : 0.878
    const h = 0.38 + 1.51 * r() + (i % 3 === 0 ? 0.587 : 0),
      off = 0.041 + 0.134 * r()
    for (const f of [-1, 1]) {
      // Folding lip and a heavy, much slower backwash on a second curve.
      const curl = (u, s, edge) => {
        const lift = sin(u * 2.27),
          petal = sin(PI * u),
          w = f * (edge ? 0.8 + 0.211 * s : s)
        const side = (petal * w * 0.581) / n
        const draw = 1 - u * u * 0.51 + lift * 0.065
        return [
          [
            line ? x * draw : x + side + (0.673 * u) / n,
            0.092 + h * lift * (1 + 0.083 * side * n),
            line ? z + side : z * draw,
          ],
          edge ? fade(pale, 0.59 * petal) : fade(u < 0.62 ? green : aqua, 0.125 + 0.68 * s),
        ]
      }
      g.sweep(13, (u, s) => curl(u, s, false), 8, off)
      g.sweep(13, (u, s) => curl(u, s, true), 8, off)
    }
    for (let j = 0; j < 5; j++) {
      const a = x + (r() - 0.5) * (line ? 0.1 : 0.936 / n),
        b = z - 0.293 * r() * (line ? 0.061 : 1)
      shard(
        g,
        a,
        b,
        line ? 0.01 : 0.05 / n,
        0.012,
        0.071 + 0.245 * r(),
        0.016,
        -0.011,
        aqua,
        pale,
        aqua,
        2,
        0.28 * r(),
        3,
      )
    }
  }
  if (!line)
    for (let i = 0; i < 3; i++) {
      fillet(g, 0.926 - 0.263 * i, 0.89 - 0.263 * i, 0.156, pale, fade(green, 0.071), 9, 0.042 * i)
      fillet(g, 0.89 - 0.263 * i, 0.733 - 0.263 * i, 0.154, aqua, fade(green, 0.078), 9, 0.042 * i)
    }
}
function totality(g, r, wide, line) {
  // Broken vitrified ribs stay on the declared boundary. Away from the rim
  // the blow is carried by debris, heated basalt and moving fire.
  // Two offsets of the same fracture, one at ground level and one folding up.
  // Keep tips inside the hazard and let the gas sheets disintegrate along the wind.
  const segments = wide || line ? 145 : 89
  for (const f of [-1, 1]) {
    const l = [],
      height = [],
      breadth = []
    // Interpolate a broken path, then perturb its joints. Both sheets share
    // the joints at the ground, including the closure of a circular trace.
    let jitter = 0,
      rate = 0
    for (let j = 0; j < segments; j++) {
      if (j === 0 || r() < 0.195) rate = (r() - 0.5) * 0.123
      jitter += rate + 0.056 * (r() - 0.5)
      if (Math.abs(jitter) > 0.142) {
        rate = -rate * 0.71
        jitter *= 0.75
      }
      l.push(line ? f * (0.196 + jitter) : 0.718 + f * 0.126 + jitter * 0.45)
      height.push(0.32 + 0.94 * r() ** 1.63 + 0.61 * Math.max(0, cos(j * 0.194 + f * 1.77)))
      breadth.push((line ? 0.091 : 0.044) * (0.337 + 1.06 * r()))
    }
    l.push(l[0])
    height.push(height[0])
    breadth.push(breadth[0])
    const map = (u, h, d) => (line ? [d, h, u] : [u - 0.5, h, d])
    g.sweep(
      segments,
      (u, s, i) => {
        return [map(u, 0.103, l[i] + (2 * s - 1) * breadth[i]), ember, 0.026 + 0.098 * Math.abs(u - 0.5)]
      },
      12,
    )
    g.sweep(
      segments,
      (u, s, i) => {
        return [
          map(u, 0.062 + s * height[i], l[i] + s * (line ? 0.09 : 0.027) * sin(26 * u + f)),
          champagne,
          0.028 + 0.131 * Math.abs(u - 0.5),
        ]
      },
      13,
    )
  }
  const n = wide ? 34 : line ? 36 : 19
  for (let i = 0; i < n; i++) {
    const t = (i + 0.08 + 0.81 * r()) / n,
      d = i % 2 ? 1 : -1,
      x = line ? d * (0.145 + 0.25 * r()) : t - 0.5,
      z = line ? t : 0.779 + 0.164 * r()
    const h = 0.187 + 0.72 * r() ** 2 + (r() < 0.12 ? 0.56 : 0.042),
      w = line ? 0.042 + 0.058 * r() : (0.087 + 0.183 * r()) / n,
      depth = line ? 0.0038 + 0.0041 * r() : 0.032 + 0.031 * r(),
      off = 0.008 + r() * 0.123
    shard(
      g,
      x,
      z,
      w,
      depth,
      h,
      (r() - 0.58) * w * 1.87,
      (r() - 0.5) * 2.6 * depth,
      soot,
      soot,
      red,
      10,
      off,
      i % 3 ? 5 : 4,
    )
    for (const f of [-1, 1]) {
      g.sweep(
        10,
        (u, s) => {
          const bend = sin(u * 3.61 + off * 24.87) - u * 0.51
          return [
            [
              x + w * (f * 0.91 + bend + (s - 0.5) * 0.684 * (1 - u)),
              0.115 + h * 1.38 * u,
              z + depth * (0.58 * f - 0.89 * u),
            ],
            fade(s ? red : ember, 0.79 - u * 0.786),
          ]
        },
        11,
        off,
      )
      for (let j = 0; j < 2; j++)
        shard(
          g,
          x + w * r(),
          z - depth * r(),
          w * 0.14,
          depth * 0.08,
          0.1 + r() * 0.293,
          w * d * 0.27,
          0,
          ember,
          ember,
          champagne,
          2,
          r() * 0.31,
          3,
        )
    }
  }
}
export const portents = [
  (g, r) => glasshouse(g, r, false),
  (g, r) => glasshouse(g, r, true),
  (g, r) => peal(g, r, false),
  (g, r) => peal(g, r, true),
  (g, r) => fallen(g, r, false),
  (g, r) => fallen(g, r, true),
  (g, r) => estuary(g, r, false, false),
  (g, r) => estuary(g, r, true, false),
  (g, r) => estuary(g, r, false, true),
  (g, r) => totality(g, r, false, false),
  (g, r) => totality(g, r, true, false),
  (g, r) => totality(g, r, false, true),
]
// All motion is relative to the simulation clock. The effect can be paused
// halfway through a hit or discarded with its room, without stray timeouts.
export const portentVert = `
attribute vec4 radiance;
attribute vec2 movement;
uniform float age,reach,width,handed,inner;
varying vec4 spectre;
varying vec3 plane;
varying vec2 brush;
varying float style;
varying vec3 fragmentWorld;
void main(){
 vec3 p=position;
 float code=movement.x;
 float u=age;
 float lag=movement.y;
 float t=max(0.,u-lag);
 float got=smoothstep(-.006,.121,t);
 float k=got*(1.-smoothstep(.443,1.,u));
 float upper=smoothstep(.158,.921,t);
 float amp=k;
 if(code<.5){
  p.y+=.016;
  amp=(.26+.74*got)*(1.-smoothstep(.22,.857,u));
 }else if(code<1.5){
  p.y=p.y*(.035+.965*got)+upper*1.26;
  amp*=.84;
 }else if(code<2.5){
  p.y+=.471*t+sin(min(3.14159,t*3.4))*(.63+8.3*lag);
  p.x+=.014*sin(t*8.13+27.36*lag);
 }else if(code<3.5){
  p.z*=.363+.637*(1.-pow(1.-smoothstep(0.,.573,t),2.));
  p.y*=.45+.55*k;
 }else if(code<4.5){
  p.y=p.y*got-(1.-k)*.85;
  amp*=.809;
 }else if(code<6.5){
  if(code>5.5)p.y+=1.01;
  p.y+=pow(1.-got,2.)*1.272-upper*.81;
  p.z=clamp(p.z+(.167-.167*got),0.,1.);
 }else if(code<7.5){
  amp=max(.016,1.-smoothstep(0.,.33,t))*got;
  p.y+=upper*.221;
 }else if(code<8.5){
  p.y*=smoothstep(.0,.273,t);
  p.z*=1.-.457*upper;
  if(handed>0.)p.x+=.057*t;
 }else if(code<9.5){
  p.z*=1.-smoothstep(0.,.93,t);
  amp=got*(1.-upper);
 }else if(code<10.5){
  p.y=p.y*got-.78*(1.-k);
 }else if(code>11.5){
  if(code>12.5){
   p.y=.064+max(0.,p.y-.064)*(.29+.71*got)*(1.-.334*upper);
   vec2 drift=vec2(.029,.007)*sin(brush.x*49.+u*19.+p.y*3.);
   p.xz+=drift*brush.y;
  }
 }else{
  p.y=p.y*got+.708*upper;
  p.x+=.012*sin(p.y*5.1+u*11.+p.x*11.7);
 }
 p.z=clamp(p.z,0.,1.);
 p.x=clamp(p.x,-.5,.5);
 if(handed<0.)p.xz*=vec2(width,reach);
 else p.xz=vec2(sin(p.x*handed),cos(p.x*handed))*mix(inner,reach,p.z);
 fragmentWorld=(modelMatrix*vec4(p,1.)).xyz;
 plane=position;
 spectre=radiance;
 spectre.a*=amp;
 brush=uv;
 style=code;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`
export const portentFrag = `
uniform float age;
uniform sampler2D fissures;
varying vec4 spectre;
varying vec3 plane;
varying vec2 brush;
varying float style;
varying vec3 fragmentWorld;
void main(){
 vec4 c=spectre;
 if(style>.5&&style<1.5){
  float bar=sin(plane.y*22.+plane.z*43.+plane.x*57.4);
  c.a*=.54+.391*abs(bar);
  c.rgb+=.41*pow(abs(bar),8.)*sin(plane.y*5.6-age*27.)+.04;
 }else if(style>3.5&&style<4.5){
  float f=cos(plane.y*32.+sin(plane.z*41.+plane.x*281.)*6.);
  c.rgb+=vec3(.41,1.3,2.)*pow(abs(f),23.);
 }else if(style>7.5&&style<8.5){
  float water=sin(15.37*plane.y+12.*plane.z+4.17*sin(22.*brush.y-11.*age)+1.271*cos(33.4*brush.x-17.39*age));
  c.rgb+=vec3(.66,1.75,1.89)*pow(max(water,0.),6.);
  c.a*=.421+.439*abs(water);
 }else if(style>9.5){
  // Project the vein field in world space. The cut follows the same
  // physical scale on a 36 m line, a short cone and the contracting ring.
  vec3 pos=fragmentWorld;
  vec2 q=vec2(.977*pos.x-.236*pos.z,.28*pos.x+.856*pos.z)+pos.y*vec2(.19,.716);
  vec4 noise=texture2D(fissures,q*.319);
  vec4 grain=texture2D(fissures,q*.84+noise.ga*.19);
  float v=.661*noise.g+.31*noise.a+.31*grain.g+.137*grain.a;
  if(style<10.5){
   vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
   float rim=pow(1.-clamp(abs(dot(normalize(cameraPosition-pos),n)),.0,1.),2.);
   float vein=(1.-smoothstep(.002,.077,noise.r))*(.39+.82*grain.g);
   float spark=smoothstep(.55,.96,v+.82*vein);
   float seam=(vein+.235*(1.-smoothstep(.0,.064,grain.r)))*spark;
   float heat=clamp(spark*1.31+seam-age*.72,0.,1.);
   vec3 slate=vec3(.062,.063,.109)*(.14+abs(n.y)*.51+rim)*(.31+.71*noise.b);
   c.rgb=slate+vec3(.54,.045,.011)*heat*heat*(1.-smoothstep(.14,.93,plane.y));
   c.rgb+=mix(vec3(1.47,.076,.008),vec3(4.7,1.14,.05),smoothstep(.51,.99,heat))*seam;
  }else if(style<11.5){
   float v0=smoothstep(.41,.99,v+.08*sin(13.*age+7.*v));
   c.rgb=mix(vec3(.581,.038,.008),vec3(3.11,.88,.035),v0);
   c.a*=.617*v0*(1.-smoothstep(.151,.94,brush.x));
  }else if(style<12.5){
   float d=abs(2.*brush.y-1.+.8*(noise.g-.462)+.343*(grain.a-.5));
   float cut=(1.-smoothstep(.025,.527,d))*(.7+.84*grain.g);
   c.rgb=mix(vec3(.461,.013,.003),vec3(5.26,1.68,.168),smoothstep(.0,1.52,cut*v));
   c.a*=(.42+.58*noise.g)*(1.-smoothstep(.089,.92,d));
  }else{
   vec2 curl=q*.27+vec2(.139*age,-.447*age);
   vec4 flow=texture2D(fissures,curl+noise.ga*.084);
   vec4 wave=texture2D(fissures,curl*1.835+flow.ga*.277+vec2(-.17,.051)*age);
   float billow=flow.g*.509+flow.a*.319+wave.g*.363+grain.a*.171+.155*v;
   float jet=billow-.721*brush.y-.52*age+.083;
   float heat=smoothstep(.311,1.067,jet);
   c.rgb=mix(vec3(.449,.027,.009),vec3(3.61,.56,.024),heat);
   c.rgb+=vec3(2.4,1.53,.315)*pow(heat,5.);
   c.a*=(.57+.39*noise.a)*smoothstep(.182,.612,jet)*(1.-smoothstep(.388,.993,brush.y));
  }
 }
 if(c.a<.011)discard;
 gl_FragColor=vec4(max(vec3(0.),c.rgb),clamp(c.a,0.,1.));
}
`
