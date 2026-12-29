// First release the light from the fractures. Then detach a sample of the
// actual posed, skinned surface, preserving its silhouette and local colour.
import * as T from 'three'
import { rng, TAU, clamp } from '../game/dungeon.js'
import { v } from './geometry.js'
import { faultMap } from './fault.js'
const { smoothstep } = T.MathUtils
const U = (value) => ({ value })
const { sin, cos, min, max } = Math
export function dissolving(mesh, u) {
  const mat = mesh.material
  if (!mat.isMeshStandardMaterial || mat.userData.ashes) return
  mat.userData.ashes = 1
  const compile = mat.onBeforeCompile,
    key = mat.customProgramCacheKey()
  mat.customProgramCacheKey = () => key + '-reliquary-cinders'
  mat.onBeforeCompile = (s) => {
    compile.call(mat, s)
    s.uniforms.residue = u
    s.uniforms.faultAsh = U(faultMap())
    s.vertexShader =
      'varying vec3 dustCoord;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   dustCoord=(modelMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>`,
      )
    s.fragmentShader =
      'varying vec3 dustCoord;uniform sampler2D faultAsh;uniform vec4 residue;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    if(residue.w>.0){
     vec2 v=dustCoord.xz*.24+dustCoord.y*vec2(-.137,.112);
     vec4 chip=texture2D(faultAsh,v);
     vec4 vein=texture2D(faultAsh,v*2.67+chip.g*.04);
     float mark=.391*chip.g+.267*vein.b+.171*chip.b+.17*clamp(.844-.17*dustCoord.y,0.,1.);
     float cut=mix(-.34,1.25,residue.w);
     if(mark<cut)discard;
     float f=1.-smoothstep(.024,.126,mark-cut);
     float rim=1.-smoothstep(.0,.074,vein.r);
     outgoingLight+=residue.rgb*(f*(2.21+chip.a*2.)+rim*smoothstep(-.17,.22,cut)*2.26);
     outgoingLight+=vec3(1.,.761,.41)*pow(f,6.)*1.74;
    }
    #include <opaque_fragment>`,
      )
  }
}
const spectrum = { 4: 0xffbd62, 8: 0x62ccff, 11: 0xff9035, 13: 0x5bfff2, 16: 0xffbf53 }
export const blazon = (id) => new T.Color(spectrum[id])
// The fan consists of individually opening shafts, with a volumetric fade
// from the core to the far ends. Each centreline is projected in 3D.
const rayVertex = `
 attribute vec3 direction;
 attribute vec3 seed;
 uniform float time,reduced;
 varying vec3 fade;
 void main(){
  float age=max(0.,time-seed.y);
  float reach=1.-pow(1.-smoothstep(.0,.18+seed.z*.28,age),2.);
  float pulse=.643+.357*sin(time*4.7+seed.z*83.);
  vec3 dir=normalize(direction);
  vec3 eye=cameraPosition-modelMatrix[3].xyz;
  vec3 side=normalize(cross(dir,eye));
  float opening=(.24+uv.y*1.54)*seed.x*mix(.453,1.,reduced);
  float a=smoothstep(0.,.147,age)*(1.-smoothstep(.145+seed.z*.31,1.26+seed.z*.467,age));
  vec3 wp=position+direction*(uv.y*reach)+side*(uv.x-.5)*opening;
  wp+=cross(dir,vec3(.0,1.,.0))*(.119+uv.y*1.08)*sin(age*2.08+seed.z*6.)*reduced;
  fade=vec3(uv.x,uv.y,a*(.657+.49*pulse)*mix(.377,1.,reduced));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(wp,1.);
 }`
const rayFragment = `
 varying vec3 fade;
 uniform vec3 tint;
 void main(){
  float d=abs(2.*fade.x-1.);
  float shaft=(1.-smoothstep(.12,1.,d))*.37+pow(max(.0,1.-d),6.)*.416;
  float ray=shaft*(1.-smoothstep(.0,1.,fade.y))*fade.z;
  vec3 hue=mix(vec3(1.74,1.5,1.12),tint*1.89,smoothstep(.0,.36,fade.y));
  gl_FragColor=vec4(hue,ray);
 }`
