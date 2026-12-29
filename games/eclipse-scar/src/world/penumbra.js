// Single scattering in the first metres of air above the nave.
// Field generation is bounded and shared across all visits. The ray stops
// at the first surface in the resolved depth buffer, including silhouettes.
import * as T from 'three'
import { rng, clamp } from '../game/dungeon.js'

export function billows() {
  const n = 32,
    rand = rng(3887)
  const seed = Float32Array.from({ length: n ** 3 }, () => rand())
  const data = new Uint8Array(n ** 3)
  const h = (x) => x * x * (3 - 2 * x)
  function field(x, y, z, l) {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z),
      m = l - 1
    const a = i & m,
      b = (i + 1) & m,
      c = n * (j & m),
      d = n * ((j + 1) & m)
    const q = n * n * (k & m),
      r = n * n * ((k + 1) & m)
    const t = h(x - i),
      u = h(y - j),
      v = h(z - k)
    return (
      (1 - v) *
        ((1 - u) * ((1 - t) * seed[a + c + q] + t * seed[b + c + q]) +
          u * ((1 - t) * seed[a + d + q] + t * seed[b + d + q])) +
      v *
        ((1 - u) * ((1 - t) * seed[a + c + r] + t * seed[b + c + r]) +
          u * ((1 - t) * seed[a + d + r] + t * seed[b + d + r]))
    )
  }
  for (let j = 0; j < n ** 3; j++) {
    const x = (j & 31) / 8,
      y = ((j >> 5) & 31) / 8,
      z = (j >> 10) / 8
    const s =
      0.54 * field(x, y, z, 4) +
      0.26 * field(z * 2, x * 2, y * 2, 8) +
      0.135 * field(z * 4, y * 4, x * 4, 16) +
      0.065 * seed[j]
    data[j] = 255 * clamp((s - 0.5) * 1.46 + 0.5, 0, 1)
  }
  const f = new T.Data3DTexture(data, n, n, n)
  f.magFilter = f.minFilter = T.LinearFilter
  f.format = T.RedFormat
  f.wrapS = f.wrapT = f.wrapR = T.RepeatWrapping
  f.unpackAlignment = 1
  f.needsUpdate = true
  return f
}

const U = (value) => ({ value })
export function volumeUniforms(depth) {
  return {
    depth: U(depth),
    air: U(billows()),
    world: U(new T.Matrix4()),
    aperture: U(null),
    flame: U(null),
    scorch: U(null),
    heightMap: U(null),
    body: U(new T.Vector3()),
    foe: U(new T.Vector4()),
    sky: U(null),
    moon: U(null),
    clips: U(new T.Vector2()),
    span: U(new T.Vector2()),
    lens: U(new T.Vector2()),
    shine: U(new T.Vector3()),
    t: U(0),
    k: U(1),
    steps: U(15),
  }
}
export function prepareVolume(u, cam, view, quality, phone) {
  const q = view.uniforms,
    h = Math.tan((cam.fov * Math.PI) / 360)
  u.world.value.copy(cam.matrixWorld)
  u.lens.value.set(h * cam.aspect, h)
  u.clips.value.set(cam.near, cam.far)
  u.k.value = view.r.id
  u.t.value = q.uTime.value
  u.steps.value = quality > 1 ? (phone ? 10 : 17) : 8
  u.span.value.copy(q.uSize.value)
  u.shine.value.copy(q.uShaft.value)
  u.body.value.copy(q.uPlayer.value)
  u.foe.value.copy(q.uRival.value)
  u.sky.value = q.uLamp.value
  u.moon.value = q.uIndirect.value
  u.aperture.value = q.uWindow.value
  u.flame.value = q.uGround.value
  u.scorch.value = q.uThermal.value
  u.heightMap.value = q.uAtlas.value
}

