import * as T from 'three'
import { consolidate } from './codevember/geometry'

// Local positions stay continuous over the seam and both poles. Body axes rotate
// independently of the brass carriers. All output here is in display space.
const noise = `
float hash3(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float grain(vec3 x){
  vec3 i=floor(x),u=fract(x);u=u*u*(3.-2.*u);
  vec3 a=vec3(1,0,0),b=a.yxz,c=a.yzx;
  return mix(mix(mix(hash3(i),hash3(i+a),u.x),mix(hash3(i+b),hash3(i+b+a),u.x),u.y),
             mix(mix(hash3(i+c),hash3(i+c+a),u.x),mix(hash3(i+c+b),hash3(i+1.),u.x),u.y),u.z);
}
float detail(vec3 p){
  return .52*grain(p)+.27*grain(2.12*p.yzx+11.)+.14*grain(4.38*p.xzy)+.07*grain(8.71*p);
}
`
function body(index, now) {
  return new T.ShaderMaterial({
    uniforms: { now, index: { value: index }, source: { value: new T.Vector3() }, selected: { value: 0 } },
    vertexShader: `varying vec3 axis,n,v;
    void main(){
      n=normalMatrix*normal;axis=position;
      vec4 pos=modelViewMatrix*vec4(position,1.);
      v=-pos.xyz;gl_Position=projectionMatrix*pos;
    }`,
    fragmentShader:
      noise +
      `
    varying vec3 axis,n,v;
    uniform vec3 source;
    uniform float index,now,selected;
    void main(){
      vec3 N=normalize(n),V=normalize(v),p=normalize(axis);
      float mu=max(0.,dot(N,V));
      float edge=1.-mu;
      float t=now*.055;
      float f=detail(p*4.2+index*13.);
      if(index<-.5){
        float cell=detail(p*10.+vec3(0.,t*3.,t)+2.*f);
        float ash=detail(25.*p+vec3(cell*3.,t,0.));
        float fil=pow(1.-abs(2.*cell-1.),3.);
        vec3 col=mix(vec3(.86,.15,.012),vec3(1.23,.82,.18),smoothstep(.25,.72,cell*.62+ash*.38));
        col+=vec3(1.,.87,.5)*(.3*fil+.45*smoothstep(.45,.78,f));
        col*=1.-.36*edge;
        col+=vec3(1.,.7,.3)*pow(edge,3.);
        gl_FragColor=vec4(col,1.);return;
      }
      vec3 L=normalize(source+vec3(.1,.28,.53));
      float s=dot(N,L),day=smoothstep(-.24,.48,s);
      float lat=p.y;
      float haze=detail(p*7.+vec3(t,.3*t,1.)+.7*f);
      float shine=.06;
      vec3 albedo,air,lights=vec3(0.);
      if(index<.5){
        float crater=abs(f-.51);
        albedo=vec3(.82,.67,.54)*(.58+.65*haze+.16*exp(-55.*crater)-.25*smoothstep(.56,.61,f));
        air=vec3(.8,.42,.24);
      }else if(index<1.5){
        float land=smoothstep(.49,.54,f);
        float cloud=smoothstep(.52,.73,haze);
        vec3 sea=mix(vec3(.05,.22,.57),vec3(.12,.94,1.),smoothstep(.24,.53,f));
        albedo=mix(sea,mix(vec3(.04,.48,.33),vec3(.77,.89,.42),haze),land);
        albedo=mix(albedo,vec3(.94,1.,1.),max(cloud,smoothstep(.69,.93,abs(lat)+.21*(f-.5))));
        air=vec3(.18,.87,1.);shine=.55-.39*land;
        lights=vec3(1.,.64,.2)*land*(1.-day)*smoothstep(.72,.94,grain(p*23.));
      }else if(index<2.5){
        float cut=abs(lat+.28*p.x+.46*(haze-.52));
        albedo=mix(vec3(.47,.06,.14),vec3(1.,.54,.42),smoothstep(.23,.68,f+.31*(haze-.5)));
        albedo*=.64+.48*smoothstep(.0,.09,cut);
        albedo=mix(albedo,vec3(1.,.83,.79),smoothstep(.72,.98,abs(lat)+.16*f));
        air=vec3(1.,.26,.58);
      }else {
        float a=lat+.098*(haze-.5)+.032*(f-.5);
        float zone=.46+.31*sin(a*18.)+.14*cos(a*49.)+.11*cos(a*89.+f*4.);
        if(index<3.5){
          albedo=mix(vec3(.63,.21,.09),vec3(1.,.87,.59),smoothstep(.1,.79,zone));
          float eye=length((p-vec3(.23,-.24,.93))*vec3(.58,1.2,.52));
          albedo=mix(albedo,vec3(.92,.22,.07),1.-smoothstep(.08,.17,eye));
          air=vec3(1.,.61,.22);
        }else{
          albedo=mix(vec3(.15,.49,.43),vec3(1.,.98,.65),zone);
          albedo*=1.-.39*smoothstep(.23,.26,lat)*(1.-smoothstep(.26,.41,lat));
          air=vec3(.41,1.,.74);
        }
      }
      float spec=pow(max(0.,dot(N,normalize(V+L))),40.);
      vec3 col=albedo*(vec3(.15,.18,.26)+day*(.49+.53*max(s,0.)))+lights;
      col+=vec3(1.,.91,.75)*spec*shine;
      col+=air*(.67*pow(edge,2.15)+.055+.105*selected);
      col+=vec3(.5,.72,1.)*pow(edge,6.)*.6;
      gl_FragColor=vec4(col,1.);
    }`,
  })
}
export function skyBodies() {
  const now = { value: 0 }
  const belt = new T.ShaderMaterial({
    vertexShader: `varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader: `varying vec3 q;void main(){
      float r=(length(q.xz)-.54)*5.;
      float groove=.48+.26*cos(18.*r)+.09*cos(96.*r)+.12*sin(51.*r);
      float shadow=1.-.66*smoothstep(.16,.5,q.x)*(1.-smoothstep(.26,.47,abs(q.z)));
      vec3 band=mix(vec3(.48,.34,.25),vec3(1.18,1.03,.74),groove)*shadow;
      if(abs(r-.66)<.047)discard;
      gl_FragColor=vec4(band,1.);
    }`,
  })
  return { now, belt, sun: body(-1, now), planets: Array.from({ length: 5 }, (_, i) => body(i, now)) }
}

export function clockMetal(color, metalness = 0.68, roughness = 0.28) {
  const m = new T.MeshStandardMaterial({ color, metalness, roughness })
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 R=reflect(-normalize(vViewPosition),normal);
      float strip=smoothstep(.82,.995,abs(dot(R,normalize(vec3(1.,.7,-.27)))));
      float gloss=.21+.41*smoothstep(-.62,.43,R.y)+.82*strip
                  +1.3*exp(-abs(R.y+.31)*14.)+.34*sin(7.*R.y);
      outgoingLight+=diffuseColor.rgb*max(.01,gloss)*metalness*.81;
      outgoingLight+=vec3(.23,.47,.78)*pow(max(0.,R.z),6.)*.39;
      #include <opaque_fragment>`,
    )
  }
  return m
}
function corona(parent, now) {
  const surface = new T.ShaderMaterial({
    uniforms: { now },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `varying vec2 q;
    void main(){
      q=position.xy;
      vec4 mid=modelViewMatrix*vec4(0,0,0,1);
      mid.xy+=position.xy*length(modelMatrix[0].xyz);
      gl_Position=projectionMatrix*mid;
    }`,
    fragmentShader:
      noise +
      `uniform float now;varying vec2 q;
    void main(){
      float r=length(q)/.72;
      if(r<.98||r>2.6)discard;
      vec2 a=q/length(q);
      float d=max(0.,r-1.);
      float f=detail(vec3(a*14.+.4*d,d*2.-now*.35));
      float jet=pow(f,3.)*exp(-d*4.);
      float arc=abs(length(q-vec2(.46,.48))-.28+.084*(f-.5));
      vec3 c=vec3(1.,.46,.06)*(exp(-d*13.)+jet*2.7+exp(-arc*81.)*.72);
      gl_FragColor=vec4(c,1.);
    }`,
  })
  const flame = new T.Mesh(new T.PlaneGeometry(3.8, 3.8), surface)
  parent.add(flame)
}

