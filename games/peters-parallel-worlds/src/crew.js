import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { alarm, clockScene, singer, firefly, ease } from './encounters'
import { contour } from './contour'

const scale = 1.37 / 970
const { sin, cos, PI } = Math
export const castNames = ['Kata', 'Siona', 'Lumi']
export function rigLights(scene) {
  scene.add(new T.HemisphereLight(0xfff8f1, 0xc0a0cd, 1.67))
  for (const [c, i, x, y, z] of [
    [0xffe7c9, 1.96, -3, 5, 4],
    [0xffd181, 3.6, 3, 3, -3],
    [0x87edff, 1.13, 3, 1, 2],
  ]) {
    const sun = new T.DirectionalLight(c, i)
    sun.position.set(x, y, z)
    scene.add(sun)
  }
}
export async function buildCast(name) {
  const key = name + '.bin',
    res = await fetch(window.PACK?.[key] ?? './' + key)
  if (!res.ok) throw Error(key + ' ' + res.status)
  const data = new Uint8Array(await res.arrayBuffer())
  const buffer =
    data[0] === 31
      ? await new Response(
          new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')),
        ).arrayBuffer()
      : data.buffer
  const body = (await new GLTFLoader().parseAsync(buffer, '')).scene
  const root = new T.Group(),
    nodes = {},
    faces = [],
    materials = new Set()
  root.name = name
  body.rotation.y = PI
  root.add(body)
  const isCroc = name === 'Kata',
    mer = name === 'Siona'
  const span = isCroc ? 1390 : 1080
  body.position.set((isCroc ? 126 : 0) * scale, ((isCroc ? -54 : 516) - 984) * scale, 0)
  body.traverse((m) => {
    nodes[m.name] = m
    if (!m.isMesh) return
    m.frustumCulled = false
    if (m.morphTargetDictionary) faces.push(m)
    if (
      ['Glow', 'WingRays', 'Membrane', 'Glimmers', 'Pearls', 'ClockFace', 'Gem', 'Aster'].includes(m.name)
    ) {
      const a = (m.material = m.material.clone())
      a.emissive.set(m.name === 'Glow' ? 0xffbd4e : m.name === 'Membrane' ? 0x277677 : 0x6b461f)
      if (m.name === 'Membrane') {
        a.transparent = true
        a.opacity = 0.62
        a.depthWrite = false
        a.side = T.FrontSide
      }
    }
    const a = m.material
    if (materials.has(a)) return
    materials.add(a)
    a.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=vec3(.145,.29,.31)*edge*.74;
      #include <opaque_fragment>`,
      )
    }
  })
  contour(body)
  const rot = (key, x = 0, y = 0, z = 0) => nodes[key].rotation.set(x, y, z, 'YXZ')
  function pose(t, action = 0, hand = t * 2, hush = 0) {
    const breath = sin(t * 2.7),
      blink = Math.pow(Math.max(0, cos(t * 1.97)), 99)
    if (isCroc) {
      rot('Tail', 0, 0.29 * sin(2 * t), 0.12 * sin(2 * t))
      rot('Tip', 0, 0.35 * cos(2 * t), 0.33 * cos(2 * t))
      rot('Jaw', 0, 0, 0.035 * breath + 0.1 * action)
      rot('Tick', 0, 0, hand)
      for (const s of [-1, 1]) {
        rot('Paw' + s, 0.16 * s, 0.26 * s, 0.3 * cos(t * 3 + s))
        rot('Hind' + s, 0.1 * s, 0.26 * s, 0.21 * sin(t * 3 + s))
        nodes['Lid' + s].scale.y = 1 - 0.94 * Math.max(hush, blink)
      }
      return
    }
    for (const m of faces) {
      const w = {
        happy: 0.22 + 0.65 * action,
        blinkRight: blink,
        blinkLeft: blink,
        aa: action * (0.48 + 0.32 * sin(t * 12)),
        relaxed: 0.05,
      }
      for (const key in w)
        if (key in m.morphTargetDictionary) m.morphTargetInfluences[m.morphTargetDictionary[key]] = w[key]
    }
    rot('spine', 0.035 * breath, 0.1 * cos(t * 1.6), 0.045 * breath)
    rot('head', 0.035 * sin(t * 2), 0.16 * sin(t * 1.6), 0.075 * breath - 0.11 * action)
    rot('Tuft', -0.09 * breath, 0, 0.07 * sin(4 * t))
    rot('Forelock', 0.038 * breath)
    for (const s of [-1, 1]) {
      const pre = s > 0 ? 'left' : 'right'
      const reach = s > 0 ? 0.79 + 0.17 * breath : 0.28 + 0.08 * cos(3 * t)
      rot(pre + 'UpperArm', -0.17, -0.26 * s, s * (1.33 - reach - 0.48 * action))
      rot(pre + 'LowerArm', 0, -s * 0.36, s * (-0.38 - 0.25 * action - 0.12 * sin(4 * t + s)))
      rot(pre + 'Hand', 0.19, 0.18 * s, 0.24 * s * breath)
      if (!mer) {
        rot('Wing' + s, 0, s * (0.2 + 0.3 * sin(9 * t)), s * 0.044 * breath)
        rot(pre + 'UpperLeg', s * 0.17, 0, 0.085 * s)
        rot(pre + 'LowerLeg', s > 0 ? -0.25 : -0.88 + 0.18 * breath)
        rot(pre + 'Foot', -0.18)
      }
    }
    if (mer) {
      rot('Mane', 0.11 + 0.07 * breath, 0.18 * sin(2 * t), -0.09 * cos(2 * t))
      rot('Fluke', -0.16, 0.17 * sin(t * 2), -0.19 + 0.18 * sin(t * 2.4))
      rot('Flex', -0.29, 0, -0.24 + 0.31 * sin(2.4 * t - 0.9))
      rot('Fins', -0.11, 0.23 * breath, 0.32 * cos(2.4 * t))
    }
  }
  return { root, pose, nodes, span: scale * span }
}

