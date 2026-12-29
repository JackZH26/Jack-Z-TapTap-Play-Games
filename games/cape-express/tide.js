import { shoreMaps } from './coastline.js'

import * as T from './three.module.min.js'

export const west = new T.Vector3(0.31, 0.124, -1).normalize()

const noise =
  '\nuniform sampler2D grain;\nuniform vec3 sun;\nuniform float time;\nvarying vec3 P;\nfloat n(vec2 p){return texture2D(grain,p/256.).r;}\nfloat layers(vec2 p){return n(p)*.54+n(p*2.27)*.28+n(p*5.34)*.13+n(p*11.6)*.05;}\nvec3 sky(vec3 d){\n  float h=max(0.,d.y);\n  float r=length(d-sun);\n  float golden=1.-smoothstep(.31,.95,r);\n  vec3 blue=mix(vec3(.994,.766,.535),vec3(.178,.441,.833),1.-exp(-h*5.7));\n  float day=smoothstep(.61,1.63,length(d.xz-sun.xz));\n  blue=mix(blue,vec3(.88,.845,.849),day*.41*exp(-h*7.36));\n  vec2 p=d.xz/(h+.055)*vec2(3.,13.)+time*vec2(.032,.04);\n  float clouds=smoothstep(.45,.94,layers(p+layers(p*.22)*3.));\n  blue=mix(blue,vec3(1.,.829,.79),clouds*.55*smoothstep(.015,.22,h));\n  blue=mix(blue,vec3(1.,.92,.73),.78*exp(-2.8*r));\n  blue+=vec3(.185,.143,.079)*exp(-7.*r)+vec3(.079,.063,.051)*exp(-20.*r);\n  blue+=1.-smoothstep(.014,.017,r);\n  blue+=vec3(.27,.144,.057)*exp(-52.*abs(r));\n  blue+=golden*vec3(.043,.023,-.094)*(1.-smoothstep(.1,.36,h));\n  return blue;\n}\n'

const atmosphere =
  noise +
  '\nvoid main(){\n  vec3 d=normalize(P-cameraPosition);\n  vec3 col=sky(d);\n  float t=atan(d.x,-d.z);\n  float ridge=.065*layers(vec2(t*21.,5.))+ .082*layers(vec2(t*4.,19.));\n  float coast=smoothstep(.66,1.54,abs(t));\n  if (d.y<ridge*coast) col=mix(col,vec3(.41,.44,.56),.48*coast);\n  if (d.y<ridge*coast*.57) col=mix(col,vec3(.35,.36,.46),.47*coast);\n  gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);\n}'

