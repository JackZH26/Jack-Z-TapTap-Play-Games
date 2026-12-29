import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { coast } from './coast.js'
import day from '../assets/day.webp'
import night from '../assets/night.webp'

export const looks = [
  [
    '海盐薄荷',
    'fff6df 47c5c0 f5c990 5be1cf 769ce2 087b97 ade8da ffaf32 ff8546 664365 65bcff 505daf ffd546',
    '66deff',
    '1087b0',
    'f0faff',
  ],
  [
    '焙茶杏仁',
    'fff0d8 e7904c efc592 92b3a0 aa826d 9e4936 fdd4a3 ffac32 e4874e 643d36 75aca7 884546 ffd644',
    'f6bc6e',
    '994328',
    'ffe5c7',
  ],
  [
    '蓝莓星夜',
    'ebecff 7775da d9bbe4 55dfe7 b08aee 684ab1 afc7ff ffbc44 ff9b62 523c79 5da7dc 494798 ffe45c',
    '848af4',
    '1b2a72',
    '969be2',
    1,
  ],
  [
    '鼠尾草青柚',
    'fff8da 88b771 f2d08f 5cbb94 d8d56c 437859 cfe69e ffa82e ff8543 664936 8ed3d1 4b8375 ffdf49',
    'c8ec93',
    '309d81',
    'f1ffe2',
  ],
  [
    '樱花奶霜',
    'fff6f5 fe87ac ffd6ce fbbad4 e7bfec b62d69 ffe3eb fbb574 ea7781 8c4663 f2a3c7 bc6699 ffeca6',
    'ffdfdc',
    'e38eb8',
    'ffc4dc',
  ],
  [
    '冰川月光',
    'fafbff a2ceef e5f8ff a5f1f5 6998b6 2969b3 c4f7ef f2dfc2 c3b8e1 273a6e 769cea 667bc6 fffde7',
    '77edff',
    '164479',
    'b4e5ff',
    0.63,
  ],
  [
    '黑樱桃',
    'fff1d5 c31946 ebaba0 802445 422739 961032 fdb8c7 e2b467 d14a47 241b24 742d58 352442 fbcf84',
    'ec777d',
    '47213e',
    'ea7495',
    0.85,
  ],
  [
    '落日蜜桃',
    'ffdfae f46239 ffab66 f77c5f f69693 b52c61 ffba96 ffd469 ed7449 8c3950 d55876 b04976 fff495',
    'ffc883',
    'dd5066',
    'ffab71',
    0.24,
  ],
  [
    '极光汽水',
    'ddffff 22e1ca 96c8ff 20bcf2 244a86 135978 94ffcb caff9a f07aff 1a1c55 00a8bc 8245c5 b8ffea',
    '46ecd1',
    '12216f',
    '60f2ed',
    0.95,
  ],
  [
    '柠檬雏菊',
    'fffef5 ffc526 ffe885 ffe26a 9ca5ef 4a609e fffcb6 ffb622 ff9449 5a4778 829fff 6d5ebe fff29d',
    '9bbcfb',
    '5361be',
    'fff5bf',
  ],
]
const keys = [
  0xffefd9, 0xff7aae, 0xffc895, 0x55e0d2, 0xb99aff, 0xe32a68, 0xffbed9, 0xffb134, 0xff9564, 0x994669,
  0x62baff, 0x8952bd, 0xffdb46,
]
const rgb = (n) => new T.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
const tint = (n) => rgb(parseInt(n, 16))
function texture(fn, size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  fn(c.getContext('2d'), size)
  return new T.CanvasTexture(c)
}
export const wOutline = [
  [-0.95, 0.55],
  [-0.33, 0.55],
  [-0.33, 0.41],
  [-0.44, 0.36],
  [-0.27, -0.15],
  [-0.077, 0.49],
  [0.077, 0.49],
  [0.27, -0.15],
  [0.44, 0.36],
  [0.33, 0.41],
  [0.33, 0.55],
  [0.95, 0.55],
  [0.95, 0.4],
  [0.83, 0.36],
  [0.51, -0.55],
  [0.14, -0.55],
  [0, -0.112],
  [-0.14, -0.55],
  [-0.51, -0.55],
  [-0.83, 0.36],
  [-0.95, 0.4],
]
export function radial() {
  return texture((ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [i, c] of [
      [0, 1],
      [0.25, 0.68],
      [0.5, 0.23],
      [0.8, 0.05],
      [1, 0],
    ])
      g.addColorStop(i, 'rgba(255,255,255,' + c + ')')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
}
// Orthographic sunlight cache. A stamp for every still-attached sweet
// lets even tiny broken awnings and the gaps between columns cast shadows.
const lightGLSL = `
uniform sampler2D shadowMapCandy;
float occult(vec3 world){
  vec2 uv=(world.xz+vec2(.54,-.51)*world.y)/112.+.5;
  vec2 unit=vec2(1./1536.,0.);
  float limit=(world.y+.21)/15.;
  float shade=step(limit,texture2D(shadowMapCandy,uv).r)*.32;
  shade+=step(limit,texture2D(shadowMapCandy,uv+unit.xy).r)*.17;
  shade+=step(limit,texture2D(shadowMapCandy,uv-unit.xy).r)*.17;
  shade+=step(limit,texture2D(shadowMapCandy,uv+unit.yx).r)*.17;
  shade+=step(limit,texture2D(shadowMapCandy,uv-unit.yx).r)*.17;
  return shade;
}`
function sunlight(town) {
  const n = 1536,
    array = new Uint8Array(n * n),
    texture = new T.DataTexture(array, n, n, T.RedFormat)
  texture.magFilter = texture.minFilter = T.LinearFilter
  function rebuild() {
    array.fill(0)
    for (const p of town.parts)
      if (!p.gone && !p.s?.motion)
        for (const b of p.beans) {
          const x = Math.round((b.x + b.y * 0.54) * (n / 112)) + n / 2,
            z = Math.round((b.z - b.y * 0.51) * (n / 112)) + n / 2
          const h = Math.round(b.y * 17),
            r = Math.ceil(b.r * 14.1)
          for (let j = -r; j <= r; j++) {
            const q = (z + j) * n + x,
              l = Math.floor(Math.sqrt(r * r - j * j))
            for (let i = q - l; i <= q + l; i++) if (h > array[i]) array[i] = h
          }
        }
    texture.needsUpdate = true
  }
  return { texture, rebuild }
}
const vertex = `
attribute vec4 centre;
attribute vec4 rot;
attribute vec4 coat;
varying vec3 N, V, P;
varying vec4 C;
uniform vec3 hero;
void main(){
  // rot packs cos(yaw), sin(yaw), cos(elevation), sin(elevation)
  mat3 R=mat3(rot.x,0.,-rot.y, -rot.y*rot.w,rot.z,-rot.x*rot.w,rot.y*rot.z,rot.w,rot.x*rot.z);
  vec3 world=centre.xyz + R*(position*vec3(1.,1.,.764)*centre.w);
  N=R*(position*vec3(1.,1.,1.31));
  V=cameraPosition-world; P=position; C=coat;
  vec3 H=hero-cameraPosition;
  vec3 centreView=centre.xyz-cameraPosition;
  float a=dot(centreView,H)/max(.01,dot(H,H));
  if(length(centreView)<1.42+centre.w || (a<.925 && a>0. &&
     distance(centreView,H*a)<1.48+1.12*a+centre.w && centre.y>.46)) C.a=-1.;
  // Never cut a hole through the facade being approached.
  if(dot(centre.xz-hero.xz,H.xz)>=0.)C.a=coat.a;
  // Vehicle occlusion is resolved per vehicle in update(), never per sweet.
  if(coat.a>=4.)C.a=coat.a-4.;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment = `
${lightGLSL}
varying vec3 N,V,P;
varying vec4 C;
uniform float moon;
void main(){
  if(C.a<-.1) discard;
  vec3 n=normalize(N),v=normalize(V);
  vec3 l=normalize(vec3(-.44,.81,.51));
  float blocked=occult(cameraPosition-V);
  float f=max(0.,dot(n,l)),nv=clamp(dot(n,v),0.,1.);
  float spec=pow(max(0.,dot(n,normalize(l+v))),43.);
  float rim=pow(1.-nv,3.);
  vec3 base=C.rgb;
  float dist=length(V);
  vec3 color=base*(vec3(.56,.591,.692)+f*vec3(.463,.418,.354)+n.y*.153);
  color*=1.-moon*.22;
  color+=vec3(.467,.44,.4)*spec+vec3(.16,.205,.258)*rim;
  color+=vec3(.124,.135,.155)*pow(max(0.,dot(n,normalize(vec3(.54,.45,-.78)))),4.);
  color*=.73+.27*smoothstep(.04,.72,nv);
  color*=mix(vec3(1.),vec3(.66,.74,.87),blocked);
  color=mix(color,base*1.09+vec3(.114,.049,.019),clamp(C.a,0.,1.));
  color=mix(color,mix(vec3(.83,.923,1.),vec3(.53,.54,.82),moon),smoothstep(12.,57.,dist)*.375);
  gl_FragColor=vec4(color,1.);
}`
function batch(scene, mat, cap, sides, rings) {
  const g = new T.InstancedBufferGeometry().copy(
    sides ? new T.SphereGeometry(1, sides, rings) : new T.PlaneGeometry(1.98, 1.98),
  )
  const make = (name) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage)
    g.setAttribute(name, a)
    return a
  }
  const xyz = make('centre'),
    rot = make('rot'),
    col = make('coat')
  const rubble = !!mat.uniforms.stamp
  const mesh = new T.Mesh(g, mat)
  mesh.frustumCulled = false
  scene.add(mesh)
  let count = 0
  return {
    start() {
      count = 0
    },
    add(b, colors, vehicle = false, scale = 1, floor = 0) {
      const c = colors(b.c),
        k = b.tint * (0.8 + 0.2 * scale)
      xyz.setXYZW(count, b.x, floor + (b.y - floor) * scale, b.z, b.r * scale)
      rot.setXYZW(count, Math.cos(b.yaw), Math.sin(b.yaw), Math.cos(b.up), Math.sin(b.up))
      // A falling roof stays plain until the individual sweet changes colour.
      col.setXYZW(count++, c.x * k, c.y * k, c.z * k, rubble ? Number(!b.colour) : b.lit + (vehicle ? 4 : 0))
    },
    end() {
      mesh.visible = !!count
      g.instanceCount = count
      for (const a of [xyz, rot, col]) {
        a.clearUpdateRanges()
        if (count) a.addUpdateRange(0, count * 4)
        a.needsUpdate = true
      }
    },
  }
}
// Begin the single selected sky request alongside island construction.
const back = [],
  loader = new T.TextureLoader()
function requestSky(index) {
  if (!back[index]) {
    let texture
    const ready = new Promise((done) => {
      texture = loader.load(
        index ? night : day,
        () => done(),
        undefined,
        () => {
          // A missing sky should not leave the playable island behind a loading screen.
          const canvas = document.createElement('canvas')
          canvas.width = 2
          canvas.height = 32
          const ctx = canvas.getContext('2d'),
            sky = ctx.createLinearGradient(0, 0, 0, 32)
          sky.addColorStop(0, index ? '#181c48' : '#72c4fd')
          sky.addColorStop(1, index ? '#bb8dd1' : '#fff4d8')
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, 2, 32)
          texture.image = canvas
          texture.needsUpdate = true
          done()
        },
      )
      texture.wrapS = T.MirroredRepeatWrapping
    })
    back[index] = { texture, ready }
  }
}
export function preloadSky(theme) {
  requestSky(Number(looks[theme][5] > 0.4))
}
export function surroundings(scene, town, physics) {
  const stamp = texture((c) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, 128, 128)
    c.fillStyle = '#fff'
    c.translate(64, 64)
    c.scale(58, -58)
    c.beginPath()
    for (const [x, y] of wOutline) c.lineTo(x, y)
    c.closePath()
    c.fill()
  })
  const moon = { value: 0 },
    hero = { value: new T.Vector3() },
    time = { value: 0 },
    haze = { value: new T.Vector3() }
  const sunlightMap = sunlight(town),
    shadowMapCandy = { value: sunlightMap.texture }
  const candy = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { moon, hero, shadowMapCandy },
  })
  const cap = town.parts.reduce((n, p) => n + p.beans.length + 4, 0)
  // Beyond 22 metres the same individual candy centres use round impostors.
  // They are switched back to solid lentils well before hammer range.
  const farMat = new T.ShaderMaterial({
    uniforms: candy.uniforms,
    vertexShader: vertex.replace(
      'R*(position*vec3(1.,1.,.764)*centre.w)',
      '(vec4(position*centre.w,0.)*viewMatrix).xyz',
    ),
    fragmentShader: fragment.replace(
      'vec3 n=normalize(N),v=normalize(V);',
      `
      float dz=1.-dot(P.xy,P.xy);
      if(dz<0.)discard;
      vec3 n=normalize((vec4(P.xy,sqrt(dz),0.)*viewMatrix).xyz),v=normalize(V);`,
    ),
  })
  const fixed = batch(scene, candy, 36000, 9, 6),
    distant = batch(scene, candy, 75000, 6, 4),
    horizon = batch(scene, farMat, cap, 0, 0)
  // Leave a clear sightline to the hero, even at shoe height among piled rubble.
  const sight = new T.Vector4(),
    corridor = new T.Vector4()
  const litter = glazedSweets({
    ...candy.uniforms,
    stamp: { value: stamp },
    sight: { value: sight },
    corridor: { value: corridor },
  })
  const moving = batch(scene, litter, cap, 0, 0),
    settled = batch(scene, litter, cap, 0, 0),
    farLitter = batch(scene, litter, cap, 0, 0)
  const fleet = town.traffic.fleet,
    capacity = fleet.reduce((n, s) => n + s.motion.beans.length, 0)
  const cars = town.sites.filter((s) => s.kind === 'car')
  // Whole street props need the same treatment as whole buildings. A
  // per-sweet camera cut left isolated seat backs across the cape.
  const furniture = town.sites
    .filter((s) => s.kind === 'prop')
    .map((s) => {
      let high = 0,
        r = 0
      for (const p of s.parts)
        for (const b of p.beans) {
          high = Math.max(high, b.y + b.r)
          r = Math.max(r, Math.hypot(b.x - s.x, b.z - s.z) + b.r)
        }
      return { s, high, r }
    })
    .filter((f) => f.high > 0.42)
  const autos = batch(scene, candy, capacity, 8, 5),
    farCars = batch(scene, farMat, capacity, 0, 0)
  // See the cape and striking arm through a crossing bus. Keep the entire
  // vehicle visible, with the same joints and wheels as the solid pass.
  const veil = new T.ShaderMaterial({
    uniforms: candy.uniforms,
    vertexShader: vertex,
    transparent: true,
    fragmentShader: fragment.replace('gl_FragColor=vec4(color,1.);', 'gl_FragColor=vec4(color,.061);'),
  })
  const crossing = batch(scene, veil, capacity, 7, 4)
  const softVeil = new T.ShaderMaterial({
    uniforms: candy.uniforms,
    vertexShader: farMat.vertexShader,
    transparent: true,
    fragmentShader: farMat.fragmentShader.replace(
      'gl_FragColor=vec4(color,1.);',
      'gl_FragColor=vec4(color,.061);',
    ),
  })
  const farCrossing = batch(scene, softVeil, capacity, 0, 0)
  coast(scene, town.plan, time)
  const clouds = { value: null }
  let skyReady
  function useSky(index) {
    requestSky(index)
    skyReady = back[index].ready
    clouds.value = back[index].texture
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(92, 48, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { clouds, moon, haze },
      vertexShader: `varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: `uniform sampler2D clouds;uniform vec3 haze;uniform float moon;varying vec3 dir;
    void main(){
      vec3 d=normalize(dir); float h=asin(d.y);
      vec2 uv=vec2(atan(d.x,-d.z)*.636619772+.43,mix(.196,.074,moon)+h*.735);
      vec3 c=textureLod(clouds,uv,0.).rgb;
      vec3 soft=mix(c,vec3(dot(c,vec3(.3,.58,.12))),.146);
      gl_FragColor=vec4(mix(soft*mix(vec3(1.),haze,.36),haze,(1.-moon)*.13),1.);
    }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)
  const lake = new T.Mesh(
    new T.PlaneGeometry(280, 280),
    new T.ShaderMaterial({
      uniforms: { time, A: { value: new T.Vector3() }, B: { value: new T.Vector3() } },
      vertexShader: `varying vec3 pt;
      void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
      fragmentShader: `uniform float time;uniform vec3 A,B;varying vec3 pt;
    void main(){
      vec2 p=pt.xz;float v=sin(p.x*1.6+time+sin(p.y*5.+time))*sin(8.*p.y+time+sin(p.x*4.))+sin(5.*p.x-2.*time+sin(p.y*7.))*.23;
      float s=.4+.13*sin(p.x*.38+sin(p.y*.27)+time*.4)+.074*sin(p.y*.74+time*.64);
      vec3 c=mix(B,A,s+v*.186)+smoothstep(.93,1.18,v)*.735;
      gl_FragColor=vec4(mix(c,A,smoothstep(31.,113.,length(pt.xz-cameraPosition.xz))*.62),1.);
    }`,
    }),
  )
  lake.position.y = -0.94
  lake.rotation.x = -Math.PI / 2
  scene.add(lake)
  const mat = new T.MeshPhongMaterial({ color: 0xffffff, shininess: 14, specular: 0x493422 })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.shadowMapCandy = shadowMapCandy
    shader.vertexShader =
      'varying vec3 tilePos;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n tilePos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      lightGLSL +
      '\nvarying vec3 tilePos;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float shadow=occult(tilePos);
      float grit=fract(sin(dot(floor(tilePos.xz*125.),vec2(41.36,76.118)))*2910.);
      outgoingLight*=mix(vec3(.93,.947,.981),vec3(.43,.51,.655),shadow)*(.981+.033*grit);
      #include <opaque_fragment>`,
      )
  }
  const tiles = new T.InstancedMesh(
    new RoundedBoxGeometry(0.998, 0.369, 0.998, 1, 0.065),
    mat,
    town.roads.length,
  )
  // Beyond the nearby pavement the bevel is subpixel. Keep sides on
  // distant tiles so an open bridge or a broken road still reads properly.
  const farTiles = new T.InstancedMesh(new T.BoxGeometry(0.998, 0.369, 0.998), mat, town.roads.length)
  tiles.frustumCulled = farTiles.frustumCulled = false
  scene.add(tiles, farTiles)
  const tm = new T.Matrix4(),
    map = new Map()
  const colors = (n) => {
    if (!map.has(n)) map.set(n, rgb(n))
    return map.get(n)
  }
  const glowTex = radial(),
    glows = []
  for (const s of town.sites)
    for (const l of s.lights) {
      const o = new T.Sprite(
        new T.SpriteMaterial({
          map: glowTex,
          color: l.c,
          depthWrite: false,
          blending: T.AdditiveBlending,
          transparent: true,
        }),
      )
      o.scale.setScalar(l.r)
      o.position.set(l.x, l.y, l.z)
      scene.add(o)
      glows.push([l, o])
    }
  const shade = new T.MeshBasicMaterial({
    color: 0x482956,
    map: glowTex,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  })
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    shade,
    town.sites.length + 1,
  )
  shadows.frustumCulled = false
  scene.add(shadows)
  const marks = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshPhongMaterial({ color: 0xffffff }),
    2300,
  )
  marks.frustumCulled = false
  scene.add(marks)
  function striping() {
    let n = 0
    function stripe(a, side, w, long, c, height = 0.013) {
      const x = a.x + side * Math.cos(a.yaw),
        z = a.z - side * Math.sin(a.yaw)
      const tile = town.plan.get(x, z)
      if (!tile || tile.paving?.gone) return
      tm.makeRotationY(a.yaw)
        .scale(new T.Vector3(w, height, long))
        .setPosition(x, height * 0.5 + 0.007, z)
      marks.setMatrixAt(n, tm)
      marks.setColorAt(n++, colors3(c))
    }
    for (const line of town.traffic.lines) {
      if (line.rail) {
        for (let d = 0; d < line.length; d += 0.262) {
          const a = line.at(d)
          if (Math.round(d / 0.262) % 2 === 0) stripe(a, 0, 1.85, 0.14, 0x775348, 0.022)
          for (const side of [-1, 1]) stripe(a, side * 0.59, 0.085, 0.273, 0xe3f2ff, 0.062)
        }
      } else {
        const steps = Math.ceil(line.length / 0.32)
        for (let j = 0; j < steps; j++) {
          const a = line.at((line.length * j) / steps)
          for (const side of [-1, 1]) stripe(a, side * 1.22, 0.057, 0.345, 0xfff5e2)
          if (j % 7 < 3) stripe(a, 0, 0.096, 0.338, 0xffd786)
        }
      }
    }
    marks.count = n
    marks.instanceMatrix.needsUpdate = true
    if (marks.instanceColor) marks.instanceColor.needsUpdate = true
  }
  const paint = new Map(),
    colors3 = (c) => {
      if (!paint.has(c)) paint.set(c, new T.Color(c))
      return paint.get(c)
    }
  for (const p of town.roads) town.plan.get(p.x, p.z).paving = p
  const foot = new T.Mesh(new T.PlaneGeometry(2.52, 1.72).rotateX(-Math.PI / 2), shade)
  scene.add(foot)
  let parked = 0
  let cached = -1,
    quiet = false,
    lodX = 0,
    lodZ = 16,
    lean = false,
    sampled = false
  // Only upload visible beans. Keep a conservative band around the last
  // frustum to reuse instance buffers across small camera moves and shakes.
  const frustum = new T.Frustum(),
    current = new T.Frustum(),
    clip = new T.Matrix4()
  const eye = new T.Vector3()
  let dirty = true,
    roadsDirty = true
  function recull(camera) {
    current.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (let i = 0; i < 6; i++) {
      const a = current.planes[i],
        b = frustum.planes[i]
      if (
        a.normal.distanceToSquared(b.normal) > (sampled ? 0.000004 : 0.0036) ||
        Math.abs(a.distanceToPoint(eye) - b.distanceToPoint(eye)) > (sampled ? 0.015 : 0.85)
      )
        return true
    }
    return false
  }
  function visible(x, y, z, r) {
    const pad = 0.86 + r + 0.061 * (Math.abs(x - eye.x) + Math.abs(y - eye.y) + Math.abs(z - eye.z))
    for (let i = 0; i < 6; i++) {
      const p = frustum.planes[i],
        a = p.normal
      if (a.x * x + a.y * y + a.z * z + p.constant < -pad) return false
    }
    return true
  }
  // On fill-rate limited devices a dense row of houses can put over
  // twenty layers of candy behind the front wall. Sample the closest
  // projected sweets on a coarse depth grid before uploading the batch.
  // The full structure stays in town, including everything behind a hit.
  const depth = new Float32Array(32768),
    nearest = new Array(depth.length)
  const staticDepth = new Float32Array(depth.length),
    vehicle = new Uint8Array(depth.length)
  const picked = new Set()
  let cols, rows, focal, rayX, rayY, rayZ, rayLength
  function beginGrid(camera, pos) {
    cols = Math.max(1, Math.round(124 * Math.sqrt(camera.aspect)))
    rows = Math.min(Math.floor(depth.length / cols), Math.round(124 / Math.sqrt(camera.aspect)))
    depth.fill(Infinity, 0, rows * cols)
    picked.clear()
    focal = camera.projectionMatrix.elements[5] * rows * 0.5
    rayX = pos.x - eye.x
    rayY = pos.y + 1.05 - eye.y
    rayZ = pos.z - eye.z
    rayLength = rayX * rayX + rayY * rayY + rayZ * rayZ
  }
  function sample(b, car) {
    const m = clip.elements,
      x = b.x,
      y = b.y,
      z = b.z,
      r = b.r
    const d = m[3] * x + m[7] * y + m[11] * z + m[15]
    if (d <= 0.04) return
    const radius = Math.max(0.77, (r * focal) / d)
    const u = (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) / d) * cols * 0.5
    if (u + radius < 0 || u - radius >= cols) return
    const v = (1 + (m[1] * x + m[5] * y + m[9] * z + m[13]) / d) * rows * 0.5
    if (v + radius < 0 || v - radius >= rows) return
    // Objects removed by the hero's line-of-sight shader cannot occlude.
    const dx = x - eye.x,
      dy = y - eye.y,
      dz = z - eye.z
    if (!car && dx * rayX + dz * rayZ < rayX * rayX + rayZ * rayZ) {
      const a = (dx * rayX + dy * rayY + dz * rayZ) / rayLength
      if (
        dx * dx + dy * dy + dz * dz < (1.42 + r) ** 2 ||
        (a > 0 &&
          a < 0.925 &&
          y > 0.46 &&
          (dx - rayX * a) ** 2 + (dy - rayY * a) ** 2 + (dz - rayZ * a) ** 2 < (1.48 + 1.12 * a + r) ** 2)
      )
        return
    }
    const left = Math.max(0, Math.ceil(u - radius - 0.5)),
      right = Math.min(cols - 1, Math.floor(u + radius - 0.5))
    const end = Math.min(rows - 1, Math.floor(v + radius - 0.5))
    for (let iy = Math.max(0, Math.ceil(v - radius - 0.5)); iy <= end; iy++) {
      const span = radius * radius - (iy + 0.5 - v) ** 2
      for (let ix = left; ix <= right; ix++) {
        const i = iy * cols + ix
        if (depth[i] > d && (ix + 0.5 - u) ** 2 <= span) {
          depth[i] = d
          nearest[i] = b
          vehicle[i] = car
        }
      }
    }
  }
  function emitGrid(buf) {
    picked.clear()
    for (let i = 0; i < cols * rows; i++) {
      const b = nearest[i]
      if (!b || depth[i] === Infinity || picked.has(b)) continue
      picked.add(b)
      // Keep subpixel details as one shaded dot instead of an empty gap.
      buf.add(b, colors, vehicle[i], Math.max(1, (0.78 * depth[i]) / (b.r * focal)), b.y)
    }
  }
  function batches(x, z) {
    lodX = x
    lodZ = z
    fixed.start()
    distant.start()
    horizon.start()
    cached = -1
    for (const s of town.sites) {
      if (s.blockingView || s.motion) continue
      const dd = (s.x - x) ** 2 + (s.z - z) ** 2
      const buf = dd < (lean ? 30 : 103) ? fixed : dd < (lean ? 144 : 515) ? distant : horizon,
        car = s.kind === 'car'
      for (const p of s.parts)
        if (!p.gone)
          for (const b of p.beans) {
            if (sampled) sample(b, car)
            else if (visible(b.x, b.y, b.z, b.r)) buf.add(b, colors, car)
          }
    }
    if (sampled) {
      emitGrid(horizon)
      staticDepth.set(depth.subarray(0, cols * rows))
    }
    fixed.end()
    distant.end()
    horizon.end()
  }
  const tileColor = new T.Color()
  function roads(x, z) {
    tiles.count = farTiles.count = 0
    for (const p of town.roads) {
      if (p.gone || !visible(p.x, -0.184, p.z, 0.76)) continue
      const mesh = (p.x - x) ** 2 + (p.z - z) ** 2 < (lean ? 49 : 169) ? tiles : farTiles
      const c = colors(p.c),
        n = mesh.count++
      mesh.setMatrixAt(n, tm.makeTranslation(p.x, -0.184, p.z))
      mesh.setColorAt(n, tileColor.setRGB(c.x, c.y, c.z, T.SRGBColorSpace).multiplyScalar(p.tint))
    }
    for (const mesh of [tiles, farTiles]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    roadsDirty = false
  }
  function rebuild(onlyPaving = false) {
    roadsDirty = true
    striping()
    if (onlyPaving) return
    dirty = true
    let n = 0
    for (const s of town.sites)
      if (!s.down && !s.motion) {
        const r = s.main ? 8 : s.kind === 'car' ? 4 : 1.9
        shadows.setMatrixAt(
          n++,
          tm.makeScale(r * 1.31, 1, r).setPosition(s.x + r * 0.056, 0.02, s.z - r * 0.078),
        )
      }
    parked = n
    shadows.count = n
    shadows.instanceMatrix.needsUpdate = true
    for (const [l, o] of glows) {
      o.visible = !l.p.gone
      o.material.opacity = l.opacity * (moon.value ? 0.97 : 0.59)
    }
    cached = -1
  }
  function theme(i) {
    const [, p, a, b, h, night = 0] = looks[i]
    moon.value = night
    map.clear()
    p.split(' ').forEach((s, i) => map.set(keys[i], tint(s)))
    haze.value = tint(h)
    useSky(Number(night > 0.4))
    lake.material.uniforms.A.value = tint(a)
    lake.material.uniforms.B.value = tint(b)
    mat.color.set(0xfffdfa).lerp(new T.Color('#' + h), 0.48 + night * 0.37)
    rebuild()
  }
  function update(t, pos, camera) {
    // Move the entire intervening house out of the shot. A hole punched in
    // the middle of a tower would expose the hollow shell and floating roof.
    let changed = false
    const u = camera.position.x - pos.x,
      v = camera.position.z - pos.z,
      d = u * u + v * v || 1
    for (const { s, r } of town.shells) {
      const dx = s.x - pos.x,
        dz = s.z - pos.z,
        a = (dx * u + dz * v) / d
      // Reserve room for the hammer silhouette at either edge of a narrow view.
      // Only buildings behind the hero can leave the frame.
      const pad = (camera.aspect < 1 ? 0.88 : 0.53) + (s.blockingView ? 0.28 : 0)
      const hide =
        !s.down && a > 0.03 && Math.hypot(dx - u * Math.min(1, a), dz - v * Math.min(1, a)) < r + pad
      if (hide !== !!s.blockingView) {
        changed = true
        s.blockingView = hide
      }
    }
    for (const { s, high, r } of furniture) {
      const dx = s.x - pos.x,
        dz = s.z - pos.z,
        a = (dx * u + dz * v) / d
      const pad = s.blockingView ? 0.22 : 0
      const hide =
        !s.down &&
        a > 0.005 &&
        a < 1.1 &&
        a * (camera.position.y - pos.y) < high + 0.25 + pad &&
        Math.hypot(dx - u * a, dz - v * a) < r + 0.65 + pad
      if (hide !== !!s.blockingView) {
        changed = true
        s.blockingView = hide
      }
    }
    // Hide only intervening vehicles. Never slice windscreens or roofs
    // when the player is pursuing a vehicle ahead of the hammer.
    for (const s of cars) {
      const height = s.motion ? Math.max(0, s.motion.height) : 1.87
      const hide =
        !s.down &&
        s.parts.some(
          (p) =>
            !p.gone &&
            p.hulls.some((h) => {
              const dx = h.x - pos.x,
                dz = h.z - pos.z,
                a = (dx * u + dz * v) / d
              const tall = height > 2
              return (
                a > (tall ? -0.115 : 0.035) &&
                a < 0.85 &&
                a * (camera.position.y - pos.y) < height + 0.6 &&
                Math.hypot(dx - u * a, dz - v * a) < h.r + (tall ? 1.06 : 0.77)
              )
            }),
        )
      if (hide !== !!s.blockingView) {
        s.blockingView = hide
        if (!s.motion) changed = true
      }
    }
    const moved = (pos.x - lodX) ** 2 + (pos.z - lodZ) ** 2 > 6.25
    const reframe = recull(camera)
    if (dirty) sunlightMap.rebuild()
    if (dirty || reframe || moved || changed) {
      frustum.copy(current)
      eye.copy(camera.position)
      if (sampled) beginGrid(camera, pos)
      batches(pos.x, pos.z)
      roadsDirty = true
      dirty = false
    }
    if (roadsDirty) roads(pos.x, pos.z)
    for (const [l, o] of glows) {
      if (!l.p.gone) {
        const d = o.position.distanceTo(camera.position)
        o.visible = !l.p.s.blockingView && d > 3.9 && d < 22
        o.material.opacity = l.opacity * (moon.value ? 0.84 : 0.38) * Math.min(1, Math.max(0, d - 3.9) / 3)
      }
    }
    autos.start()
    farCars.start()
    crossing.start()
    farCrossing.start()
    if (sampled) {
      // Re-evaluate moving cars each frame against the static island.
      depth.set(staticDepth.subarray(0, cols * rows))
      nearest.fill(null, 0, cols * rows)
    }
    let count = parked
    for (const s of fleet) {
      if (s.down) continue
      const f = s.motion,
        dx = s.x - pos.x,
        dz = s.z - pos.z
      const buf = s.blockingView
        ? sampled
          ? farCrossing
          : crossing
        : dx * dx + dz * dz < (lean ? 96 : 196)
          ? autos
          : farCars
      for (const p of s.parts)
        if (!p.gone)
          for (const b of p.beans) {
            if (sampled && !s.blockingView) sample(b, true)
            else if (visible(b.x, b.y, b.z, b.r)) buf.add(b, colors, true)
          }
      tm.makeRotationY(f.yaw)
        .scale(new T.Vector3(f.W * 1.82, 1, f.L * 1.41))
        .setPosition(s.x, 0.028 + f.lift, s.z)
      shadows.setMatrixAt(count++, tm)
    }
    shadows.count = count
    shadows.instanceMatrix.needsUpdate = true
    if (sampled) emitGrid(farCars)
    autos.end()
    farCars.end()
    crossing.end()
    farCrossing.end()
    time.value = t
    foot.position.set(pos.x + 0.13, pos.y + 0.028, pos.z + 0.043)
    hero.value.set(pos.x, pos.y + 1.05, pos.z)
    sight.w = 0
    // Open a sightline ahead during a bean shower. Ground debris keeps its
    // full shape, as do all sweets beyond the foreground and at the edges.
    corridor.set(
      pos.x + Math.sin(pos.yaw) * 4.8,
      pos.y + 1.14,
      pos.z - Math.cos(pos.yaw) * 4.8,
      Math.min(1, Math.max(0, (physics.live.length - 180) / 1010)),
    )
    if (physics.live.length || !quiet) {
      moving.start()
      for (const b of physics.live) if (visible(b.x, b.y, b.z, b.r)) moving.add(b, colors)
      moving.end()
      quiet = !physics.live.length
    }
    if (
      cached < 0 ||
      (physics.rest.length !== cached &&
        (physics.live.length === 0 ||
          Math.abs(cached - physics.rest.length) > 48 ||
          physics.rest.length < 16000))
    ) {
      settled.start()
      farLitter.start()
      // Clear sightlines along the traffic lanes as the island fills.
      // Every loose sweet is retained, with full size and colour in flight.
      const depth = Math.min(1, Math.max(0, (town.cleared - 6) / 22))
      for (const b of physics.rest) {
        const dd = (b.x - lodX) ** 2 + (b.z - lodZ) ** 2
        if (dd >= (lean ? 600 : 1521) || !visible(b.x, b.y, b.z, b.r)) continue
        const batch = dd < (lean ? 50 : 225) ? settled : farLitter
        if (depth) {
          const tile = physics.tiles.get(Math.round(b.z) * 128 + Math.round(b.x))
          const scale = 1 - depth * (tile?.lane ? 0.59 : 0.33)
          batch.add(b, colors, false, scale, tile ? (tile.gone ? (tile.bridge ? -0.72 : -0.265) : 0) : -0.91)
        } else batch.add(b, colors)
      }
      settled.end()
      farLitter.end()
      cached = physics.rest.length
    }
  }
  function quality(low, grid = false) {
    if (lean === low && grid === sampled) return
    lean = low
    sampled = grid
    lodX = Infinity
  }
  return {
    update,
    rebuild,
    theme,
    glowTex,
    quality,
    sight,
    get skyReady() {
      return skyReady
    },
    skyLight: sky.material.uniforms,
  }
}

