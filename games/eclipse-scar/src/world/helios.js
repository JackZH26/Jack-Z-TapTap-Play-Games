import * as T from 'three'
import { clamp } from '../game/dungeon.js'
import { v } from './geometry.js'
const { smoothstep } = T.MathUtils
const U = (value) => ({ value })
const vertex = `
attribute vec4 shard;
varying vec3 p,eye,norm,world;
varying float seed;
uniform float age,entropy,motion;
void main(){
  p=position;
  seed=shard.w;
  float q=max(0.,age-.513-.227*seed);
  float gone=smoothstep(.0,1.69,q);
  vec3 N=normalize(shard.xyz);
  vec3 axis=normalize(cross(N,vec3(.21,1.,.01)));
  float angle=q*motion*(seed*7.-2.)*4.;
  mat3 spin=mat3(cos(angle),sin(angle),0.,-sin(angle),cos(angle),0.,0.,0.,1.);
  vec3 local=mix(position,shard.xyz+spin*(position-shard.xyz)*(1.-gone),motion);
  local+=N*(q*(1.9+seed*3.2)+entropy*(.014+.019*seed))*motion;
  local+=axis*q*(seed-.54)*2.74*motion;
  local.y+=q*(seed*3.34-q*4.19)*motion;
  vec4 view=modelViewMatrix*vec4(local,1.);
  eye=-view.xyz;
  world=(modelMatrix*vec4(local,1.)).xyz;
  norm=normalMatrix*mix(normal,spin*normal,motion);
  gl_Position=projectionMatrix*view;
}`
const noise = `
float grain(vec3 x){
 x=fract(x*.1031);
 x+=dot(x,x.yxz+33.33);
 return fract((x.x+x.y)*x.z);
}
float ripple(vec3 q){
 vec3 n=floor(q),f=fract(q); f=f*f*(3.-2.*f);
 vec3 a=vec3(1.,0.,0.);
 return mix(
   mix(mix(grain(n),grain(n+a.xyy),f.x),mix(grain(n+a.yxy),grain(n+a.xxy),f.x),f.y),
   mix(mix(grain(n+a.yyx),grain(n+a.xyx),f.x),mix(grain(n+a.yxx),grain(n+1.),f.x),f.y),f.z);
}
float flow(vec3 p){
 float x=ripple(p);
 return .571*x+.271*ripple(p*2.11+.68*x)+.158*ripple(p*4.174+.25*x);
}
uniform float clock,age,entropy,darkness,protect,uPass;
uniform vec3 uPlayer;
varying vec3 world;
float dim(){
 vec3 D=cameraPosition-uPlayer,V=world-uPlayer;
 float a=clamp(dot(V,D)/dot(D,D),0.,1.);
 float b=length(V-a*D);
 return uPass==0.?1.-protect*smoothstep(.02,.208,a)*(1.-smoothstep(1.08+a*1.4,1.99+a*2.13,b)):1.;
}
`
const frag =
  noise +
  `
varying vec3 p,eye,norm;
varying float seed;
void main(){
 float delay=.525+seed*.24;
 float fade=1.-smoothstep(delay+.97,delay+1.48,age);
 if(dim()*fade<.5)discard;
 float h=clock*.26;
 vec3 q=normalize(p);
 vec3 w=q*3.+vec3(.0,-h,.55*h);
 float swirl=flow(w);
 float tex=flow(q*5.6+swirl*1.62+.547*h);
 float ridge=abs(.53-tex);
 float rim=1.-abs(dot(normalize(eye),normalize(norm)));
 float fire=pow(max(0.,1.-ridge*6.),3.);
 vec3 c=mix(vec3(.068,.009,.006),vec3(2.87,.36,.014),smoothstep(.23,.83,tex));
 c+=(vec3(1.41,.41,.081)+vec3(1.9,1.38,.42)*fire)*smoothstep(.35,.924,swirl);
 vec3 night=vec3(.009,.002,.011)+vec3(.088,.004,.01)*swirl*swirl;
 night+=vec3(.8,.145,.014)*fire*(.068+entropy*1.13);
 c=mix(c,night,darkness);
 c+=vec3(3.51,.781,.112)*pow(max(0.,rim),3.35)*(.5+1.25*tex);
 c+=vec3(6.,2.27,.91)*smoothstep(.14,.62,age)*(1.-smoothstep(.63,1.14,age))*(.23+fire);
 c+=vec3(1.39,.41,.071)*smoothstep(.45,.77,age)*(.79+seed)*fade;
 gl_FragColor=vec4(c,1.);
}`
const haze =
  noise +
  `
varying vec3 p,eye,norm;
void main(){
 vec3 q=normalize(p);
 float facing=abs(dot(normalize(eye),normalize(norm)));
 float n=flow(q*5.74-clock*.317);
 float streak=flow(12.46*q+n*1.472+clock*.321);
 float plume=.5*n+.5*streak;
 float travel=clamp(1.-abs(.69-facing),.0,1.);
 float f=smoothstep(.21,.79,facing)*(1.-smoothstep(.85,.99,facing));
 float flame=f*smoothstep(.53,.958,plume*.87+travel*.25);
 vec3 c=mix(vec3(1.86,.124,.003),vec3(2.92,1.62,.414),smoothstep(.41,.89,plume));
 c*=.059*travel+flame*(1.09+.73*entropy);
 gl_FragColor=vec4(c,dim()*(1.-smoothstep(.54,.82,age))*smoothstep(.02,.51,facing));
}`
function cover(geo) {
  const p = geo.getAttribute('position'),
    faces = []
  for (let j = 0; j < p.count; j += 3) {
    const center = v(0, 0, 0)
    for (let k = 0; k < 3; k++) center.add(v(0, 0, 0).fromBufferAttribute(p, j + k))
    center.multiplyScalar(1 / 3)
    for (let k = 0; k < 3; k++) faces.push(center.x, center.y, center.z, 0.5 + 0.5 * Math.sin(j * 177.137))
  }
  geo.setAttribute('shard', new T.Float32BufferAttribute(faces, 4))
  return geo
}
export function celestialBody(scene, orb, uniforms, r, lights) {
  const dark = r.id === 16
  const u = {
    clock: U(0),
    darkness: U(+dark),
    entropy: U(0),
    age: U(-1),
    protect: U(1),
    motion: U(1),
    uPass: uniforms.uPass,
    uPlayer: uniforms.uPlayer,
  }
  const geo = cover(new T.IcosahedronGeometry(1.02, 5))
  const core = new T.Mesh(
    geo,
    new T.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: frag, side: T.DoubleSide }),
  )
  core.frustumCulled = false
  const shell = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: vertex,
      fragmentShader: haze,
      transparent: true,
      side: T.BackSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  shell.scale.setScalar(1.385)
  const globe = new T.Group()
  globe.add(core, shell)
  scene.add(globe)
  orb.castShadow = false
  const old = lights.map((l) => [l.color.clone(), l.intensity])
  const blue = new T.Color(0x9fdaff),
    amber = new T.Color(0xffddae)
  return (clock, s) => {
    const end = s?.daybreak
    const projected = s?.finishAt != null ? smoothstep(clock - s.finishAt, 0, 1.44) : 0
    const age = end ? clock - end.start : -1
    const gone = dark && s?.won && !end
    u.age.value = age
    u.clock.value = clock
    u.entropy.value = dark ? projected : 0
    u.motion.value = s?.save.motion ?? 1
    u.protect.value = end ? 0 : 1
    // Keep the sun outside the duel until the player calls it down.
    // At the steeper gameplay pitch its shadow otherwise covers the guardian.
    const perch = dark ? -8.43 * (1 - projected) : 0
    globe.position.set(
      perch + projected * (s?.boss?.x || 0),
      (dark ? 6.15 : 4.34) - projected * 1.22 + Math.sin(clock * 1.27) * 0.18,
      (dark ? perch : -2.95) + projected * (s?.boss?.z || 0),
    )
    globe.scale.setScalar(dark ? 1.54 - 0.54 * projected : 1)
    globe.rotation.set(0.059 * Math.sin(clock), clock * 0.183, 0.224)
    globe.visible = !gone && age < 2.37
    shell.visible = age < 0.84
    orb.position.copy(globe.position)
    orb.visible = !gone && age < 0.74
    orb.rotation.y = clock * 0.41
    orb.rotation.z = 0.21 * Math.sin(clock * 0.76)
    orb.scale.setScalar(globe.scale.x * clamp(1 - 0.972 * smoothstep(age, 0.032, 0.75), 0.022, 1))
    if (dark) {
      const bloom = gone ? 1 : smoothstep(age, 0.56, 1.86)
      const glint = smoothstep(age, 0.42, 0.65) * (1 - smoothstep(age, 0.71, 1.26)) * u.motion.value
      for (let i = 0; i < lights.length; i++) {
        const l = lights[i]
        l.color.copy(old[i][0]).lerp(i === 0 ? amber : blue, bloom * 0.91)
        l.intensity = old[i][1] * (1 + glint * 1.37 + bloom * 0.39)
      }
    }
  }
}