const surface =
  noise +
  '\nuniform vec4 islets[4];\nuniform sampler2D coastProfile, cayProfile;\nuniform float openSea, railWidth, useReflection;\nuniform mat4 mirrorMatrix;\nuniform sampler2D seaReflection, seabed;\nuniform float reefVisible;\nvarying vec4 screen;\nvoid main(){\n  vec3 d=normalize(P-cameraPosition);\n  vec2 p=P.xz;\n  float range=distance(cameraPosition,P);\n  float sandBar=1e3;\n  for(int i=0;i<4;i++){\n    vec4 island=islets[i];\n    vec2 radial=(p-island.xy)/island.zw;\n    float a=atan(radial.y,radial.x)/6.28318531;\n    float radius=texture2D(cayProfile,vec2(a,(float(i)+.5)*.25)).r*2.35;\n    sandBar=min(sandBar,(length(radial)-radius)*island.w);\n  }\n  if(openSea<.5)sandBar=1000.;\n  float shore=(texture2D(coastProfile,vec2(.5+p.x/1080.,.5)).r-.5)*180.-p.y;\n  shore+=smoothstep(512.,551.,abs(p.x))*max(0.,p.y+96.);\n  float dist=min(sandBar,shore)+layers(p*.19)*1.7;\n  float u=time;\n  // Resolve wind ripples at a scale the current pixel can represent.\n  // The attenuated fine component avoids a flat strip at grazing angles.\n  vec2 q=vec2(p.x+.31*p.y,p.y-.18*p.x);\n  float swell=n(vec2(q.x*.4,q.y*1.3-u*1.5))-.5;\n  vec2 capillary=texture2D(grain,(q*vec2(1.54,6.3)+vec2(.42,-2.46)*u)/256.,-1.7).rg-.5;\n  vec2 broad=texture2D(grain,(q*vec2(.235,.714)+vec2(.054,-.62)*u)/256.,-1.8).rg-.5;\n  vec2 chop=texture2D(grain,(p*vec2(1.3,2.5)+vec2(.4,-1.3)*u)/256.).rg-.5;\n  vec2 small=texture2D(grain,(p*vec2(6.,18.)+vec2(-.8,-3.2)*u)/256.).rg-.5;\n  vec2 slope=chop*.11+small*.081+vec2(0.,swell*.147)+broad*.155+capillary*.158;\n  vec3 normal=normalize(vec3(slope.x,1.,slope.y));\n  vec3 h=normalize(sun-d);\n  float rough=max(.0,dot(h,normal));\n  float highlight=pow(rough,950.)*.86+pow(rough,130.)*.24;\n  float path=exp(-51.*pow(abs(d.x-sun.x),2.))*exp(2.8*d.y)*smoothstep(0.,.45,-d.z);\n  float lace=layers(p*vec2(2.,4.)+vec2(.21,-.67)*u)-.5;\n  float reef=layers(p*.31);\n  float atoll=sandBar+13.*(layers(p*.058)-.5);\n  float shelf=1.-smoothstep(11.,30.,atoll);\n  float channel=smoothstep(.42,.71,layers(p*.051+vec2(4.,11.)));\n  float lagoon=shelf*(.641+.48*reef)*(1.-.59*channel);\n  lagoon+=.25*(1.-smoothstep(1.,6.,abs(atoll-19.)));\n  vec3 col=mix(mix(vec3(.014,.199,.325),vec3(.021,.374,.48),openSea),vec3(.034,.81,.76),lagoon);\n  col+=vec3(.06,.15,.17)*swell;\n  col+=vec3(.13,.21,.21)*lace;\n  col+=vec3(.08,.15,.17)*smoothstep(.54,.81,reef);\n  float f=pow(1.-clamp(-dot(normal,d),0.,1.),4.);\n  // Long patches of deeper water separate the reef shelves in overhead views.\n  float bank=layers(p*.031+layers(p*.059)*2.91);\n  col=mix(col,col*vec3(.73,.76,.89),smoothstep(.43,.66,bank)*openSea);\n  col+=vec3(.105,.112,.08)*smoothstep(.55,.78,bank)*lagoon;\n  vec3 refl=mix(vec3(.31,.49,.73),vec3(.92,.81,.69),exp(-4.*length(d.xz-sun.xz)));\n  col=mix(col,refl,.126+.69*f);\n  float ripple=capillary.r+.96*broad.g+.7*chop.g;\n  vec2 ridgeUV=p*vec2(.0031,.023)+vec2(.03,-.013)*time;\n  float crests=texture2D(grain,ridgeUV,-2.2).r;\n  col+=vec3(.12,.17,.17)*(crests-.5);\n  col+=vec3(.219,.176,.124)*smoothstep(.76,.976,crests)*smoothstep(.24,.69,ripple);\n  col+=vec3(.232,.235,.221)*ripple*(1.-openSea*.74);\n  col+=vec3(.48,.489,.47)*smoothstep(.51,.843,ripple)*(1.-openSea*.68);\n  float caustics=smoothstep(.66,.96,reef+.36*capillary.r);\n  col+=vec3(.17,.241,.22)*caustics*lagoon;\n  if(reefVisible>0. && range<128.){\n    vec2 uv=.5+.5*screen.xy/screen.w+.032*slope;\n    vec4 animal=texture2D(seabed,uv);\n    vec3 jade=pow(max(animal.rgb,vec3(0.)),vec3(.45455));\n    jade*=vec3(.87,.965,1.)*(.94+.22*caustics+.139*lace);\n    float transmission=reefVisible*(1.-f)*(1.-smoothstep(68.,128.,range))*smoothstep(.35,3.,dist);\n    col=mix(col,jade,animal.a*transmission*.83);\n  }\n  // The bridge casts a long shadow across the lagoon towards the dunes.\n  vec2 rel=p+vec2(2.83,-9.1)+vec2(broad.x,capillary.y)*1.17;\n  float radial=length(vec2(max(abs(rel.x)-148.,0.),rel.y+72.));\n  float shade=1.-smoothstep(2.31+railWidth,4.6+railWidth,abs(radial-72.));\n  col*=1.-shade*openSea*.25;\n  if(useReflection>.5) {\n    vec4 projected=mirrorMatrix*vec4(P,1.);\n    vec2 uv=.5+.5*projected.xy/projected.w;\n    uv+=vec2(.061,.118)*slope+.012*vec2(broad.y,swell);\n    if(projected.w>.01 && all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){\n      vec4 m=texture2D(seaReflection,uv);\n      float fade=smoothstep(0.,.065,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));\n      col=mix(col,sqrt(max(vec3(.0),m.rgb))*.82,m.a*fade*(.35+.41*f)*(1.-.955*smoothstep(67.,139.,range)));\n    }\n  }\n  vec3 amber=vec3(1.,.726,.356)*exp(-3.74*length(sun.xz-d.xz));\n  col+=amber*.55*(1.-openSea)*smoothstep(-.22,.13,d.y);\n  float surf=dist+.72*swell+.53*sin(p.x*.55+u*.87)+.77*lace+1.4*broad.r;\n  float front=.65+.67*sin(u*1.77+p.x*.22)+\n    (1.-openSea)*(1.38+.61*sin(p.x*.197+u*.69));\n  float wave=fract((surf+u*1.65+1.74*reef+.43*sin(surf+p.x*.12))/4.17);\n  float lather=1.-smoothstep(.018,.19+.21*reef,abs(wave-.19));\n  float curl=smoothstep(.61,.76,wave)*(1.-smoothstep(.76,.99,wave));\n  float wet=smoothstep(-.79,.34,surf-front);\n  float foam=max(lather*(1.-smoothstep(1.,17.,dist)),1.-smoothstep(.0,1.35,surf-front));\n  foam*=smoothstep(.16,.76,reef+small.x*.62+chop.y*.68+lace*.95+capillary.g*.42);\n  float curlMask=curl*(1.-smoothstep(5.,18.,dist));\n  col*=1.-curlMask*.32;\n  col+=vec3(.012,.096,.114)*curlMask;\n  foam=max(foam,1.-smoothstep(.05,.64,abs(surf-front-.39)+.21*small.y+.329*capillary.r));\n  vec3 sand=mix(vec3(.425,.375,.279),vec3(.94,.89,.71),step(sandBar,shore));\n  sand+=(n(p*30.)-.5)*.12+.084*swell+.088*broad.g+.061*capillary.r;\n  float wash=smoothstep(-5.4,-.1,surf-front);\n  float backwash=1.-smoothstep(.032,.197,abs(surf-front+.68+.4*swell));\n  sand=mix(sand,vec3(.76,.721,.589),backwash*.41);\n  col=mix(mix(sand*.8,sand*.55+.48*refl,wash),col,wet);\n    float flakes=texture2D(grain,p*vec2(.0844,.127)+vec2(.17,.016)*u,-1.8).r;\n  foam*=.51+.57*smoothstep(.12,.83,flakes+.28*capillary.r);\n  float swellLine=.95*sin(p.x*.184+1.44*reef)+1.29*layers(p*.3)+.53*swell;\n  float breaker=fract((dist+swellLine+u*1.22)/6.7);\n  float brim=(1.-smoothstep(.009,.18+.28*reef,abs(breaker-.29)))*\n    smoothstep(1.4,5.6,dist)*(1.-smoothstep(8.5,18.,dist));\n  float breaks=smoothstep(.26,.71,reef+.34*lace+1.46*small.x);\n  float exposure=mix(.09,.84,smoothstep(.31,.64,bank+.18*channel));\n  foam=max(foam,brim*(.48+.55*flakes+.27*lace)*breaks*mix(.95,exposure*.47,openSea));\n  float froth=smoothstep(.22,.74,reef+.55*lace+.32*(flakes-.5));\n  float spilling=fract((dist+.87*layers(p*.29)+.24*swell+u*1.48)/4.8);\n  float curlEdge=1.-smoothstep(.069,.31,abs(spilling-.35)+.134*lace);\n  foam=max(foam,(.12+.83*froth)*curlEdge*(1.-openSea)*(1.-smoothstep(9.,17.,dist)));\n  // A thin advancing edge followed by a wider strip of draining foam.\n  float runout=surf-front+.38*capillary.r+.53*lace;\n  float fringe=(1.-smoothstep(.19,1.97,abs(runout-.75)))*(.4+.57*flakes+.31*lace);\n  foam=max(foam,fringe*(1.-openSea));\n  col=mix(col,vec3(.973,.951,.894),min(1.,foam*wet*(1.17-.17*openSea)));\n  col+=vec3(.058,.045,.037)*(flakes-.5);\n  col*=1.-.156*(1.-openSea);\n  col+=vec3(1.,.828,.51)*(highlight*.673+path*(.391+.567*ripple+.23*(crests-.5)))*smoothstep(-4.,.4,surf-front);\n  col=mix(col,vec3(.878,.725,.64),.47*smoothstep(68.,598.,range));\n  gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);\n}'