function enamel() {
  // Radial engraving and inlaid stars, in the plane of the actual dial.
  return new T.ShaderMaterial({
    vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;
    float line(float x,float w){return 1.-smoothstep(w,w+.017,abs(x));}
    void main(){
      float r=length(p),a=atan(p.y,p.x);
      float pin=sin(a*6.),minute=sin(a*60.)*.048;
      float edge=max(line(r-2.39,.005),line(r-2.14,.006));
      edge=max(edge,max(line(r-1.86,.008),line(r-2.10,.002)));
      edge=max(edge,line(minute,.004)*step(2.24,r)*step(r,2.38));
      edge=max(edge,line(sin(a*12.)*.27,.009)*step(2.16,r)*step(r,2.39));
      float star=max(abs(pin)*.54+abs(r-1.98),.0);
      edge=max(edge,1.-smoothstep(.07,.092,star));
      edge=max(edge,line(r-(1.75-.39*abs(pin)),.006));
      edge=max(edge,line(r-1.23,.004));
      vec3 stone=mix(vec3(.025,.095,.135),vec3(.09,.34,.35),smoothstep(.64,2.6,r));
      stone*=.85+.15*cos(24.*a)+.08*sin(183.*r);
      vec3 gold=mix(vec3(.73,.42,.18),vec3(1.,.92,.56),.5+.5*sin(a*3.+r));
      gl_FragColor=vec4(mix(stone,gold,edge),1.);
    }`,
  })
}

function gear(parent, metal, r, teeth, bore, x, z) {
  const g = new T.Group()
  const wheel = (a, b, y, h) => {
    const m = new T.Mesh(new T.TorusGeometry(a, b, 6, 80), metal)
    m.position.y = y
    m.scale.z = h
    m.rotation.x = -Math.PI / 2
    g.add(m)
  }
  wheel(bore + 0.04, 0.039, 0, 1.15)
  wheel(r - 0.078, 0.061, 0, 0.81)
  wheel(r - 0.124, 0.011, 0.031, 1)
  const spoke = (angle, mid, w, l, y) => {
    const m = new T.Mesh(new T.BoxGeometry(w, 0.069, l), metal)
    m.rotation.y = angle
    m.position.set(mid * Math.sin(angle), y, mid * Math.cos(angle))
    g.add(m)
  }
  for (let i = 0; i < teeth; i++) spoke((2 * Math.PI * i) / teeth, r - 0.01, 0.077, 0.108, 0)
  for (let i = 0; i < 6; i++) spoke((Math.PI * i) / 3, (r + bore - 0.06) * 0.5, 0.055, r - bore - 0.12, 0)
  if (bore < 0.5) {
    const cap = new T.Mesh(new T.CylinderGeometry(0.109, 0.109, 0.19, 24), metal)
    cap.position.y = 0.009
    g.add(cap)
    spoke(0, 0, 0.021, 0.145, 0.078)
  }
  consolidate(g)
  g.position.set(x, 1.159, z)
  parent.add(g)
  return g
}

export function assemble(kit, parts) {
  corona(kit.sunGroup, parts.now)
  const dial = new T.Mesh(new T.RingGeometry(0.674, 2.49, 144), enamel())
  dial.rotation.x = -Math.PI / 2
  dial.position.y = 1.066
  kit.group.add(dial)
  const central = gear(kit.group, parts.brass, 1.05, 36, 0.7, 0, 0)
  const idlers = [-1, 1].map((sign) => gear(kit.group, parts.pole, 0.525, 18, 0.096, 1.575 * sign, 0))
  const sunPosition = new T.Vector3()
  return (t, index, angle, camera) => {
    parts.now.value = t
    central.rotation.y = angle * 0.5
    idlers.forEach((g) => (g.rotation.y = -angle))
    kit.sunGroup.getWorldPosition(sunPosition)
    kit.sunGroup.children[0].rotation.y = 0.1 * t
    kit.planets.forEach(({ globe, body }, i) => {
      body.rotation.y += t * (0.13 + i * 0.012)
      const m = parts.planets[i].uniforms
      m.selected.value = i === index ? 1 : 0
      globe.getWorldPosition(m.source.value)
      m.source.value.sub(sunPosition).negate().transformDirection(camera.matrixWorldInverse)
    })
  }
}
