import * as T from 'three'
import { uniform } from './geometry.js'
import asphalt from '../assets/asphalt.webp'
import normal from '../assets/roadnormal.webp'
import worn from '../assets/aerial.webp'
import concrete from '../assets/concrete.webp'
import plume from '../assets/plume.webp'
import portraits from '../assets/portraits.webp'
import tyrewall from '../assets/tyrewall.webp'
import parapet from '../assets/parapet.webp'
import pelt from '../assets/kitten.webp'
import fibre from '../assets/fibre.webp'
import skyline from '../assets/shanghai.webp'
import facades from '../assets/facades.webp'
import sky from '../assets/sky.webp'

export async function loadMaps() {
  const loader = new T.TextureLoader()
  return Object.fromEntries(
    await Promise.all(
      Object.entries({
        asphalt,
        normal,
        worn,
        concrete,
        sky,
        skyline,
        facades,
        pelt,
        fibre,
        tyrewall,
        parapet,
        portraits,
        plume,
      }).map(async ([k, url]) => {
        const tex = await loader.loadAsync(url)
        tex.flipY = k !== 'pelt' && k !== 'fibre' && k !== 'portraits'
        tex.wrapS = T.RepeatWrapping
        tex.wrapT = k === 'sky' || k === 'skyline' ? T.ClampToEdgeWrapping : T.RepeatWrapping
        tex.anisotropy = k === 'asphalt' ? 4 : 2
        return [k, tex]
      }),
    ),
  )
}
const noise = `
float rand(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float sq(float n){return n*n;}
`
const skyFunctions = `
uniform sampler2D clouds,skyline,facades;
vec3 atmosphere(vec3 dir) {
  float a=atan(dir.x,-dir.z);
  float t=asin(clamp(dir.y,-.99,.99));
  vec3 c=texture2D(clouds,vec2(a*.159155+.322,.505+max(t,0.)*.45)).rgb;
  vec3 sky=mix(vec3(.075,.106,.159),vec3(.008,.013,.041),smoothstep(0.,.56,t));
  sky+=c*vec3(.080,.104,.178)+vec3(.084,.046,.066)*exp(-max(t,0.)*10.);
  // Shanghai's distant light field is fixed to the horizon. Local towers
  // move in real space and also pass through the reflection camera.
  vec2 uv=vec2(.502+a/1.416,.058+t/.472);
  vec3 vista=texture2D(skyline,clamp(uv,.002,.998)).rgb;
  float f=(1.-smoothstep(.78,.989,uv.y))*(1.-smoothstep(.41,.50,abs(uv.x-.5)));
  return mix(sky,vista*vec3(.938,1.,1.07)+vec3(.009,.014,.023),f);
}
`
export function makeSky(maps) {
  const o = new T.Mesh(
    new T.SphereGeometry(450, 28, 18),
    new T.ShaderMaterial({
      uniforms: { clouds: uniform(maps.sky), skyline: uniform(maps.skyline), facades: uniform(maps.facades) },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
      fragmentShader: `varying vec3 ray;
    ${skyFunctions}
    void main(){gl_FragColor=vec4(atmosphere(normalize(ray)),1.);}`,
    }),
  )
  o.frustumCulled = false
  o.renderOrder = -20
  return o
}

