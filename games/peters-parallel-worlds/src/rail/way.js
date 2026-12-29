// A single moving cross-section for rails, wheelsets, coachwork and light.
// Dimensions are in the return scene, where 0.8 units represent one metre.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { smooth, mix, syncWindow } from '../journey'

const scale = 0.8,
  halfGauge = 0.67 * scale,
  railTop = 0.205
const floorHeight = railTop + (0.68 + 0.416) * scale
const road = `
  uniform float noseZ,bend,fall,driveZ,railCharge,pulseZ,railFade;
  mat3 trackFrame(float z,out vec3 foot){
    float k=max(0.,(8.-z)/1.55);
    float a=.082*k+bend;
    // Ease the widening of the track into the bend. A hard clamp in
    // the old line left a discontinuity in the tangent near the portal.
    float u=clamp((k-19.)/20.,0.,1.);
    float r=.21*(min(k,39.)-10.*u*u);
    float dx=.21*(1.-u)*sin(a)+.082*r*cos(a);
    foot=vec3(r*sin(a),-3.55-fall-.092*k+.00136*k*k,z);
    vec3 forward=normalize(vec3(-dx,.092-.00272*k,1.55));
    vec3 right=normalize(vec3(forward.z,0.,-forward.x));
    vec3 up=cross(forward,right);
    float bank=.162*sin(.075*k);
    return mat3(right*cos(bank)+up*sin(bank),up*cos(bank)-right*sin(bank),forward);
  }
  float crest(float z){
    float v=abs(z-pulseZ);
    return exp(-v*.15)+.41*exp(-v*.76);
  }
`

// Reuse the station train buffers. The return trip bends both vertices and
// surface normals, so windows and bogies reflect the inside of the curve.
function express(parent, train, uniforms) {
  const echo = train.clone()
  echo.position.set(0, 0, 0)
  parent.add(echo)
  for (const piece of echo.children) {
    const base = piece.material
    const m = (piece.material = base.clone())
    const key = base.customProgramCacheKey()
    m.defines = { ...m.defines, EXPRESS: 1 }
    piece.frustumCulled = false
    m.onBeforeCompile = (shader, r) => {
      base.onBeforeCompile.call(m, shader, r)
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        road +
        `
        varying vec3 wheelSpace;
        varying float coachGlow;
      ` +
        shader.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            `
        vec3 basePoint;
        float railZ=noseZ+position.z*` +
              scale +
              `;
        mat3 basis=trackFrame(railZ,basePoint);
        #include <beginnormal_vertex>
        objectNormal=basis*objectNormal;
      `,
          )
          .replace(
            '#include <begin_vertex>',
            `
        wheelSpace=vec3(position.xy*` +
              scale +
              `+vec2(0.,` +
              floorHeight.toFixed(5) +
              `),railZ);
        coachGlow=railCharge+crest(railZ);
        vec3 transformed=basePoint+basis[0]*wheelSpace.x+basis[1]*wheelSpace.y;
      `,
          )
      shader.fragmentShader =
        `varying vec3 wheelSpace;varying float coachGlow;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float h=max(0.,wheelSpace.y-.205);
        float lateral=abs(wheelSpace.x)-.536;
        float bounce=.24/(.27+3.4*lateral*lateral+1.88*h*h);
        float lip=exp(-abs(h-.83)*21.)*.29;
        float sideFlash=exp(-abs(h-1.17+.06*sin(wheelSpace.z*2.))*12.)*.094;
        float light=(bounce+lip+sideFlash)*(.79+.60*coachGlow);
        float axleShade=1.-smoothstep(.58,1.08,h);
        float grazing=pow(1.-abs(clamp(dot(normal,normalize(vViewPosition)),-1.,1.)),3.);
        outgoingLight+=vec3(.068,.093,.145)*axleShade*(.18+.51*grazing);
        outgoingLight*=1.-.28*exp(-abs(h-.665)*17.);
        outgoingLight=outgoingLight*(.65+.35*smoothstep(.35,1.65,h))
                      +light*vec3(.96,.396,.066)*(.19+.64*diffuseColor.r);
        #include <opaque_fragment>`,
        )
    }
    m.customProgramCacheKey = () => 'night-express-' + key
  }
}

