// First draw for a streamed visit. This is the entrance hall of the game:
// same Raid, rigged characters, perspective projection and manual controls.
// A compact WebGL 2 pass lets the player fight while Three and PBR stream.
import { azimuth, delta, clamp, rng, TAU } from '../game/dungeon.js'
import { opening, palette, strikes, kitSize, stance } from './opening-keys.js'
import { compose } from './compose.js'
import { bytes } from '../stream.js'
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  hypot = Math.hypot
const norm = (x) => clamp(x, 0, 1)
const ease = (x) => {
  x = norm(x)
  return x * x * (3 - 2 * x)
}
const vert = `#version 300 es
precision highp float;
layout(location=0)in vec3 vertex;
layout(location=1)in vec3 joint;
layout(location=2)in vec2 uv;
uniform mat4 vp;
uniform mat4 bones[28];
uniform vec4 base;
uniform vec4 pose;
uniform float mode;
out vec3 pigment;
out vec3 pos;
out vec2 tc;
out float category;
void main(){
 vec3 p=vertex;
 if(mode>0.){
  vec4 local=mix(bones[int(joint.y)]*vec4(vertex,1.),bones[int(joint.x)]*vec4(vertex,1.),joint.z);
  p=local.xyz*base.w;
  p.yz=mat2(pose.w,pose.z,-pose.z,pose.w)*p.yz;
  p.xz=mat2(pose.y,-pose.x,pose.x,pose.y)*p.xz;
  p+=base.xyz;
  if(mode==2.){p.xz+=vec2(.29,.68)*p.y;p.y=.044;}
 }
 pos=p;
 pigment=joint;
 tc=uv;
 category=mode>0.?-mode:uv.x;
 gl_Position=vp*vec4(p,1.);
}`
const frag = `#version 300 es
precision highp float;
in vec3 pigment;
in vec3 pos;
in vec2 tc;
in float category;
uniform vec3 eye;
uniform vec4 hero;
uniform vec4 lamp[4];
uniform sampler2D stone;
uniform sampler2D skin;
uniform vec2 body;
out vec4 outColor;
void main(){
 vec3 v=normalize(eye-pos);
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 float dist=length(hero.xz-pos.xz);
 vec3 col;
 float alpha=1.;
 if(category< -1.5){outColor=vec4(.088,.102,.132,1.);return;}
 if(category<-.5){
  vec3 tex=texture(skin,tc).rgb;
  float rim=pow(1.-abs(dot(v,n)),2.);
  float light=dot(n,normalize(vec3(-.37,.51,-.82)));
  col=tex*(.68+.31*light+.32*max(n.y,0.))+vec3(.17,.25,.36)*rim*sqrt(tex+.18);
  col+=vec3(.1,.096,.116)*max(0.,n.y);
  col=mix(col,vec3(1.35,.95,.66),body.x);
  if(body.y>0.&&tex.r>tex.g*1.24)col*=vec3(1.08,.75,.71);
 }else if(category<1.5){
  vec2 uv=category<.5?pos.xz*.29:vec2(pos.x-pos.z*.47,pos.y)*.44;
  vec3 tex=texture(stone,uv).rgb;
  float cloud=texture(stone,pos.xz*.131+.35).r;
  float light=1.-smoothstep(.7,9.,dist);
  vec3 li=mix(vec3(.28,.32,.48),vec3(.77,.92,1.18),light*(.45+cloud));
  li+=(.3+.22*cloud)*max(0.,dot(n,normalize(vec3(.65,.6,-.4))));
  float occ=1.;
  for(int i=0;i<4;i++){
   vec2 d=pos.xz-lamp[i].xy;
   occ*=.45+.55*smoothstep(.55,1.53,length(d));
   vec3 point=vec3(lamp[i].z,.49,lamp[i].w)-pos;
   li+=vec3(1.5,.55,.17)*pow(1.-smoothstep(.08,1.77,length(point)),2.)*(.8+.2*sin(hero.y*8.+float(i)*3.));
  }
  col=pigment*(tex*.93+.13)*li;
  if(category<.5){
   float wet=smoothstep(.17,.42,cloud);
   float shine=max(0.,dot(v,normalize(vec3(.29+.09*tex.r,.94,.58))));
   col=(col+(.73*wet+.27)*pow(shine,16.)*vec3(.139,.176,.23)*light)*occ;
  }
 }else if(category<2.5){
  col=pigment*mix(.37,.93,max(0.,dot(n,normalize(vec3(.45,.81,.38)))))+.12*pow(1.-abs(dot(v,n)),1.5);
 }else{
  outColor=vec4(pigment,tc.y);return;
 }
 float mist=smoothstep(4.,19.,dist);
 col=mix(col,vec3(.063,.074,.106),mist*.82);
 outColor=vec4(col,alpha);
}`

