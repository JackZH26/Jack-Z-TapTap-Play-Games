// The land outside the cloister. The mountain folds and lava tongues have
// independent parallax, even from opposing approaches to the same room.
import * as T from 'three'
import { Batch, v, TAU } from './geometry.js'
import { rng } from '../game/dungeon.js'
import { faultMap } from './fault.js'
const { sin, cos, floor } = Math
const vents = [
  [2.262, 45, 12.68],
  [0.562, 42, 12.8],
  [-0.627, 48, 10.65],
  [-1.927, 46, 15.72],
]
function volcano(b, a, r, h, rand) {
  const s = sin(a) * r,
    c = cos(a) * r,
    off = b.p.length / 3
  const n = 72,
    m = 25
  const angle = rand() * TAU
  const ash = rand() * 0.019
  for (let j = 0; j <= m; j++) {
    const k = j / m
    for (let i = 0; i <= n; i++) {
      const w = i / n,
        L = w * TAU
      const noise = 0.74 * sin(7 * L) + 0.39 * cos(23 * L + angle) + sin(2 * L + angle)
      const creases =
        0.31 * cos(11 * L - 1.46 * k) +
        0.61 * sin(22 * L + angle + k) -
        0.81 * Math.sin(7 * L + angle + 0.3 * Math.sin(10 * k)) ** 8
      const R = 1.29 + 14.11 * Math.pow(k, 1.13) + 0.31 * noise + (0.19 + 0.69 * k) * creases
      const X = s + sin(L) * R,
        Z = c + cos(L) * R
      const Y =
        h -
        (h + 5.5) * (1.28 * k - 0.28 * k * k) +
        noise * 0.316 +
        creases * (0.18 + 0.47 * k) +
        0.24 * rand()
      b.p.push(X, Y, Z)
      b.c.push(0.15, 0.12, 0.156)
      b.n.push(sin(L) * 0.69, 0.64, cos(L) * 0.69)
      b.q.push(w + angle / TAU, k, 4)
      if (i < n && j < m) {
        const u = off + j * (n + 1) + i
        b.idx.push(u, u + 1, u + n + 1, u + 1, u + n + 2, u + n + 1)
      }
    }
  }
  for (let j = 0; j < 152; j++) {
    const speed = rand(),
      phase = rand(),
      theta = rand() * TAU
    const u = sin(theta),
      w = cos(theta),
      hot = j % 19 === 0
    const d = hot ? 0.116 : 0.024 + ash + 0.063 * rand()
    const start = b.q.length
    b.rock(s + u * 0.58, h - 0.26 + rand() * 0.62, c + w * 0.58, d, d * 2.17, d, 0xff8337, 6, 0.224, theta, 0)
    for (let t = start; t < b.q.length; t += 3) {
      b.q[t] = phase + (hot ? 1 : 0)
      b.q[t + 1] = speed
      b.c[t] = u
      b.c[t + 1] = 0.91 + 0.72 * speed
      b.c[t + 2] = w
    }
  }
}
function campanile(b, x, z, high, a, rand) {
  const tint = 0x443c49,
    edge = 0x665663,
    bulb = 0xffaf74
  b.with(x, -4, z, a, (b) => {
    b.cyl(0, high * 0.5, 0, 1.65, 1.41, high, tint, 1, 8)
    for (let j = 0; j < 8; j++)
      b.with(0, 0, 0, (TAU * j) / 8, (b) => {
        const y = high * (0.47 + 0.14 * rand())
        b.box(0, y, 1.46, 0.31, 0.24 * high, 0.19, rand() > 0.55 ? bulb : tint, rand() > 0.84 ? 5 : 1)
        b.cyl(0.55, high + 1.78, 1.29, 0.246, 0.198, 3.59, edge, 1, 6)
        b.cyl(0.55, high + 4.74, 1.29, 0.32, 0.009, 3.61, tint, 1, 6)
      })
    b.cyl(0, high, 0, 2.04, 2.13, 0.36, edge, 1, 8)
    b.cyl(0, high + 3.55, 0, 2.04, 2.13, 0.36, edge, 1, 8)
    b.cyl(0, high + 1.48, 0, 0.49, 0.53, 2.6, bulb, 5, 8)
    b.cyl(0, high + 7.57, 0, 1.69, 0.047, 8, edge, 1, 8)
    b.rod(v(0, high + 10, 0), v(0, high + 13, 0), 0.045, edge, 1)
  })
}
function shale(b, x, z, height, radius, tilt, rand) {
  const N = 6,
    off = b.p.length / 3,
    f = TAU * rand(),
    push = (rand() - 0.5) * 3
  const R = Array.from({ length: N }, () => radius * (0.72 + 0.57 * rand()))
  const crest = Array.from({ length: N }, (_, i) => 0.42 + rand() - 0.65 * sin(f + (i * TAU) / N))
  const tint = rand() * 0.26 + 0.74
  for (let i = 0; i < 5; i++) {
    const d = [0, 0.485, 0.827, 0.965, 1][i]
    const width = [2.11, 1.13, 0.92, 0.64, 0.19][i]
    for (let j = 0; j < N; j++) {
      const a = f + (j * TAU) / N
      const size = R[j] * width * (0.83 + 0.29 * rand())
      b.p.push(
        x + d * tilt + sin(a) * size,
        -7 + (height + 7) * d + (i === 4 ? 0.32 : i === 3 ? 0.87 : 1.07) * crest[j],
        z + push * d + size * cos(a),
      )
      b.n.push(sin(a), i === 4 ? 1.4 : 0.374, cos(a))
      b.c.push(0.067 * tint, 0.063 * tint, 0.099 * tint)
      b.q.push(0, 0, 1)
      if (i) {
        const k = off + i * N + j,
          l = off + i * N + ((j + 1) % N)
        b.idx.push(k - N, l - N, l, l, k, k - N)
        if (i === 4 && j >= 1 && j < N - 1) b.idx.push(off + i * N, k, l)
      }
    }
  }
}
export function foundation(r) {
  if (![8, 11, 13, 16].includes(r.id)) return null
  const b = new Batch(),
    rand = rng(18313 * r.id)
  const fire = r.id === 16
  // The star vault is far behind every spire. Larger shapes cover the base
  // of each city, finer jagged outcrops stand nearer the walkable rim.
  b.ell(0, 0, 0, 1, 1, 1, 0xffffff, 0, 0, 0, 0, 42)
  if (fire || r.id === 13) {
    b.box(0, -4.29, 0, 140, 1, 140, 0xffffff, 2)
    for (let i = 0; i < 4; i++)
      b.with(0, 0, 0, (i * TAU) / 4, (b) => {
        b.box(0, -2.98, r.w - 0.2, 2 * r.w + 0.92, 5.84, 1.02, 0x625057, 1)
        for (let j = -19; j <= 19; j++) {
          const d = 0.45 + rand(),
            h = 1 + 5 * rand()
          b.cyl(
            0.856 * j,
            -0.34 - h * 0.5,
            r.w + 0.27 + d * 0.48,
            d,
            d * 0.78,
            h,
            0x4f4757,
            1,
            5,
            rand() * 0.19,
            rand() * 0.44,
            rand() * 0.27,
          )
        }
      })
  }
  for (let i = 0; i < 210; i++) {
    const a = (i / 210) * TAU,
      pr = rand()
    const R = 26.8 + pr * 12.16 + 1.9 * sin(8 * a)
    const g = sin(7 * a) + 0.7 * cos(13 * a + 0.94) + 0.41 * sin(29 * a)
    const J = fire ? vents.reduce((max, [u]) => Math.max(max, Math.exp(-84 * (1 - cos(u - a)))), 0) : 0
    const h = 2.28 + pr * 2.8 + 1.04 * g + rand() ** 4 * 5.84 - 4.56 * J
    const rad = 0.65 + 1.91 * rand()
    const x = R * sin(a),
      z = R * cos(a)
    shale(b, x, z, h, rad, 1.7 * g, rand)
    if (i % 2 === 0) b.rock(x + 1, h - 2, z, rad * 1.12, 2.89 * rand(), rad, 0x6c5167, 1, 0.17, 1.64, -0.35)
    if (i % 9 === 0 && !fire) campanile(b, x * 1.25, z * 1.25, 7 + 15 * rand(), a, rand)
  }
  if (fire) for (const [a, R, H] of vents) volcano(b, a, R, H, rand)
  return b
}