// One profiled sleeper with a rail seat, a pair of tension clips and
// hex nuts on each end. All repeated copies share a single draw call.
function tieGeometry(detail) {
  const parts = []
  function part(g, index, x, y, z, rz = 0) {
    if (rz) g.rotateZ(rz)
    g.translate(x, y, z)
    const t = g.index ? g.toNonIndexed() : g
    t.setAttribute(
      'kind',
      new T.BufferAttribute(new Float32Array(t.attributes.position.count).fill(index), 1),
    )
    parts.push(t)
  }
  const block = (k, x, y, z, w, h, d, rz = 0) => part(new T.BoxGeometry(w, h, d), k, x, y, z, rz)
  const nut = (k, x, y, z, r, h) => part(new T.CylinderGeometry(r, r, h, 6), k, x, y, z)
  // Chamfered upper edges catch the reflected light from the running faces.
  const section = new T.Shape()
  section.moveTo(-1.233, -0.138)
  for (const [x, y] of [
    [1.233, -0.138],
    [1.233, -0.056],
    [1.18, -0.006],
    [0.34, -0.006],
    [0.24, -0.03],
    [-0.24, -0.03],
    [-0.34, -0.006],
    [-1.18, -0.006],
    [-1.233, -0.056],
  ])
    section.lineTo(x, y)
  section.closePath()
  part(new T.ExtrudeGeometry(section, { bevelEnabled: false, depth: 0.198 }), 0, 0, 0, -0.099)
  if (detail) {
    for (const s of [-1, 1]) {
      const cx = s * halfGauge
      block(1, cx, 0.007, 0, 0.414, 0.026, 0.203)
      block(2, cx, 0.029, 0, 0.374, 0.019, 0.166)
      for (const d of [-1, 1]) {
        const x = cx + d * 0.142
        nut(1, x, 0.046, 0, 0.042, 0.014)
        nut(3, x, 0.064, 0, 0.029, 0.029)
        block(4, cx + 0.094 * d, 0.072, 0, 0.099, 0.019, 0.051, -d * 0.26)
        block(2, cx + 0.061 * d, 0.067, 0, 0.032, 0.036, 0.059)
      }
      block(2, s * 1.12, -0.005, 0, 0.156, 0.021, 0.191)
      block(5, s * 1.123, 0.009, 0, 0.066, 0.012, 0.111)
      block(1, s * 0.944, -0.014, 0.078, 0.13, 0.044, 0.035)
    }
  }
  const merged = mergeGeometries(parts)
  const geo = new T.InstancedBufferGeometry()
  geo.index = merged.index
  for (const [k, v] of Object.entries(merged.attributes)) geo.setAttribute(k, v)
  return geo
}