// Intersect a view-aligned quad with a rotating, slightly flattened ellipsoid.
// Smooth analytic normals keep even a close-up candy round without drawing
// dozens of triangles for every individual piece of rubble.
function glazedSweets(uniforms) {
  return new T.ShaderMaterial({
    uniforms,
    alphaToCoverage: true,
    vertexShader: `
    attribute vec4 centre,rot,coat;
    uniform vec3 hero;
    uniform vec4 sight,corridor;
    varying vec3 off,eye,axis,side;
    varying vec4 base;
    varying vec4 ball;
    void main(){
      ball=centre;
      eye=normalize(cameraPosition-centre.xyz);
      vec3 u=normalize(cross(vec3(0.,1.,0.),eye));
      off=(u*position.x+cross(eye,u)*position.y)*1.025;
      side=vec3(rot.x,0.,-rot.y);
      axis=vec3(rot.y*rot.z,-rot.w,rot.x*rot.z);
      base=coat;
      vec3 ray=hero-cameraPosition,cv=centre.xyz-cameraPosition;
      float k=dot(cv,ray)/max(.01,dot(ray,ray));
      bool hide=length(cv)<1.74+centre.w||
        (k>0.&&k<1.015&&distance(cv,ray*k)<1.32+.91*k+centre.w&&centre.y>hero.y-1.04)||
        (k>=1.015&&k<1.335&&centre.y>hero.y-.59&&distance(cv,ray*k)<1.07+centre.w);
      // Keep very close debris from filling the frame during a collapse.
      ball.w*=mix(.32,1.,smoothstep(1.9,5.45,length(cv)));
      if(centre.y>hero.y-.65&&k>.4&&k<1.36)
        ball.w*=mix(.55,1.,smoothstep(1.6,3.9,distance(cv,ray*k)));
      if(corridor.w>0.&&centre.y>hero.y-.68){
        vec3 aim=corridor.xyz-cameraPosition;
        float a=dot(aim,cv)/max(.01,dot(aim,aim));
        float mask=(1.-smoothstep(1.62,4.2,distance(cv,aim*a)))*(1.-smoothstep(1.,1.35,a));
        vec3 lens=mat3(viewMatrix)*cv;
        float frame=length(lens.xy)/max(.1,-lens.z);
        float front=(1.-smoothstep(.22,.51,frame))*(1.-smoothstep(8.,15.,-lens.z));
        ball.w*=1.-corridor.w*max(.93*mask,.9*front);
      }
      // Reduce the projected size of flying sweets right over the
      // marked pillar. Keep the ground pile and actual building intact.
      if(sight.w>.5&&(sight.w>1.5||centre.y>hero.y-.74)){
        vec3 aim=sight.xyz-cameraPosition;
        float a=dot(aim,cv)/max(.01,dot(aim,aim));
        if(a>0.&&a<1.03)ball.w*=mix(.12,1.,smoothstep(.31*sight.w,1.08*sight.w,distance(cv,aim*a)));
      }
      gl_Position=hide?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(centre.xyz+off*ball.w,1.);
    }`,
    fragmentShader: `
    ${lightGLSL}
    varying vec3 off,eye,axis,side;
    varying vec4 base;
    varying vec4 ball;
    uniform sampler2D stamp;
    uniform mat4 projectionMatrix;
    uniform float moon;
    void main(){
      float ax=dot(axis,eye),b=dot(axis,off),s=.335;
      float a=1.+s*ax*ax,k=s*b*ax;
      float disc=k*k+a*(1.-dot(off,off)-s*b*b);
      float coverage=smoothstep(0.,max(.001,fwidth(disc)*.78),disc);
      if(disc<0.)discard;
      vec3 p=off+eye*((sqrt(disc)-k)/a);
      float z=dot(axis,p);
      vec3 n=normalize(p+axis*(s*z)),world=ball.xyz+ball.w*p;
      vec4 clip=projectionMatrix*viewMatrix*vec4(world,1.);
      gl_FragDepth=clip.z/clip.w*.5+.5;
      float facing=max(dot(n,eye),0.);
      vec2 uv=vec2(dot(side,p),dot(cross(axis,side),p));
      float w=texture2D(stamp,uv*.72+.5).r*step(.5,abs(z))*(1.-smoothstep(6.,15.,distance(world,cameraPosition)));
      vec3 pigment=mix(base.rgb,vec3(1.,.988,.954),w*base.a*.97);
      vec3 l=normalize(vec3(-.5,.78,.56));
      float key=clamp(dot(l,n)*.54+.5,0.,1.);
      float fresnel=pow(1.-facing,3.);
      vec3 reflected=reflect(-eye,n);
      float h=max(0.,dot(n,normalize(l+eye)));
      float glint=.84*pow(h,96.)+.22*pow(h,19.);
      float strip=pow(max(0.,dot(reflected,normalize(vec3(.38,.8,-.43)))),11.);
      vec3 c=pigment*(.36+key*.7+.105*n.y)*(1.-.18*moon);
      c+=vec3(.22,.36,.49)*fresnel+vec3(.61,.79,1.)*strip*.47;
      c+=glint*vec3(1.,.975,.89)+vec3(.11,.13,.15)*smoothstep(.18,.62,reflected.y);
      c*=1.-.38*occult(world);
      gl_FragColor=vec4(c,coverage);
    }`,
  })
}

