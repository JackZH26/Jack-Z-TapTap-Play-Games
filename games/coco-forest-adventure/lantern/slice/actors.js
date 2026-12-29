import * as T from 'three'
import {
  V,
  C,
  world,
  group,
  object,
  oval,
  rod,
  cord,
  contact,
  U,
  pi,
  cos,
  sin,
  floor,
} from '../../grove/common.js'
const light = 0xffca51,
  shoe = 0x67392b,
  cream = 0xffedd0
const smallRound = new T.SphereGeometry(1, 12, 8),
  mediumRound = new T.SphereGeometry(1, 18, 12)
function o(g, c, x, y, z, a, b = a, d = a) {
  const m = oval(g, 'form', c, x, y, z, a, b, d)
  const radius = Math.max(a, b, d)
  if (radius < 0.05) m.geometry = smallRound
  else if (radius < 0.115) m.geometry = mediumRound
  return m
}
const tube = (g, c, ps, r) =>
  cord(
    g,
    'seam',
    c,
    ps.map((a) => V(...a)),
    r,
    14,
  )
const r = (p, c, a, b, r0, r1 = r0, n = 12) => rod(p, 'join', c, V(...a), V(...b), r0, r1, n)
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { girl } from './nini.js'
import { dog } from './songzi.js'
import { parasol } from './relics.js'
import { blink } from './forms.js'
const frame = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
const pulse = (x, a, b, c, d) => frame(a, b, x) * (1 - frame(c, d, x))
const cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.87, side: T.DoubleSide })
cloth.onBeforeCompile = (s) => {
  s.vertexShader =
    'varying vec3 vFiber;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFiber=position;')
  s.fragmentShader =
    'varying vec3 vFiber;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
  vec3 p=vFiber*560.;
  float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  float k=sin(p.x+p.z*.51+1.9*sin(p.y*.56))*sin(p.y-p.z*.66);
  outgoingLight*=1.+.029*k;
  outgoingLight+=diffuseColor.rgb*vec3(.173,.118,.083);
  outgoingLight+=fresnel*(.038+.092*max(0.,normal.y))*vec3(.37,.54,1.);
  #include <opaque_fragment>`,
    )
}
const bright = new T.MeshBasicMaterial({ vertexColors: true })
// Bake only meshes sharing a rigid joint. Pivot groups keep their own transforms.
export function batch(root, material = cloth) {
  for (const p of root.children.slice()) if (p.isGroup) batch(p, material)
  for (let basic of [false, true]) {
    let parts = root.children.filter(
      (m) =>
        m.isMesh &&
        !m.userData.fx &&
        !m.userData.joint &&
        !m.material.vertexColors &&
        (basic ? m.material.isMeshBasicMaterial : m.material.isMeshLambertMaterial),
    )
    if (!parts.length) continue
    let list = parts.map((m) => {
      m.updateMatrix()
      const g = m.geometry.clone()
      g.applyMatrix4(m.matrix)
      g.deleteAttribute('uv')
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      const colors = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) {
        const rgb = m.material.color.clone()
        if (g.attributes.color) rgb.multiply(C(0).fromBufferAttribute(g.attributes.color, i / 3))
        rgb.toArray(colors, i)
      }
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      root.remove(m)
      return g
    })
    const out = new T.Mesh(mergeGeometries(list), basic ? bright : material)
    out.name = root.name + ' | ' + (basic ? 'glow' : 'surface')
    root.add(out)
    out.castShadow = out.receiveShadow = !basic
  }
}
function tent() {
  const a = group(world, 'canvas', -2.26, 0.008, -1.29)
  a.rotation.y = 0.48
  const sheet = (points, c) => {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    geom.setIndex(points.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2])
    geom.computeVertexNormals()
    const canvas = new T.MeshStandardMaterial({ color: c, roughness: 0.92, side: T.DoubleSide })
    canvas.onBeforeCompile = (p) => {
      p.uniforms.climate = U.climate
      p.vertexShader =
        'varying vec3 vCotton;\n' +
        p.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCotton=position;')
      p.fragmentShader =
        'uniform vec4 climate;varying vec3 vCotton;\n' +
        p.fragmentShader.replace(
          '#include <color_fragment>',
          `
       #include <color_fragment>
       vec3 l=vCotton;
       float tooth=sin(l.y*177.)*cos(l.z*114.+l.x*93.);
       float cover=step(1.654,l.y+1.38*abs(l.x))*(.52+.48*smoothstep(.24,1.58,l.y+.05*tooth));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.73,.83),climate.y*cover);
       diffuseColor.rgb*=(.43+.57*smoothstep(.0,.9,l.y))*(1.+tooth*.071);
       float shelter=1.-smoothstep(-1.2,1.05,l.z);
       diffuseColor.rgb*=1.-.64*shelter;
       diffuseColor.rgb+=vec3(.37,.11,.02)*shelter*exp(-2.4*length(l.xy-vec2(.02,.26)));
     `,
        )
    }
    return object(a, 'fabric', geom, canvas)
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let z = -1.2 + 0.58 * i
      sheet(
        [
          [0, 1.67, z],
          [1.21 * s, 0, z],
          [1.21 * s, 0, z + 0.58],
          [0, 1.67, z + 0.58],
        ],
        i % 2 ? 0x287274 : 0x30666a,
      )
      r(a, 0x8aab85, [0, 1.67, z], [1.21 * s, 0.01, z], 0.014)
    }
    sheet(
      [
        [0, 1.64, 1.09],
        [s * 1.19, 0.015, 1.09],
        [s * 0.62, 0.015, 1.094],
      ],
      0x489a8d,
    )
    r(a, cream, [0, 1.68, 1.13], [s * 1.24, 0.01, 1.13], 0.026)
    r(a, shoe, [-0.09 * s, 1.84, 1.09], [s * 1.14, 0.01, 1.09], 0.037)
    tube(
      a,
      cream,
      [
        [0, 1.63, 1.08],
        [s * 0.96, 0.69, 1.35],
        [s * 1.67, 0, 1.53],
      ],
      0.009,
    )
    r(a, shoe, [s * 1.67, 0, 1.53], [s * 1.73, 0.18, 1.57], 0.023)
  }
  sheet(
    [
      [-1.21, 0, -1.2],
      [1.21, 0, -1.2],
      [0, 1.67, -1.2],
    ],
    0x367071,
  )
  sheet(
    [
      [-1.2, 0.016, -1.2],
      [1.2, 0.016, -1.2],
      [1.2, 0.016, 1.1],
      [-1.2, 0.016, 1.1],
    ],
    0x3d272e,
  )
  for (let s of [-1, 1]) {
    r(a, 0xb1ba95, [0, 1.64, 1.105], [s * 0.62, 0.015, 1.105], 0.011)
    for (let i = 0; i < 18; i++) {
      const x = 0.054 + 0.034 * i,
        y = 1.595 - 2.62 * (x - 0.054)
      r(a, 0xe5a74d, [x * s, y, 1.108], [(x + 0.014) * s, y - 0.038, 1.108], 0.006)
    }
  }
  for (let i = 0; i < 4; i++)
    o(a, i % 2 ? 0x994933 : 0xad673c, 0, 0.031, 1.036 + i * 0.084, 0.64, 0.019, 0.067)
  r(a, light, [0, 1.69, -1.27], [0, 1.69, 1.22], 0.028)
  for (let j = 0; j < 5; j++) {
    const x = -0.86 + j * 0.073,
      y = 0.22 + j * 0.1
    r(a, light, [x, y, 1.129], [x + 0.062, y - 0.038, 1.129], 0.015)
  }
}

