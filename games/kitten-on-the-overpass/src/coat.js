import * as T from 'three'
import { unpack } from './mesh.js'
import { randomFrom, ease } from './route.js'
import { uniform, V } from './geometry.js'
import kitten from '../assets/kitten.k3'

// Geometry is in bind-pose space. The source model has separate corneas.
// Fur follicles follow the same deformation as the surface underneath.
function model() {
  const { info, position, normals, indices, attributes, coords } = unpack(kitten)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  g.setAttribute('normal', new T.BufferAttribute(normals, 3, true))
  g.setAttribute('uv', new T.BufferAttribute(coords, 2, true))
  g.setAttribute('coat', new T.BufferAttribute(attributes, 3))
  g.setAttribute('groom', new T.BufferAttribute(new Float32Array(4 * info.vertices), 4))
  g.setIndex(new T.BufferAttribute(indices[0], 1))
  return g
}

function undercoat(skin) {
  const rng = randomFrom(19028)
  const pos = [],
    normal = [],
    uv = [],
    coat = [],
    groom = []
  const { position: p, normal: n, uv: u, coat: kind } = skin.attributes
  const a = V(),
    b = V(),
    c = V(),
    P = V(),
    N = V(),
    D = V()
  const faces = skin.index.array
  const push = (dx, dy, dz, w, t, v) => {
    pos.push(P.x, P.y, P.z)
    normal.push(N.x, N.y, N.z)
    uv.push(t, v)
    coat.push(2, occ, shade)
    groom.push(dx, dy, dz, w)
  }
  let occ = 0,
    shade = 0
  for (let f = 0; f < faces.length; f += 3) {
    const i = faces[f],
      j = faces[f + 1],
      k = faces[f + 2]
    if (kind.getX(i)) continue
    a.fromBufferAttribute(p, i)
    b.fromBufferAttribute(p, j)
    c.fromBufferAttribute(p, k)
    const area = P.subVectors(b, a).cross(D.subVectors(c, a)).length() * 0.5
    const count = Math.floor(rng() + area * 108)
    for (let m = 0; m < count; m++) {
      const r = Math.sqrt(rng()),
        A = 1 - r,
        B = r * rng(),
        C = r - B
      P.set(0, 0, 0).addScaledVector(a, A).addScaledVector(b, B).addScaledVector(c, C)
      const { x, y, z } = P
      const snout = Math.abs(x) < 0.497 && y > 6.22 && y < 7.21 && z > 5.63
      const lid = Math.hypot(Math.abs(x) - 0.762, y - 7.52) < 0.44 && z > 5
      if (lid || snout || y < 0.1) continue
      const blend = (attr, d) =>
        A * attr.getComponent(i, d) + B * attr.getComponent(j, d) + C * attr.getComponent(k, d)
      N.set(blend(n, 0), blend(n, 1), blend(n, 2)).normalize()
      const t = blend(u, 0),
        v = blend(u, 1)
      occ = blend(kind, 1)
      shade = rng()
      const tail = z < -4.46 && y > 6.8
      const head = ease(4.72, 6.31, y) * ease(0.9, 2.8, z)
      const chest = ease(3.1, 4.2, y) * (1 - ease(4.8, 6.1, y)) * ease(2.6, 3.91, z)
      const len = (0.071 + 0.158 * rng() ** 2) * (0.66 + head * 0.11 + 0.43 * chest + 0.16 * (tail ? 1 : 0))
      D.set(
        head * x * 0.45 + (rng() - 0.5) * 0.63,
        tail ? 1 : -0.78 + head * (y - 6.2) * 0.6 + (rng() - 0.5) * 0.63,
        (tail ? 0.12 : -0.94) + 0.49 * chest + (rng() - 0.5) * 0.73,
      )
      D.addScaledVector(N, -D.dot(N))
        .normalize()
        .multiplyScalar(0.78)
        .addScaledVector(N, 0.39 + 0.7 * rng())
        .normalize()
        .multiplyScalar(len)
      const width = 0.006 + rng() * 0.011
      push(0, 0, 0, -width, t, v)
      push(0, 0, 0, width, t, v)
      push(D.x, D.y, D.z, 0, t, v)
    }
  }
  // Tapered vibrissae curve out of each whisker pad.
  for (const s of [-1, 1])
    for (let j = 0; j < 12; j++) {
      const base = (j % 4) * 0.058
      const y0 = 6.57 + Math.floor(j / 4) * 0.095
      const endX = 2.38 + rng() * 1.32,
        endY = (rng() - 0.39) * 1.78
      const bend = 0.2 + 0.4 * rng(),
        width = 0.0051 + 0.006 * rng()
      function knot(t, w) {
        pos.push(
          s * (0.37 + base + endX * t),
          y0 + endY * t - bend * t * t + 0.35 * t,
          5.942 - base * 0.49 + (0.18 + j * 0.041) * t - 1.35 * t * t,
        )
        normal.push(0, 0.12, 1)
        uv.push(0.5, 0.5)
        coat.push(3, 255, 0.71 - 0.21 * t)
        groom.push(0, 0, 0, w * width * (1 - 0.95 * t))
      }
      for (let k = 0; k < 9; k++) {
        const a = k / 9,
          b = (k + 1) / 9
        knot(a, -1)
        knot(a, 1)
        knot(b, 1)
        knot(a, -1)
        knot(b, 1)
        knot(b, -1)
      }
    }
  const g = new T.BufferGeometry()
  for (const [id, data, itemSize] of [
    ['position', pos, 3],
    ['normal', normal, 3],
    ['uv', uv, 2],
    ['coat', coat, 3],
    ['groom', groom, 4],
  ])
    g.setAttribute(id, new T.Float32BufferAttribute(data, itemSize))
  return g
}

