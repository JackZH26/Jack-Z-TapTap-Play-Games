import * as T from 'three'
import { Batch, TAU } from './geometry.js'

// Three lost hands of the eclipse clock. Their shafts and engraved footprints
// obey the world depth buffer. A small, dark-edged crystal also survives behind
// the guardian and the eclipse so the last movement is never a blind search.
const vertex = `
attribute vec3 tile;
varying vec3 local,ornament,facet;
void main(){
 local=position;
 ornament=tile;
 facet=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragment = `
varying vec3 local,ornament,facet;
uniform float tick;
void main(){
 float a=ornament.x*6.283185;
 float h=ornament.y;
 vec3 silver=vec3(.49,1.53,2.28);
 if(ornament.z<1.5){
  float w=a*8.+tick*1.76-h*(3.65+sin(a*4.)*.93);
  float fleck=pow(max(0.,cos(w)),12.)*.52+pow(max(0.,cos(a*21.-tick*2.07+h*8.)),22.)*.29;
  float beat=.46+.33*cos(13.*h-tick*4.+cos(w));
  float ray=ornament.z<.5?.123+.17*beat+fleck:.022+.35*fleck;
  float fade=smoothstep(.01,.19,h)*(1.-smoothstep(.43,.999,h));
  gl_FragColor=vec4(silver*(1.25+fleck),fade*ray);
 }else{
  float gem=step(2.5,ornament.z);
  float facing=clamp(.41+.61*dot(normalize(facet),normalize(vec3(-.42,.49,.71))),.08,1.);
  float light=pow(.5+.5*sin(local.y*9.42-tick*4.),13.);
  vec3 gleam=mix(vec3(.21,.67,.84),vec3(1.5,2.47,2.83),facing)+light*.843;
  gl_FragColor=vec4(mix(silver,gleam,gem),mix(.61,.982,gem));
 }
}`
function crystal() {
  const b = new Batch(),
    core = new T.OctahedronGeometry(1)
  b.add(core, 0, 0, 0, 0.261, 0.813, 0.261, 0xffffff, 3)
  for (let i of [1, -1]) b.add(core, 0, i * 0.957, 0, 0.067, 0.132, 0.067, 0xffffff, 3)
  core.dispose()
  return b.geometry()
}
export function vowLights(parent) {
  const stone = crystal(),
    base = new Batch()
  // A concentric pair of tapered shafts, and twelve graduation marks.
  const shaft = new T.CylinderGeometry(0.64, 1, 1, 20, 1, true)
  base.add(shaft, 0, 1.859, 0, 0.302, 3.44, 0.302, 0xffffff, 0)
  base.add(shaft, 0, 1.915, 0, 0.582, 3.51, 0.582, 0xffffff, 1)
  shaft.dispose()
  base.ring(0, 0.166, 0, 1.61, 0.012, 0xffffff, 2, Math.PI / 2, 0, 0, 52)
  for (let i = 0; i < 12; i++)
    base.with(0, 0, 0, (i * TAU) / 12, (g) => {
      g.rock(0, 0.165, 1.52, i % 3 ? 0.029 : 0.046, 0.016, i % 3 ? 0.041 : 0.102, 0xffffff, 2)
    })
  const light = base.geometry(),
    tick = { value: 0 }
  const beam = new T.ShaderMaterial({
    uniforms: { tick },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const gem = new T.ShaderMaterial({
    uniforms: { tick },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  })
  const rim = new T.MeshBasicMaterial({
    color: 0x132438,
    transparent: true,
    opacity: 0.86,
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
  })
  function piece(geo, mat, order) {
    const m = new T.Mesh(geo, mat)
    m.visible = false
    m.renderOrder = order
    parent.add(m)
    return m
  }
  const mounts = Array.from({ length: 3 }, () => [
    piece(light, beam, 8),
    piece(stone, rim, 17),
    piece(stone, gem, 18),
  ])
  return (s) => {
    const t = (tick.value = s.save.motion ? s.clock : 0)
    for (let i = 0; i < mounts.length; i++) {
      const [shine, contour, lens] = mounts[i],
        q = s.remnants[i]
      shine.visible = contour.visible = lens.visible = !!q
      if (!q) continue
      shine.position.set(q.x, 0, q.z)
      shine.rotation.y = t * 0.29 + q.id
      lens.position.set(q.x, 1.37 + 0.115 * Math.sin(t * 2.43 + q.id), q.z)
      lens.rotation.set(0, t * 1.55 + q.id, 0)
      contour.position.copy(lens.position)
      contour.rotation.copy(lens.rotation)
      contour.scale.set(1.26, 1.079, 1.26)
    }
  }
}