export async function companions() {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 30)
  cam.position.z = 10
  rigLights(scene)
  const parts = []
  for (const key of castNames) {
    const m = await buildCast(key)
    scene.add(m.root)
    parts.push(m)
    await new Promise(requestAnimationFrame)
  }
  const [croc, mer, fey] = parts
  const pool = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        amount: { value: 0 },
        hue: { value: new T.Color() },
        centre: { value: new T.Vector2() },
        ratio: { value: 1 },
      },
      vertexShader:
        'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float amount,ratio;uniform vec3 hue;uniform vec2 centre;
   void main(){
    float r=length((v-centre)*vec2(ratio,1.));
    float halo=exp(-5.*r);gl_FragColor=vec4(mix(vec3(.012,.055,.127),hue,halo),amount*(.4+halo*.32));
   }`,
    }),
  )
  pool.renderOrder = -10
  pool.position.z = -2
  scene.add(pool)
  function draw(d, t, ar, renderer, quiet) {
    for (const p of parts) p.root.visible = false
    cam.left = -ar * 0.5
    cam.right = ar * 0.5
    cam.updateProjectionMatrix()
    let active = false
    function place(actor, a, yaw, roll, shade, color) {
      const g = actor.root
      active = true
      g.visible = true
      g.scale.setScalar(Math.max(0.0001, a.size) / actor.span)
      g.position.set((a.x - 0.5) * ar, 0.5 - a.y, 0)
      g.rotation.set(0, yaw, roll)
      const u = pool.material.uniforms
      pool.scale.x = ar
      u.amount.value = shade
      u.ratio.value = ar
      u.centre.value.set(a.x, 1 - a.y)
      u.hue.value.set(color)
    }
    if (clockScene(d)) {
      const a = alarm(d, ar)
      place(croc, a, 0, 0, ease((d.st - d.clockAt) * 1.5) * (1 - ease(d.transition * 3)), 0x48ccba)
      croc.pose(
        (d.st - d.clockAt) * 0.86 + 1.9,
        ease(1 - (d.st - (d.struckAt ?? -2)) / 0.62),
        a.angle,
        d.beats === 2 ? 1 : 0,
      )
    } else if (d.c === 3 && d.fish >= 0) {
      const a = singer(d, ar)
      place(
        mer,
        a,
        a.left ? 0.29 : -0.29,
        (a.left ? 1 : -1) * 0.135,
        0.69 * ease(d.st - d.caughtAt) * (1 - ease(d.transition * 3)),
        0x38f6df,
      )
      mer.pose(t, 0.05 + 0.88 * ease(1 - (d.st - (d.sungAt ?? -2)) / 0.76))
    } else if (d.c === 4 && d.transition < 0.33) {
      const a = firefly(d, ar)
      place(
        fey,
        a,
        a.x < 0.5 ? 0.17 : -0.17,
        (a.x < 0.5 ? -1 : 1) * 0.14,
        d.lights < 2 ? 0.71 : 0.21,
        0xf6ac44,
      )
      fey.pose(quiet ? t * 0.45 : t, 0.26 + 0.65 * ease(1 - (d.st - (d.litAt ?? -2)) / 0.73))
    }
    if (active) {
      renderer.clearDepth()
      renderer.render(scene, cam)
    }
  }
  return { scene, cam, draw }
}