const vertex = `
attribute vec3 coat;
attribute vec4 groom;
uniform float time,turn,air,running,breed,blink;
uniform float carried;
uniform int piece;
varying vec3 rest,N,wp,part;
varying vec2 tex;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main() {
  vec3 q=position,n=normal;
  tex=uv;rest=q;part=coat;
  float longHair=breed==7.?1.:(breed==1.||breed==11.?.36:0.);
  float plush=breed==1.?1.:(breed==2.||breed==8.?-.5:0.);
  float side=sign(q.x);
  float t=time;
  float wave=t*22.24248;
  float y=q.y,z=q.z;
  float face=smoothstep(.71,2.85,z)*smoothstep(4.87,6.08,y);
  if(coat.x==3.)face=1.;
  float eye=1.-smoothstep(.31,.58,length(vec2(abs(q.x)-.736,q.y-7.511)));
  eye*=smoothstep(4.94,5.14,q.z);
  float ear=smoothstep(8.15,9.94,y)*smoothstep(.73,1.65,abs(q.x))*face;
  float tail=(1.-smoothstep(-4.07,-3.27,z))*smoothstep(6.92,8.65,y);
  vec3 p=q+groom.xyz*(1.+longHair);
  if(coat.x==2.)p.x+=groom.w*(.34+abs(n.z));
  if(coat.x==2.)p.y+=groom.w*(.58-abs(n.y));
  if(coat.x==3.)p.y+=groom.w;
  if(piece==0) {
    p.x*=mix(.819,1.075-.147*smoothstep(.92,2.34,abs(q.x)),face)*(1.+plush*.067);
    p.z+=face*.035;
    p.y-=face*.052;
    p.y+=ear*(.52-plush*.45+.06*sin(t*4.+side*3.1));
    p.z-=ear*(.23+running*.81+.292*pow(max(cos(t*2.49+side*2.65),0.),19.));
    p.x-=side*ear*.18;
    p.y-=eye*blink*(p.y-7.51)*.931;
    if(coat.x==1.)p.z-=blink*.41;
    float center=1.-smoothstep(.68,2.1,abs(z+.57));
    float breath=.045*sin(t*3.19);
    p.x*=1.+(breath*.54+.061*longHair)*(1.-face);
    p.y+=breath*smoothstep(.25,5.2,y);
    vec3 head=vec3(0.,7.32,3.5);
    vec3 h=p-head;
    float pitch=face*mix(-.165+.053*sin(2.12*t)+air*.326,.164+.052*sin(wave*2.),running);
    float yaw=face*mix(-.072+.184*sin(t*.956),-.14*turn,running);
    float roll=face*mix(.075*sin(t*1.91),.045*turn,running);
    h.yz=rot(pitch)*h.yz;h.xz=rot(yaw)*h.xz;h.xy=rot(roll)*h.xy;
    n.yz=rot(pitch)*n.yz;n.xz=rot(yaw)*n.xz;n.xy=rot(roll)*n.xy;
    p=h+head;
    float front=smoothstep(-1.11,.63,z);
    float phase=wave+(1.-front)*2.98+side*.58;
    float gait=sin(phase);
    float bend=cos(phase);
    float foot=1.-smoothstep(1.6,4.94,y);
    float joint=1.-smoothstep(.98,2.8,y);
    float ground=1.-smoothstep(.1,1.68,y);
    p.y+=running*(foot*(.116+1.64*max(0.,bend))+(1.-foot)*(.21*sin(2.*wave-.8)+.33*center*cos(wave)-.46));
    p.z+=running*(foot*gait*2.64-joint*.6*max(0.,bend)+ground*.34*bend);
    p.z+=air*foot*(front*.84-.54+.39*sin(3.8*t+side));
    p.x+=side*(air*.42+running*max(0.,bend)*.15)*foot;
    p.x*=1.-foot*.095;
    float idle=1.-max(running,air);
    float ask=pow(max(0.,cos(t*1.08+.771)),7.);
    p.z+=idle*foot*side*.365;
    p.y+=idle*foot*front*max(0.,side)*ask*.79;
    p.z+=idle*foot*front*max(0.,side)*ask*.588;
    p.y+=carried*foot*(.64+.17*sin(4.2*t+side));
    p.z+=carried*foot*(front*.79-.33+.13*cos(4.*t+side));
    p.x+=carried*foot*side*.14;
    p.x+=idle*face*.123*sin(t*.79);
    n.yz=rot(running*foot*gait*-.52)*n.yz;
    float swish=1.24*sin(t*1.39+.402*y);
    p.x+=tail*mix(swish+.93,1.028*sin(wave*.39-.33*y),running);
    p.z+=tail*mix(.32*cos(t*1.58+.54*y),-1.23*(y-6.88),running);
    p.y-=tail*(.80+running*.42+air*1.82+carried*2.39);
    p.y=max(.0,p.y+.065);
    p*=.041;
  } else if(piece==1) {
    // The view over the snout, with the same hair, nose leather and whiskers.
    if(z<3.3||y<5.11||y>8.21) {gl_Position=vec4(0.,-8.,1.,1.);return;}
    if(coat.x==3.)p.y+=groom.w*.2;
    p=vec3(-p.x,p.z-6.04,p.y-6.84);
    if(coat.x<2.91) {
      p.y-=smoothstep(7.07,7.64,y)*.976;
      // Curve the cheeks down out of view before reaching the eyelids.
      p.y-=smoothstep(.127,.832,abs(q.x))*.363;
      p.y-=smoothstep(7.056,7.37,y)*.96;
      p.x*=1.+smoothstep(.07,.714,abs(q.x))*.27;
    }
    n=vec3(-n.x,n.z,n.y);
    p.yz=rot(.054)*p.yz;n.yz=rot(.054)*n.yz;
    if(coat.x==3.)p.y+=groom.w+.156*abs(q.x);
    p*=.235;
  } else {
    if(z<.09||y>3.73||sign(q.x)!=(piece==2?-1.:1.)) {gl_Position=vec4(0.,-8.,1.,1.);return;}
    p=vec3(-(p.x-side*1.75),p.z-2.76,p.y-1.14)*.092;
    n=vec3(-n.x,n.z,n.y);
    p.yz=rot(.61)*p.yz;n.yz=rot(.61)*n.yz;
  }
  wp=(modelMatrix*vec4(p,1.)).xyz;
  N=mat3(modelMatrix)*n;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`

