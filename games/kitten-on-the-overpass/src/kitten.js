import * as T from 'three'
import { createAnimal } from './coat.js'
import { COATS, randomFrom, ease, clamp, mix } from './route.js'
import { V, TAU, PI, HALF, materialSprite, rgb, uniform } from './geometry.js'

// The same rig is posed for the title, running, and the flight sequence.
// +Z points out of the nose. Lengths here are in metres.
const part = (parent, x = 0, y = 0, z = 0) => {
  const o = new T.Group()
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat)
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
function makeHalo(root, glow) {
  const rig = part(root, 0, 0.572, 0.142)
  const gold = new T.MeshBasicMaterial({ color: 0xffdf75 })
  const white = new T.MeshBasicMaterial({ color: 0xfffff3 })
  for (const [r, thick, mat] of [
    [0.105, 0.0062, gold],
    [0.106, 0.0032, white],
    [0.125, 0.0012, white],
  ]) {
    const torus = mesh(rig, new T.TorusGeometry(r, thick, 9, 64), mat)
    torus.rotation.x = HALF
  }
  const aura = materialSprite(glow, 0xffce55, 0.82)
  aura.scale.set(0.501, 0.139, 1)
  rig.add(aura)
  return rig
}
function makeWings(root, glow, plume) {
  const wings = []
  const material = new T.ShaderMaterial({
    uniforms: { plume: uniform(plume) },
    side: T.DoubleSide,
    transparent: true,
    vertexShader: `varying vec2 tex;varying float incidence;
      void main(){
        tex=uv;
        incidence=abs(normalize(normalMatrix*normal).z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `uniform sampler2D plume;
      varying vec2 tex;varying float incidence;
      void main(){
        float fiber=texture2D(plume,tex).r;
        float a=smoothstep(.08,.48,fiber);
        if(a<.08)discard;
        vec3 shade=mix(vec3(.61,.755,.914),vec3(1.18,1.04,.84),tex.y);
        vec3 c=mix(shade,vec3(1.,.979,.904),smoothstep(.042,.97,tex.x)*.75);
        c*=mix(.68,1.142,fiber)*(.912+.134*incidence);
        c+=vec3(.139,.089,.046)*smoothstep(.68,.95,tex.x);
        gl_FragColor=vec4(c,a);
      }`,
  })
  for (const s of [-1, 1]) {
    const joint = part(root, 0.061 * s, 0.235, -0.038)
    const feathers = []
    for (let row = 0; row < 3; row++) {
      const count = [12, 9, 7][row]
      for (let j = 0; j < count; j++) {
        const a = j / (count - 1)
        const len = (0.436 - 0.217 * a) * [1, 0.689, 0.465][row]
        const width = (0.109 - 0.021 * a) * [1, 0.86, 0.69][row]
        const pivot = part(joint, 0.008 + 0.029 * (1 - a), 0.037 - 0.078 * a, row * 0.019 + 0.0019 * j)
        // The vane arches towards the tip and cups back across the shaft.
        const geom = new T.PlaneGeometry(1, 1, 14, 6)
        const pos = geom.attributes.position,
          uv = geom.attributes.uv
        for (let k = 0; k < pos.count; k++) {
          const u = uv.getX(k),
            v = uv.getY(k) - 0.5
          pos.setXYZ(
            k,
            len * u,
            width * v + len * (0.39 - 0.42 * a) * u ** 3,
            -len * (0.26 + 0.27 * a) * u * u - 0.052 * v * v + 0.026 * v * u,
          )
        }
        geom.computeVertexNormals()
        const feather = mesh(pivot, geom, material)
        feather.renderOrder = 3 + row * 0.25 + j * 0.008
        const ang = 0.478 - a * 1.046 + 0.079 * row
        pivot.rotation.z = ang
        feathers.push({ pivot, ang })
      }
    }
    const light = materialSprite(glow, 0xffe6a6, 0.455)
    light.position.set(0.205, 0.05, -0.07)
    light.scale.set(0.92, 0.74, 1)
    joint.add(light)
    wings.push({ joint, feathers, s })
  }
  return wings
}
function sprinkles(root) {
  const rng = randomFrom(111),
    buf = new Float32Array(72 * 3)
  const data = Array.from({ length: 72 }, () => [rng(), rng(), rng(), rng()])
  const map = new T.BufferGeometry()
  map.setAttribute('position', new T.BufferAttribute(buf, 3))
  const m = new T.ShaderMaterial({
    uniforms: { intensity: uniform(1) },
    depthWrite: false,
    blending: T.AdditiveBlending,
    transparent: true,
    vertexShader: `attribute float size; void main(){
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=clamp((8.+mod(position.y*73.,11.))/max(gl_Position.w,.55),2.,24.);}`,
    fragmentShader: `uniform float intensity;
    void main(){vec2 d=abs(gl_PointCoord-.5);float r=length(d);
      float a=pow(max(0.,1.-2.*r),3.)+max(.0,1.-min(d.x,d.y)*24.)*max(0.,1.-r*2.);
      gl_FragColor=vec4(1.,.861,.434,intensity*a);}`,
  })
  const stars = new T.Points(map, m)
  stars.frustumCulled = false
  stars.renderOrder = 7
  root.add(stars)
  return (time) => {
    stars.visible = time > 0.22
    if (!stars.visible) return
    for (let i = 0; i < data.length; i++) {
      const [a, b, c, d] = data[i],
        q = (a + time * (0.439 + d * 0.184)) % 1
      buf[i * 3] = Math.sin(b * TAU + q) * (0.1 + c * 0.422) * (0.9 + 0.19 * q)
      buf[i * 3 + 1] = q * (0.73 + b * 0.16) - 0.382
      buf[i * 3 + 2] = Math.cos(b * TAU) * 0.276
    }
    map.attributes.position.needsUpdate = true
    m.uniforms.intensity.value = ease(0.23, 0.9, time)
  }
}

export function makeKitten(scene, glow, maps) {
  const root = part(scene)
  const { common, layer } = createAnimal(maps)
  layer(root)
  const sparkle = sprinkles(root)
  const halo = makeHalo(root, glow),
    wings = makeWings(root, glow, maps.plume)
  const landmarks = [
    [102, 197, 158],
    [102, 200, 158],
    [105, 201, 160],
    [105, 199, 160],
    [105, 201, 154],
    [103, 197, 154],
    [106, 194, 158],
    [106, 201, 156],
    [105, 198, 161],
    [94, 194, 160],
    [102, 195, 158],
    [102, 198, 157],
  ]
  function coat(id) {
    const [l, r, y] = landmarks[id]
    common.eyeUV.value.set(l / 290, r / 290, y / 290)
    common.breed.value = id
    common.iris.value.fromArray(rgb(COATS[id][4]))
  }
  function pose(mode, t, steer = 0) {
    const active = mode === 'run',
      flight = mode === 'flight'
    root.visible = true
    common.carried.value = common.warm.value = 0
    common.time.value = t
    common.turn.value = steer
    common.running.value = active ? 1 : 0
    common.blink.value = flight
      ? 1 - ease(0.49, 0.825, t)
      : Math.pow(Math.max(0, Math.cos(t * 1.73 + 2)), 390)
    const grow = flight ? ease(0.091, 0.568, t) : 0
    common.air.value = grow
    halo.visible = flight
    halo.scale.setScalar(grow + 0.056 * Math.sin(t * 5.3) * grow)
    halo.position.y = 0.578 + 0.012 * Math.sin(6 * t)
    halo.rotation.z = 0.12 * Math.sin(t * 3.52)
    halo.rotation.x = 0.163
    for (const { s, joint, feathers } of wings) {
      joint.visible = flight
      const opening = flight ? ease(0.23, 0.964, t) : 0
      const flap = Math.sin((t - 0.31) * 10.25)
      joint.scale.set(s * opening, opening, opening)
      joint.rotation.z = s * ((1 - opening) * 1.04 + 0.335 * flap)
      joint.rotation.y = s * (-0.211 + 0.45 * flap)
      feathers.forEach(
        ({ pivot, ang }, i) => (pivot.rotation.z = ang * (0.98 + 0.08 * Math.sin(t * 10.25 - i * 0.221))),
      )
    }
    sparkle(flight ? t : 0)
  }
  coat(0)
  pose('home', 0)
  function hold(grip, warm, stepping) {
    common.running.value = stepping
    common.carried.value = grip
    common.warm.value = warm
  }
  return { root, pose, coat, layer, hold }
}

export function makeMuzzle(parent, cat) {
  const root = part(parent)
  cat.layer(root, 1)
  const paws = [cat.layer(root, 2), cat.layer(root, 3)]
  return {
    root,
    adjust(id, t, turn, aspect) {
      const pulse = t * TAU * 3.54
      root.position.x = Math.sin(pulse) * 0.007 + turn * 0.027
      root.position.y = -0.842 + 0.142 * ease(0.54, 1.64, aspect) + Math.cos(pulse * 2) * 0.012
      root.rotation.z = turn * 0.075
      const scale = clamp(aspect / 0.93, 0.574, 1.195)
      root.scale.setScalar(scale)
      paws.forEach((p, i) => {
        const s = i ? -1 : 1
        const reach = Math.max(0, Math.cos(pulse + s * 0.58))
        p.position.set(
          s * (aspect < 1 ? 0.491 : 0.607),
          -0.321 + reach ** 2 * (0.156 + 0.084 * Math.abs(turn)),
          -0.112,
        )
        p.rotation.z = s * 0.234
      })
    },
  }
}
