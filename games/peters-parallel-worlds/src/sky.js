import * as T from 'three'
import { clamp, smooth, orb } from './journey'

// A single optical surface. Adjacent chapters share the exact endpoint of each
// function, including the dimensions of the lens and all distortion phases.
export function sky(textures) {
  const uniforms = {}
  const put = (key, value) => (uniforms[key] = { value })
  for (const [k, v] of Object.entries(textures)) put(k, v)
  for (const k of [
    'now',
    'ratio',
    'travel',
    'trees',
    'era',
    'dive',
    'sanctum',
    'glass',
    'home',
    'power',
    'surf',
    'flare',
    'ripple',
    'voidSize',
  ])
    put(k, 0)
  for (const k of ['finger', 'pilot', 'lens']) put(k, new T.Vector2())
  put('hue', new T.Vector3())
  put('turn', new T.Matrix3())
  put('fov', new T.Vector2())
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    uniform float now,ratio,travel,trees,era,dive,sanctum,glass,home,power,surf,flare,ripple,voidSize;
    uniform sampler2D summer,canopy,grove,temple,range,day;
    uniform vec2 finger,pilot,lens,fov;
    uniform mat3 turn;
    uniform vec3 hue;
    varying vec2 v;
    float hash(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    float cloud(vec2 p){
      float f=0.;mat2 C=mat2(1.61,-1.26,1.26,1.61);
      f+=.51*noise(p);p=C*p;
      f+=.26*noise(p);p=C*p;
      f+=.13*noise(p);p=C*p;
      return f+.075*noise(p);
    }
    float glow(float x,float a){return exp(-abs(x)*a);}
    float band(vec2 p,float scale){
      vec2 u=p*scale;
      float s=hash(floor(u));
      return smoothstep(.973,1.,s)*glow(length(fract(u)-.5),24.)*(.71+.29*sin(s*5400.+now*1.53));
    }
    vec3 heaven(vec2 p){
      float t=now*.022;
      float k=cloud(p*3.+t);
      float g=cloud(p*7.+vec2(k*1.8,-t)+k);
      float dust=glow(p.y-.35*p.x-.34*g+.15,5.);
      vec3 col=mix(vec3(.012,.026,.076),vec3(.102,.14,.29),k);
      col+=dust*pow(g+.11,2.)*mix(vec3(.17,.74,.9),vec3(1.32,.41,.12),smoothstep(-.29,.32,p.x));
      col+=vec3(1.,.75,.43)*pow(g,4.)*dust*.72;
      col+=(band(p,120.)+band(p+t*.013,67.)+band(p,37.))*1.95;
      col+=vec3(1.,.63,.24)*.08/(.075+length(p));
      return col;
    }
    vec2 warp(vec2 uv,float t){
      return vec2(sin(uv.y*46.+t*.88)+sin(uv.x*32.+t*1.14),cos(uv.x*36.+uv.y*17.+t)+sin(uv.y*39.-t));
    }
    void main(){
      vec2 size=vec2(ratio,1.),fr=vec2(min(1.,ratio*.75),min(1.,1.33333/ratio));
      vec2 p=(v-.5)*size;
      vec2 pick=(v-finger)*size;
      float t=now;
      float pulse=(1.-ripple)*.36;
      float ring=glow(length(pick)-pulse,70.)*ripple;
      vec2 offset=(pilot-.5)*.058;
      vec2 uv=.5+(v-.5)*fr*(.85-.024*sin(t*.48))+offset;
      uv-=pick*ring*.082;
      float alpha=1.;
      vec3 col=vec3(0.);
      if(dive<1.){
        // The depth front follows chronology.ts (Tokyo Platform).
        vec2 water=.5+(uv-.5)*(.98-.54*dive)+vec2(.03,-.03-dive*.15);
        float Z=textureLod(range,water,5.75).r;
        float nearField=.17*exp(-.0936/max(Z,.0001))+.78*(1.-v.y);
        float terrain=cloud(water*7.+t*.04);
        float waves=(1.-smoothstep(.28,.57,water.y))*(1.-smoothstep(.57,.63,abs(water.x-.5)));
        float x=mix(-.27,1.27,era)-(.73*nearField+.19*length(p)+.32*terrain-.08);
        float light=glow(x,15.)+.84*glow(x,64.);
        alpha=smoothstep(-.168,.168,x);
        alpha=max(alpha,smoothstep(.79,1.,era));
        vec2 tc=water+warp(water*vec2(1.,3.),t)*.0033*waves+(water-.5)*light*.013;
        col=texture2D(summer,tc).rgb+vec3(1.,.69,.29)*glow(x-.027,46.)*.82;
        col+=vec3(1.,.81,.36)*(.57*light+.21*ring);
        // Rings of reflection spread along the plane of the flooded station.
        vec2 drop=(v-vec2(.57,.29))*size;
        drop.y*=3.4; drop+=warp(tc*1.75,t)*.008;
        float pool=length(drop)/min(1.,ratio);
        float curl=sin(64.*pool-4.8*t+terrain*4.);
        float wake=glow(pool-.105-dive*.86,60.)+glow(pool-.16-dive*.91,75.);
        col+=vec3(.71,1.,.96)*wake*smoothstep(.0,.18,dive);
        float crest=pow(.5+.5*curl,9.)*glow(pool-.25,4.);
        col+=vec3(.66,.97,1.)*waves*.22*pow(max(0.,sin(5.5*tc.x+13.*terrain+t*.62)),8.);
        col+=smoothstep(.66,1.,era)*waves*vec3(.76,.92,.72)*(crest*.45+.19*glow(pool-.147,44.));
        col+=vec3(.88,.86,.51)*smoothstep(.73,1.,era)*glow(pool-.192,75.)*.58;
      }
      if(dive>0.&&glass<1.){
        vec2 w=warp(uv,t);
        vec2 centre=(v-lens)*size/min(1.,ratio);
        float dist=length(centre);
        float r=.164+glass*glass*1.45;
        float f=clamp(dist/r,0.,1.);
        float z=sqrt(1.-f*f);
        vec2 refracted=z*centre*min(1.,ratio)/size*fr;
        vec2 sea=uv+w*.0021;
        vec3 green=vec3(0.);
        if(sanctum<1.){
          vec2 forest=sea+(uv-.5)*(.094*cos(travel*.77)-.43*sanctum);
          green=mix(texture2D(canopy,forest).rgb,texture2D(grove,forest).rgb,trees);
          green*=vec3(.97,1.05,1.05);
        }
        vec3 blue=vec3(0.);
        if(sanctum>0.){
          vec2 a=sea-.04*offset;
          vec2 b=a-refracted*1.87;
          blue=texture2D(temple,a).rgb;
          vec3 split=vec3(texture2D(temple,b-.044*refracted).r,texture2D(temple,b).g,texture2D(temple,b+.051*refracted).b);
          float detail=pow(1.-z,3.);
          vec3 light=normalize(vec3(centre/r,z));
          float spot=pow(max(0.,dot(light,normalize(vec3(-.38,.71,.64)))),55.);
          // A miniature orrery seen through a thick, dispersive glass shell.
          vec3 marble=split*vec3(.47,.67,.86);
          if(dist<r){
            vec2 cp=centre/r*(1.29-.29*z);
            vec3 obsidian=vec3(.022,.042,.16)+vec3(.04,.21,.38)*(.5+.5*cp.y);
            float haze=cloud(cp*2.4+w*.036+t*.05);
            obsidian+=hue*.42*haze*haze+band(cp,16.);
            float a=t*.16+.48;
            mat2 tilt=mat2(cos(a),-sin(a),sin(a),cos(a));
            vec2 orbit=tilt*cp;
            vec3 ember=vec3(1.,.59,.16);
            for(int j=1;j<=3;j++){
              float J=float(j),rad=.229*J+.065;
              float angle=t*(.56-J*.085)+J*2.;
              float flatten=.42+.058*J;
              float track=length(orbit*vec2(1.,1./flatten))-rad;
              vec2 mote=orbit-rad*vec2(cos(angle),sin(angle)*flatten);
              obsidian+=vec3(.80,.76,.49)*glow(track,96.)*.61;
              obsidian+=mix(hue,vec3(1.),.31)*(1.-smoothstep(.021*J,.021*J+.018,length(mote)));
              obsidian+=hue*.52*glow(length(mote),11.);
            }
            obsidian+=ember*(.11/(.028+length(cp))+.65*glow(length(cp)-.146,68.));
            obsidian+=vec3(.96,.94,.78)*(1.-smoothstep(.09,.145,length(cp)));
            float reflex=glow(f-.935,38.)*.36+glow(f-.806,88.)*.23;
            marble=mix(obsidian,marble,.12+.59*detail);
            marble+=mix(hue,vec3(.6,.97,1.),.58)*(reflex+.32*pow(f,7.));
            marble+=vec3(1.)*(.92*spot+.51*glow(f-.72,27.)*smoothstep(.16,.51,-light.y));
            marble+=vec3(.59,.94,1.)*glow(f-.84,30.)*smoothstep(.22,.60,light.y)*.66;
          }
          float mask=1.-smoothstep(.985,1.,f);
          blue=mix(blue,marble,mask*smoothstep(.4,1.,sanctum));
          blue+=hue*(glow(dist-r,23.)*.22+glow(dist-r,136.)*.42);
          vec2 ground=vec2(p.x,p.y+.33)*vec2(1.,4.);
          blue+=vec3(.63,.99,.84)*glow(length(ground)-.13,42.)*.19;
          blue*=1.-.27*exp(-55.*dot(ground,ground));
        }
        float iris=smoothstep(-.18,.19,sanctum*1.24-.18-length(p)*.75/max(1.,ratio));
        vec3 ocean=mix(green,blue,iris);
        ocean+=vec3(.25,.85,1.)*.26*glow(length(p)*.75/max(1.,ratio)-sanctum*1.24+.18,27.)*sin(sanctum*3.14159);
        float ray=cloud(vec2((p.x-.03)/(1.17-v.y)*12.+t*.10,.36*t));
        ocean+=vec3(.38,.87,1.)*pow(ray,3.)*v.y*.52;
        ocean*=1.-.17*dot(v-.5,v-.5);
        float surfLine=1.32*dive-.16+.035*w.x-v.y;
        float froth=cloud(vec2(uv.x*80.,surfLine*55.+t*2.));
        ocean+=vec3(.52,.94,1.)*pow(froth,2.)*glow(surfLine+.074,9.)*sin(3.14159*dive);
        ocean+=vec3(.38,.98,1.)*ring*.66;
        float line=1.32*dive-.16+.035*w.x-v.y;
        float boundary=glow(line,49.)+.61*glow(line,15.);
        col=mix(col,ocean,smoothstep(-.08,.08,line));
        col+=vec3(.56,.96,1.)*boundary*.82*sin(dive*3.14159);
      }
      if(glass>0.){
        vec2 q=(p-(lens-.5)*size*(1.-glass))*(1.6-.52*glass);
        float r=length(q);
        vec3 stars=heaven(q)*.82;
        // Angular streaks draw out of the sun as the crystal fills the view.
        float a=atan(q.y,q.x);
        float spoke=pow(.5+.5*sin(119.*a+sin(43.*a)*8.),12.);
        float speed=sin(glass*3.14159)+sin(surf*3.14159)+sin(home*3.14159);
        stars+=hue*spoke*speed*smoothstep(.14,.65,r)*.42;
        stars+=hue*.07*glow(r-.44-.021*sin(7.*a+t),30.)*speed;
        float edge=glass*1.34-.12-length(q)*.9/max(ratio,1.);
        col=mix(col,stars,smoothstep(-.10,.11,edge));
        col+=hue*glow(edge,28.)*sin(glass*3.14159);
        if(surf>0.){
          float radius=.132*min(1.,ratio)+home*home*1.47*max(1.,ratio);
          float u=r-radius;
          float i=p.y-.22*p.x;
          vec3 amber=vec3(1.,.61,.25);
          vec3 after=col+amber*(.28*glow(u,8.)+.79*glow(u,67.)+.33*glow(i,45.));
          vec3 ray=turn*vec3((2.*v-1.)*fov,-1.);
          vec2 station=.5+ray.xy/(-ray.z)*vec2(.375,.5);
          after=mix(after,texture2D(day,mix(.5+(uv-.5)*.35,station,smoothstep(.08,.65,home))).rgb*mix(.42,1.,home),1.-smoothstep(-.01,.003,u));
          after+=amber*(.46*glow(u,122.)+.48*glow(i,130.)*glow(u,8.));
          col=mix(col,after,surf);
        }
      }
      col*=1.07-.23*dot(v-.5,v-.5);
      col+=vec3(.92,.78,.49)*flare;
      col+=(hash(gl_FragCoord.xy)-.5)*.007;
      gl_FragColor=vec4(col,alpha*(1.-smoothstep(.70,1.,home)));
    }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  mesh.renderOrder = -500
  mesh.frustumCulled = false
  const u = uniforms
  function update(d, t, ratio, tone, camera) {
    u.turn.value.copy(camera.turn.value)
    u.fov.value.copy(camera.fov.value)
    const c = d.c,
      tr = d.transition
    u.ratio.value = ratio
    u.now.value = t
    u.travel.value = d.travel
    u.era.value = d.age
    u.dive.value = c > 1 ? 1 : smooth(0.19, 0.84, tr)
    u.trees.value = d.path === 1 ? smooth(0, 1.9, d.travel) : 0
    u.sanctum.value = c > 2 ? 1 : c === 2 ? smooth(0.14, 0.93, tr) : 0
    u.glass.value = c > 3 ? 1 : c === 3 ? smooth(0.08, 0.77, tr) : 0
    u.surf.value = c > 4 ? 1 : c === 4 ? smooth(0.18, 0.87, tr) : 0
    u.home.value = c > 5 ? 1 : c === 5 ? smooth(0.12, 0.91, tr) : 0
    u.pilot.value.set(d.x, 1 - d.y)
    u.finger.value.set(d.rx, 1 - d.ry)
    u.ripple.value = d.ripple
    u.lens.value.set(0.5, 1 - orb(d).y)
    u.hue.value.set(...tone)
    u.power.value = d.fish >= 0 ? 1 : 0
    u.flare.value = 0.18 * Math.pow(Math.sin(Math.PI * tr), 9)
    mesh.visible = c < 6 && (c !== 1 || d.age > 0)
  }
  return { mesh, update }
}