export const vapour = `
uniform sampler2D depth,aperture,flame,scorch,heightMap;
uniform highp sampler3D air;
uniform mat4 world;
uniform vec3 body,sky,moon,shine;
uniform vec4 foe;
uniform vec2 lens,clips,span;
uniform float t,k;
uniform int steps;
vec3 stainedGlass(vec3 worldPos){
 vec2 p=mat2(.85,-.52,.52,.85)*worldPos.xz+vec2(.29,.41)*worldPos.y;
 float lane=floor((p.x+2.)/4.);
 vec2 q=vec2(p.x*.25+.5,p.y*.072+.52);
 float slot=(1.-smoothstep(.43,.5,abs(fract(q.x)-.5)))*(1.-smoothstep(5.9,8.9,abs(p.y)));
 float n=(p.x<0.?9.:11.)+mod(lane,2.);
 vec2 base=vec2(mod(n,4.),floor(n*.25));
 vec3 s=textureLod(heightMap,(base+clamp(fract(q),.027,.973))*.25,2.65).rgb;
 return slot*(mix(vec3(.013,.135,.8),vec3(.891,.142,.01),step(0.,p.x))*.44+1.61*s);
}
void main(){
 // Depth is measured along the camera axis. Travel uses physical metres.
 float z=textureLod(depth,uv0,0.).r;
 float depthZ=clips.x*clips.y/(clips.y-z*(clips.y-clips.x));
 vec3 o=world[3].xyz;
 vec3 ray=mat3(world)*vec3((uv0*2.-1.)*lens,-1.);
 float farDistance=length(ray)*depthZ;
 ray=normalize(ray);
 float dy=abs(ray.y)<.001?.001:ray.y;
 vec2 slab=(vec2(-.28,7.1)-o.y)/dy;
 float start=max(min(slab.x,slab.y),0.);
 float end=min(max(slab.x,slab.y),farDistance);
 float j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float stepM=max(.0,min(18.,end-start))/float(steps);
 vec3 sum=vec3(0.);
 vec3 breeze=t*vec3(-.027,.018,.011);
 bool water=k==5.||k==9.||k==13.;
 bool snow=k==7.||k==8.;
 bool glass=k==4.||k==3.;
 bool rain=k==1.;
 bool fire=k==12.||k>=15.;

 if(end>start){
  // Integrate from the visible stone to the camera, allowing a limited
  // view through an open gateway without fogging the entire door texture.
  vec3 p=o+ray*(end-stepM*(.29+.42*j));
  for(int i=0;i<17;i++){
   if(i>=steps)break;
   float y=p.y;
   vec2 st=.5+.5*p.xz/span;
   vec3 a=p*vec3(.063,.112,.056)+breeze;
   float cloud=textureLod(air,a,0.).r;
   float shear=textureLod(air,a.zyx*2.39+vec3(.02*t,.23*cloud,.017*t),0.).r;
   float billow=smoothstep(.26,.79,.69*cloud+.37*shear);
   float atFloor=1.-smoothstep(.17,1.84+.74*shear,y);
   float bank=atFloor*billow;
   float falls=smoothstep(-.28,.085,y)*(1.-smoothstep(4.26,7.1,y));
   vec3 windowLight=textureLod(aperture,st+.5*shine.xy*y/span,0.).rgb;
   vec3 local=textureLod(flame,st,0.).rgb;
   float low=(water?.15:snow?.071:fire?.083:rain?.071:.037);
   float haze=(.005+.008*shear)*(glass?1.14:.85);
   float strength=(haze+low*bank)*falls;
   vec3 light=.062*moon+windowLight.r*sky*.135+windowLight.g*sky*.84+windowLight.b*moon*.56;
   light+=local*(1.25+.48*shear)*exp(-.485*y);
   if(glass)light=.41*light+stainedGlass(p)*(1.21+1.49*cloud)*windowLight.r;
   if(water)light+=vec3(.042,.136,.129)*atFloor;
   if(snow)light+=vec3(.12,.138,.165)*bank;
   if(fire){
    light=light*.261+.094*moon;
    if((k==16.||k==12.)&&steps>8){
     // Symmetric rows of burners feed one field, not an extra pass per light.
     vec2 centre=k==16.?vec2(10.,9.):vec2(8.,5.9);
     float lift=max(y-1.66,0.);
     vec2 d=abs(p.xz)-centre;
     d+=lift*vec2(.088+.206*(shear-.5),.229*(cloud-.5));
     float rho=dot(d,d)/(.53+lift*.35);
     float throat=(1.-smoothstep(.13,3.56,rho))*smoothstep(.16,1.35,lift)*falls;
     if(throat>.002){
      vec3 uv=p*vec3(.184,.291,.169)+vec3(-.049,-.352,.013)*t;
      float coal=textureLod(air,uv+vec3(.13*shear,.14*cloud,0.),0.).r;
      float smoke=throat*smoothstep(.08,.818,coal*.91+.143*cloud);
      float inside=exp(-.47*rho-.83*lift);
      light+=vec3(1.31,.41,.067)*inside*(.41+.53*coal);
      strength+=.269*smoke;
      sum*=1.-clamp(stepM*smoke*.173,0.,.31);
     }
    }
    if(k==16.){
     float ember=textureLod(scorch,st+.018*(shear-.5),0.).r;
     float halo=foe.w<=0.?0.:1./(1.+.76*dot(p-foe.xyz,p-foe.xyz));
     light+=vec3(1.84,.412,.112)*(1.37*ember*atFloor+halo);
     strength+=.064*ember*billow*atFloor;
    }
   }
   float d=stepM*strength;
   sum=sum*(1.-d)+light*d;
   p-=ray*stepM;
  }
 }
 vec3 target=o+ray*farDistance;
 float protect=smoothstep(.54,2.53,length(target.xz-body.xz));
 if(foe.w>0.)protect=min(protect,smoothstep(foe.w*.38,1.51*foe.w,length(target.xz-foe.xz)));
 float weight=.37+.63*protect;
 gl_FragColor=vec4(max(vec3(0.),sum*weight),depthZ);
}`

// Joint bilateral reconstruction limits light bleeding on the silhouettes.
// We preserve the high-frequency lit surface and add only low-frequency air.
export const dissolve = `
uniform sampler2D veil;
uniform vec2 puffPx;
vec3 integrateAir(vec2 u,float z){
 vec2 cell=u/puffPx-.5;
 vec2 f=fract(cell);
 vec2 p=(floor(cell)+.5)*puffPx;
 vec4 a=texture2D(veil,p),b=texture2D(veil,p+vec2(puffPx.x,0.));
 vec4 c=texture2D(veil,p+vec2(0.,puffPx.y)),d=texture2D(veil,p+puffPx);
 vec4 dist=vec4(a.a,b.a,c.a,d.a)-z;
 vec4 w=vec4(1.-f.x,f.x,1.-f.x,f.x)*vec4(1.-f.y,1.-f.y,f.y,f.y)/(1.+dist*dist*19.);
 return (w.x*a.rgb+w.y*b.rgb+w.z*c.rgb+w.w*d.rgb)/max(.032,dot(w,vec4(1.)));
}`
