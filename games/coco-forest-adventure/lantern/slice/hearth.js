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
  sin,
  cos,
  tau,
  rand,
  pick,
  floor,
  clamp,
  smooth,
} from '../../grove/common.js'

export function halo(parent, p, size, color) {
  const quad = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { glow: { value: new T.Vector3(...color) }, energy: { value: 1 }, diameter: { value: size } },
    vertexShader: `varying vec2 xy;uniform float diameter;
 void main(){xy=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy*diameter*.5;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 xy;uniform float energy;uniform vec3 glow;void main(){
  float rr=dot(xy,xy);gl_FragColor=vec4(glow,energy*(.31*exp(-rr*5.)+.69*exp(-rr*20.))*(1.-smoothstep(.55,1.,rr)));
 }`,
  })
  let glow = object(parent, 'Light falloff', new T.PlaneGeometry(2, 2), quad, p.x, p.y, p.z, false, false)
  glow.userData.fx = true
  glow.renderOrder = 5
  glow.frustumCulled = false
  return quad.uniforms.energy
}
function flicker(parent, p, w, h, offset) {
  const shape = new T.SphereGeometry(1, 13, 15)
  const mat = new T.ShaderMaterial({
    uniforms: { ...U, seed: { value: offset }, w: { value: w }, h: { value: h } },
    vertexShader: `uniform float clock,seed,w,h,sway;
 varying float v;
 varying vec3 N;
 void main(){
   float q=(position.y+1.)*.5;
   float k=clock*5.7+seed;
   float power=sin(k)*.109+sin(k*1.57+2.)*.094;
   vec3 p=position;
   float f=1.43-1.16*q;
   p.xz*=w*f*(1.+.15*sin(q*11.-k*2.));
   p.y=q*h*(.94+power);
   p.x+=w*(.57*sin(k-q*6.)+.26*sin(k*.92-12.*q)+sway*.44)*q*q;
   p.z+=w*.54*cos(k*.88-q*7.)*q*q;
   v=q;N=normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `varying float v;varying vec3 N;
 void main(){
   float y=v+.095*sin(6.*N.x+4.*N.z+v*13.);
   vec3 c=mix(vec3(1.,1.,.81),vec3(1.,.83,.18),smoothstep(.15,.45,y));
   c=mix(c,vec3(1.,.33,.038),smoothstep(.34,.64,y));
   c=mix(c,vec3(.98,.20,.045),smoothstep(.64,1.,y));
   gl_FragColor=vec4(pow(c,vec3(1.88))*1.29,1.);
 }`,
  })
  const m = object(parent, 'Dancing flame', shape, mat, p.x, p.y, p.z, false, false)
  m.userData.fx = true
}
function sparks(g, count, ember) {
  const geo = new T.BufferGeometry(),
    a = [],
    phase = []
  for (let i = 0; i < count; i++) {
    const angle = rand(0, tau),
      r = ember ? rand(0.03, 0.29) : rand(1.85, 6.4)
    a.push(r * cos(angle), rand(0.23, 2.37), r * sin(angle))
    phase.push(rand(0, 30))
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(phase, 1))
  const mat = new T.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float clock,day,pixelScale,bloomSeason;attribute float seed;varying float k;
 void main(){
   vec3 p=position;
   float a=clock+seed;
   ${
     ember
       ? `
   float t=fract(a*(.44+.14*sin(seed*1.46)));
   p.y=.29+t*1.53;
   p.x+=.26*t+.068*sin(a*5.);
   p.z+=.12*t*sin(2.4*a);
   k=sin(t*3.14159);
   `
       : `
   p+=vec3(.32*sin(a*1.4),.12*sin(a*2.11),.34*cos(a*.93));
   k=bloomSeason*(.19+.81*pow(.5+.5*cos(a*3.12),3.));
   `
   }
   vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
   gl_PointSize=clamp(pixelScale*${ember ? '59.' : '92.'}/(-q.z),1.,36.);
 }`,
    fragmentShader: `varying float k;
 void main(){
   vec2 p=gl_PointCoord-.5;
   float r=length(p*vec2(${ember ? '2.1,1.' : '1.,1.'}));
   gl_FragColor=vec4(${ember ? '1.,.49,.085' : '1.,.95,.42'},k*(.56*exp(-17.*r*r)+.92*(1.-smoothstep(.03,.13,r))));
 }`,
  })
  const pts = new T.Points(geo, mat)
  pts.name = ember ? 'Embers' : 'Fireflies'
  pts.userData.fx = true
  pts.frustumCulled = false
  g.add(pts)
}
function splitLog(g, a, b, r) {
  let v = b.clone().sub(a).normalize()
  rod(g, 'Charred bark', 0x482d27, a, b, r, r * 0.91, 10)
  rod(g, 'End grain', 0xd7a16c, b, b.clone().addScaledVector(v, 0.007), r * 0.77, r * 0.77, 10)
  rod(g, 'Tree ring', 0xa36040, b, b.clone().addScaledVector(v, 0.009), r * 0.52, r * 0.52, 10)
  rod(g, 'Pith', 0xe6ad6a, b, b.clone().addScaledVector(v, 0.012), r * 0.29, r * 0.29, 10)
}
export function camp() {
  const kit = group(world, 'The lakeside camp')
  const g = group(kit, 'Hearth')
  contact(g, 0, 0.012, 0, 1.25, 1.18, 0.69)
  for (let j = 0; j < 14; j++) {
    const a = (tau * j) / 14,
      r = rand(0.595, 0.653)
    let rock = oval(
      g,
      'Hearth stone',
      pick([0x776564, 0x897777, 0x625760, 0xa59180]),
      r * cos(a),
      0.047,
      r * sin(a),
      rand(0.103, 0.151),
      rand(0.086, 0.152),
      rand(0.134, 0.177),
      true,
    )
    rock.rotation.set(rand(-0.5, 0.5), -a, rand(-0.36, 0.36))
  }
  for (let j = 0; j < 7; j++) {
    let q = (j * tau) / 7
    splitLog(g, V(-0.11 * cos(q), 0.23, -0.11 * sin(q)), V(0.5 * cos(q), 0.092, 0.5 * sin(q)), 0.092)
  }
  const coal = new T.MeshBasicMaterial({ color: 0xff3c12 })
  for (let i = 0; i < 15; i++) {
    const a = rand(0, tau),
      r = rand(0.21, 0.4)
    oval(g, 'Hot coal', coal, r * cos(a), 0.115, r * sin(a), 0.041, 0.054, 0.048, true)
  }
  for (let i = 0; i < 7; i++)
    flicker(
      g,
      V(0.19 * sin(i * 2.4), 0.135, 0.19 * cos(i * 2.4)),
      rand(0.094, 0.16),
      rand(0.38, 0.71),
      i * 7.1,
    )
  flicker(g, V(0, 0.21, 0), 0.232, 0.88, 0.6)
  const lamp = new T.PointLight(0xff7b28, 4.1, 5.9, 1.72)
  lamp.position.set(0.02, 0.81, -0.06)
  g.add(lamp)
  const shine = halo(g, V(0, 0.57, 0), 2.8, [1, 0.35, 0.08])
  const core = halo(g, V(0.01, 0.42, 0.19), 1.4, [1, 0.68, 0.15])
  sparks(g, 38, true)
  sparks(kit, 65, false)
  g.position.set(1.512, 0.008, -0.293)
  g.scale.setScalar(0.84)
  return (t, summer) => {
    const surge = sin(t * 13) * 0.056 + 0.077 * sin(7.6 * t) + 0.051 * cos(t * 21.1)
    lamp.intensity = (6.8 + surge * 6) * (1 - 0.47 * U.clearing.value)
    lamp.position.y = 0.76 + surge * 0.3
    shine.value = 0.28 + surge * 0.4
    core.value = 0.32 + surge * 0.4
    kit.getObjectByName('Fireflies').visible = summer > 0.18
  }
}