export const islands = [
  [82, -178, 21, 14],
  [9, -113, 21, 12],
  [-59, -176, 23, 12],
  [-127, -118, 17, 8],
]

export function tide(scene) {
  const data = new Uint8Array(262144)
  let seed = 107
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  const tex = new T.DataTexture(data, 256, 256)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.generateMipmaps = !0
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = !0
  const uniforms = {
    ...shoreMaps(),
    grain: {
      value: tex,
    },
    openSea: {
      value: 0,
    },
    useReflection: {
      value: 0,
    },
    mirrorMatrix: {
      value: new T.Matrix4(),
    },
    seaReflection: {
      value: null,
    },
    seabed: {
      value: null,
    },
    reefVisible: {
      value: 0,
    },
    railWidth: {
      value: 0,
    },
    time: {
      value: 0,
    },
    sun: {
      value: west.clone(),
    },
    islets: {
      value: islands.map((v) => new T.Vector4(...v)),
    },
  }
  function layer(geo, frag) {
    const mesh = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        uniforms,
        side: T.DoubleSide,
        fragmentShader: frag,
        vertexShader:
          '\n    varying vec3 P;\n    varying vec4 screen;\n    void main(){\n      P=(modelMatrix*vec4(position,1.)).xyz;\n      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);\n      screen=gl_Position;\n    }',
      }),
    )
    scene.add(mesh)
    return mesh
  }
  const sky = layer(new T.SphereGeometry(890, 24, 14), atmosphere)
  const sea = layer(new T.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), surface)
  sea.position.y = -3.2
  const update = (cam, t, driving, bed) => {
    uniforms.seabed.value = bed
    uniforms.reefVisible.value = bed
      ? T.MathUtils.smoothstep(-cam.position.z, 32, 54) *
        (1 - T.MathUtils.smoothstep(Math.abs(cam.position.x), 220, 246))
      : 0
    uniforms.useReflection.value = 0
    uniforms.seaReflection.value = null
    sky.position.copy(cam.position)
    sea.position.set(cam.position.x, -3.2, cam.position.z)
    uniforms.time.value = t
    const key = uniforms.sun.value.copy(west)
    !driving && t < 3.6 && key.set(0.245 - 0.008 * t, 0.114, -1).normalize()
    uniforms.railWidth.value = driving ? 4 : 0
    uniforms.openSea.value = Number(driving || t >= 20)
  }
  update.hide = () => {
    sky.visible = sea.visible = !1
  }
  update.show = (cam, texture) => {
    sky.visible = sea.visible = !0
    uniforms.useReflection.value = 1
    uniforms.seaReflection.value = texture
    uniforms.mirrorMatrix.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
  }
  return update
}
