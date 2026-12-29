import * as T from 'three'
import { world, U, V, floor, path } from '../../grove/common.js'
const { sin, cos, PI, max, min } = Math
const states = [
  // name, wind, rain, snow, leaves, electrical storm
  ['落叶风', 0.75, 0, 0, 1, 0],
  ['阵风', 1, 0, 0, 0.83, 0],
  ['秋夜雷雨', 0.82, 0.89, 0, 0.34, 1],
  ['细雨', 0.34, 0.35, 0, 0.39, 0],
  ['初雪', 0.32, 0, 0.61, 0, 0],
  ['大风雪', 0.98, 0, 1, 0, 0],
  ['飞雪', 0.63, 0, 0.84, 0, 0],
  ['轻雪', 0.19, 0, 0.46, 0, 0],
  ['春雨', 0.34, 0.57, 0, 0, 0],
  ['雷暴', 1, 1, 0, 0.12, 1],
  ['大雨', 0.48, 0.96, 0, 0, 0],
  ['风吹花雨', 0.82, 0.16, 0, 0.56, 0],
  ['流萤夜', 0.22, 0, 0, 0, 0],
  ['热风', 0.88, 0, 0, 0.24, 0],
  ['夏夜雷暴', 0.95, 1, 0, 0.12, 1],
  ['凉风', 0.37, 0, 0, 0.14, 0],
]
export function forecast(s) {
  const t = s.time,
    sec = t % 60,
    year = Math.floor((s.night - 1) / 16)
  const i = 4 * s.season + ((s.night - 1 + year * 3) % 4)
  const [name, w, r, snow, l, storm] = states[i]
  const swell = 0.69 + 0.21 * sin(0.53 * t) + 0.09 * sin(1.39 * t)
  const gust = w * (0.89 + 0.41 * sin(t * 0.66) + 0.13 * cos(2.36 * t))
  const age = sec < 5 ? 99 : sec < 22 ? sec - 5 : sec < 39 ? sec - 22 : sec - 39
  return {
    name,
    wind: gust,
    dir: i % 3 === 1 ? -1 : 1,
    rain: r * swell,
    snow: snow * swell,
    leaves: l,
    storm,
    age,
    strike: storm && age < 0.59 ? Math.exp(-age * 5.1) : 0,
    thunder: storm && age > 1.19 && age < 1.74,
  }
}
function seeded() {
  let x = 20261217
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function weather(s) {
  const rng = seeded(),
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const flora = meadow(s)
  const many = (geo, mat, n) => {
    const a = new T.InstancedMesh(geo, mat, n)
    a.frustumCulled = false
    world.add(a)
    a.instanceMatrix.setUsage(T.DynamicDrawUsage)
    return a
  }
  const o = new T.Object3D(),
    color = new T.Color()
  const mist = (c, a) =>
    new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: a,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    })
  const rain = many(new T.PlaneGeometry(1, 1), mist(0xaaddee, 0.54), 1460)
  const ripple = many(new T.RingGeometry(0.85, 1, 12), mist(0xc8eeff, 0.56), 210)
  const flakes = many(new T.CircleGeometry(1, 6), mist(0xecfaff, 0.91), 980)
  const wing = new T.BufferGeometry()
  wing.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, -1, -0.6, 0.19, -0.16, -0.38, 0.26, 0.56, 0, 0, 1, 0.45, 0.25, 0.61, 0.68, 0.2, -0.13, 0, -0.21,
        0,
      ],
      3,
    ),
  )
  wing.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6])
  const leaves = many(wing, new T.MeshBasicMaterial({ side: T.DoubleSide }), 165)
  // Fade particles in the near clip volume so a gust cannot obscure the actors.
  for (const mesh of [leaves, rain, flakes]) {
    mesh.material.onBeforeCompile = (p) => {
      p.vertexShader = p.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n transformed*=smoothstep(1.27,3.41,length((modelViewMatrix*instanceMatrix)[3].xyz));',
      )
    }
  }
  const pool = Array.from({ length: 1460 }, () => [rng() * 13 - 6.5, rng() * 13 - 6.5, rng(), rng(), rng()])
  const bolt = new T.Group(),
    light = new T.PointLight(0xb5ddff, 0, 16)
  world.add(bolt, light)
  const arc = new T.MeshBasicMaterial({ color: 0xcafaff, transparent: true, depthWrite: false })
  function fork(x, y, z, h, steps, w) {
    const a = V(x, y, z),
      b = V(),
      dir = V()
    for (let i = 0; i < steps; i++) {
      b.copy(a)
      b.x += rng() * 0.59 - 0.295
      b.z += rng() * 0.27 - 0.135
      b.y -= h / steps
      const m = new T.Mesh(new T.CylinderGeometry(w, w * 0.63, 1, 4), arc)
      m.position.lerpVectors(a, b, 0.5)
      dir.subVectors(a, b)
      m.scale.y = dir.length() + 0.03
      m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize())
      bolt.add(m)
      a.copy(b)
      if (steps === 13 && (i === 5 || i === 8)) fork(a.x, a.y, a.z, 1.5, 5, w * 0.4)
    }
  }
  fork(0, 5, 0, 5, 13, 0.031)
  const put = (batch, i) => {
    o.updateMatrix()
    batch.setMatrixAt(i, o.matrix)
  }
  const wrap = (x) => ((((x + 6.5) % 13) + 13) % 13) - 6.5
  const size = (batch, n) => {
    batch.count = Math.floor(n)
    batch.visible = !!batch.count
    batch.instanceMatrix.needsUpdate = true
  }
  let lastSeason = -1,
    flow = 0
  return function animate(dt, title) {
    const a = forecast(s),
      p = s.p
    const t = title ? U.clock.value : s.time
    const intensity = title ? 0.44 : 1
    const breeze = a.wind * a.dir
    flow += dt * breeze * 1.91
    U.sway.value = 0.46 + 1.15 * a.wind
    U.uWindDir.value.set(0.95 * a.dir, 0.31)
    flora(a.wind, a.dir)
    const flash = !s.dim && !reduced ? a.strike : 0
    bolt.visible = flash > 0.14
    arc.opacity = min(1, flash * 2.6)
    if (bolt.visible) {
      const shift = (Math.floor((s.time % 60) / 17) % 2 ? 1 : -1) * (title ? 1.92 : 1.07)
      bolt.position.set(p.x + shift, 0.075, p.z - (title ? 3.5 : 1.91))
      light.position.copy(bolt.position)
      light.position.y = 3.83
    }
    light.intensity = flash * 26
    world.fog.density += 0.035 * a.rain + 0.031 * a.snow
    world.fog.color.lerp(color.setHex(0xc6eaff), flash * 0.44)
    size(rain, 1460 * a.rain * intensity)
    size(flakes, 980 * a.snow * intensity)
    size(ripple, 210 * a.rain * intensity)
    size(leaves, 165 * a.leaves * intensity)
    if (s.season !== lastSeason) {
      lastSeason = s.season
      for (let i = 0; i < 165; i++)
        leaves.setColorAt(
          i,
          color.setHex(
            (s.season === 2
              ? [0xffcfdb, 0xffefdf, 0xffb6c4]
              : s.season === 3
                ? [0xa0c249, 0x78bd76, 0xa3dd73]
                : [0xf99028, 0xffc127, 0xd84a19])[i % 3],
          ),
        )
      leaves.instanceColor.needsUpdate = true
    }
    for (let i = 0; i < rain.count; i++) {
      const [x, z, v, b, h] = pool[i],
        y = 6 * ((v + 1000000 - t * (1.33 + h * 0.72)) % 1)
      o.position.set(p.x + wrap(x - 0.32 * breeze * y - p.x), y, p.z + wrap(z - p.z))
      o.rotation.set(-0.1, 0, breeze * 0.29)
      o.scale.set(0.007 + b * 0.008, 0.24 + 0.46 * h, 1)
      put(rain, i)
    }
    o.rotation.set(-PI / 2, 0, 0)
    for (let i = 0; i < ripple.count; i++) {
      const [x, z, v, b, h] = pool[i],
        u = (v + t * 2.3) % 1
      const xx = p.x + wrap(x * 1.14 - p.x),
        zz = p.z + wrap(z * 1.14 - p.z)
      o.position.set(xx, floor(xx, zz) + 0.039, zz)
      o.scale.setScalar((0.016 + 0.123 * u) * (1 - u ** 5) * (Math.hypot(xx, zz) > 0.65 ? 1 : 0))
      put(ripple, i)
    }
    o.rotation.set(-0.69, 0, 0)
    for (let i = 0; i < flakes.count; i++) {
      const [x, z, v, b, h] = pool[i],
        y = 5.6 * ((v + 1000000 - t * (0.12 + h * 0.14)) % 1)
      o.position.set(
        p.x + wrap(x - p.x + flow * 0.92 + sin(t * 2 + 37 * b) * 0.29),
        y,
        p.z + wrap(z - p.z + cos(t * 1.9 + x) * 0.28),
      )
      o.scale.setScalar(0.009 + b * b * 0.034)
      put(flakes, i)
    }
    for (let i = 0; i < leaves.count; i++) {
      const [x, z, v, b, h] = pool[i],
        y = 4.8 * ((v + 1000000 - t * (0.12 + h * 0.16)) % 1)
      o.position.set(
        p.x + wrap(x - p.x + flow + sin(y * 4 + z) * 0.39),
        y,
        p.z + wrap(z - p.z + cos(t * 1.6 + x) * 0.56),
      )
      o.rotation.set(t * 3.5 + x, t * 2.6 + b * 5, sin(t * 2 + x) * 1.28)
      o.scale.setScalar((0.045 + b * 0.084) * (s.season === 2 ? 0.57 : 1))
      put(leaves, i)
    }
  }
}
// Bent leaves, fern fronds, seed stalks and clusters of tiny flower bells.
// Batch all stems and foliage into one indexed draw and bend tips on the GPU.
function meadow(s) {
  const random = seeded(),
    pos = [],
    idx = [],
    tint = [],
    tip = []
  const sway = { value: 0.5 },
    left = { value: 1 },
    snow = { value: 0 },
    autumn = { value: 0 }
  function blade(x, y, z, angle, h, reach, width, pigment, k, curl = 0) {
    const i = pos.length / 3,
      dx = cos(angle),
      dz = sin(angle)
    for (const [u, w, e] of [
      [0, 0, 0],
      [0.37, -1, 0],
      [0.43, 0, 0.088],
      [0.37, 1, 0],
      [0.75, -0.67, 0],
      [0.75, 0.67, 0],
      [1, 0, 0],
    ]) {
      const f = reach * u,
        side = w * width
      pos.push(x + dx * f - dz * side, y + h * (u + e + curl * sin(PI * u)), z + dz * f + dx * side)
      tint.push(pigment.r * (0.32 + u), pigment.g * (0.39 + u), pigment.b * (0.36 + u))
      tip.push(k + u * h)
    }
    for (const n of [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 6, 2, 6, 5, 2, 5, 3]) idx.push(i + n)
  }
  const tones = [0x40836b, 0x6b994a, 0x8bb552, 0xc2a952, 0x4d8e57, 0x568785, 0xa5b765]
  const paint = new T.Color()
  for (let i = 0; i < 3450; i++) {
    const x = random() * 29 - 14.5,
      z = random() * 29 - 14.5,
      r = Math.hypot(x, z)
    if (
      r < 2.25 ||
      r > 14.72 ||
      path(x, z) < 0.12 ||
      Math.hypot(x + 2.26, z + 1.29) < 1.5 ||
      s.nodes.some((n) => Math.hypot(x - n.x, z - n.z) < 0.36)
    )
      continue
    const patch = 0.5 + 0.24 * sin(3 * x + z) + 0.26 * sin(4 * z - x)
    if (random() > 0.33 + patch * 0.72) continue
    const y = floor(x, z) - 0.014,
      angle = random() * PI * 2,
      k = (0.42 + 0.62 * random()) * (r > 6 ? 1.35 : 0.85)
    const style = i % 7
    paint.setHex(tones[(i + Math.floor(patch * 5)) % 7]).multiplyScalar(0.63 + random() * 0.41)
    if (style === 0) {
      const length = 0.42 * k,
        h = 0.29 * k
      blade(x, y, z, angle, h, length, 0.016, paint, 0)
      for (let j = 1; j <= 6; j++)
        for (let d of [-1, 1]) {
          const u = j / 7,
            sz = (0.24 - 0.19 * u) * k
          blade(
            x + length * u * cos(angle),
            y + h * u,
            z + length * u * sin(angle),
            angle + d * 1.09,
            0.052 * k,
            sz,
            0.035 * k,
            paint,
            h * u,
          )
        }
    } else {
      for (let j = 0; j < (style === 1 ? 11 : 6); j++) {
        const b = angle + j * 2.4,
          h = (0.13 + 0.26 * random()) * k
        blade(
          x,
          y,
          z,
          b,
          style === 1 ? h * 1.1 : h * 0.57,
          (0.11 + 0.2 * random()) * k,
          style === 1 ? 0.015 : 0.034 + 0.054 * random() * k,
          paint,
          0,
          0.46,
        )
      }
      if (style >= 5) {
        const h = 0.35 * k
        blade(x, y, z, angle, h, 0.03, 0.009, paint, 0)
        paint.setHex([0xfeb06e, 0xffe699, 0xf0a6b6, 0xbeb6ff, 0xe6e8cd][i % 5])
        for (let j = 0; j < 5; j++)
          blade(
            x + 0.03 * cos(angle),
            y + h,
            z + 0.03 * sin(angle),
            angle + j * 1.257,
            0.03,
            0.052 * k,
            0.025 * k,
            paint,
            h,
          )
      }
    }
  }
  const g = new T.BufferGeometry()
  for (const [name, data, size] of [
    ['position', pos, 3],
    ['color', tint, 3],
    ['tip', tip, 1],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, size))
  g.setIndex(idx)
  g.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  mat.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, { sway, left, snow, autumn, clock: U.clock })
    p.vertexShader =
      'attribute float tip;uniform float clock,sway,left,snow,autumn;\n' +
      p.vertexShader.replace(
        '#include <begin_vertex>',
        `
    vec3 transformed=position;
    float f=sin(position.x*1.65+clock*3.91+position.z)*.18+.29;
    transformed.x+=tip*f*sway*left;
    transformed.z+=tip*.12*sin(clock*2.+position.x);
    transformed.y+=snow*.105-tip*(.43*snow+f*f*sway*.33);
    vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(1.47,.78,.47),autumn);
    vColor.rgb=mix(vColor.rgb,vec3(.52,.72,.92),snow*.8);
  `,
      )
  }
  const plants = new T.Mesh(g, mat)
  plants.name = 'Ferns and wildflowers'
  plants.receiveShadow = true
  world.add(plants)
  return (wind, dir) => {
    sway.value = 0.42 + wind
    left.value = dir
    snow.value = U.climate.value.y
    autumn.value = U.climate.value.x
  }
}
// The lower crown holds its silhouette. Each folded leaf is anchored to a
// sampled surface point so wind and winter cover follow the tree when felled.
export function crown(tree, index) {
  const group = tree.children.find((o) => o.name.includes('Canopy')),
    src = group.children[0]
  const rng = seeded(),
    v = [],
    c = [],
    anchor = [],
    ix = []
  for (let i = 0; i < index * 51; i++) rng()
  const { position, normal } = src.geometry.attributes,
    indices = src.geometry.index.array,
    norm = []
  const P = V(),
    N = V(),
    A = V(),
    B = V(),
    k = V()
  for (let i = 0; i < 1840; i++) {
    const j = 3 * Math.floor((rng() * indices.length) / 3)
    const u = rng(),
      b = rng() * (1 - u)
    P.setScalar(0)
    N.setScalar(0)
    for (let l = 0; l < 3; l++) {
      const w = [u, b, 1 - u - b][l]
      P.addScaledVector(k.fromBufferAttribute(position, indices[j + l]), w)
      N.addScaledVector(k.fromBufferAttribute(normal, indices[j + l]), w)
    }
    N.normalize()
    if (P.x * N.x + P.z * N.z + (P.y - 1.65) * N.y < 0.24) continue
    const a = rng() * PI * 2,
      h = 0.084 + rng() * 0.147,
      z = rng()
    A.set(cos(a), -0.53 + rng(), sin(a))
      .addScaledVector(N, 0.62)
      .normalize()
      .multiplyScalar(h)
    B.crossVectors(A, N)
      .normalize()
      .multiplyScalar(h * 0.29)
    const first = v.length / 3
    for (const [t, w, d] of [
      [0, 0, -0.008],
      [0.45, -1, 0.039],
      [0.52, 0, 0.058],
      [0.45, 1, 0.039],
      [1, 0, 0.079],
    ]) {
      k.copy(P).addScaledVector(A, t).addScaledVector(B, w).addScaledVector(N, d)
      v.push(k.x, k.y, k.z)
      anchor.push(t)
      norm.push(N.x + w * 0.21, N.y + 0.06, N.z + w * 0.14)
      c.push(0.035 + 0.26 * z, 0.21 + 0.4 * z + 0.08 * t, 0.036 + 0.05 * z)
    }
    for (const l of [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]) ix.push(first + l)
  }
  const g = new T.BufferGeometry()
  for (const [n, data, size] of [
    ['position', v, 3],
    ['color', c, 3],
    ['flex', anchor, 1],
  ])
    g.setAttribute(n, new T.Float32BufferAttribute(data, size))
  g.setIndex(ix)
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  g.normalizeNormals()
  const layer = new T.Mesh(g)
  layer.receiveShadow = true
  group.add(layer)
  for (const part of [src, layer]) {
    const leaf = part === layer
    const mat = (part.material = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }))
    mat.customProgramCacheKey = () => (leaf ? 'orchard-folded' : 'orchard-crown')
    mat.onBeforeCompile = (p) => {
      Object.assign(p.uniforms, { climate: U.climate, clock: U.clock, sway: U.sway, uWindDir: U.uWindDir })
      p.vertexShader =
        (leaf ? 'attribute float flex;' : 'const float flex=0.;') +
        'uniform float clock,sway;uniform vec4 climate;uniform vec2 uWindDir;\n' +
        p.vertexShader.replace(
          '#include <begin_vertex>',
          `
        vec3 transformed=position;
        float wave=sin(clock*4.7+position.x*5.+position.z*11.);
        transformed.xz+=uWindDir*sway*(.015+.013*wave)*flex;
        transformed.y+=wave*.017*flex;
        float tone=clamp(color.r*2.1+.28*color.g+.19*sin(position.x*10.+position.y*5.),0.,1.);
        vec3 fall=mix(vec3(.43,.055,.012),vec3(1.,.53,.061),tone);
        vec3 frost=mix(vec3(.13,.25,.32),vec3(.83,.91,1.),smoothstep(-.35,.52,normal.y+wave*.02));
        vec3 fresh=vec3(.47,1.,.91)*color;
        vColor.rgb=climate.x*fall+climate.y*frost+climate.z*fresh+climate.w*color;
        vColor.rgb*=.76+flex*.61;
     `,
        )
    }
  }
}