class Lens {
  constructor() {
    this.matrix = new Float32Array(16)
    this.position = {
      set(x, y, z) {
        Object.assign(this, { x, y, z })
      },
    }
  }
  updateProjectionMatrix() {}
  setViewOffset(w, h, x, y) {
    this.ox = (-2 * x) / w
    this.oy = (2 * y) / h
    this.view = { enabled: true }
  }
  clearViewOffset() {
    this.ox = this.oy = 0
    this.view = null
  }
  lookAt(t) {
    this.aim = t
  }
  updateMatrixWorld() {
    const { position: e, aim: t, aspect, ox = 0, oy = 0 } = this
    const dx = t.x - e.x,
      dy = t.y - e.y,
      dz = t.z - e.z
    const k = 1 / Math.tan((this.fov * pi) / 360),
      h = hypot(dx, dz) || 1,
      a = hypot(h, dy)
    const dir = [dx / a, dy / a, dz / a],
      right = [-dz / h, 0, dx / h],
      up = [(-dx * dy) / a / h, h / a, (-dz * dy) / a / h]
    const m = this.matrix
    for (let i = 0; i < 3; i++) {
      m[i * 4] = (right[i] * k) / aspect + ox * dir[i]
      m[i * 4 + 1] = up[i] * k + oy * dir[i]
      m[i * 4 + 2] = dir[i] * 1.0022883
      m[i * 4 + 3] = dir[i]
    }
    for (let i = 0; i < 4; i++)
      m[i + 12] = -e.x * m[i] - e.y * m[i + 4] - e.z * m[i + 8] - (i === 2 ? 0.2402746 : 0)
  }
}
const clips = { idle: [0, 3], move: [3, 7], attack: [10, 11] }
function skeleton(read, enemy = false) {
  const [count, num, n, , len] = read(Uint16Array, 5)
  read(Int16Array, 3)
  const origins = read(Int16Array, n * 3)
  const xyz = read(Int16Array, count * 3),
    uv = read(Uint8Array, count * 2),
    j = read(Uint8Array, count * 3),
    idx = read(Uint16Array, num)
  const countKeys = enemy ? palette * 2 : stance
  const rot = read(Int8Array, countKeys * n * 4),
    tr = read(Int16Array, countKeys * n * 3)
  const poles = read(Int16Array, countKeys * 6)
  const image = new Blob([read(Uint8Array, len)], { type: 'image/webp' })
  const attrs = new Float32Array(count * 8)
  for (let i = 0; i < count; i++)
    attrs.set(
      [
        xyz[i * 3] / 4096,
        xyz[i * 3 + 1] / 4096,
        xyz[i * 3 + 2] / 4096,
        j[i * 3],
        j[i * 3 + 1],
        j[i * 3 + 2] / 255,
        uv[i * 2] / 255,
        uv[i * 2 + 1] / 255,
      ],
      i * 8,
    )
  const mats = new Float32Array(n * 16)
  const pose = (key, t, kind, tag, moving, cycle) => {
    const kit = enemy ? (kind === 'archer' ? palette : 0) : tag * kitSize
    let [start, length] = clips[key] || [12 + key * strikes.length, strikes.length]
    start += kit
    const times = key === 'attack' ? opening[kind] : typeof key === 'number' ? strikes : null
    if (!enemy && key === 'move') length = 9
    if (times) {
      let i = 1
      while (i < length - 1 && t > times[i]) i++
      t = (i - 1 + norm((t - times[i - 1]) / (times[i] - times[i - 1]))) / (length - 1)
    }
    const u = norm(t) * (length - 1),
      f = Math.floor(u),
      A = start + f,
      B = f + 1 < length ? A + 1 : A
    const gait = !enemy && moving && typeof key === 'number' ? 8 * cycle : -1
    const G = kit + 3 + Math.floor(gait),
      mix = gait - Math.floor(gait)
    const offset = [0, 0, 0]
    if (gait >= 0)
      for (let k = 0; k < 3; k++) {
        const hip = (i) => tr[i * n * 3 + k] / 4096
        offset[k] = hip(G) * (1 - mix) + hip(G + 1) * mix - hip(A) * (1 - u + f) - hip(B) * (u - f)
      }
    for (let i = 0; i < n; i++) {
      const leg = gait >= 0 && i >= 18,
        step = leg ? mix : u - f
      const a = (leg ? G : A) * n + i,
        b = (leg ? G + 1 : B) * n + i,
        x = a * 4,
        y = b * 4
      const sign =
        rot[x] * rot[y] + rot[x + 1] * rot[y + 1] + rot[x + 2] * rot[y + 2] + rot[x + 3] * rot[y + 3] < 0
          ? -1
          : 1
      const q = (k) => rot[x + k] * (1 - step) + sign * rot[y + k] * step
      const v = (k) => (tr[a * 3 + k] * (1 - step) + tr[b * 3 + k] * step) / 4096 + (leg ? 0 : offset[k])
      const X = q(0),
        Y = q(1),
        Z = q(2),
        W = q(3),
        s = 2 / (X * X + Y * Y + Z * Z + W * W)
      mats.set(
        [
          1 - s * (Y * Y + Z * Z),
          s * (X * Y + W * Z),
          s * (X * Z - W * Y),
          0,
          s * (X * Y - W * Z),
          1 - s * (X * X + Z * Z),
          s * (Y * Z + W * X),
          0,
          s * (X * Z + W * Y),
          s * (Y * Z - W * X),
          1 - s * (X * X + Y * Y),
          0,
          v(0),
          v(1),
          v(2),
          1,
        ],
        i * 16,
      )
      // Interpolate pivots in model space. Interpolating translation offsets
      // before rotating around the bind point stretches a fast-moving wrist.
      for (let k = 0; k < 3; k++) {
        const j = i * 16 + k
        mats[j + 12] -=
          (mats[j] * origins[i * 3] + mats[j + 4] * origins[i * 3 + 1] + mats[j + 8] * origins[i * 3 + 2]) /
          4096
      }
    }
    return [0, 1, 2, 3, 4, 5].map(
      (i) => (poles[A * 6 + i] * (1 - u + f) + poles[B * 6 + i] * (u - f)) / 4096 + offset[i % 3],
    )
  }
  return { attrs, idx, image, mats, pose }
}
export async function streamFirst() {
  const [rig, marble] = await Promise.all([
    bytes('assets/wake.bin').then((raw) =>
      new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    ),
    bytes('assets/slate.webp').then((raw) => new Blob([raw], { type: 'image/webp' })),
  ])
  let head = 0
  const read = (type, n) => {
    const start = head
    head += n * type.BYTES_PER_ELEMENT
    return new type(rig.slice(start, head))
  }
  const cast = [skeleton(read), skeleton(read, true)]
  if (head !== rig.byteLength) throw Error('Stale entrance rig')
  const images = await Promise.all(
    [marble, ...cast.map((r) => r.image)].map(async (blob) => {
      if (typeof createImageBitmap === 'function') return createImageBitmap(blob)
      const el = new Image(),
        url = URL.createObjectURL(blob)
      try {
        el.src = url
        await el.decode()
        return el
      } finally {
        URL.revokeObjectURL(url)
      }
    }),
  )
  return { cast, images }
}