const fragment = `
uniform sampler2D skin,fibres,portraits;
uniform vec3 eyeUV;
uniform float breed,air,blink,warm;
uniform vec3 iris;
uniform int piece;
varying vec3 rest,N,wp,part;
varying vec2 tex;
float noise(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1061,.11369,.13787));q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
// Project breed-specific reference albedo in bind space only. The eyes,
// ears, cheeks, nose and fur remain separate, lit three-dimensional surfaces.
vec3 facialColour(vec3 q,out float weight) {
  float dy=q.y-7.511;
  float v=eyeUV.z-dy*mix(.286,.187,smoothstep(.13,1.847,dy));
  if(dy<-.61)v-=.148*max(0.,-dy-.61);
  float x=abs(q.x);
  float u=mix(eyeUV.x,eyeUV.y,.5+.5*q.x/.736);

  weight=smoothstep(3.75,4.97,q.z)*(1.-smoothstep(1.237,2.044,x));
  weight*=smoothstep(.054,.196,v)*(1.-smoothstep(.848,.984,v));
  weight*=1.-smoothstep(.34,.45,abs(u-.50));
  vec2 cell=vec2(mod(breed,4.),floor(breed*.25));
  vec2 uv=(cell+clamp(vec2(u,v),.018,.982))/vec2(4.,3.);
  return texture2D(portraits,uv,-.73).rgb;
}
vec3 hairColour(vec3 q,vec3 albedo,float detail,float grain){
  float l=dot(albedo,vec3(.28,.59,.13));
  float edge=(detail-.51)*.233+grain*.058;
  float x=abs(q.x),y=q.y,z=q.z;
  float h=smoothstep(4.82,6.27,y)*smoothstep(.9,3.6,z);
  float dotEye=length(vec2(x-.737,y-7.51));
  float bib=smoothstep(1.46,1.59,z*.32-y*.029-.67*x+edge+.833);
  float muzzle=1.-smoothstep(.74,1.03,length(vec2(x*.94,(y-6.29)*1.38))+edge);
  muzzle*=smoothstep(4.94,5.41,z);
  float chin=max(max(muzzle,bib*(1.-smoothstep(6.08,7.27,y))),1.-smoothstep(.79,1.04,y+edge));
  vec3 white=vec3(.951,.927,.892)*(.95+detail*.082);
  vec3 amber=vec3(.88,.489,.183);
  vec3 grey=vec3(.456,.496,.548);
  vec3 coal=vec3(.171,.162,.176);
  vec3 c=albedo*vec3(.976,1.002,1.06);
  float scale=1.;
  int id=int(breed);
  float tiger=smoothstep(.24,.75,l);
  float point=max(max(smoothstep(2.71,5.26,-z),1.-smoothstep(.51,2.16,y)),
       max(smoothstep(8.37,9.58,y)*smoothstep(.72,1.73,x),1.-smoothstep(.48,1.87,length(vec3(x,(y-7.)*1.13,(z-5.62)*.82))+edge)));
  if(id==0) {
    c=mix(vec3(.65,.258,.104),vec3(1.097,.824,.543),tiger);
    c=mix(c,white,max(chin,smoothstep(.71,.84,l)));
  }else if(id==1) {
    c=grey*1.05;scale=.35;
  }else if(id==2||id==7) {
    if(id==7)point*=1.-max(chin,1.-smoothstep(.29,.42,x+(y-7.7)*.53+edge+2.*(1.-h)));
    c=mix(id==2?vec3(.90,.793,.669):white,vec3(.237,.165,.148),point);
    scale=.39;
  }else if(id==3||id==10) {
    float a=sin(q.x*1.42+z*.86-y*.41)+.67*cos(y*1.36+z*1.72)+.33*sin(q.x*3.6-z);
    float b=cos(q.x*1.24-y*1.04-z*.3)+sin(y*.8+q.x*1.7+z*1.51);
    if(id==3) {
      c=mix(amber,coal,smoothstep(-.33,.14,a+edge));
      float blaze=1.-smoothstep(.21,.71,x+.24*(y-7.54)+edge-.12*sin(y*2.4)+2.*(1.-h));
      c=mix(c,white,max(max(blaze,chin),1.-smoothstep(-.56,-.14,b+edge)));
    } else c=mix(grey,vec3(.938,.733,.52),smoothstep(.38,.57,a+.45*b+edge));
    scale=.438;
  }else if(id==4)c=mix(vec3(.123,.136,.158),vec3(1.06,1.089,1.104),smoothstep(.248,.822,l));
  else if(id==5) {
    float v=1.-smoothstep(.52,.625,x+.42*(y-6.87)+.062*q.x+.31*(5.78-z)+edge);
    c=mix(coal,white,max(max(chin,v),bib));scale=.533;
  }else if(id==6){c=white;scale=.25;}
  else if(id==8) {
    vec2 t=vec2(z*1.37+.53*y+x*1.24,y*1.41+x*.975+.56*sin(z*1.07));
    vec2 cell=floor(t);
    float spot=length(fract(t)-.5+vec2(noise(cell)-.5,noise(cell+1.)-.5)*.39)+edge*.26;
    float ring=(.63+.37*smoothstep(.035,.21,spot))*(1.-smoothstep(.139,.467,spot));
    ring*=.76*smoothstep(.39,1.66,x)*smoothstep(1.1,2.67,y);
    c=mix(vec3(.87,.528,.254),vec3(.133,.064,.041),ring*(1.-h));
    c*=.52+.73*tiger;c=mix(c,white,muzzle*.73);
  }else if(id==9){c=coal*.836;scale=.46;}
  else if(id==11) {
    c=mix(vec3(.746,.46,.183),vec3(1.075,.864,.614),tiger);
    c=mix(c,white,max(chin,smoothstep(.66,.836,l)));scale=.57;
  }
  float rims=(1.-smoothstep(.337,.46,dotEye))*smoothstep(4.77,5.09,z);
  float nose=1.-smoothstep(.87,1.08,length(vec3(x*4.1,(y-6.982)*6.7,(z-6.066)*8.)));
  float inside=smoothstep(8.26,9.29,y)*smoothstep(1.06,1.85,x)*smoothstep(3.49,4.34,z);
  c*=mix(1.,clamp(.55+l*.809,.34,1.33),scale);
  c=mix(c,albedo*vec3(1.277,.95,.922),inside*.79);
  c*=clamp(.94+detail*.133,.62,1.31);
  c=mix(c,vec3(.081,.053,.047)*(.7+l),rims*.93);
  c=mix(c,(id==2||id==9)?vec3(.237,.153,.144):vec3(.836,.472,.449),nose*.79);
  if(y>6.12&&y<7.1&&z>5.1&&l<.28)c*=.46+.56*l;
  return c;
}
void main() {
  if(piece==1&&part.x<2.95&&(rest.z<4.71||rest.y<5.99||rest.y>7.63||part.x==1.))discard;
  if(piece>1&&(rest.z<.33||rest.y>2.04||sign(rest.x)!=(piece==2?-1.:1.)))discard;
  vec3 v=normalize(cameraPosition-wp);
  vec3 n=normalize(N);
  float f=clamp(dot(n,v),0.,1.);
  vec3 c;
  float mask;
  vec3 faceColour=facialColour(rest,mask);
  if(part.x>.5&&part.x<1.5) {
    vec3 e=normalize(rest-vec3(sign(rest.x)*.736,7.512,5.134));
    vec2 p=e.xy;
    float r=length(p);
    float pupil=smoothstep(.492,.588,length(p*vec2(1.19,1.)));
    vec3 ring=(breed==6.&&rest.x>0.)?vec3(.842,.62,.221):iris;
    c=mix(faceColour,ring,.093*pupil);
    float glint=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.68,.82,.63)))),83.);
    float glow=exp(-60.*dot(p-vec2(-.213,.253),p-vec2(-.213,.253)));
    c+=vec3(.82,.93,1.)*(glint+.375*glow+.08*smoothstep(.12,.32,p.y));
    c*=1.-.79*blink;
  } else if(part.x>2.9)c=vec3(.743,.714,.671);
  else {
    vec3 albedo=texture2D(skin,tex,-.91).rgb;
    vec3 grain=texture2D(fibres,tex).rgb*2.-1.;
    float detail=(albedo.g-texture2D(skin,tex,2.4).g)*4.63+.5;
    c=hairColour(rest,albedo,detail,grain.r);
    // During a blink the eyelids replace the cornea, retaining the fur tint.
    float lid=1.-smoothstep(.334,.518,length(vec2(abs(rest.x)-.736,rest.y-7.511)));
    c=mix(c,faceColour*vec3(1.061,1.044,1.029),mask*(1.-lid*blink));
    n=normalize(n+.47*grain.xxy*vec3(1.,-.37,1.));
    float key=dot(n,normalize(vec3(-.49,.71,.59)));
    float side=dot(n,normalize(vec3(.78,.38,-.55)));
    float rim=pow(1.-f,2.78);
    float occlusion=.46+.54*(part.y/255.);
    vec3 lighting=vec3(.522,.589,.692)+.156*n.y+vec3(.634,.462,.329)*max(0.,key);
    lighting+=vec3(.46,.65,.83)*max(side,0.);
    c*=lighting*occlusion;
    c+=rim*(vec3(.17,.225,.253)+max(side,0.)*vec3(.57,.619,.68));
    c+=vec3(.33,.24,.174)*pow(max(0.,dot(n,normalize(vec3(-.96,.47,-.62)))),3.);
    c*=.535+.465*smoothstep(-.07,.86,rest.y);
    if(part.x>1.5)c*=.78+.41*part.z;
    if(piece==1) {
      float tip=1.-smoothstep(.863,1.067,length(vec3(rest.x*5.1,(rest.y-7.)*6.4,(rest.z-6.087)*10.)));
      vec3 leather=(breed==9.||breed==2.||breed==1.)?vec3(.215,.145,.152):vec3(.944,.511,.422);
      c=mix(c,leather*(.838+.245*detail)+vec3(.291,.242,.21)*pow(max(0.,dot(n,normalize(vec3(.22,.63,.73)))),26.),tip);
      c*=.635+.256*smoothstep(5.39,6.04,rest.z);
    }
    c+=vec3(1.,.73,.415)*air*(rim*.416+.12);
  }
  c=mix(c,c*vec3(1.129,1.01,.882)+vec3(.074,.026,.009)*max(0.,dot(n,vec3(-.6,.39,.66))),warm);
  gl_FragColor=vec4(c,1.);
}
`