// Fit the player, the lowered sun and the broken guardian in a single shot.
// Orient once at release. Never bind game input to the moving camera.
export function frameDaybreak(stage, s, c, aspect) {
  const { origin: a, target: b, start } = s.daybreak
  const t = s.clock - start,
    motion = s.save.motion
  if (t < 0 || t > 4.31 || motion === 0 || s.warp) return
  const span = Math.hypot(a.x - b.x, a.z - b.z)
  if (stage.finalStart !== s.daybreak) {
    const toward = span < 0.12 ? stage.orbit : Math.atan2(a.x - b.x, a.z - b.z)
    const direct = toward - stage.orbit
    const arc = Math.atan2(Math.sin(direct), Math.cos(direct))
    stage.lastFrameStart = null
    stage.finalStart = s.daybreak
    stage.finalAngle = stage.orbit + clamp(Math.sin(arc) * 0.174, -0.174, 0.174)
  }
  const wide = aspect > 1,
    ratio = wide ? 0.33 : 0.37
  const root = v(b.x + (a.x - b.x) * ratio, 2.55, b.z + (a.z - b.z) * ratio)
  const focus = smoothstep(t, 0, 0.578) * (1 - smoothstep(t, 2.49, 4.31)) * motion
  const theta = stage.finalAngle + 0.067 * (t - 0.5)
  const lateral = v(Math.cos(theta), 0, -Math.sin(theta))
  const axial = v(Math.sin(theta), 0, Math.cos(theta))
  const pitch = 0.647 + 0.155 * smoothstep(t, 0.79, 2.54)
  const up = Math.sin(pitch),
    z = Math.cos(pitch)
  const fov = T.MathUtils.lerp(c.fov, wide ? 30 : 43, focus)
  const f = Math.tan((fov * Math.PI) / 360)
  let range = wide ? 8 : 6
  for (const [p, lo, hi, r] of [
    [a, 0.052, 2.1, 0.76],
    [b, 0.06, 6.45, 1.79],
  ]) {
    const vect = v(p.x, 0, p.z).sub(root)
    const d = axial.dot(vect),
      width = Math.abs(vect.dot(lateral)) + r
    for (const height of [lo, hi]) {
      const h = height - root.y
      range = Math.max(
        range,
        d * z + h * up + Math.max(width / (f * aspect * 0.91), Math.abs(h * z - d * up) / (f * 0.8)),
      )
    }
  }
  range *= 1 + 0.072 * smoothstep(t, 0.49, 0.97)
  const from = c.position.clone().sub(stage.target)
  const l = from.length(),
    bearing = Math.atan2(from.x, from.z),
    slope = Math.asin(clamp(from.y / l, -1, 1))
  const gap = theta - bearing
  const off = stage.finalArc ?? Math.atan2(Math.sin(gap), Math.cos(gap))
  if (t < 0.045 || stage.lastFrameStart !== start) {
    stage.finalArc = Math.atan2(Math.sin(gap), Math.cos(gap)) - (t - 0.5) * 0.067
    stage.lastFrameStart = start
  }
  const angle = bearing + focus * ((stage.finalArc ?? off) + (t - 0.5) * 0.067),
    tilt = slope + focus * (pitch - slope)
  const r = l + focus * (range - l)
  stage.target.lerp(root, focus)
  c.fov = fov
  c.updateProjectionMatrix()
  c.position
    .copy(stage.target)
    .add(v(Math.sin(angle) * r * Math.cos(tilt), Math.sin(tilt) * r, Math.cos(angle) * r * Math.cos(tilt)))
  c.lookAt(stage.target)
  c.updateMatrixWorld()
}