const bodyVertex = `
attribute vec4 ink;
varying vec4 vInk;
varying vec3 vNormal,vP,vObj;
varying vec2 vUv;
#ifdef VEHICLE
varying vec2 wheel;
attribute vec2 axle;
uniform float spin;
#endif
void main(){
 vec3 p=position, n=normal;
 #ifdef VEHICLE
 wheel=vec2(0.);
 if(axle.x>.01) {
    wheel=(p.yz-axle)/axle.x;
    mat2 m=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
    p.yz=m*(p.yz-axle)+axle;
    n.yz=m*n.yz;
 }
 #endif
 vObj=p;vUv=uv;
 vInk=ink;
 vP=(modelMatrix*vec4(p,1.)).xyz;
 vNormal=mat3(modelMatrix)*n;
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}
`
const bodyFragment = `
varying vec4 vInk;
varying vec3 vNormal,vP,vObj;
varying vec2 vUv;
#ifdef VEHICLE
varying vec2 wheel;
#endif
uniform sampler2D concrete,tyrewall,parapet;
uniform vec3 paint;
uniform float blink,scroll,runTime;
${noise}
${skyFunctions}
vec3 wetReflection(vec3 r,vec3 p) {
  float a=atan(r.x,-r.z);
  float h=r.y;
  vec3 sky=atmosphere(r);
  vec2 plane=vec2(a*.44+p.z*.009,h*.99+p.y*.023);
  vec3 wall=texture2D(facades,plane+vec2(.73,.31),1.5).rgb;
  vec3 light=mix(wall*1.25,sky,smoothstep(.30,.84,h));
  light=mix(light,sky,1.-smoothstep(.44,.87,abs(a)));
  light=mix(vec3(.049,.057,.073),light,smoothstep(-.21,.025,h));
  // Wet clearcoat catches long runs of handrail lamps, and the overhead
  // light source moves along the car as it passes underneath.
  float stripe=abs(h-.071*sin(2.*a)-.04);
  light+=vec3(.35,.60,.95)*exp(-stripe*65.)*(.44+.56*abs(r.x));
  light+=vec3(2.12,1.75,1.24)*pow(max(0.,dot(r,normalize(vec3(4.2-p.x,9.8-p.y,mod(scroll-p.z+5.1,23.)-11.5)))),241.);
  light+=vec3(1.25,1.55,2.08)*pow(max(0.,dot(r,normalize(vec3(-4.2-p.x,9.8-p.y,mod(scroll-p.z+5.1,23.)-11.5)))),183.);
  return light;
}
vec3 windows(vec3 p,vec3 n,vec3 base,int m) {
  if(abs(n.y)>.5)return base*.24;
  float side=dot(p.xz,abs(n.zx));
  // Round the interpolated colour before hashing. Adjacent fragments within
  // a facade must sample the same block of windows, including on mobile.
  float key=rand(floor(base.rg*255.+.5));
  vec2 id=m==8?vec2(0.,1.):m==16?vec2(1.,1.):vec2(step(.46,key),0.);
  vec2 dims=m==16?vec2(24.,21.):m==8?vec2(29.,29.):vec2(23.,23.);
  vec2 tile=vec2(side,p.y)/dims+vec2(key*5.,key*2.);
  vec2 uv=(id+.008+.984*fract(tile))*.5;
  vec3 wall=textureGrad(facades,uv,dFdx(tile)*.49,dFdy(tile)*.49).rgb;
  float shade=mix(.87,1.12,max(n.z,0.));
  wall*=(.96+key*.36)*shade;
  vec3 glow=textureLod(facades,uv,4.25).rgb;
  wall+=.23*max(vec3(0.),glow-.17);
  return wall*mix(vec3(.93,.99,1.03),vec3(1.06,.99,.95),key)+vec3(.012,.014,.016);
}
void main(){
 vec3 n=normalize(vNormal);
 if(!gl_FrontFacing)n=-n;
 vec3 V=cameraPosition-vP;
 float dist=length(V);
 V/=max(.0001,dist);
 vec3 base=vInk.rgb;
 int m=int(vInk.a*255.+.5);
 float top=clamp(n.y*.5+.5,0.,1.);
 float lambert=max(dot(n,vec3(.38,.79,.48)),0.);
 float grazing=pow(1.-clamp(dot(n,V),0.,1.),3.);
 float lampMod=.53+.47*cos((vP.z-scroll)*.273);
 vec3 ambient=vec3(.26,.31,.42)+vec3(.34,.35,.38)*top;
 vec3 sun=ambient+vec3(.37,.29,.21)*lambert;
 vec3 c=base*sun;
 float haze=.0045;
 #ifdef VEHICLE
   vec3 r=reflect(-V,n);
   float ao=smoothstep(.045,.67,vP.y);
   c*=.56+ao*.44;
   if(m==2||m==3||m==5) {
     vec3 shine=wetReflection(r,vP);
     float water=texture2D(concrete,vObj.zy*vec2(1.9,1.9)+vObj.xy*1.4).r;
     float grain=smoothstep(.59,.78,water)*.16;
     if(m==2){
       vec3 coat=paint*base;
       c=coat*sun*(.54+.26*lampMod)+shine*(.474+.58*grazing)+grain*.36;
       c+=vec3(.10,.22,.41)*pow(max(dot(n,normalize(vec3(-.8,.4,.13))),0.),5.);
       c+=vec3(.86,.78,.62)*pow(max(dot(r,normalize(vec3(.23,.44,.8))),0.),160.);
       c*=(.65+.35*ao)*(.53+.47*base.r);
     }else if(m==3) c=vec3(.008,.022,.043)+shine*(.384+.342*grazing)+base*.083;
     else c=(.11+shine*1.85+grain)*base;
   }
   if(m==4) {
     float wall=abs(n.x);
     float distanceToHub=length(wheel);
     float theta=atan(wheel.x,wheel.y);
     vec2 wallUV=vec2(wheel.y*sign(n.x),wheel.x)*.496+.5;
     vec3 molding=texture2D(tyrewall,wallUV).rgb;
     float bias=fract(abs(vObj.x)*23.);
     float groove=abs(fract(theta*10.19+abs(bias-.5)*.87)-.5);
     float ridge=smoothstep(.019,.096,groove)*smoothstep(.042,.116,abs(bias-.5));
     float rubber=texture2D(concrete,vec2(theta*.82,abs(vObj.x)*5.+distanceToHub)).r;
     float detail=.37+.55*ridge+.43*rubber;
     float wallMask=smoothstep(.361,.916,wall)*smoothstep(.595,.654,distanceToHub);
     c=mix(base*detail,base*.198+molding*.785,wallMask)*(.341+.551*top);
     c+=vec3(.047,.065,.097)*grazing+.014*pow(max(n.y,0.),2.);
     c*=.33+.67*smoothstep(.0,.105,vP.y);
   }
   if(m==19){
     float stripes=.912+.049*sin(vObj.x*243.)+.041*sin(vObj.y*128.);
     c=mix(base*vec3(.78,.82,.89),vec3(1.12,1.03,.96),.54)*stripes;
     if(blink*vObj.x>.12)c=vec3(1.,.541,.073);
   }
   if(m==20)c=vec3(.51+.38*abs(n.z),.042,.022);
   if(m==21)c=(blink*vObj.x>.1)?vec3(1.,.616,.11):base*vec3(.503,.5,.45);
   if(m==9||m==10) c=(m==9?blink<-.1:blink>.1)?vec3(1.,.64,.105):vec3(.89,.801,.659);
   if(m==11){
     float corr=cos(vObj.z*22.);
     c=base*sun*(.78+.133*corr);
     c+=.125*pow(max(corr,0.),6.);
   }
   if(m==14) {
     float ribs=step(.84,fract(vObj.y*23.));
     c=vec3(.035,.042,.057)+ribs*vec3(.11,.12,.135);
   }
   if(m==13)c=base;
   haze=.0042;
 #else
   if(m==22) {
      vec2 uv=vec2(vObj.z*.25+vObj.x*.085,clamp(vP.y*1.18,.006,.993));
      vec3 grime=texture2D(parapet,uv).rgb;
      float stain=texture2D(concrete,vec2(.025*vObj.z,vObj.y*.216)).r;
      c=grime*vec3(.376,.422,.539)*(.51+.56*stain+.22*lampMod);
      c+=pow(lampMod,4.)*vec3(.188,.129,.088)*grime;
      c+=vec3(.176,.251,.335)*top*top*(.54+.46*grazing);
      c*=.431+.569*smoothstep(.0,.402,vP.y);
      c*=.87+.13*smoothstep(.324,.368,vP.y);
      c+=vec3(.074,.088,.112)*grazing;
   }
   if(m==6 || m==12) {
      vec2 p=vec2(vObj.z+vObj.x,vObj.y+vObj.x*.3);
      float stone=texture2D(concrete,p*.35).r;
      float dirt=texture2D(concrete,p*.066).r;
      c*=.34+stone*.90+dirt*.29;
      c*=.80+.2*lampMod;
      c+=vec3(.083,.092,.113)*smoothstep(.21,.86,dirt);
      c+=vec3(.06,.078,.118)*grazing;
      if(m==12)c+=(.35+.65*lampMod)*(.15+.85*top)*vec3(.23,.31,.40);
      c+=vec3(.08,.154,.39)*max(-n.y,0.)*smoothstep(4.,13.,vP.y);
      c+=vec3(.206,.133,.079)*lampMod*exp(-max(0.,vP.y)*.70);
      c*=.56+.44*smoothstep(-.10,.24,vP.y);
   }
   if(m==7||m==8||m==16) {
     c=windows(vObj,n,base,m);
     c+=vec3(.018,.034,.059)*grazing;
     c+=vec3(.081,.053,.038)*exp(-max(0.,vP.y)*.137);
     if(m==8)c+=vec3(.045,.069,.128)*(.15+.85*abs(n.x))*(.5+.5*sin(.138*vObj.z+1.79));
     haze=.00134;
   }
   if(m==17) c=base*(.35+.65*lampMod);
   if(m==18) c=mix(base,vec3(.12,.224,.37),grazing);
 #endif
 if(m==1||m==13){c=base;haze=.0036;}
 if(m==15) c=mix(vec3(1.,.34,.14),vec3(.89,.919,.87),step(.5,fract((vObj.z+vObj.x-vObj.y*.5)*1.45)));
 float fog=1.-exp(-max(0.,dist-14.)*haze);
 c=mix(c,vec3(.136,.177,.261),fog);
 gl_FragColor=vec4(c,1.);
}`