export function actors() {
  tent()
  const tentRoot = world.getObjectByName('canvas')
  const k = girl(),
    d = dog(),
    par = parasol(k.grip)
  for (let a of [tentRoot, k.a, d.a]) batch(a)
  const metrics = {}
  const hero = { animate, k, d, par, metrics, tentRoot, open: 1 }
  function animate(time) {
    const t = time % 12,
      w = (pi * t) / 6
    const pet = pulse(t, 4.13, 5.34, 7.86, 8.98)
    const sniff = pulse(t, 0.74, 1.68, 2.45, 3.67)
    const look = pulse(t, 2.76, 4.1, 8.63, 10.43)
    k.pivot.rotation.x = 0.012 + 0.178 * pet + 0.015 * sin(w * 4)
    k.pivot.rotation.y = 0.088 * pet
    k.h.rotation.set(
      0.018 + 0.242 * look - 0.081 * pet + 0.037 * sin(w * 2),
      -0.397 + 0.64 * look + 0.066 * cos(w * 3),
      0.283 - 0.171 * look + 0.036 * sin(w * 3) + 0.048 * pet,
    )
    k.braids.forEach((l, i) => {
      l.rotation.set(
        -0.54 * k.h.rotation.x - 0.15 * pet + 0.02 * sin(w * 3 + i),
        0.021 * sin(w * 2 + i) - 0.23 * look,
        -0.72 * k.h.rotation.z + 0.035 * sin(w * 4 + i),
        'ZXY',
      )
    })
    k.ends.forEach((l, i) => {
      l.rotation.x = 0.098 + 0.132 * sin(3 * w + i) + 0.16 * pet
      l.rotation.z = 0.074 * sin(w * 4 + i)
    })
    const close = Math.max(
      pulse(t, 1.1, 1.18, 1.22, 1.34),
      pulse(t, 5.64, 5.76, 6.1, 6.26),
      pulse(t, 9.56, 9.64, 9.68, 9.8),
    )
    const glance = pulse(t, 1.09, 1.31, 9.55, 9.77)
    k.eyes.forEach((eye) => eye.close(close, glance))
    d.b.position.y = 0.458 + 0.006 * cos(w * 6) - 0.026 * sniff
    d.neck.rotation.x = -0.025 + 0.93 * sniff - 0.209 * look + 0.036 * sin(w * 5) + 0.18 * pet
    d.head.rotation.x = 0.04 + 0.248 * sniff - 0.221 * look + 0.09 * pet + 0.035 * pet * cos(w * 9)
    d.head.rotation.y = 0.872 - 0.68 * look + 0.094 * sin(w * 2) - 0.38 * sniff
    d.head.rotation.z = 0.061 * cos(w * 5) + 0.174 * pulse(t, 2.9, 3.83, 4.58, 5.31)
    d.mouth.rotation.x = 0.072 + 0.125 * look + 0.052 * sin(w * 16)
    for (let i = 0; i < 2; i++) {
      const s = 2 * i - 1,
        tw = sin(w * 7 + i) ** 16
      d.ears[i].rotation.z = -s * (0.145 + 0.63 * pet + 0.167 * tw)
      d.ears[i].rotation.x = 0.05 + 0.23 * tw - 0.19 * pet
    }
    blink(
      d.eyes,
      Math.max(
        pulse(t, 2.6, 2.68, 2.71, 2.83),
        pulse(t, 5.47, 5.66, 7.47, 7.73),
        pulse(t, 10.1, 10.19, 10.24, 10.31),
      ),
    )
    d.tail.rotation.z = 0.053 + (0.097 + 0.32 * look) * sin(w * 14 + 0.88 * sin(w * 2))
    d.tail.rotation.x = -0.249 + 0.042 * cos(w * 4) - 0.066 * sniff
    d.charm.rotation.z = 0.19 * sin(w * 6)
    d.bulb.intensity = 0.51 + 0.041 * sin(w * 19)
    d.glow.value = 0.152 + 0.021 * sin(w * 13)
    // Gameplay solves reach and the umbrella pose against the selected action.
    if (hero.gameplay) return
    const local = V(0.021, 0.195, 0.044 + 0.034 * cos(w * 9))
      .normalize()
      .multiplyScalar(0.223)
    const target = d.head.localToWorld(local)
    metrics.reach = k.reach(target, pet)
    metrics.error = target.distanceTo(k.mitt.getWorldPosition(V()))
    metrics.pet = pet
    metrics.clear = k.h.getWorldPosition(V()).distanceTo(d.head.getWorldPosition(V()))
    par.pose(w, hero.open)
  }
  return hero
}