function beams(u, roll) {
  const g = new T.BufferGeometry(),
    dirs = [],
    seeds = [],
    uv = [],
    idx = []
  const count = 28
  for (let i = 0; i < count; i++) {
    const a = ((i + roll() * 0.88) / count) * TAU,
      dist = 4 + roll() * 6.73,
      r = dist * (0.43 + 0.83 * roll())
    const side = i % 3 === 0,
      dy = side ? roll() * 1.86 : dist * (0.32 + 0.77 * roll())
    const w = side ? 0.232 + 0.83 * roll() : 0.684 + 1.798 * roll()
    const dt = 0.323 * roll(),
      strength = roll()
    for (let j = 0; j < 4; j++) {
      uv.push(j % 2, j >> 1)
      dirs.push(sin(a) * r, dy, cos(a) * r)
      seeds.push(w, dt, strength)
    }
    const k = i * 4
    idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
  }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(dirs.length), 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('direction', new T.Float32BufferAttribute(dirs, 3))
  g.setAttribute('seed', new T.Float32BufferAttribute(seeds, 3))
  g.setIndex(idx)
  const mat = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: rayVertex,
    fragmentShader: rayFragment,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
    depthWrite: false,
  })
  const sun = new T.Mesh(g, mat)
  sun.renderOrder = 11
  sun.frustumCulled = false
  return sun
}

const shardVertex = `
 attribute vec3 hub,velocity;
 attribute vec3 recipe;
 uniform float time,reduced;
 uniform vec3 tint;
 varying vec3 lit;
 void main(){
  float delay=recipe.x,strength=recipe.y,id=recipe.z;
  float t=max(0.,time-delay);
  float f=t*(.96+.31*strength);
  vec3 axis=normalize(velocity.yzx+vec3(.71,-.618,.33));
  float angle=f*(3.6+id*11.66);
  vec3 local=position-hub;
  vec3 turn=local*cos(angle)+cross(axis,local)*sin(angle)+axis*dot(axis,local)*(1.-cos(angle));
  float speed=.47+.53*reduced;
  vec3 vec=hub+velocity*speed*f/(1.+f*.574);
  float g=9.51;
  float v=velocity.y*speed;
  float contact=(v+sqrt(v*v+4.*g*max(.0,hub.y-.11)))/(2.*g);
  float fall=f-contact;
  float rebound=.183*(2.*g*contact-v)*fall-g*fall*fall;
  vec.y=f<contact?hub.y+v*f-g*f*f:.115+max(.0,rebound);
  vec.xz=mix(vec.xz,hub.xz+velocity.xz*speed*(contact+.25)/(1.+(contact+.25)*.574),smoothstep(.08,.36,fall));
  float size=mix(.93,1.42,strength)*smoothstep(.0,.055,t)*(1.-smoothstep(.72+id*.977,1.73+id*1.68,t));
  float flash=(1.-smoothstep(.01,.764+strength*.36,t))*(.4+id*id*3.33);
  lit=(tint*flash+color*(.78+.55*sin(angle)+.77*strength)+.054)*(.77+.41*reduced);
  vec+=turn*size;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(vec,1.);
 }`
const shardFrag = `
 varying vec3 lit;
 void main(){gl_FragColor=vec4(lit,1.);}`
function flakes(u, count) {
  const g = new T.BufferGeometry()
  for (const key of ['position', 'hub', 'velocity', 'recipe', 'color'])
    g.setAttribute(key, new T.BufferAttribute(new Float32Array(count * 9), 3))
  const mat = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: shardVertex,
    fragmentShader: shardFrag,
    side: T.DoubleSide,
    vertexColors: true,
  })
  const p = new T.Mesh(g, mat)
  p.frustumCulled = false
  return p
}
const A = v(),
  B = v(),
  C = v(),
  uvw = v(),
  mid = v(),
  normal = v(),
  velocity = v()
