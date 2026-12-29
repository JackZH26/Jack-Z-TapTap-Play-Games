import * as T from 'three'
import { backGate, distance, rooms, clamp, hasSight, passable, sealed } from '../game/dungeon.js'
import { v, Batch, brass, gold, iron } from './geometry.js'
import { chain, rose } from './masonry.js'
import { cloudMat } from './air.js'
import { palettes } from './material.js'
const half = Math.PI / 2,
  up = v(0, 1, 0),
  target = v()
function doorSurface() {
  const s = new T.Shape(),
    w = 1.705
  s.moveTo(-w, 0)
  s.lineTo(w, 0)
  s.lineTo(w, 3.08)
  s.bezierCurveTo(w, 4.03, 1.16, 4.83, 0, 5.64)
  s.bezierCurveTo(-1.16, 4.83, -w, 4.03, -w, 3.08)
  s.closePath()
  const geom = new T.ShapeGeometry(s, 22)
  return geom
}
const makeMat = (to) =>
  new T.ShaderMaterial({
    uniforms: {
      frame: { value: null },
      t: { value: 0 },
      unlocked: { value: 0 },
      show: { value: 0 },
      hue: { value: new T.Color(palettes[to][6]) },
      fade: { value: 1 },
    },
    transparent: true,
    depthWrite: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `varying vec2 st;
 void main(){st=vec2(position.x/3.41+.5,position.y/5.64);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec2 st;
 uniform sampler2D frame;
 uniform float unlocked,show,t,fade;
 uniform vec3 hue;
 float hash(vec2 p){return fract(sin(dot(p,vec2(338.71,133.171)))*38213.143);}
 float n(vec2 p){
  vec2 q=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
 }
 void main(){
  vec2 q=st-vec2(.5,.466);
  float seed=n(vec2(st.x*5.,st.y*8.-.37*t));
  float warp=n(vec2(st.x*13.+seed,st.y*12.-t*1.22));
  float span=.5-abs(q.x)-.49*pow(clamp((st.y-.533)/.48,0.,1.),1.87);
  float border=min(span,st.y);
  float rim=(1.-smoothstep(.0,.171,border))*(.38+.57*seed+.3*warp);
  float lines=pow(.5+.5*cos(89.*border-1.9*t+warp*3.),4.);
  vec3 tint=mix(vec3(.49,.075,.015),mix(vec3(.15,.63,1.),hue,.32),unlocked);
  vec2 p=st+.024*rim*vec2(warp-.5,seed-.5);
  if(!gl_FrontFacing)p.x=1.-p.x;
  vec3 scene=texture2D(frame,clamp(p,.004,.996)).rgb;
  vec3 hidden=tint*.105+vec3(.013,.018,.04)+tint*pow(seed,2.)*.26;
  vec3 surface=mix(hidden,scene*1.25,show*(.47+.53*unlocked));
  float shimmer=sin(t*1.3+9.*st.y+8.*q.x)*.5+.5;
  surface+=tint*(rim*(.57+.49*lines)+.36*rim*shimmer+.038*seed);
  if(unlocked<.5){
   float lock=length(vec2(q.x,q.y*1.654));
   float lines=abs(fract(atan(q.y,q.x)*5.73+.5)-.5);
   float ring=(1.-smoothstep(.003,.009,abs(lock-.198)))*smoothstep(.09,.16,lines);
   float radial=max(0.,1.-lock*2.);
   surface*=vec3(.38,.36,.41);
   surface+=vec3(1.,.29,.051)*(ring*1.3+radial*radial*.52)*(.58+.42*warp);
  }
  if(fade<.008)discard;
  gl_FragColor=vec4(surface,fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`,
  })