// Triangle batches with a separate stream for cloth, blades, rain and tells.
function batch() {
  const a = [],
    idx = []
  const add = (p, c, k, w) => {
    a.push(p[0], p[1], p[2], ...c, k, w)
    return a.length / 8 - 1
  }
  function quad(p, q, r, s, c, k = 1, w = 1, fade = w) {
    const n = add(p, c, k, w)
    add(q, c, k, w)
    add(r, c, k, fade)
    add(s, c, k, fade)
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function column(x, z, n, angle, tint, profile, key = 1) {
    for (let i = 0; i < n; i++) {
      const a = angle + (i * TAU) / n,
        b = a + TAU / n
      const pos = (u, [y, r]) => [x + r * sin(u), y, z + r * cos(u)]
      for (let j = 1; j < profile.length; j++) {
        const l = profile[j - 1],
          h = profile[j]
        quad(pos(a, l), pos(b, l), pos(b, h), pos(a, h), h[2] || tint, h[3] ?? key)
      }
    }
  }
  function annulus(x, y, z, a, r, w, c, t, arc = TAU, n = 38) {
    const p = (angle, d) => [x + sin(angle) * d, y, z + cos(angle) * d]
    for (let i = 0; i < n; i++) {
      const u = a + arc * (i / n - 0.5),
        v = u + arc / n
      quad(p(u, r - w), p(v, r - w), p(v, r), p(u, r), c, 3, t)
    }
  }
  function beam(p, q, w, h, c, k = 2, alpha = 1) {
    const x = q[0] - p[0],
      z = q[2] - p[2],
      l = hypot(x, z) || 1
    const alt = (o, r, y) => [o[0] - (z * r) / l, o[1] + y, o[2] + (x * r) / l]
    quad(alt(p, -w, 0), alt(p, w, 0), alt(q, w, 0), alt(q, -w, 0), c, k, alpha)
    if (h) quad(alt(p, 0, -h), alt(p, 0, h), alt(q, 0, h), alt(q, 0, -h), c, k, alpha)
  }
  return {
    quad,
    column,
    annulus,
    beam,
    arrays: () => ({ attrs: new Float32Array(a), idx: new Uint16Array(idx) }),
  }
}
const blue = [0.54, 0.86, 1],
  silver = [0.86, 0.87, 0.92],
  stone = [0.84, 0.86, 0.93],
  bronze = [0.65, 0.446, 0.234],
  gold = [1, 0.72, 0.28],
  white = [1, 0.94, 0.76],
  blood = [0.99, 0.22, 0.08]
function court(r) {
  const b = batch(),
    rand = rng(111),
    fire = [],
    lamps = []
  for (let j = -5; j < 5; j++)
    for (let i = -5; i <= 5; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * 3,
        z = j * 3,
        h = 0.002 - rand() * 0.027
      const m = 0.73 + 0.19 * rand(),
        q = [m * 0.92, m, m * 1.13]
      const top = (a, c, d = 0) => [x + a, h + d, z + c]
      b.quad(top(0, 0), top(0, 2.986), top(2.98, 2.986), top(2.98, 0), q, 0)
      b.quad(top(0, 0), top(0, 2.986), top(0, 3, -0.06), top(0, 0, -0.06), q)
      b.quad(top(0, 0), top(2.98, 0), top(3, 0, -0.06), top(0, 0, -0.06), q)
    }
  function candles(x, y, z, n) {
    for (let k = 0; k < n; k++) {
      const X = x + rand() * 0.41 - 0.2,
        Z = z + rand() * 0.32 - 0.16,
        Y = y + 0.15 + rand() * 0.37
      b.column(
        X,
        Z,
        6,
        0,
        [1, 0.68, 0.4],
        [
          [y, 0.044],
          [Y, 0.042],
          [Y, 0.006],
        ],
        2,
      )
      fire.push([X, Y, Z, rand()])
    }
  }
  for (const { x, z, kind } of r.solids) {
    if (kind !== 'ruin') continue
    const h = 2.31 + rand() * 0.54,
      a = rand() * 0.55
    const u = x - Math.sign(x) * 0.87,
      v = z - 0.21
    if (lamps.length < 16) lamps.push(x, z, u, v)
    b.column(x, z, 4, 0, stone, [
      [-0.03, 1.12],
      [0.28, 1.12],
      [0.33, 1.08],
      [0.35, 0],
    ])
    b.column(x, z, 14, 0, stone, [
      [0.31, 0.72],
      [0.44, 0.73],
      [0.48, 0.67],
      [0.53, 0.64],
      [0.55, 0.66, bronze, 2],
      [0.65, 0.66],
      [0.69, 0.51],
      [0.75, 0.46],
      [0.83, 0.45, bronze, 2],
      [h - 0.31, 0.45],
      [h - 0.24, 0.48, bronze, 2],
      [h - 0.13, 0.54],
      [h - 0.11, 0.58, bronze, 2],
      [h, 0.66],
      [h + 0.1, 0.66],
      [h + 0.13, 0.63],
      [h + 0.15, 0.09],
    ])
    for (let k = 0; k < 14; k++) {
      const q = (k * TAU) / 14
      b.column(x + 0.428 * sin(q), z + 0.428 * cos(q), 5, q, stone, [
        [0.76, 0.078],
        [h - 0.29, 0.077],
      ])
    }
    for (let k = 0; k < 6; k++) {
      const b0 = a + k * 2.4
      b.column(x + 0.23 * sin(b0), z + 0.26 * cos(b0), 6, b0, stone, [
        [h + 0.08, 0.238],
        [h + 0.26 + rand() * 0.25, 0.145],
        [h + 0.36 + rand() * 0.29, 0],
      ])
    }
    candles(u, 0.02, v, 4)
    candles(x, h + 0.27, z, 3)
  }
  for (let i = 0; i < 4; i++) {
    const x = sin((i * pi) / 2),
      z = cos((i * pi) / 2)
    for (let j = -6; j <= 6; j++) {
      if (r.doors.some((g) => g.dx === x && g.dz === z) && j === 0) continue
      const pos = (u, y, d) => [d * x + z * u, y, d * z - x * u]
      const h = 3.7 + rand() * 1.46,
        u = j * 2.45
      b.quad(pos(u - 1.22, 0, 15), pos(u + 1.22, 0, 15), pos(u + 1.22, h, 15), pos(u - 1.22, h, 15), stone)
      const [a, , c] = pos(u - 1.22, 0, 14.86)
      b.column(a, c, 6, 0, stone, [
        [0, 0.41],
        [3.55, 0.39],
        [3.67, 0.5],
        [3.91, 0.62],
        [4.31, 0.57],
        [5.41, 0.13],
        [5.77, 0],
      ])
      if (j % 3 === 1) candles(a, 0.03, c - 0.54, 5)
    }
  }
  for (const g of r.doors) {
    for (let i = 0; i < 18; i++) {
      const a = ((i + 0.5) * TAU) / 18
      const p = (u) => [g.fx + g.dz * 1.76 * sin(u), 2.26 + 2.51 * cos(u), g.fz - g.dx * 1.76 * sin(u)]
      b.beam(p(a - 0.18), p(a + 0.18), 0.23, 0.25, bronze)
    }
  }
  for (let i = 0; i < 4; i++) {
    const h = i * 0.21 + 0.1
    b.column(
      -6.83,
      -6.83,
      4,
      0,
      [0.83, 0.66, 0.59],
      [
        [h - 0.24, 3.4 - h],
        [h, 3.4 - h],
        [h, 0],
      ],
    )
  }
  for (let i = 0; i < 18; i++) {
    const x = i / 4 - 2
    candles(-6.3 + x, 0.87, -6.3 - x, 2)
  }
  return { mesh: b.arrays(), fire, lamps }
}
function uniforms(gl, program, names) {
  const u = {}
  for (const name of names.split(' ')) u[name] = gl.getUniformLocation(program, name)
  return u
}
function library(gl) {
  const trash = []
  const make = (kind, key, src) => {
    const id = gl['create' + kind](key)
    trash.push(() => gl['delete' + kind](id))
    if (src) {
      gl.shaderSource(id, src)
      gl.compileShader(id)
    }
    return id
  }
  const program = make('Program')
  const vertex = make('Shader', gl.VERTEX_SHADER, vert),
    fragment = make('Shader', gl.FRAGMENT_SHADER, frag)
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || gl.getShaderInfoLog(vertex) || gl.getShaderInfoLog(fragment))
  const vars = uniforms(gl, program, 'vp bones pose base mode eye hero lamp body stone skin')
  const tex = (img) => {
    const t = make('Texture')
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    return t
  }
  function mesh(data) {
    const vao = make('VertexArray'),
      vb = make('Buffer'),
      ib = make('Buffer')
    const bind = () => {
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, vb)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    }
    bind()
    for (const [i, n, k] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 2, 24],
    ]) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, k)
    }
    if (data) {
      gl.bufferData(gl.ARRAY_BUFFER, data.attrs, gl.STATIC_DRAW)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.idx, gl.STATIC_DRAW)
    }
    return (fresh) => {
      const part = data || fresh
      if (!part.idx.length) return
      bind()
      if (fresh) {
        gl.bufferData(gl.ARRAY_BUFFER, fresh.attrs, gl.DYNAMIC_DRAW)
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, fresh.idx, gl.DYNAMIC_DRAW)
      }
      gl.drawElements(gl.TRIANGLES, part.idx.length, gl.UNSIGNED_SHORT, 0)
    }
  }
  return {
    program,
    vars,
    tex,
    mesh,
    dispose: () => {
      gl.bindVertexArray(null)
      gl.useProgram(null)
      gl.activeTexture(gl.TEXTURE0)
      for (const drop of trash.reverse()) drop()
    },
  }
}

