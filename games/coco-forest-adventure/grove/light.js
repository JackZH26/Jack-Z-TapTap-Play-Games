import * as T from 'three'
import { oakOnly, world, C, V, pi, sin, cos, tau, smooth, max, clamp, object, U } from './common.js'
const functions = `
uniform float day,clock,sunset;
uniform vec3 sun;
varying vec3 P;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float fbm(vec2 p){
 float a=.54,v=0.;mat2 M=mat2(1.83,1.,-1.,1.83);
 for(int i=0;i<5;i++){v+=a*noise(p);a*=.51;p=M*p+11.;}
 return v;
}
vec3 skyColor(vec3 D){
 float mu=max(0.,dot(D,sun));
 vec3 horizon=mix(vec3(.13,.23,.43),vec3(.87,.956,1.),day);
 horizon=mix(horizon,vec3(1.,.69,.44),sunset);
 vec3 top=mix(vec3(.027,.043,.166),vec3(.11,.43,.79),day);
 top=mix(top,vec3(.37,.22,.58),sunset*.81);
 float h=clamp(D.y,0.,1.);
 vec3 c=mix(horizon,top,pow(smoothstep(-.09,.81,h),.49));
 c+=vec3(1.,.69,.28)*pow(mu,14.)*(.31+.19*sunset);
 c+=vec3(.69,.64,.47)*(pow(mu,620.)+smoothstep(.9986,.9992,mu));
 return c;
}
`
const vs = `varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
const skyMaterial = new T.ShaderMaterial({
  uniforms: U,
  depthWrite: false,
  side: T.BackSide,
  vertexShader: vs,
  fragmentShader:
    functions +
    `
void main(){
 vec3 D=normalize(P-cameraPosition);
 vec3 c=skyColor(D);
 float h=max(.02,D.y);
 vec2 xy=D.xz/(h+.16);
 vec2 stars=D.xz/(h+.48)*118.;
 vec2 cell=floor(stars);
 float id=hash(cell);
 float a=length(fract(stars)-vec2(.18+.64*hash(cell+6.),.18+.64*hash(cell-9.)));
 c+=vec3(.95,.93,1.)*smoothstep(.95,.995,id)*(1.-smoothstep(.006,.115,a))*(1.-day)*(.69+.3*sin(clock*1.8+id*818.));
 vec2 p=xy*1.42+vec2(.15,.42)+vec2(clock*.011,0.);
 float f=fbm(p),q=fbm(p+vec2(-.071,.083));
 float mask=smoothstep(.555,.598,f)*smoothstep(-.05,.23,h);
 vec3 shade=mix(vec3(.11,.14,.31),vec3(.72,.82,.95),day);
 vec3 edge=mix(vec3(.36,.51,.76),vec3(1.,1.,.98),day);
 edge=mix(edge,vec3(1.,.79,.61),sunset);
 vec3 clouds=mix(shade,edge,smoothstep(-.075,.075,f-q));
 c=mix(c,clouds,mask*.94);
 gl_FragColor=vec4(c,1.);
}`,
})
const waterMat = new T.ShaderMaterial({
  uniforms: U,
  vertexShader: vs,
  fragmentShader:
    functions +
    `
void main(){
 vec3 ray=normalize(P-cameraPosition);
 vec2 uv=P.xz*vec2(.8,5.);
 float wave=noise(uv+vec2(clock*.16,clock*.6))*.65+noise(uv*2.-clock*.29)*.35;
 vec3 n=normalize(vec3(.016*sin(uv.x*3.+clock),1.,(wave-.5)*.27));
 vec3 R=reflect(ray,n);
 vec3 deep=mix(vec3(.044,.115,.23),vec3(.04,.54,.65),day);
 vec3 c=mix(deep,skyColor(R),.1+.54*pow(1.-abs(ray.y),4.));
 c+=vec3(.45,.55,.48)*smoothstep(.765,.88,wave)*(.4+.6*day);
 c+=vec3(1.,.85,.46)*pow(max(0.,dot(R,sun)),180.)*smoothstep(.37,.66,wave);
 gl_FragColor=vec4(c,1.);
}`,
})
const hemi = new T.HemisphereLight(0xfff8e0, 0x93758d, 2.25)
const key = new T.DirectionalLight(0xffe19f, 2.8)
const fill = new T.DirectionalLight(0xffefc9, 1)
export function lighting(compact) {
  let sky = object(
    world,
    'Procedural cloud sky',
    new T.SphereGeometry(148, 44, 24),
    skyMaterial,
    0,
    0,
    0,
    false,
    false,
  )
  sky.renderOrder = -10
  sky.userData.fx = true
  let lake = object(
    world,
    'Rippling lake',
    new T.PlaneGeometry(182, 182),
    waterMat,
    0,
    -1.02,
    0,
    false,
    false,
  )
  lake.rotation.x = -pi / 2
  lake.userData.water = true
  if (oakOnly) lake.position.y = -3.48
  world.fog = new T.FogExp2(0xb3e2ef, 0.029)
  world.add(hemi, key, fill)
  key.castShadow = true
  key.shadow.mapSize.setScalar(compact ? 1024 : 2048)
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 45 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.023
  key.shadow.bias = -0.00028
  key.shadow.radius = 2.3
  fill.position.set(4, 6, 7)
  return function (t, hour) {
    U.clock.value = t
    let phase = hour * tau - 0.25 * tau,
      alt = sin(phase),
      sunset = Math.exp(-((alt / 0.285) ** 2))
    let day = smooth((alt + 0.33) / 0.94)
    U.day.value = day
    U.sunset.value = sunset
    U.sun.value.set(cos(phase) * (oakOnly ? 1.76 : 0.95), alt * 0.85 + 0.085, -1.48).normalize()
    let heading = cos(phase) * 1.23 - 0.38 + (oakOnly ? 1.34 : 0)
    key.position.set(heading, 0.42 + 0.97 * Math.abs(alt), oakOnly ? -0.85 : -0.68).setLength(21)
    key.color.copy(C(0xb4d6ff)).lerp(C(0xfff0bf), day).lerp(C(0xff9443), sunset)
    key.intensity = 0.48 + day * (oakOnly ? 3.38 : 2.36) + sunset * 1.19
    key.shadow.intensity = 0.69 + (oakOnly ? 0.28 : 0.23) * day
    hemi.color
      .copy(C(0x668bd3))
      .lerp(C(0xfffcef), day)
      .lerp(C(0xffdcc5), sunset * 0.63)
    hemi.groundColor
      .copy(C(0x4a4367))
      .lerp(C(oakOnly ? 0x6e7296 : 0xb68e7c), day)
      .lerp(C(0xad6571), sunset)
    hemi.intensity = 0.92 + day * (oakOnly ? 0.46 : 1.26) + sunset * 0.41
    fill.intensity = 0.24 + day * (oakOnly ? 0.25 : 0.74) + sunset * 0.3
    fill.color.copy(C(0x7095ed)).lerp(C(0xfff1d3), day)
    world.fog.color.copy(C(0x193b69)).lerp(C(0xb7e3f5), day).lerp(C(0xffb58b), sunset)
    world.fog.density = 0.029 + 0.009 * (1 - day)
  }
}