export function surface(maps, vehicle = false) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: vehicle ? { VEHICLE: 1 } : {},
    uniforms: {
      clouds: uniform(maps.sky),
      skyline: uniform(maps.skyline),
      facades: uniform(maps.facades),
      concrete: uniform(maps.concrete),
      tyrewall: uniform(maps.tyrewall),
      parapet: uniform(maps.parapet),
      scroll: uniform(0),
      runTime: uniform(0),
      paint: uniform(new T.Vector3(1, 1, 1)),
      spin: uniform(0),
      blink: uniform(0),
    },
    vertexShader: bodyVertex,
    fragmentShader: bodyFragment,
  })
}
const roadVertex = `
varying vec3 p;
varying vec4 mirror;
uniform mat4 reflected;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 mirror=reflected*vec4(p,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`
const roadFragment = `
varying vec3 p;
varying vec4 mirror;
uniform sampler2D reflectedCity,grain,macro,bump;
uniform float scroll,clock,catShadow;
uniform vec4 lamps[8];
uniform vec4 sizes[8];
uniform vec3 kitten;
${noise}
float paint(float d,float w) {
  float aa=max(.003,min(.34,fwidth(d)));
  return 1.-smoothstep(w-aa,w+aa,abs(d));
}
vec3 lightOnWater(vec2 rel,vec2 origin,float eye,float h,float offset,float speck,float water) {
  // The line of sight to a lamp's virtual image crosses the road below it.
  // Microfacets stretch that image in the direction of travel.
  float t=rel.y/origin.y;
  float d=rel.x-(origin.x+offset)*t;
  float core=eye/(h+eye);
  float y=abs(t-core);
  float w=.054+.144*t+.009*abs(rel.y)+.127*y;
  float a=1./(1.+sq(d/w)*1.5);
  float intensity=.23+.61*exp(-3.65*y)+.45*exp(-24.*y);
  float v=smoothstep(.002,.098,t)*(1.-smoothstep(.82,1.06,t));
  float l=1.-smoothstep(13.,72.,-origin.y);
  return mix(vec3(1.,.81,.56),vec3(1.,.936,.855),water)*a*intensity*v*l*speck;
}
void main(){
 vec2 uv=p.xz;
 uv.y-=scroll;
 vec2 rel=p.xz-cameraPosition.xz;
 float d=length(rel);
 float eye=max(.15,cameraPosition.y);
 float view=eye/max(d,.15);
 vec2 detail=uv/2.12;
 vec3 n=texture2D(bump,detail).xyz*2.-1.;
 float g=texture2D(grain,detail).r;
 float patchy=texture2D(macro,uv*.058).r;
 float big=texture2D(macro,uv*.026+vec2(.41,.135)).g;
 float micro=texture2D(grain,detail*2.74).r;
 float water=smoothstep(.29,.53,patchy*.95+big*.53-g*.26);
 float puddle=smoothstep(.51,.57,big*.74+patchy*.64-g*.15);
 water=max(water*.81,puddle);
 // The dry tips of the aggregate interrupt the reflected headlights.
 float near=1.-smoothstep(1.5,6.,d);
 vec3 fine=texture2D(bump,detail*2.61).xyz*2.-1.;
 float grit=clamp(.243+g*1.37+n.y*.74+micro*.65+near*.47*fine.y,.17,2.);
 float facet=dot(n.xy,vec2(1.33,-.66))+.68*near*fine.x;
 float speck=mix(clamp(.786*grit+facet,.095,2.25),1.,water*.83);
 float fracture=smoothstep(.035,.115,big*.126+patchy*.874-texture2D(macro,uv*.144+vec2(.13,.72)).r);
 float fissure=smoothstep(.029,.15,texture2D(macro,uv*.058,3.).r-patchy);
 vec2 ndc=.5+mirror.xy/max(mirror.w,.001)*.5;
 float rough=(1.-water)*(.32+.68*smoothstep(.0,.32,view));
 vec2 warp=(n.xy*vec2(.016,.052)+vec2(patchy-.36,big-.34)*.022)*rough;
 float blur=.57+rough*3.24;
 vec3 image=textureLod(reflectedCity,clamp(ndc+warp,.002,.998),blur).rgb;
 vec3 fogImage=textureLod(reflectedCity,clamp(ndc+warp*.46,.002,.998),blur+1.68).rgb;
 image=mix(image,fogImage,.21+rough*.39);
 float cold=mix(.7,1.1,patchy);
 vec3 c=vec3(.068,.074,.084)*grit*cold;
 c+=vec3(.024,.021,.015)*sin(uv.y*.27+.48);
 // Wet tar, painted lines, sealed expansion joints, two worn wheel tracks.
 float x=abs(uv.x);
 float track=smoothstep(.17,.45,abs(abs(mod(x+1.605,3.21)-1.605)-.82));
 c*=.83+.17*track;
 float dash=paint(x-1.605,.068)*(1.-smoothstep(3.88,4.,mod(-uv.y+1.5,10.)));
 float outside=paint(x-4.77,.081);
 float line=max(outside,dash);
 float chipped=(1.-smoothstep(.16,.334,g-.085*n.x))*(.32+.68*near);
 line*=1.-.76*chipped;
 c=mix(c,vec3(.391,.403,.411)*(.66*grit+.32),line*clamp(.61+g,.60,1.));
 float y=mod(uv.y+8.5,23.)-11.5;
 float seam=paint(y+(patchy-.35)*.097,.012);
 float split=mod(uv.y+2.47,5.75)-2.875;
 float transverse=split+.021*sin(p.x*16.)+.12*sin(.87*uv.y-1.28*p.x)+.25*(patchy-.36)+.058*(g-.41);
 float tar=paint(transverse,.0042+.012*fracture)*(.38+.62*fracture);
 float crack=max(seam,max(tar,.648*fissure))*(1.-smoothstep(4.,14.,d));
 c*=1.-.51*crack;
 float fresnel=.114+.582*water+.29*pow(clamp(1.-view*1.87,0.,1.),2.);
 c+=image*min(.91,fresnel)*(.74+.26*speck);
 // Reflections from the blue bridge trim and warm sodium street lamps.
 float zLamp=mod(uv.y+11.5,23.)-11.5;
 float streak=exp(-.28*abs(zLamp))*.38+.07;
 c+=vec3(.84,.55,.32)*streak*speck*exp(-.9*abs(x-3.8));
 float shadow=1.;
 for (int i=0;i<8;i++) {
   vec4 l=lamps[i];
   if(l.w<.01) break;
   vec4 s=sizes[i];
   vec2 origin=l.xy-cameraPosition.xz;
   if(origin.y<-.23){
     c+=lightOnWater(rel,origin,eye,l.w,l.z,speck,water)*s.z;
     c+=lightOnWater(rel,origin,eye,l.w,-l.z,speck,water)*s.z;
   }
   vec2 delta=vec2(abs(p.x-l.x)-s.x, abs(p.z-l.y+s.y*.5)-s.y*.5);
   float side=max(0.,delta.x);
   float z=max(0.,delta.y);
   shadow*=.20+.8*smoothstep(.0,.36,length(vec2(side,z)));
   float beam=smoothstep(-.15,1.18,p.z-l.y)*exp(-.48*abs(p.x-l.x)-.226*abs(p.z-l.y));
   c+=vec3(.357,.296,.218)*speck*beam*s.z;
 }
 vec2 fromCat=p.xz-kitten.xz;
 vec2 nearVec=fromCat/vec2(.167,.23);
 float paws=exp(-dot(nearVec,nearVec)*.85)*.84;
 vec2 farVec=(fromCat-vec2(.11,-.276))/vec2(.149,.392);
 float silhouette=exp(-dot(farVec,farVec)*1.5)*.68;
 vec2 toes=vec2(abs(fromCat.x)-.043,fromCat.y-.095)/vec2(.037,.061);
 float contact=.816*exp(-dot(toes,toes));
 shadow*=1.-max(contact,max(paws,silhouette))*catShadow;
 float gritLight=(.97+.12*near*facet+.069*near*fine.y)*(1.-.62*crack);
 c*=shadow*mix(gritLight,1.,water*.74);
 c+=vec3(.106,.091,.072)*paint(transverse+.012,.004)*(1.-smoothstep(1.,5.,d))*speck*shadow;
 // Let the hot core saturate without bleaching the grain around it.
 c=min(c,vec3(.62))+.41*(1.-exp(-max(c-.62,vec3(0.))*2.13));
 c=mix(c,vec3(.16,.185,.248),1.-exp(-max(d-14.,0.)*.012));
 gl_FragColor=vec4(c,1.);
}
`
export function makeRoad(maps, mirror) {
  const uniforms = {
    grain: uniform(maps.asphalt),
    bump: uniform(maps.normal),
    macro: uniform(maps.worn),
    reflectedCity: uniform(mirror.texture),
    reflected: uniform(new T.Matrix4()),
    lamps: uniform(Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0))),
    sizes: uniform(Array.from({ length: 8 }, () => new T.Vector4())),
    kitten: uniform(new T.Vector3()),
    scroll: uniform(0),
    clock: uniform(0),
    catShadow: uniform(1),
  }
  const mesh = new T.Mesh(
    new T.PlaneGeometry(42, 310, 1, 1),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: roadVertex,
      fragmentShader: roadFragment,
    }),
  )
  mesh.rotation.x = -Math.PI * 0.5
  mesh.position.set(6, 0, -135)
  return mesh
}