const vertex = `
attribute vec3 color,tile;
uniform float t;
varying vec3 loc,stone,corner,nor;
void main(){
 loc=position;
 nor=normal;
 stone=color;
 corner=tile;
 if(tile.z<.5){
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*loc,1.);
  gl_Position=p.xyww;
 }else{
  if(tile.z>5.5){
   float u=fract(tile.x+t*(.52-.19*tile.y));
   float dx=(.46+tile.y*4.35)*u;
   loc.xz+=dx*color.xz;
   loc.y+=u*(17.*color.y-30.*u);
   stone.y=u;
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);
 }
}`
const fragment = `
uniform float t,heat,dawn;
uniform vec3 ranges[4],night;
uniform sampler2D field;
varying vec3 loc,stone,corner,nor;
float noise(vec2 a){
 vec4 q=texture2D(field,a);
 return q.g*.75+q.a*.25;
}
float fleck(vec2 uv){
 vec2 cell=floor(uv);
 vec2 xy=fract(uv);
 vec3 n=fract(vec3(cell.xyx)*vec3(.1137,.1034,.0879));
 n+=dot(n,n.yzx+33.33);
 vec2 jitter=fract((n.xx+n.yz)*n.zy);
 float a=fract((n.x+n.z)*n.x);
 float r=length(xy-.176-.648*jitter);
 float aa=max(.058,min(.117,abs(fwidth(uv.x))));
 return smoothstep(.856,.982,a)*(1.-smoothstep(.0,aa*1.53,r));
}
vec3 heavens(vec3 r){
 float h=max(.0,r.y);
 vec2 pos=r.xz/(.246+.94*h);
 vec2 u=.206*pos+vec2(.39+t*.0025,0.);
 float a=noise(u),b=noise(u*1.94+.219*a+.003*t);
 vec4 mote=texture2D(field,3.41*u+.213*b+vec2(-.011,.005)*t);
 float clouds=smoothstep(.26,.76,a*.63+b*.28+mote.a*.183);
 float silver=smoothstep(.065,.79,b*.61+mote.g*.32+.23*a);
 // Two sheared cloud bands rotate behind the spires, with bright undersides
 // over the chimneys. All coordinates are fixed in the world.
 vec2 u2=mat2(.719,-.591,.563,.782)*pos;
 u2.y*=2.05;
 float linen=noise(.59*u2+vec2(.009,-.0034)*t+.317*b);
 float fibre=noise(1.47*u2+vec2(.014,.004)*t-.239*linen);
 float vapor=smoothstep(.37,.83,.29*a+.53*linen+.228*fibre+.091*mote.g);
 float lightEdge=pow(1.-abs(vapor-.61),3.);
 float above=smoothstep(-.031,.47,r.y);
 vec2 dust=r.xz/(.2+abs(r.y)) * 47.;
 float stars=fleck(dust)*smoothstep(.041,.217,r.y);
 float band=exp(-5.*abs(r.y-.036));
 float fallout=exp(-7.*abs(r.y-.218));
 vec3 red=vec3(.16,.048,.022);
 vec3 sky=mix(night*.51+.009,vec3(.006,.024,.087),clamp(h+.37,0.,1.));
 vec3 light=vec3(.026,.034,.083)+night*.156;
 sky+=light*clouds*silver*1.27+band*(.317+.61*silver)*mix(night+.065,red,heat);
 sky+=fallout*(1.-clouds)*vec3(.032,.04,.085);
 sky*=.654+.471*silver+.091*fibre;
 sky+=vec3(.083,.072,.129)*vapor*(.54+above*.62)+lightEdge*vec3(.054,.042,.071);
 sky*=1.-.31*smoothstep(.53,.96,vapor);
 sky+=stars*(1.-vapor)*(.751-.619*clouds)*vec3(1.,1.15,1.44);
 if(heat>.5){
  float radiant=0.,cinder=0.;
  for(int j=0;j<4;j++){
   vec3 tip=ranges[j]-cameraPosition;
   vec3 local=normalize(tip);
   float d=length(local-r);
   radiant+=1./(1.+201.*d*d);
   vec2 xz=normalize(local.xz);
   float y=r.y-local.y;
   float x=dot(vec2(-xz.y,xz.x),r.xz);
   if(y>-.072&&abs(x)<.48&&dot(local,r)>.79){
    float w=.036+.39*max(0.,y);
    vec2 q=vec2(x,y-.048*t);
    float smoke=noise(q*1.78);
    float billow=noise(q*4.17+smoke*.32);
    float plume=(1.-smoothstep(w*.31,w*2.,abs(x+.52*y+.056*(billow-.5)+.24*smoke*y)));
    float wisps=noise(q*8.557+vec2(.19*billow,.21*smoke));
    plume=smoothstep(.082,.657,plume*(.28+billow+.53*wisps));
    plume*=smoothstep(-.067,.014,y)*(1.-smoothstep(.07,.397,y));
    cinder+=plume*(.32+smoke+.37*billow+.54*wisps)*(exp(-max(.0,y)*12.)-.027);
    sky=mix(sky,vec3(.018,.013,.029)+vec3(.23,.068,.014)*wisps*billow,.86*plume);
   }
  }
  sky*=vec3(.487,.671,.94);
  sky+=radiant*(.16+vapor)*lightEdge*vec3(.119,.047,.014);
  sky+=radiant*(.31+clouds)*(.33+silver)*vec3(.319,.067,.011)+vec3(.294,.064,.009)*cinder;
 }
 return mix(sky,vec3(.27,.219,.285)+vec3(.517,.312,.096)*clouds,dawn*.81);
}
void main(){
 vec3 col=vec3(.0);
 if(corner.z<.5) col=heavens(normalize(loc));
 else {
  // On a wide orbit the eye can pass inside the surrounding belfries.
  // A ray hitting the far skyline travels outwards from the courtyard.
  // Reject raised scenery while it still lies on the inward part of that
  // ray. The vault, the cliff foundation and the water below remain intact.
  if(loc.y>=0. && dot(loc.xz-cameraPosition.xz,loc.xz)<0.) discard;
  float f=length(cameraPosition-loc);
  vec3 dir=normalize(loc-cameraPosition);
  float atFoot=exp(-.28*abs(loc.y+3.4));
  vec3 windLight=vec3(.043,.047,.083)+night*.052+vec3(.42,.105,.013)*heat*atFoot;
  float ridge=abs(dot(normalize(nor),normalize(vec3(-.455,.76,-.85))));
  vec2 q=loc.xz*.154+vec2(.12,.17)*loc.y;
  float smoke=noise(q*.076+t*vec2(.019,-.003));
  vec4 grunge=texture2D(field,q+.12*smoke);
  float wear=.175+.41*grunge.a+.42*grunge.g;
  float line=1.-smoothstep(.018,.097,grunge.r);
  col=stone*wear*(vec3(.117,.15,.357)+vec3(.26,.337,.534)*ridge*ridge)*(1.-.64*line);
  if(corner.z>5.5){
   col=(1.-.92*stone.y)*mix(vec3(2.27,.161,.014),vec3(6.6,2.57,.124),sin(3.14*stone.y));
  }else if(corner.z>4.5){
   col=mix(vec3(2.3,.81,.211),vec3(.16,1.29,1.51),step(.1,night.g))*(.43+smoke);
  }else if(corner.z>3.5){
   vec2 st=corner.xy;
   float shape=st.x*43.9823+.3*sin(10.*st.y);
   vec4 runnel=texture2D(field,corner.xy*vec2(3.67,1.318)+.038*smoke);
   float path=shape+.186*sin(28.*st.y+.57*shape)+.291*(runnel.g-.5)+.493*(grunge.a-.5)+.079*sin(84.*st.y);
   float riverDist=abs(cos(path));
   float widen=.044+.112*grunge.g+.056*grunge.a+.13*exp(-st.y*6.);
   widen*=.57+.85*runnel.g+.286*step(.621,grunge.b);
   float run=(1.-smoothstep(.19*widen,widen,riverDist));
   float stray=1.-smoothstep(.012,.069,abs(cos(path+sin(1.38*path+3.2*st.y)*.48)));
   float front=noise(vec2(st.x*3.37,st.y*.224-.07*t));
   float bank=smoothstep(.083,.71,runnel.g+.32*grunge.g);
   float beam=(run+.46*stray)*smoothstep(.124,.713,front+.32*smoke+.18*wear)*(.36+.759*bank);
   st.x=fract(st.x)+.035*(smoke-.42)+.019*sin(13.73*st.y+1.27);
   vec4 flow=texture2D(field,vec2(st.x*1.94,st.y*.31-.027*t));
   float lava=(1.-smoothstep(.022,.122,flow.r))*smoothstep(.349,.531,flow.g);
   float vent=(.54+.81*wear)*exp(-st.y*11.);
   float crack=smoothstep(.64,.82,flow.a)*(.44+grunge.a);
   float fill=(vent+lava*(1.49-.59*st.y)+crack*.388)*(.428+.31*smoke+wear*.32);
   fill+=beam*(1.55+.64*front);
   col+=vec3(.54,.079,.013)*exp(-riverDist*4.957)*(.32+front)*(.18+bank);
   col+=mix(vec3(.891,.132,.027),vec3(2.92,.521,.044),smoothstep(.71,1.19,fill))*fill;
  }else if(corner.z>1.5){
   vec2 st=loc.xz*.054+vec2(.022*t,.046*smoke);
   vec4 foam=texture2D(field,st+.24*(grunge.ga-.5));
   float edge=1.-smoothstep(.011,.18,foam.r);
   float churning=smoothstep(.27,.68,foam.g+.26*smoke);
   float river=.42*smoke+.38*grunge.g+churning*(.21+.78*edge);
   col=mix(vec3(.012,.138,.127)*(.31+river),vec3(2.09,.282,.017)*pow(river,2.7),heat);
  }else{
   col+=vec3(.942,.142,.027)*atFoot*heat*(.33+.42*line)*(.29+1.18*smoke);
   col+=vec3(.103,.056,.021)*heat*pow(1.-abs(dot(dir,normalize(nor))),2.48)*ridge;
   col*=.71+.39*smoke;
  }
  col=mix(col,windLight,smoothstep(11.,63.,f)*(.37+.53*smoke));
  col+=dawn*vec3(.27,.18,.129)*ridge;
 }
 gl_FragColor=vec4(max(vec3(0.),col),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function afterworld(id, sky, time) {
  const endpoints = vents.map(([a, r, h]) => v(sin(a) * r, h, cos(a) * r))
  const uniforms = {
    field: { value: faultMap() },
    t: time,
    night: { value: sky },
    dawn: { value: 0 },
    heat: { value: id === 16 ? 1 : 0 },
    ranges: { value: endpoints },
  }
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    side: T.DoubleSide,
  })
}
