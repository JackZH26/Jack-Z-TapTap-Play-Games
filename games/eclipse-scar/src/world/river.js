import * as T from 'three'
// A tessellated, displaced surface sits above the rock bed. The submerged
// objects remain visible through the water. Ripples originate at actual steps.
const VS = `
uniform float uTime,uRoom;
uniform vec3 wakes[6];
varying vec3 place;
varying float wake;
void main(){
 vec3 p=position;
 float time=uTime*(uRoom==13.?-1.:1.);
 float h=sin(dot(vec2(1.37,3.71),p.xz)+time*1.74)*.0067;
 h+=sin(dot(vec2(-2.57,1.41),p.xz)+time)*.0047;
 wake=0.;
 for(int i=0;i<6;i++){
  vec2 d=p.xz-wakes[i].xy;
  float age=uTime-wakes[i].z;
  float a=length(d)-age*1.76;
  float pulse=exp(-a*a*13.)*(1.-smoothstep(.05,1.34,age))*step(.0,age);
  h+=pulse*.028;
  wake+=pulse;
 }
 p.y+=h;
 place=p;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const FS = `
uniform float uTime,uRoom,uMirror;
uniform mat4 uView;
uniform sampler2D uSpec,uGround;
uniform vec2 uSize;
varying vec3 place;
varying float wake;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1317,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 p=place.xz;
 vec3 eye=normalize(cameraPosition-place);
 float t=uTime*(uRoom==13.?-1.:1.);
 vec2 wave=vec2(noise(p*vec2(2.41,5.87)+t*.47),noise(p*vec2(5.71,3.34)-t*.37))-.5;
 vec2 grain=vec2(noise(p*15.+wave+.7*t),noise(p*26.-wave-.81*t))-.5;
 vec2 q=p*1.73+wave*.45;
 vec2 cell=floor(q);float when=fract(hash(cell+76.51)+t*.85);
 float rain=exp(-58.*abs(length(fract(q)-.5)-when*.55))*(1.-when);
 if(uRoom!=5.)rain=0.;
 vec3 normal=normalize(cross(dFdx(place),dFdy(place)));
 normal.xz+=wave*.12+grain*.071+.14*rain;
 normal=normalize(normal);
 float f=.18+.7*pow(1.-clamp(dot(normal,eye),.0,1.),3.25);
 vec3 bed=uRoom==9.?vec3(.012,.081,.073):uRoom==5.?vec3(.014,.046,.058):vec3(.009,.027,.054);
 vec3 tint=uRoom==13.?vec3(.04,.93,.75):vec3(.29,.62,.81);
 vec2 st=p/uSize*.5+.5;
 vec4 ambient=texture2D(uGround,st);
 vec3 col=(bed+ambient.rgb*.16)*ambient.a;
 if(uMirror>0.){
  vec4 v=uView*vec4(place,1.);
  vec2 uv=v.xy/v.w*.5+.5+normal.xz*vec2(.046,.108);
  float safe=smoothstep(.01,.06,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  vec3 reflection=texture2D(uSpec,clamp(uv,.012,.988)).rgb;
  reflection/=1.+.47*max(0.,max(reflection.r,max(reflection.g,reflection.b))-.79);
  col=mix(col,reflection,clamp((f+.17)*safe,0.,.73));
 }
 float sun=pow(max(.0,dot(reflect(-eye,normal),normalize(vec3(-.68,1.32,-.48)))),103.);
 float caustic=pow(1.-abs(sin(4.41*q.x+3.32*wave.y+sin(q.y*4.56)+t)),3.);
 col+=tint*(.056*sun+.006*caustic+rain*.057+wake*(.12+.27*abs(wave.y)));
 gl_FragColor=vec4(col,.56+.25*f);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function river(scene, r, shared) {
  if (![5, 9, 13].includes(r.id)) return null
  const wakes = Array.from({ length: 6 }, () => new T.Vector3(0, 0, -7))
  const material = new T.ShaderMaterial({
    uniforms: { ...shared, wakes: { value: wakes } },
    vertexShader: VS,
    fragmentShader: FS,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  })
  const geo = new T.PlaneGeometry(2 * r.w, 2 * r.h, 116, 116)
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, 0.032, 0)
  const mesh = new T.Mesh(geo, material)
  mesh.renderOrder = -8
  scene.add(mesh)
  let step = -1,
    prev = -50
  return {
    mesh,
    update(s) {
      const p = s.p,
        t = s.clock
      if (prev > t || step > p.run) {
        for (const w of wakes) w.z = -7
        step = -1
        prev = -50
      }
      if (p.run > step + 0.81 || t > prev + 2.1) {
        step = p.run
        prev = t
        const v = wakes.pop()
        v.set(p.x, p.z, t)
        wakes.unshift(v)
      }
    },
  }
}
