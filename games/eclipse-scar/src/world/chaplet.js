import * as T from 'three'
import { Batch, v, brass, iron, dark, TAU, gold } from './geometry.js'
import { tex } from '../assets.js'
// A shallow apse, steps and votives visible behind the specimen. All surfaces
// use the same view / depth buffer as the actor. No photographic backdrop.
export function apse(scene) {
  const b = new Batch(),
    flames = []
  const tint = new T.Color(0xff8542)
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.353
    b.with(0, 0, 0, a, () => {
      for (let i = -2; i <= 2; i++) {
        const x = 0.202 * i,
          top = 2.61 + 0.55 * Math.cos(i * 0.95),
          r = 0.084
        b.panel(
          [
            [x - r, 0.21],
            [x + r, 0.21],
            [x + r, top - 0.17],
            [x, top],
            [x - r, top - 0.17],
          ],
          -4.558,
          0.028,
          0x382c42,
          16,
          0.002,
        )
        for (let f of [-1, 1]) {
          b.rod(v(x + f * r, 0.24, -4.513), v(x + f * r, top - 0.16, -4.513), 0.011, 0x725839)
          b.rod(v(x + f * r, top - 0.16, -4.513), v(x, top, -4.513), 0.013, brass)
        }
        for (let l = 0; l < 3; l++) b.rock(x, 0.53 + 0.72 * l, -4.516, 0.023, 0.127, 0.031, 0x473127)
      }
      for (let i of [1.1, 1.64, 2.08]) b.box(0, i, -4.509, 1.27, 0.019, 0.021, dark)
      for (let d of [-1, 1])
        b.curve(
          [
            v(0.522 * d, 0.21, -4.485),
            v(0.527 * d, 2.21, -4.485),
            v(0.406 * d, 2.841, -4.485),
            v(0, 3.321, -4.485),
          ],
          0.038,
          0x543420,
        )
      for (let r of [0.244, 0.292, 0.316]) b.ring(0, 2.414, -4.432, r, 0.009, 0x986c46, 13)
      for (let i = 0; i < 12; i++) {
        let k = (TAU * i) / 12
        b.rod(
          v(0.054 * Math.sin(k), 2.414 + 0.054 * Math.cos(k), -4.44),
          v(0.292 * Math.sin(k), 2.414 + 0.292 * Math.cos(k), -4.44),
          0.012,
          iron,
        )
      }
    })
  }
  for (let j = -6; j <= 6; j++) {
    b.with(0, 0, 0, j * 0.2618, () => {
      const h = j % 3 === 0 ? 0.44 : 0.25
      b.box(0, h / 2 - 0.237, -3.35, 0.855, h, 0.68, 0x403439)
      b.box(0, h - 0.25, -3.35, 0.855, 0.035, 0.701, brass)
      for (let i = -2; i <= 2; i++) {
        const x = 0.144 * i + 0.025 * Math.sin(j + i),
          y = h - 0.235,
          z = -3.33 + 0.188 * Math.sin(j * 37 + i * 5.71)
        const tall = 0.23 + 0.142 * Math.sin(i * 45.447 + j * 52.9)
        b.cyl(x, y + tall / 2, z, 0.047, 0.041, tall, 0xb7926b, 13, 8)
        b.rock(x, y + tall + 0.046, z, 0.018, 0.058, 0.021, 0xff9c42, 14)
        for (let k = 0; k < 2; k++) {
          const end = (up) =>
            v(x + 0.039 * Math.sin(k), y + tall - (1 - up) * tall * 0.42, z + 0.037 * Math.cos(k))
          b.rod(end(0), end(1), 0.008, 0xcdad72)
        }
        const p = v(x, y + tall + 0.042, z).applyMatrix4(b.base)
        flames.push(p.x, p.y, p.z)
      }
    })
  }
  const time = { value: 0 },
    light = { value: tint }
  const m = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.33, roughness: 0.52 })
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { flameTime: time, accent: light, detail: { value: tex.marble } })
    sh.vertexShader =
      'attribute vec3 tile;varying float pattern;varying vec3 hall;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npattern=tile.z;hall=position;',
      )
    sh.fragmentShader =
      'varying float pattern;varying vec3 hall; uniform vec3 accent; uniform float flameTime;uniform sampler2D detail;\n' +
      sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
  vec3 g=texture2D(detail,(hall.xy+hall.zy*.26)*.61).rgb;
  outgoingLight*=.36+g*.31;
  if(pattern>15.5){
   outgoingLight+=accent*(.06+g*.13)*(.48+.41*smoothstep(.82,2.7,hall.y));
  }else if(pattern>13.5){
   outgoingLight+=vec3(2.64,.98,.221)*(.86+.14*sin(hall.z*121.+flameTime*6.1));
  }
  #include <opaque_fragment>`,
      )
  }
  scene.add(b.mesh(m, false))
  const buf = new T.BufferGeometry()
  buf.setAttribute('position', new T.Float32BufferAttribute(flames, 3))
  const glows = new T.Points(
    buf,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { flameTime: time, scale: { value: 600 } },
      vertexShader: `uniform float scale,flameTime;
  varying float fade;
  void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    fade=.89+.11*sin(position.z*179.+flameTime*6.1);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=max(3.,scale*.61*fade/-mv.z);
  }`,
      fragmentShader: `varying float fade;
  void main(){
    float d=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(1.,.48,.17,pow(max(0.,1.-d),2.8)*fade*.71);
  }`,
    }),
  )
  scene.add(glows)
  return (t, h, c) => {
    time.value = t
    tint.copy(c)
    glows.material.uniforms.scale.value = h
  }
}