// Three real strips trace the last three pickup positions. Their leading
// edges converge at the star. One draw for the ribbons and their luminous cores.
export function lastOath(parent) {
  const count = 40,
    geometry = new T.BufferGeometry(),
    indices = [],
    uv = [],
    loc = []
  for (let i = 0; i < 3; i++) {
    const id = loc.length / 3
    for (let k = 0; k <= count; k++) {
      for (const v of [-1, 1]) {
        uv.push(k / count, v)
        loc.push(0, 0, 0)
      }
      const a = id + k * 2
      if (k < count) indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
    }
  }
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const raw = new T.Float32BufferAttribute(loc, 3)
  raw.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', raw)
  geometry.setIndex(indices)
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { fade: U(1), clock: U(0) },
    vertexShader: `varying vec2 q;
  void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;uniform float fade,clock;
  void main(){
   float x=abs(q.y);
   float thread=.57+.43*sin(q.y*31.+sin(q.x*9.)+q.x*13.-clock*21.);
   vec3 c=mix(vec3(.176,.56,1.52),vec3(2.73,1.21,.356),smoothstep(.33,.98,q.x));
   c+=vec3(3.65,3.18,2.027)*exp(-x*9.);
   c*=.38+.64*thread;
   gl_FragColor=vec4(c,(1.-smoothstep(.15,1.,x))*fade*smoothstep(0.,.32,q.x));
  }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 7
  parent.add(mesh)
  mesh.visible = false
  let impact = false
  const center = v(0, 0, 0),
    dir = v(0, 0, 0),
    normal = v(0, 0, 0),
    toCamera = v(0, 0, 0),
    forward = v(0, 0, 0)
  return (s, fx) => {
    const seq = s.daybreak,
      t = s.clock
    mesh.visible = false
    if (!seq) return
    const u = t - seq.start,
      fade = 1 - smoothstep(u, 0.57, 1.031),
      goal = seq.target,
      motion = s.save.motion
    if (u > 0.541 && !impact) {
      impact = true
      fx.shine({ ...goal, tint: 0xffdf82 }, motion ? 109 : 23)
      fx.burst(t, { ...goal, tint: 0xffdb74 }, 161, 4.62, 6.38)
      fx.burst(t + 0.17, { ...goal, tint: 0x8fcfff }, 111, 3.92, 4.34)
    }
    if (u > 0.57 && u < 1.9) {
      const progress = (u - 0.57) / 1.33
      fx.loop(goal, 0.58 + 11.83 * (1 - (1 - progress) ** 2), 0xffc068, 0.81 * (1 - progress), 0.214, true)
      fx.loop(goal, 0.19 + 9.72 * (1 - (1 - progress) ** 2), 0xfff3d1, 0.53 * (1 - progress), 0.224)
      fx.glow(goal, 4.38, 9.71, 0xffad56, (1 - progress) ** 4 * (motion ? 0.967 : 0.31))
    }
    if (u > 1.04) return
    mesh.visible = true
    material.uniforms.fade.value = fade
    material.uniforms.clock.value = t
    // A curve through the world, widened perpendicular to the eye along its length.
    const eye = fx.stage.camera.position
    function sample(a, x, i, out) {
      const twist = i * 2.0944 + 4.2 * x + u * 2.45
      const bend = Math.sin(x * Math.PI) * (0.31 + 0.82 * x)
      const mid = seq.origin,
        j = 1 - x
      return out.set(
        j * j * a.x + 2 * x * j * mid.x + x * x * goal.x + Math.cos(twist) * bend,
        0.269 + 4.714 * x * x + Math.sin(Math.PI * x) * 1.982,
        j * j * a.z + 2 * x * j * mid.z + x * x * goal.z + Math.sin(twist) * bend,
      )
    }
    let j = 0
    for (const [i, q] of seq.shards.entries()) {
      const head = smoothstep(u, i * 0.041, 0.51 + i * 0.025)
      const tail = smoothstep(u, 0.366, 1)
      for (let k = 0; k <= count; k++) {
        const f = k / count,
          x = tail + f * (head - tail)
        sample(q, x, i, center)
        sample(q, x + 0.003, i, forward)
        dir.subVectors(forward, center)
        toCamera.subVectors(eye, center)
        normal
          .crossVectors(toCamera, dir)
          .normalize()
          .multiplyScalar((0.072 + 0.214 * Math.sin(f * Math.PI)) * (1 - 0.6 * tail))
        for (let d of [-1, 1])
          raw.setXYZ(j++, center.x + normal.x * d, center.y + normal.y * d, center.z + normal.z * d)
      }
      fx.glow(center, center.y, 1.2, 0xa2edff, fade * 0.61)
    }
    raw.needsUpdate = true
  }
}