// The orthographic layers only use the nose and forepaws. Indexing a subset
// of the original vertex buffers preserves the exact markings after a cut and
// avoids submitting a full kitten three extra times per frame.
function closeUp(geometry, piece) {
  const g = new T.BufferGeometry()
  for (const [name, attr] of Object.entries(geometry.attributes)) g.setAttribute(name, attr)
  const { position: p, coat } = g.attributes
  const src = geometry.index?.array
  const triangles = []
  function visible(i) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (piece === 1) return coat.getX(i) === 3 || (y >= 5.99 && y <= 7.63 && z >= 4.71)
    return z >= 0.33 && y <= 2.04 && (piece === 2 ? x < 0 : x > 0)
  }
  const length = src?.length || p.count
  for (let k = 0; k < length; k += 3) {
    const a = src ? src[k] : k,
      b = src ? src[k + 1] : k + 1,
      c = src ? src[k + 2] : k + 2
    if (visible(a) || visible(b) || visible(c)) triangles.push(a, b, c)
  }
  g.setIndex(triangles)
  return g
}

export function createAnimal(maps) {
  const body = model(),
    hair = undercoat(body)
  const common = {
    eyeUV: uniform(V()),
    portraits: uniform(maps.portraits),
    skin: uniform(maps.pelt),
    fibres: uniform(maps.fibre),
    breed: uniform(0),
    blink: uniform(0),
    time: uniform(0),
    turn: uniform(0),
    running: uniform(0),
    air: uniform(0),
    iris: uniform(V()),
    carried: uniform(0),
    warm: uniform(0),
  }
  function layer(parent, piece = 0) {
    const group = new T.Group()
    parent.add(group)
    const material = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
      uniforms: { ...common, piece: uniform(piece) },
    })
    for (const g of piece > 1 ? [body] : [body, hair]) {
      const o = new T.Mesh(piece ? closeUp(g, piece) : g, material)
      o.frustumCulled = false
      group.add(o)
    }
    return group
  }
  return { layer, common }
}