const triangle = [A, B, C]
function collect(actor, mesh, rand, count) {
  const { e, pivot } = actor
  const batches = [],
    g = mesh.geometry
  pivot.updateWorldMatrix(true, true)
  let total = 0,
    written = 0
  pivot.traverseVisible((o) => {
    if (!o.isMesh || o.material?.transparent || !o.geometry?.attributes.position) return
    if (o.isSkinnedMesh) o.updateMatrixWorld(true)
    const n = Math.floor((o.geometry.index || o.geometry.attributes.position).count / 3)
    if (!n) return
    // Include fine trim on the weapon and the shoulder as well as large
    // triangles from the robe. Small meshes receive at least one sample.
    const weight = Math.sqrt(n) * (o.isSkinnedMesh ? 2.21 : 1)
    total += weight
    batches.push({ o, n, weight })
  })
  const a = g.attributes
  for (const { o, n, weight } of batches) {
    const samples = Math.max(1, Math.ceil((weight / total) * count))
    for (let j = 0; j < samples && written < count; j++) {
      const h = Math.floor(((j + rand()) * n) / samples) * 3
      for (let k = 0; k < 3; k++) {
        const index = o.geometry.index ? o.geometry.index.getX(h + k) : h + k
        o.getVertexPosition(index, triangle[k]).applyMatrix4(o.matrixWorld)
      }
      normal.crossVectors(uvw.subVectors(A, C), mid.subVectors(A, B))
      if (normal.lengthSq() < 1e-11) continue
      normal.normalize()
      mid
        .copy(A)
        .add(B)
        .add(C)
        .multiplyScalar(1 / 3)
      if (mid.y < 0.031) continue
      const span = max(0.001, A.distanceTo(mid), B.distanceTo(mid), C.distanceTo(mid))
      const scale = clamp((0.057 + 0.046 * rand()) / span, 0.062, 4.26)
      const strength = rand(),
        id = rand(),
        angle = Math.atan2(mid.x - e.x, mid.z - e.z) + (rand() - 0.5) * 1.84
      const r = 0.61 + rand() * 6.68
      velocity
        .set(sin(angle) * r, 1.64 + 7.46 * rand(), cos(angle) * r)
        .addScaledVector(normal, rand() * 1.38)
      const delay = 0.059 + 0.49 * rand()
      for (let k = 0; k < 3; k++) {
        const n = written * 3 + k
        triangle[k].sub(mid).multiplyScalar(scale).add(mid)
        a.position.setXYZ(n, ...triangle[k])
        a.hub.setXYZ(n, ...mid)
        a.velocity.setXYZ(n, ...velocity)
        a.recipe.setXYZ(n, delay, strength, id)
        if (o.geometry.attributes.color) {
          const shade = o.geometry.attributes.color,
            l = o.geometry.index ? o.geometry.index.getX(h + k) : h + k
          a.color.setXYZ(n, shade.getX(l), shade.getY(l), shade.getZ(l))
        } else a.color.setXYZ(n, 0.184, 0.137, 0.111)
      }
      written++
    }
  }
  g.setDrawRange(0, written * 3)
  for (const attr of Object.values(g.attributes)) attr.needsUpdate = true
}
export function rapture(root, stage) {
  const id = stage.current.r.id,
    final = id === 16,
    delay = final ? 0.468 : 0.116
  const u = { tint: U(blazon(id)), reduced: U(1), time: U(-10) }
  const rand = rng(7849 + id * 71)
  const rays = beams(u, rand),
    chunks = flakes(u, 1650)
  root.add(rays, chunks)
  rays.visible = chunks.visible = false
  let detached = false,
    buried = false
  return (s, fx) => {
    const b = s.boss
    if (!s.won || !b || !b.death || s.revisit) return
    const age = s.clock - s.clearAt - delay
    u.time.value = age
    u.reduced.value = s.save.motion
    rays.visible = age >= 0 && age < 2.19
    chunks.visible = age >= 0 && age < 3.91
    if (age < 0 || age >= 3.91) return
    if (!detached) {
      const a = stage.activeCast?.rows.get(b)
      if (!a) return
      collect(a, chunks, rand, stage.q === 0 ? 648 : stage.q === 1 ? 1024 : 1650)
      rays.position.set(b.x, b.height * (final ? 0.496 : 0.538), b.z)
      rays.scale.setScalar(final ? 1 : 0.793)
      detached = true
    }
    if (age > 0.286 && !buried) {
      const p = fx.particles
      buried = true
      if (p) {
        for (let i = 0; i < 24; i++) {
          const a = (TAU * i) / 24
          const k = rand()
          p.dust(
            s.clock + rand() * 0.43,
            b.x + sin(a) * 0.76,
            0.61,
            b.z + cos(a) * 0.76,
            a,
            3.1 + rand() * 1.6,
            1.28 + 3.4 * k,
            final ? 0.78 : 0.54,
          )
          const t = s.clock + rand() * 1.53
          p.spray(
            t,
            b.x + sin(a) * k,
            1.7 + rand() * 0.86,
            b.z + cos(a) * k,
            a,
            23,
            1.04 + 4 * rand(),
            spectrum[id],
          )
        }
      }
    }
    const t = 1 - smoothstep(age, 0.18, 1.63)
    if (t > 0) fx.glow(b, rays.position.y, 5.39, spectrum[id], (0.29 + 0.63 * s.save.motion) * t)
  }
}