// Sweep the rail foot, narrower web, polished shoulder and crown as a
// continuous surface. The last two bands form the outer cable channels.
function extrude(profile, span) {
  const v = [],
    kind = [],
    indices = [],
    seg = 240
  for (const s of [-1, 1]) {
    for (let i = 0; i <= seg; i++) {
      const z = 8 - (164 * i) / seg
      for (const [x, y, k] of profile) {
        const n = kind.length
        v.push(s * (span + x), y, z)
        kind.push(k)
        if (i && n % profile.length) {
          const m = n - profile.length
          indices.push(n - 1, n, m - 1, m - 1, n, m)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setAttribute('kind', new T.Float32BufferAttribute(kind, 1))
  geo.setIndex(indices)
  return geo
}
const section = [
  [-0.075, 0.039, 0.17],
  [-0.075, 0.055, 0.35],
  [-0.026, 0.067, 0.6],
  [-0.017, 0.082, 0.18],
  [-0.017, 0.145, 0.45],
  [-0.043, 0.16, 0.76],
  [-0.043, 0.193, 0.62],
  [-0.033, 0.202, 0.94],
  [-0.021, railTop, 1],
  [0.021, railTop, 1],
  [0.033, 0.202, 0.94],
  [0.043, 0.193, 0.62],
  [0.043, 0.16, 0.76],
  [0.017, 0.145, 0.45],
  [0.017, 0.082, 0.18],
  [0.026, 0.067, 0.6],
  [0.075, 0.055, 0.35],
  [0.075, 0.039, 0.17],
  [-0.075, 0.039, 0.17],
]
const channel = [
  [-0.071, -0.23, 0.15],
  [-0.071, -0.155, 0.34],
  [-0.097, -0.154, 0.35],
  [-0.097, -0.133, 0.51],
  [0.089, -0.133, 0.53],
  [0.089, -0.156, 0.32],
  [0.071, -0.157, 0.24],
  [0.071, -0.23, 0.11],
  [0.066, -0.241, 0.62],
  [0.066, -0.284, 0.14],
  [-0.071, -0.284, 0.12],
  [-0.071, -0.23, 0.15],
]

const lineVS =
  road +
  `
  attribute float kind;
  varying vec3 loc;
  varying float band;
  void main(){
    vec3 p=position;
    #ifdef SLEEPER
      float k=float(gl_InstanceID)+mod(.5-driveZ,1.);
      #ifndef CLOSE
        k+=70.;
      #endif
      p.z+=8.-k*.675;
    #endif
    loc=p;band=kind;
    vec3 bottom;
    mat3 basis=trackFrame(p.z,bottom);
    vec3 pos=bottom+basis[0]*p.x+basis[1]*p.y;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }
`
const lineFS =
  road +
  `
  varying vec3 loc;
  varying float band;
  void main(){
    float x=abs(loc.x);
    float along=loc.z;
    float nearRail=abs(x-.536);
    float pulse=crest(along);
    float energy=railCharge*.50+.86*pulse;
    float fade=railFade*smoothstep(-153.,-101.,along);
    float under=smoothstep(-.35,.2,noseZ-along)*smoothstep(-65.,-62.,along-noseZ);
    vec3 gold=vec3(1.,.546,.085);
    vec3 ice=vec3(.27,.365,.455);
    vec3 col=vec3(0.);
    #ifdef SLEEPER
      vec3 N=normalize(cross(dFdx(loc),dFdy(loc)));
      float rel=along-driveZ*.675;
      float id=mod(floor((8.-rel)/.675+.0001),240.);
      float freq=fract(.342+sin(id*7.79)*221.63);
      float edge=abs(fract((8.-rel)/.675)-.5)*.675;
      float top=smoothstep(-.101,-.026,loc.y);
      float grain=.5+.5*sin(loc.x*91.+27.*edge+freq*5.);
      float bevel=smoothstep(.082,.099,edge);
      float glow=.61*exp(-nearRail*6.)+.086*exp(-abs(x-1.12)*13.);
      float pad=1.-smoothstep(.16,.28,nearRail);
      col=mix(vec3(.033,.029,.036),mix(ice*.51,vec3(.228,.15,.135),freq),top);
      col*=1.-.19*grain-.27*pad;
      col+=vec3(.274,.151,.082)*bevel*top;
      if(band>.5){
        col=band<1.5?vec3(.057,.041,.039):band<2.5?ice*.69:band<3.5?vec3(.77,.56,.29):vec3(.37,.214,.098);
        if(band>4.5)col=gold*(.71+.29*freq)+.24*vec3(1.,.95,.59);
      }
      col+=gold*glow*(.54+.64*energy)*(.35+.65*top);
      // Distinguish brass nut tops, inclined clips and the side of each
      // plate. Leave the tie beneath the plate in shadow.
      float slope=dot(N,normalize(vec3(.34,.72,.63)));
      float lip=pow(max(0.,dot(N,normalize(vec3(-.3,.91,.22)))),17.);
      float seat=smoothstep(.21,.265,nearRail);
      col*=.65+.38*max(0.,slope);
      if(band<.5)col*=.68+.32*seat;
      else col+=ice*lip*.54;
      col*=1.-under*.27;
    #elif defined(GLOW)
      // Additive glow falls off laterally and never writes depth.
      float r=abs(band);
      float bloom=.52*exp(-r*3.6)+.27*exp(-r*15.);
      col=vec3(1.,.47,.051)*bloom*(.86+energy*.72)*(1.-smoothstep(.6,1.,r));
      col+=vec3(1.,.77,.23)*exp(-r*9.)*.28;
    #elif defined(CHANNEL)
      float shine=pow(.5+.5*sin(along*1.68+bend*8.),5.);
      col=band*mix(vec3(.214,.246,.319),gold,shine*.42)+vec3(.039,.029,.034);
      col+=vec3(.13,.079,.046)*energy;
    #else
      float sweep=.5+.5*sin(along*2.1+driveZ*.675+6.*x);
      float surface=smoothstep(.79,.996,band);
      float spec=exp(-abs(nearRail-.027)*154.);
      col=mix(vec3(.097,.038,.032),gold,band*band)+gold*.22*band;
      col+=surface*vec3(.29,.375,.47)+spec*vec3(.6,.4,.25);
      col+=band*vec3(.39,.21,.048)*(.41*sweep+energy);
      col+=.21*gold*(1.-smoothstep(-54.,-17.,along));
    #endif
    gl_FragColor=vec4(col,fade);
  }
`
function permanentWay(group, uniforms) {
  function mesh(geo, defines, glow = false) {
    const mat = new T.ShaderMaterial({
      uniforms,
      defines,
      vertexShader: lineVS,
      fragmentShader: lineFS,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: !glow,
      blending: glow ? T.AdditiveBlending : T.NormalBlending,
    })
    mat.forceSinglePass = true
    const m = new T.Mesh(geo, mat)
    m.frustumCulled = false
    m.renderOrder = glow ? 6 : 1
    group.add(m)
    return m
  }
  mesh(extrude(channel, 0.911), { CHANNEL: 1 })
  for (const close of [false, true]) {
    const geo = tieGeometry(close)
    geo.instanceCount = close ? 70 : 170
    mesh(geo, close ? { SLEEPER: 1, CLOSE: 1 } : { SLEEPER: 1 })
  }
  mesh(extrude(section, halfGauge), {})
  mesh(
    extrude(
      [
        [-0.78, 0.228, -1],
        [0, 0.228, 0],
        [0.78, 0.228, 1],
      ],
      halfGauge,
    ),
    { GLOW: 1 },
    true,
  )
}

// Hot filings trail the leading bogie. Farther out, occasional light catches
// the outer corners of the sleepers. All sparks are attached to the track.
function motes(group, uniforms) {
  const g = new T.BufferGeometry(),
    seeds = []
  let m = 981
  const rand = () => ((m = (Math.imul(m, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
  for (let i = 0; i < 296; i++) seeds.push((i % 2 ? 1 : -1) * (0.1 + rand()), rand(), rand())
  g.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms,
    vertexShader:
      road +
      `
      varying float intensity;
      void main(){
        vec3 seed=position;
        float life=fract(seed.y+driveZ*.007);
        float z=7.-life*54.;
        float a=abs(seed.x);
        vec3 bottom;
        mat3 frame=trackFrame(z,bottom);
        float pop=sin(3.14159*life);
        float hot=crest(z)+railCharge;
        float lateral=.536+.94*a+.18*sin(9.*life+seed.y*42.);
        float up=.19+pop*seed.z*seed.z*(.58+hot*.51);
        intensity=railFade*pop*pow(.5+.5*sin(45.*life+seed.z*379.),2.)*(.77+hot*.38);
        vec3 p=bottom+frame[0]*(sign(seed.x)*lateral)+frame[1]*up;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize=clamp((35.+seed.z*63.)/gl_Position.w,1.,13.);
      }`,
    fragmentShader: `varying float intensity;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.67+.3*exp(-11.*r),.19+.44*exp(-9.*r),intensity*exp(-6.3*r));
      }`,
  })
  const sparks = new T.Points(g, mat)
  sparks.frustumCulled = false
  sparks.renderOrder = 8
  group.add(sparks)
}

function headlights(group, uniforms, station = false) {
  // Position a small bloom directly on each three-lamp cluster, including
  // the yaw of the coach at the entry and exit of the bend.
  for (const side of [-1, 1]) {
    const mat = new T.ShaderMaterial({
      uniforms,
      defines: { SIDE: side },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        road +
        `varying vec2 lens;
        void main(){
          vec3 bottom;
          mat3 frame=trackFrame(noseZ+.116,bottom);
          vec3 p=bottom+frame[0]*(float(SIDE)*.8112)+frame[1]*2.976;
          #ifdef AT_STATION
            p=vec3(float(SIDE)*1.026,2.37,.121);
          #endif
          lens=position.xy;
          vec4 eye=modelViewMatrix*vec4(p,1.);
          eye.xy+=lens*vec2(1.59,.91);
          eye.z+=.08;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader: `varying vec2 lens;
        void main(){
          float r=length(lens);
          float f=.69*exp(-r*5.9)+.48*exp(-r*13.);
          f+=exp(-abs(lens.y)*74.)*.27*exp(-abs(lens.x)*2.8);
          #ifdef AT_STATION
            f*=.63;
          #endif
          gl_FragColor=vec4(1.,.792,.411,f*(1.-smoothstep(.62,1.,r)));
        }`,
    })
    if (station) mat.defines.AT_STATION = 1
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
    m.frustumCulled = false
    m.renderOrder = 9
    group.add(m)
  }
}

export function viaduct(root, train) {
  const bridge = new T.Group()
  root.add(bridge)
  const u = {}
  for (const key of ['noseZ', 'bend', 'fall', 'driveZ', 'railCharge', 'pulseZ', 'railFade'])
    u[key] = { value: 0 }
  express(bridge, train, u)
  permanentWay(bridge, u)
  motes(bridge, u)
  headlights(bridge, u)
  headlights(train, u, true)
  const lamp = new T.PointLight(0xffd18e, 0, 8)
  root.add(lamp)
  const stops = [-54, -24, -8, 2.4]
  return (d, t, ar, f) => {
    bridge.visible = f > 0.001
    if (!bridge.visible) {
      lamp.intensity = 0
      return
    }
    const fast = d.delay > 0 ? smooth(0, 1, 1 - d.delay / 1.22) : 0
    const passed = d.c === 5 ? Math.min(3, d.step + fast) : 0
    const departure = d.c === 5 ? smooth(0.035, 0.48, d.transition) : 0
    const at = Math.floor(passed)
    const nose = mix(stops[at], stops[Math.min(3, at + 1)], passed - at) + departure * 77
    const sink = 8 * (1 - f) + 98 * (1 - f) ** 3
    const tension = d.c === 5 && d.hold > 0 ? smooth(0.03, 1, syncWindow(d)) : 0
    u.railFade.value = smooth(0.03, 0.84, f)
    u.driveZ.value = -t * 3.85 + passed * 9 + departure * 26
    u.noseZ.value = nose
    u.bend.value = t * 0.18
    u.fall.value = sink
    u.railCharge.value = tension + Math.sin(fast * Math.PI) * 0.76 + departure
    u.pulseZ.value = d.delay > 0 ? mix(-69, 21, fast) : mix(-78, nose, tension)
    const k = Math.max(0, (8 - nose) / 1.55)
    lamp.position.set(
      Math.sin(k * 0.082 + t * 0.18) * Math.min(0.21 * k, 6),
      -1.6 - sink - 0.092 * k + 0.00136 * k * k,
      nose + 2.4,
    )
    lamp.intensity = 3.2 * f
  }
}