// Ground ticks follow the launch bearing. The ring marks the last reachable
// position, so even a fully charged dash cannot imply a jump over the sea.
export function launchGuide(scene) {
  const line = new T.Group()
  scene.add(line)
  line.visible = false
  const paint = new T.MeshBasicMaterial({
    color: 0xffeb8c,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  })
  const tick = new T.PlaneGeometry(0.13, 0.39).rotateX(-Math.PI / 2)
  const ticks = new T.InstancedMesh(tick, paint, 20),
    m = new T.Matrix4()
  ticks.frustumCulled = false
  for (let i = 0; i < 20; i++) ticks.setMatrixAt(i, m.makeTranslation(0, 0, -0.8 - i * 0.65))
  const ring = new T.Mesh(new T.RingGeometry(0.42, 0.54, 32).rotateX(-Math.PI / 2), paint)
  const dot = new T.Mesh(new T.CircleGeometry(0.14, 20).rotateX(-Math.PI / 2), paint)
  const area = new T.Mesh(new T.RingGeometry(0.955, 1, 64).rotateX(-Math.PI / 2), paint.clone())
  area.material.opacity = 0.78
  area.material.depthTest = false
  area.renderOrder = 20
  scene.add(area)
  line.add(ticks, ring, dot)
  return (p, mark, heat, t) => {
    area.visible = !!mark?.blast
    if (area.visible) {
      area.position.set(mark.blast.x, 0.32, mark.blast.z)
      area.scale.setScalar(mark.blast.radius)
      area.material.color.setHex(mark.danger ? 0xff3745 : 0xffe77a)
    }
    line.visible = !!mark || t === 0
    if (!mark) {
      line.position.y = -8
      return
    }
    line.position.set(p.x, 0.31, p.z)
    line.rotation.y = -p.yaw
    const d = mark.distance
    paint.color.setHex(mark.danger || mark.stop === 'shore' ? 0xff5a48 : mark.stop ? 0xffd343 : 0xaafff5)
    ticks.count = Math.max(0, Math.ceil((d - 1.34) / 0.65))
    dot.position.z = ring.position.z = -d
    ring.scale.setScalar(0.86 + heat * 0.19 + 0.065 * Math.sin(t * 10))
  }
}