// Physical locks are visible in the world, even with effects turned down.
function lockwork(mat) {
  const grating = new Batch(),
    seal = new Batch()
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.372,
      b = 3.04 + Math.sqrt(Math.max(0, 1.6 * 1.6 - x * x)) * 1.47
    grating.cyl(x, b * 0.5, 0.076, 0.044, 0.035, b, iron, 13, 7)
    grating.cyl(x, 0.19, 0.076, 0.004, 0.109, 0.378, brass, 13, 5)
    grating.cyl(x, b - 0.27, 0.076, 0.093, 0.006, 0.44, brass, 13, 5)
    for (let y of [1.17, 3.41]) {
      grating.box(x, y, 0.124, 0.155, 0.156, 0.086, brass, 13, 0, 0, 0.785)
      grating.ell(x, y, 0.177, 0.046, 0.046, 0.033, gold, 13, 0, 0, 0, 6)
    }
  }
  for (let y of [1.17, 3.41]) {
    grating.box(0, y, 0.083, 3.39, 0.095, 0.079, iron, 13)
    for (let k of [-1, 1]) grating.box(0, y + 0.055 * k, 0.116, 3.39, 0.02, 0.034, brass, 13)
  }
  for (let f of [-1, 1]) {
    chain(grating, v(0, 2.65, 0.16), v(f * 1.74, 3.85, 0.17), 14, brass, 0.13, 0.089)
    chain(grating, v(0, 2.49, 0.16), v(f * 1.74, 1.1, 0.2), 14, brass, 0.18, 0.091)
  }
  rose(seal, 0, 0, 0, 0.586, gold, 12)
  seal.ell(0, 0, -0.078, 0.56, 0.56, 0.043, 0x3b1c14, 13, 0, 0, 0, 20)
  seal.cyl(0, -0.58, 0.041, 0.009, 0.155, 0.62, gold, 13, 4)
  return [grating.mesh(mat, false), seal.mesh(mat, false)]
}
export function installPortals(scene, r, mat) {
  const result = []
  for (const g of r.doors) {
    const surf = new T.Mesh(doorSurface(), makeMat(g.to))
    surf.position.set(g.fx - g.dx * 0.322, 0.039, g.fz - g.dz * 0.322)
    surf.rotation.y = Math.atan2(-g.dx, -g.dz)
    const lamp = new T.Sprite(cloudMat(0x5deaff, 0.6))
    lamp.scale.set(4.9, 1.28, 1)
    lamp.position.set(g.x, 0.32, g.z)
    const [grating, seal] = lockwork(mat)
    seal.position.set(0, 2.62, 0.263)
    surf.add(grating, seal)
    scene.add(surf, lamp)
    result.push({ g, surf, lamp, grating, seal, time: -Infinity, rt: null, ready: 0 })
  }
  return result
}
export class Windows {
  constructor(renderer) {
    this.driver = renderer
    this.eye = new T.PerspectiveCamera(67, 0.686, 0.11, 89)
  }
  refresh(view, s, camera, quality, obtain, now) {
    let best = null,
      tally = -1e9
    for (const q of view.portals) {
      const { g, surf, lamp } = q
      const U = surf.material.uniforms
      const d = distance(g, s.p),
        can = passable(s, g)
      U.t.value = s.clock
      if (q.unseal === undefined || !can) q.unseal = Number(can)
      q.unseal = Math.min(1, q.unseal + (can ? Math.max(0, s.clock - (q.clock ?? 0)) * 1.8 : 0))
      q.clock = s.clock
      U.unlocked.value = q.unseal
      U.show.value = q.ready
      const vEye = camera.position
      const sight = hasSight(view.r, s.p, g, 0.16)
      const behind = (vEye.x - g.fx) * g.dx + (vEye.z - g.fz) * g.dz > 0.36
      U.fade.value = behind ? 0 : 1
      q.grating.visible = q.seal.visible = !behind && q.unseal < 1
      if (q.grating.visible) {
        const u = q.unseal
        q.grating.scale.y = 1 - u * u
        q.grating.position.y = 5.66 * u * u
        q.seal.scale.setScalar(1 - u * u)
        q.seal.rotation.z = Math.sin(s.clock * 0.52) * 0.12 + u * 3.14
      }
      surf.material.depthWrite = U.fade.value > 0.55
      lamp.material.color.setHex(can ? 0x6ccfff : 0xff4017)
      lamp.material.opacity = behind ? 0 : can ? 0.64 : 0.28
      const uv = v(g.fx, 2.4, g.fz).project(camera)
      if (!can || behind || !sight || d > 18.25 || Math.abs(uv.x) > 1.35 || Math.abs(uv.y) > 1.55 || uv.z > 1)
        continue
      const interval = d < 6.9 ? (quality === 0 ? 58 : quality === 1 ? 31 : 14) : d < 11 ? 108 : 650
      const score = (q.ready ? Math.min(7, (now - q.time) / interval) : 14) + 4 / (1 + d) + (can ? 1 : 0)
      if ((!q.ready || now - q.time > interval) && score > tally) {
        tally = score
        best = q
      }
    }
    if (!best) return
    const { g } = best,
      other = obtain(g.to)
    if (!other) return
    const dest = backGate(other.r, s.room.id),
      eye = this.eye
    const span = quality === 0 ? 160 : quality === 1 ? 256 : quality === 2 ? 384 : 540,
      H = Math.round((span * 5.64) / 3.41)
    if (!best.rt) best.rt = new T.WebGLRenderTarget(span, H)
    else if (best.rt.width !== span) best.rt.setSize(span, H)
    // Off-axis frustum through both apertures. Every ray meets the same
    // relative point of the return door, including when viewing obliquely.
    const eye0 = camera.position,
      plane = best.surf.position
    const dx = eye0.x - plane.x,
      dz = eye0.z - plane.z
    const depth = -(dx * g.dx + dz * g.dz)
    if (depth <= 0.06) return
    const across = g.dx * dz - g.dz * dx
    eye.position.set(dest.fx - dest.dx * 0.322 + dx, eye0.y, dest.fz - dest.dz * 0.322 + dz)
    eye.lookAt(target.set(eye.position.x + g.dx, eye.position.y, eye.position.z + g.dz))
    eye.updateMatrixWorld()
    const near = depth + 0.36,
      scale = near / depth,
      low = plane.y - eye0.y
    eye.projectionMatrix.makePerspective(
      (-1.705 - across) * scale,
      (1.705 - across) * scale,
      (low + 5.64) * scale,
      low * scale,
      near,
      depth + 90,
    )
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    other.tick(s.clock, 0)
    other.uniforms.uPass.value = 1
    other.uniforms.uMirror.value = 0
    other.cast?.show(s.clock)
    for (const p of other.portals) {
      p.surf.visible = p.lamp.visible = p.g !== dest
      p.surf.material.uniforms.fade.value = 1
      p.surf.material.uniforms.show.value = 0
      p.grating.visible = p.seal.visible = !other.cast?.image.save.cleared.includes(other.r.id)
    }
    const driver = this.driver
    driver.setRenderTarget(best.rt)
    driver.render(other.scene, eye)
    driver.setRenderTarget(null)
    for (const p of other.portals) {
      p.surf.visible = true
      p.lamp.visible = true
    }
    other.cast?.hide()
    other.uniforms.uPass.value = 0
    best.time = now
    best.ready = 1
    best.surf.material.uniforms.frame.value = best.rt.texture
    best.surf.material.uniforms.show.value = 1
  }
}