function actor(kit, e, s, dt, solid, fx) {
  const rig = kit.cast[e.hero ? 0 : 1]
  const dead = e.death || 0
  if (!e.hero && (e.spawn > 0 || dead > 1.16)) return
  const m = e.motion,
    age = m ? s.time - m.start : 0,
    wind = m?.wind || 0.24
  const draw = m ? ease(age / (wind * 0.94)) : 0,
    follow = m ? ease((age - 0.65 * wind) / (0.35 * wind + 0.136)) : 0
  const weight = m ? ease(age / 0.079) * ease((m.dur - age) / 0.2) : 0
  const main = e.hero,
    bolt = e.kind === 'archer',
    tag = main ? (m?.tag ?? s.save.weapon) : bolt ? 4 : 0,
    turn = m?.turn ? 1 : -1
  const height = (main ? 0.91 : 1) * e.height,
    fall = ease(dead / 0.77),
    dim = norm((e.hit || 0) * 6)
  const rt = kit.motion.get(e) || { a: e.a, run: 0 }
  kit.motion.set(e, rt)
  const target = main && m ? (m.a ?? e.a) : e.a
  const turnStep = delta(rt.a, target) * (1 - Math.exp(-dt * (m ? 36 : 17)))
  const limit = dt * (main ? (m ? clamp(3.5 / wind, 11, 29) : 12) : m ? 11 : 8.9)
  rt.a += clamp(turnStep, -limit, limit)
  if (e.running) rt.run += dt * 0.94
  const spin = rt.a
  const pitch = (e.dash > 0 ? 0.31 : 0) - fall * 1.49 - 0.08 * dim
  const a = sin(spin),
    b = cos(spin),
    c = sin(pitch),
    d = cos(pitch)
  const Y =
    0.083 - 0.113 * fall - Math.max(0, dead - 0.72) * 0.72 - (1 - ease(e.appear)) * 1.04 + (e.elevation || 0)
  const moving = main ? e.pace > 0.47 : e.running,
    cycle = main ? e.stride % 1 : rt.run % 1
  let key = m ? (main ? (m.skill ? 3 : (m.turn ?? 0)) : 'attack') : moving ? 'move' : 'idle'
  let f = m
    ? main
      ? age <= wind
        ? age / wind
        : 1 + (age - wind) / (m.dur - wind)
      : age * 1000
    : moving
      ? cycle
      : (s.clock * 0.395) % 1
  // The light rig has sword and bow keys. Remap the longer elite and
  // warden wind-ups to the baked contact frame while the full scene loads.
  const soldier = !main && e.kind !== 'archer'
  if (soldier && m) f = age < wind ? (1264 * age) / wind : 1264 + 1000 * (age - wind)
  const palm = rig.pose(key, f, soldier ? 'dead' : e.kind, tag, moving, cycle)
  const point = (x, y, z) => [
    e.x + (b * x + a * (z * d + y * c)) * height,
    Y + (y * d - z * c) * height,
    e.z + (b * (z * d + y * c) - a * x) * height,
  ]
  const grip = point(...palm)
  const dx = palm[3] - palm[0],
    dy = palm[4] - palm[1],
    dz = palm[5] - palm[2]
  const wAngle = spin + Math.atan2(dx, dz * d + dy * c)
  const up = Math.atan2(dy * d - dz * c, hypot(dx, dz * d + dy * c))
  const blade = (dist) => [
    grip[0] + sin(wAngle) * dist * cos(up),
    grip[1] + dist * sin(up),
    grip[2] + cos(wAngle) * dist * cos(up),
  ]
  const len = main ? [0.686, 0.898, 0.609, 0.671][tag] * height : bolt ? 1.09 : 1.05
  const tip = blade(len)
  solid.beam(
    blade(bolt ? -0.26 : tag ? -0.57 : -0.14),
    tip,
    tag === 0 ? 0.03 : 0.021,
    0.033,
    tag ? bronze : silver,
  )
  if (bolt) {
    const pulled = draw * (1 - ease((age - wind + 0.032) / 0.051))
    const centre = blade(0.89),
      notch = blade(0.61 - 0.49 * pulled)
    for (const side of [-0.47, 0.47]) {
      const wing = blade(0.71 - 0.079 * pulled)
      wing[0] += side * cos(wAngle)
      wing[2] -= side * sin(wAngle)
      solid.beam(centre, wing, 0.032, 0.036, bronze)
      solid.beam(wing, notch, 0.009, 0.009, blue)
    }
    if (pulled > 0.01) solid.beam(notch, blade(1.14), 0.022, 0.02, blue)
  } else if (tag === 0) {
    const ax = blade(0.11),
      P = (u) => [ax[0] + u * cos(wAngle), ax[1], ax[2] - u * sin(wAngle)]
    solid.beam(P(-0.174), P(0.174), 0.027, 0.029, gold)
  }
  if (tag === 2) {
    const mid = blade(0.82 * len),
      P = (u) => [mid[0] + u * cos(wAngle), mid[1], mid[2] - u * sin(wAngle)]
    solid.beam(P(-0.193), P(0.193), 0.13, 0.139, bronze)
    solid.beam(P(-0.126), P(0.126), 0.136, 0.143, [0.29, 0.25, 0.27])
  } else if (tag > 0 && !bolt) {
    solid.beam(blade(0.8 * len), tip, 0.061, 0.065, tag === 1 ? silver : gold)
    if (tag === 3)
      fx.column(
        tip[0],
        tip[2],
        6,
        0,
        blue,
        [
          [tip[1] - 0.2, 0],
          [tip[1], 0.095],
          [tip[1] + 0.23, 0],
        ],
        3,
      )
  }
  if (main) {
    // The engraved hem moves with the torso and trails turns and dodges.
    for (let i = 0; i < 12; i++) {
      const p = (x, y) => {
        const t = x / 12 - 0.5
        const lift = (e.running ? 0.083 : 0.024) * sin(t * 12 + s.clock * 6) * y
        const tail = (e.dash > 0 ? 0.42 : e.running ? 0.196 : 0.019) * y
        const q = point(
          t * (0.228 + y * 0.219) + sin(y * 2 + s.clock * 3.2) * y * 0.011,
          0.78 - y * 0.631 + y * lift + tail * 0.44,
          -0.083 - y * 0.086 - 0.024 * sin(t * 31) - tail,
        )
        return q
      }
      for (let k = 0; k < 7; k++) {
        const u = Math.min(1, k * 0.164),
          v = Math.min(1, (k + 1) * 0.164),
          edge = k === 6 || i === 11 || i === 0
        solid.quad(
          p(i, u),
          p(i + 1, u),
          p(i + 1, v),
          p(i, v),
          edge ? [0.7, 0.43, 0.14] : [0.29 + 0.107 * sin(i * 2.6), 0.013, 0.044],
          2,
        )
      }
    }
  }
  fx.annulus(e.x, 0.051, e.z, 0, 0.43, 0.43, [0.012, 0.009, 0.03], 0.46, TAU, 13)
  if (main) {
    if (rt.last !== m) {
      rt.line = []
      rt.last = m
    }
    if (!rt.line) rt.line = []
    if (m && age >= wind * 0.64 && age < wind + 0.129 && rt.stamp !== s.time) {
      rt.line.push([s.time, blade(len * 0.55), tip])
      rt.stamp = s.time
    }
    while (rt.line.length && s.time - rt.line[0][0] > 0.15) rt.line.shift()
    const col = [blood, blue, gold, [0.57, 0.34, 1]][tag]
    for (let i = 1; i < rt.line.length; i++) {
      const x = rt.line[i - 1],
        y = rt.line[i]
      const brightness = (s.save.motion === 0 ? 0.13 : 0.54) * (1 - (s.time - y[0]) / 0.15)
      fx.quad(x[1], y[1], y[2], x[2], col, 3, 0.02, brightness)
      fx.beam(x[2], y[2], 0.018, 0.019, col, 3, brightness)
    }
  } else if (weight > 0.1 && follow > 0.02 && follow < 1 && !bolt) {
    for (let i = 0; i < 4; i++)
      fx.annulus(
        e.x,
        grip[1] + i * 0.018,
        e.z,
        wAngle + turn * 0.59,
        1.32 - 0.085 * i,
        0.085,
        blood,
        (0.81 * weight) / (1 + i),
        1.67,
      )
  }
  const { gl, vars: u } = kit
  gl.uniformMatrix4fv(u.bones, false, rig.mats)
  gl.uniform4f(u.base, e.x, Y, e.z, height)
  gl.uniform4f(u.pose, a, b, c, d)
  gl.uniform2f(u.body, 0.74 * dim, +main)
  gl.uniform1f(u.mode, 2)
  gl.enable(gl.BLEND)
  gl.blendEquation(gl.MIN)
  gl.depthMask(false)
  rig.render()
  gl.blendEquation(gl.FUNC_ADD)
  gl.disable(gl.BLEND)
  gl.depthMask(true)
  gl.uniform1f(u.mode, 1)
  gl.bindTexture(gl.TEXTURE_2D, rig.skin)
  rig.render()
}
function air(s, court, fx) {
  const t = s.clock
  for (const [x, y, z, j] of court.fire) {
    const k = sin(t * 10 + j * 17) * 0.03
    fx.column(
      x,
      z,
      4,
      0,
      [1, 0.81, 0.36],
      [
        [y, 0],
        [y + 0.066, 0.036],
        [y + 0.19 + k, 0.002],
      ],
      3,
    )
    fx.annulus(x, y + 0.039, z, 0, 0.144, 0.144, [1, 0.57, 0.28], 0.16 + k, TAU, 7)
  }
  const rand = rng(71)
  if (s.save.motion)
    for (let i = 0; i < 370; i++) {
      const x = rand() * 22 - 11,
        z = rand() * 21 - 11
      const y = (rand() * 8 + 8 - ((t * 13) % 8)) % 8
      fx.beam([x, y, z], [x - 0.07, y + 0.39, z], 0.006, 0, [0.76, 0.83, 1], 3, 0.23)
    }
  for (const h of s.haz) {
    const q = norm(h.age / h.len)
    if (h.shape === 'line') {
      const x = sin(h.a),
        z = cos(h.a)
      for (const dir of [-1, 1, 0]) {
        const X = h.x + z * dir * h.width * 0.5,
          Z = h.z - x * dir * h.width * 0.5
        fx.beam(
          [X, 0.072, Z],
          [X + x * h.r, 0.072, Z + z * h.r],
          dir ? 0.04 : h.width * 0.5,
          0,
          blood,
          3,
          dir ? 0.9 : 0.13 + q * 0.19,
        )
      }
    } else {
      const arc = h.shape === 'cone' ? h.arc : TAU
      fx.annulus(h.x, 0.068, h.z, h.a, h.r, h.r - h.inner, blood, 0.19, arc)
      fx.annulus(h.x, 0.071, h.z, h.a, h.r, 0.061, blood, 0.94, arc)
      fx.annulus(h.x, 0.078, h.z, h.a, h.r * q, 0.129, gold, 0.71, arc)
    }
  }
  for (const m of s.marks) {
    fx.annulus(m.x, 0.068, m.z, 0, 0.38, 0.061, blue, 0.75)
    fx.column(
      m.x,
      m.z,
      6,
      0,
      blue,
      [
        [0.062, 0.21],
        [0.79 + 0.12 * sin(t * 4), 0.005],
      ],
      3,
    )
  }
  if (s.won)
    for (const g of s.room.doors) {
      fx.annulus(g.x, 0.09, g.z, 0, 1.23, 0.084, gold, 0.86)
      const p = (a, d) => [g.fx + g.dz * d * sin(a), 2.39 + 1.39 * d * cos(a), g.fz - g.dx * d * sin(a)]
      for (let i = 0; i < 44; i++) {
        const a = (i * TAU) / 44,
          b = ((i + 1) * TAU) / 44
        fx.quad(p(a, 0.02), p(b, 0.02), p(b, 1.65), p(a, 1.65), blue, 3, 0.19, 0.8)
      }
    }
}

export class Dawn {
  constructor(canvas, r) {
    this.canvas = canvas
    this.camera = new Lens()
    this.gl = canvas.getContext('webgl2', {
      powerPreference: 'high-performance',
      antialias: true,
      alpha: false,
      stencil: false,
    })
    if (!this.gl) throw Error('WebGL 2')
    const dbg = this.gl.getExtension('WEBGL_debug_renderer_info')
    this.software =
      !!dbg &&
      /swiftshader|llvmpipe|software rasterizer|microsoft basic render|softpipe|lavapipe/i.test(
        this.gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),
      )
    this.current = { r, scene: { fog: {} } }
    this.first = true
    this.orbit = this.facing = this.preference = azimuth
    this.zoom = 1
    this.look = 0
    this.target = {}
    this.motion = new WeakMap()
    this.fx = { frame() {}, emit() {}, dispose() {} }
  }
  setup(data) {
    this.data = data
    const gl = this.gl
    const { mesh, tex } = Object.assign(this, library(gl))
    this.deck = court(this.current.r)
    this.stone = tex(data.images[0])
    this.terrain = mesh(this.deck.mesh)
    this.solid = mesh()
    this.air = mesh()
    this.cast = data.cast
    for (const [i, rig] of this.cast.entries()) {
      rig.render = mesh(rig)
      rig.skin = tex(data.images[i + 1])
    }
    gl.bindVertexArray(null)
  }
  release() {
    this.dispose()
    for (const img of this.data.images) img.close?.()
  }
  activate(obj, s) {
    this.raid = s
    this.gateBlend = this.manual = 0
    this.aim = null
    this.framing = 1
    this.intro = s.won ? 0 : 1
    this.facing = this.orbit = this.preference
    this.target = { x: s.p.x, y: 0.62, z: s.p.z }
    this.motion = new WeakMap()
    compose.call(this, s, 1)
  }
  async load(id) {
    if (id === 1) return this.current
    return this.upgrade().then((stage) => stage.load(id))
  }
  quality(n) {
    this.q = n < 0 ? 1 : n
    this.auto = n < 0
    if (this.width) this.resize(this.width, this.height)
  }
  resize(w, h) {
    this.width = w
    this.height = h
    this.camera.aspect = w / h
    const scale = Math.min(devicePixelRatio, 1.75, Math.sqrt(1100000 / w / h))
    this.canvas.width = Math.round(w * scale)
    this.canvas.height = Math.round(h * scale)
  }
  sample() {}
  resetView() {
    this.look = 0
    this.zoom = 1
    this.rotate(azimuth - this.facing)
  }
  rotate(step) {
    this.preference = this.facing += step
    this.manual = 3.4
    this.aim = null
  }
  project(x, y, z) {
    const m = this.camera.matrix,
      k = (i) => m[i] * x + m[i + 4] * y + m[i + 8] * z + m[i + 12],
      w = k(3)
    return {
      x: (0.5 + (0.5 * k(0)) / w) * this.width,
      y: (0.5 - (0.5 * k(1)) / w) * this.height,
      visible: w > 0.12,
    }
  }
  draw(s, dt) {
    if (this.lost) return
    compose.call(this, s, dt)
    const { gl, vars: u, camera } = this
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clearColor(0.055, 0.06, 0.085, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(this.program)
    gl.enable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniformMatrix4fv(u.vp, false, camera.matrix)
    const eye = camera.position
    gl.uniform3f(u.eye, eye.x, eye.y, eye.z)
    gl.uniform4f(u.hero, s.p.x, s.clock, s.p.z, 1)
    gl.uniform4fv(u.lamp, this.deck.lamps)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.stone)
    gl.uniform1i(u.stone, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.cast[0].skin)
    gl.uniform1i(u.skin, 1)
    gl.uniform1f(u.mode, 0)
    this.terrain()
    const solid = batch(),
      fx = batch()
    for (const e of [s.p, ...s.en]) actor(this, e, s, dt, solid, fx)
    gl.uniform1f(u.mode, 0)
    this.solid(solid.arrays())
    air(s, this.deck, fx)
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    this.air(fx.arrays())
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
    gl.activeTexture(gl.TEXTURE0)
  }
}
