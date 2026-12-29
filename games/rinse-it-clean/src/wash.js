import * as T from 'three'
import { landmarks } from './signatures'
import { zlibSync, unzlibSync } from 'fflate'
const U = 48,
  V = 44,
  W = 96,
  N = U * V * W,
  vec = T.Vector3
const noiseShader = `
float h3(vec3 p){p=fract(p*.1031); p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 k=vec2(1.,0.);
 return mix(mix(mix(h3(i),h3(i+k.xyy),f.x),mix(h3(i+k.yxy),h3(i+k.xxy),f.x),f.y),mix(mix(h3(i+k.yyx),h3(i+k.xyx),f.x),mix(h3(i+k.yxx),h3(i+k.xxx),f.x),f.y),f.z);
}
`
import { bitmap } from './assets'
import { wrap, wordmark } from './livery'
const maps = ['brown_mud_dry', 'mud_cracked_dry_03'].map((name) => {
  const t = new T.Texture()
  bitmap('./' + name + '.webp')
    .then((im) => {
      t.image = im
      t.needsUpdate = true
    })
    .catch(() => {})
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
})
function badgeText(car) {
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 96
  const t = c.getContext('2d'),
    legend = landmarks(car.id).legend
  t.fillStyle = '#dddfe1'
  t.textAlign = 'center'
  t.font = 'bold 76px Arial'
  const length = Math.max(1, legend.length)
  for (let j = 0; j < length; j++) t.fillText(legend[j] || '', ((j + 0.5) * c.width) / length, 76)
  const res = new T.CanvasTexture(c)
  res.colorSpace = T.SRGBColorSpace
  res.anisotropy = 8
  return res
}
function plaque(car) {
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 200
  const t = c.getContext('2d')
  t.fillStyle = '#12171e'
  t.fillRect(0, 0, 768, 200)
  t.strokeStyle = '#98a5b1'
  t.lineWidth = 4
  t.strokeRect(8, 8, 752, 184)
  for (let x of [34, 734])
    for (let y of [33, 167]) {
      t.fillStyle = '#bac2c6'
      t.beginPath()
      t.arc(x, y, 7, 0, Math.PI * 2)
      t.fill()
    }
  t.fillStyle = '#fafbff'
  t.textAlign = 'center'
  t.font = 'bold 96px Arial'
  if (car.id === 1) wordmark(t, 202, 43, 364, 114)
  else t.fillText(car.en, 384, 132, 660)
  const res = new T.CanvasTexture(c)
  res.colorSpace = T.SRGBColorSpace
  res.anisotropy = 4
  return res
}
export function system(car) {
  const data = new Uint8Array(N * 4),
    map = new T.Data3DTexture(data, U, V, W)
  map.format = T.RGBAFormat
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const bounds = new vec(car.W + 0.62, car.Y + 0.65, car.L + 0.78)
  const uni = {
    nameMap: { value: badgeText(car) },
    cabin: { value: null },
    plateMap: { value: plaque(car) },
    sky: { value: null },
    hasSky: { value: 0 },
    isMega: { value: car.type === 'mega' ? 1 : 0 },
    wrap: { value: wrap },
    dust: { value: maps[0] },
    cracks: { value: maps[1] },
    field: { value: map },
    boxSize: { value: bounds },
    clockTime: { value: 0 },
    showcase: { value: 0 },
    foamHue: { value: new T.Color(car.id % 2 === 0 ? '#ff9d44' : '#fcffff') },
    earth: { value: new T.Color(['#977454', '#a08568', '#705d4c', '#6e6359', '#826546'][car.site]) },
  }
  const material = new T.MeshPhysicalMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.27,
    metalness: 0.52,
    clearcoat: 1,
    clearcoatRoughness: 0.095,
    envMapIntensity: 1.36,
  })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni)
    s.vertexShader =
      'attribute float finish;varying vec4 projClip;varying vec2 markUV;varying vec3 pos; varying float surf;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n projClip=projectionMatrix*modelViewMatrix*vec4(position,1.);markUV=uv;pos=position;surf=finish;',
      )
    s.fragmentShader =
      `uniform sampler2D nameMap,plateMap,cabin;varying vec4 projClip;varying vec2 markUV;uniform float isMega,hasSky;uniform sampler2D sky;uniform sampler2D dust,cracks,wrap;varying vec3 pos;varying float surf;uniform highp sampler3D field; uniform vec3 boxSize,foamHue,earth;uniform float clockTime,showcase;
  ${noiseShader}
  ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
  vec3 P=pos/boxSize+vec3(.5,.025,.5);
  vec4 state=texture(field,P);
  vec3 nn=abs(normalize(cross(dFdx(pos),dFdy(pos))));nn*=nn;nn/=max(.00001,nn.x+nn.y+nn.z);
  vec3 tc=pos*1.24;
  vec3 soil=texture2D(dust,tc.xy).rgb*nn.z+texture2D(dust,tc.zy).rgb*nn.x+texture2D(dust,tc.xz).rgb*nn.y;
  float crack=texture2D(cracks,tc.xy*.68).r*nn.z+texture2D(cracks,tc.zy*.68).r*nn.x+texture2D(cracks,tc.xz*.68).r*nn.y;
  float grit=h3(floor(pos*560.));
  float stain=n3(pos*5.6)*.57+n3(pos*24.)*.25+n3(pos*102.)*.18;
  float dustLevel=dot(soil,vec3(.332,.504,.164));
  float sill=1.-smoothstep(.236,.966,pos.y);
  float smear=n3(vec3(pos.x*26.,pos.y*2.4,pos.z*26.));
  float splash=n3(vec3(pos.x*9.,pos.y*12.,pos.z*3.1));
  float grain=n3(pos*202.);
  float drip=n3(vec3(pos.x*79.,pos.y*2.+clockTime*.75,pos.z*79.));
  float stream=smoothstep(.65,.92,drip)*(.045+.08*stain);
  vec3 above=P;above.y+=.088;
  vec4 upstream=texture(field,above);
  float finger=n3(vec3(pos.x*47.,pos.y*1.6+clockTime*.3,pos.z*47.));
  float trickle=smoothstep(.655,.83,finger)*smoothstep(.15,.76,max(upstream.g,upstream.b))*(1.-nn.y);
  float slide=trickle*(.046+.026*sin(clockTime*1.43+pos.x*35.));
  vec4 run=texture(field,P+vec3(0.,slide,0.));
  float rolling=smoothstep(.07,.46,state.r)*(1.-smoothstep(.49,.95,state.r));
  state.g=max(state.g,run.g*trickle*1.32);
  state.g=max(state.g,rolling*(.38+.39*stain)*smoothstep(.04,.33,upstream.g+state.g));
  state.b=max(state.b,trickle);
  float patches=smoothstep(.517,.711,stain+.187*(dustLevel-.5)+.054*pos.y-.06*sill);
  float jag=(grain-.5)*.081+(smear-.5)*.211+(stain-.5)*.421;
  float clean=smoothstep(.318,.698,state.r+jag+stream+patches*.334);
  float gritFilm=smoothstep(.42,.82,.713*stain+.287*splash+.16*(1.-sill));
  clean=max(clean,.176*gritFilm);
  if(surf>.5&&surf<1.5){
   float horiz=abs(pos.x);
   float runStrips=n3(vec3(pos.x*54.+pos.y*1.83,pos.y*2.72,pos.z*46.+pos.y*.87));
   float edgeDust=smoothstep(.61,.94,horiz)*nn.z;
   clean=max(clean,clamp(.62+.56*(runStrips-.5)+.319*(stain-.451)-.257*edgeDust,.15,.93));
  }
  if(surf>2.5&&surf<4.5)clean=max(clean,smoothstep(.18,.57,stain)*.84);
  if(surf>1.5&&surf<2.5||(surf>5.5&&surf<6.5))clean=max(clean,.43+patches*.36);
  float foam=smoothstep(.115,.677,state.g+(grain-.5)*.23+stream*.5+trickle*.32);
  if(showcase>0.){clean=1.;foam=0.;}else if(showcase<0.){clean=0.;foam=0.;}
  float wet=showcase!=0.?0.:state.b;
  float mud=(1.-clean)*(1.-foam);
  float tar=smoothstep(.028,.139,state.a)*(1.-smoothstep(.179,.245,state.a));
  float mudGrain=smoothstep(.106,.68,dustLevel*.731+.37*crack);
  float stria=1.-(1.-nn.y)*.39*smoothstep(.431,.863,smear+.08*grit);
  vec3 dirt=earth*(.578+1.13*stain+.15*grit)*stria;
  dirt=mix(dirt,vec3(.38,.304,.228),smoothstep(.46,.778,stain+.075*smear)*.63);
  dirt*=(.36+.882*mudGrain)*(.415+.82*crack)*(.88+.2*grit)*(1.-.096*sill);
  dirt=mix(dirt,dirt*vec3(.433,.39,.322),wet);
  dirt=mix(dirt,earth*.33,smoothstep(.653,.786,splash+.063*grain)*.626);
  dirt+=vec3(.009,.007,.005);
  dirt=mix(dirt,dirt*vec3(.27,.244,.208)+vec3(.009,.007,.007),tar*(.86+.14*stain));
  float pores=smoothstep(.49,.755,n3(pos*167.)*.623+grit*.377);
  float body=n3(pos*31.+vec3(0.,clockTime*.51,0.));
  float fill=smoothstep(.117,.88,state.g);
  vec3 bubbles=foamHue*(.672+.286*grain+.265*body+.362*fill-.203*pores);
  bubbles=mix(bubbles,vec3(.694,.512,.372),.202*stain+.24*(1.-fill));
  bubbles*=1.-.175*smoothstep(.44,.84,finger);
  float rivulet=smoothstep(.746,.86,drip)*wet*.668;
  float rim=smoothstep(.0,.32,state.r)*(1.-smoothstep(.38,.85,state.r));
  bubbles+=vec3(.5)*smoothstep(.76,.86,grain);
  dirt=mix(dirt,vec3(.218,.146,.084),rivulet*.56);
  dirt+=vec3(.113,.092,.063)*rim*(.21+finger);
  vec3 enamel=diffuseColor.rgb;
  vec2 station=vec2(867.5-pos.z*237.75,454.-pos.y*235.);
  vec2 st=station;
  if(pos.x<0.){
   if(st.x>598.&&st.x<825.&&st.y>254.&&st.y<362.)st.x=1423.-st.x;
   if(st.x>427.&&st.x<468.&&st.y>189.&&st.y<222.)st.x=895.-st.x;
  }
  vec2 decalUV=vec2((st.x-224.)/1280.,1.-st.y/464.);
  vec2 dv=station*vec2(1./1280.,-1./464.);
  vec3 printCol=textureGrad(wrap,decalUV,dFdx(dv),dFdy(dv)).rgb;
  if(surf>6.5&&surf<7.5)enamel=printCol;
  if(surf>7.5)enamel=texture2D(plateMap,markUV).rgb;
  if(surf>8.5){
   vec4 legend=texture2D(nameMap,markUV);if(legend.a<.19)discard;
   enamel=vec3(.262,.291,.362)*smoothstep(.01,.74,markUV.y)+.39;
  }
  float ink=smoothstep(831.,920.,station.x)*(1.-smoothstep(1257.,1304.,station.x));
  float edge=length((station-vec2(1093.,207.))/vec2(272.,155.));
  float hair=isMega*smoothstep(.7,.83,abs(pos.x))*max(ink*(1.-smoothstep(.86,1.05,edge)),
     smoothstep(1205.,1270.,station.x)*(1.-smoothstep(1405.,1433.,station.x))*smoothstep(68.,128.,station.y));
  float vinyl=surf>6.5&&surf<7.5?1.:(surf>.5&&surf<1.5?hair:0.);
  if(surf>.5&&surf<1.5)enamel=mix(enamel,printCol,hair);
  if(surf<.5)enamel*=.94+.13*grit;
  diffuseColor.rgb=mix(mix(dirt,enamel,clean),bubbles,foam);
  vec3 drops=pos*89.+vec3(0.,floor(n3(pos*10.)*2.)*clockTime*.7,0.);
  float dropDist=n3(drops);
  float bead=smoothstep(.751,.895,dropDist)*wet*clean*(1.-foam)*(.33+.644*smoothstep(.26,.741,stain));
  float wetBorder=smoothstep(.08,.61,state.g)*(1.-smoothstep(.62,.867,state.g));
  if(surf>6.5)totalEmissiveRadiance+=enamel*.14*clean*(1.-foam);
  diffuseColor.rgb+=vec3(.176,.228,.258)*bead+vec3(.057,.059,.059)*rivulet;
  diffuseColor.rgb+=vec3(.169,.151,.128)*wetBorder-.036*wetBorder*grain;
  `,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `#include <metalnessmap_fragment>
  float paint=clean*(1.-foam);
  float r=surf>6.5?.202:surf<.5?.168:surf<1.5?.115:surf<2.5?.81:surf<4.5?.155:surf<5.5?.217:.51;
  roughnessFactor=mix(mix(.91-.29*wet-.21*tar,.62,foam),r,paint);
  metalnessFactor=paint*(surf>6.5?.31:surf<.5?.52:surf<1.5?.38:surf<4.5?.04:surf<5.25?.87:surf<5.5?.39:.17);
  `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
  // Only the bodywork, never the smoked headlamps, receives the pearl finish.
  bool pearl=surf>.125&&surf<.5;
  if(pearl&&pos.z>2.31&&pos.y<1.08){
    vec3 bn=normalize(vec3(.38*pos.x+sign(pos.x)*pow(abs(pos.x),16.)*3.,.024+smoothstep(.635,.964,pos.y)*1.96,1.));
    float weight=smoothstep(2.33,2.51,pos.z)*(1.-smoothstep(1.,1.081,pos.y));
    normal=normalize(mix(normal,mat3(viewMatrix)*bn,weight));
    diffuseColor.rgb+=vec3(.08,.077,.068)*weight*paint;
  }
  vec3 shake=vec3(grit-.5,grain-.5,stain-.5);
  vec2 slope=vec2(dFdx(dustLevel),dFdy(dustLevel));
  vec2 raised=vec2(dFdx(foam),dFdy(foam));
  normal=normalize(normal+shake*(.15*mud+.122*foam+.35*bead)
   -vec3(slope*.47*mud+raised*.74,0.));
  if(surf>2.5&&surf<4.5)totalEmissiveRadiance+=enamel*paint*(surf<3.5?2.15:.65);
  `,
        )
        .replace(
          '#include <lights_physical_fragment>',
          `#include <lights_physical_fragment>
  if(pearl&&pos.z>2.32)clearcoatNormal=normal;
  vec2 beadSlope=vec2(dFdx(dropDist),dFdy(dropDist));
  clearcoatNormal=normalize(clearcoatNormal-vec3(beadSlope*bead*1.6,0.));
  material.clearcoat=paint*(surf>1.5&&surf<2.5?.054:surf>5.5&&surf<6.5?.095:surf>7.5?.14:surf>5.25&&surf<5.5?.52:.92);
  material.clearcoatRoughness=surf>5.5&&surf<6.5?.332:.075+.026*grain;
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
  vec3 wn=inverseTransformDirection(normal,viewMatrix);
  vec3 look=normalize(pos-cameraPosition);
  vec3 refl=reflect(look,wn);
  vec2 eUv=vec2(atan(refl.z,refl.x)*.159154943+.5,asin(clamp(refl.y,-1.,1.))*.318309886+.5);
  if(refl.y<0.)eUv.y=.392+.092*refl.y;
  vec3 env=textureLod(sky,eUv,clamp(1.+2.*roughnessFactor,0.,4.)).rgb;
  float fres=pow(1.-clamp(abs(dot(look,wn)),.0,1.),3.);
  bool windowPane=surf>.5&&surf<1.5;
  if(refl.y<-.075)env=mix(env,vec3(dot(env,vec3(.285,.55,.165))),.86);
  float glint=windowPane?.54+.41*fres:(.113+.26*fres+.115*wet);
  if(surf>1.5&&surf<6.5)glint*=.075;
  if(surf>6.5)glint*=.32;
  if(surf>5.5&&surf<6.5)outgoingLight*=.68;
  if(isMega>.5&&pos.z< -2.495&&surf<.5)glint*=.12;
  if(isMega>.5&&pos.z>2.34&&surf<.5)glint*=.23;
  outgoingLight=mix(outgoingLight,env*(windowPane?.49:.94),paint*glint*hasSky*(1.-hair));
  if(surf<1.5||surf>6.5&&surf<7.5)outgoingLight+=max(vec3(0.),env-.61)*paint*.36*hasSky;
  if(pearl&&pos.z>2.33){float m=paint*smoothstep(2.33,2.53,pos.z)*(1.-smoothstep(.68,.885,pos.y));float sideDepth=1.-.4*smoothstep(.69,.96,abs(pos.x));
    vec3 pearlBase=vec3(.49,.47,.445)*sideDepth*(.7+.35*smoothstep(.17,.84,pos.y));
    outgoingLight=mix(outgoingLight,pearlBase+.24*outgoingLight,.61*m);}
  if(windowPane&&hasSky>.5&&abs(pos.x)<.5*boxSize.x-.296){
   vec4 inCar=texture2D(cabin,projClip.xy/projClip.w*.5+.5);
   vec2 across=vec2(atan(look.z,look.x)*.159154943+.5,asin(clamp(look.y,-1.,1.))*.318309886+.5);
   vec3 seenThrough=textureLod(sky,across,1.9).rgb*vec3(.72,.84,.843);
   vec3 upholstery=mix(seenThrough,inCar.rgb,inCar.a);
   float pane=1.-smoothstep(.48,.792,abs(wn.y));
   if(wn.z>.12)pane=max(pane,smoothstep(.31,.59,wn.z));
   float back=mix(.31,1.,smoothstep(-.4,.61,pos.z));
   float reflectance=.238+.584*fres;
   vec3 inside=mix(vec3(.007,.012,.019),upholstery*vec3(.52,.61,.656),pane*back*.828);
   vec3 viewWindow=mix(inside,env*.57,reflectance)+outgoingLight*.144;
   outgoingLight=mix(outgoingLight,viewWindow,paint*(1.-hair)*.93);
  }
  if(isMega>.5){
    if(windowPane)outgoingLight*=mix(1.,.31,paint);
    if(pearl&&abs(pos.x)>1.&&pos.y<.72)outgoingLight=mix(outgoingLight,.38*vec3(1.,.94,.92)+.22*outgoingLight,.9*paint);
    if(surf>5.5&&surf<6.5&&pos.y>.81&&pos.z< -1.5)outgoingLight+=.011*paint;
  }
  outgoingLight+=foam*foamHue*.139*smoothstep(.26,.799,stain);
  outgoingLight+=vec3(.108,.141,.159)*bead*smoothstep(.12,.68,grit);
  outgoingLight*=1.-.12*wetBorder*(1.-foam);
  #include <opaque_fragment>
  `,
        )
        .replace(
          '#include <tonemapping_fragment>',
          `#include <tonemapping_fragment>
  // Conserve the albedo of the official artwork through ACES, preserving dynamic highlights.
  if(vinyl>0.){
    vec3 pigment=printCol*(.91+.045*wn.y-.033*wet)+.032*gl_FragColor.rgb+env*(.009+.052*fres+.017*wet);
    pigment+=vec3(.16,.18,.2)*bead+.04*rivulet;
    gl_FragColor.rgb=mix(gl_FragColor.rgb,pigment,vinyl*paint*.966);
  }
  `,
        )
  }
  let samples = [],
    clock = 0,
    changed = false,
    evaporation = 0,
    drying = 0
  function index(p) {
    return (
      4 *
      (Math.min(U - 1, Math.max(0, Math.floor((0.5 + p.x / bounds.x) * U))) +
        U *
          (Math.min(V - 1, Math.max(0, Math.floor((0.025 + p.y / bounds.y) * V))) +
            V * Math.min(W - 1, Math.max(0, Math.floor((0.5 + p.z / bounds.z) * W)))))
    )
  }
  const focus = Math.floor((car.id - 2) / 5)
  function hard(x, y, z) {
    if (car.id <= 2) return false
    // Body-specific deposits, pinned to edges or surfaces rather than the view.
    const u = x / car.W,
      v = y / car.Y,
      t = z / car.L
    switch (car.id) {
      case 3:
        return t > 0.19 && t < 0.31 && v > 0.57
      case 4:
        return Math.abs(u) > 0.39 && v > 0.44 && v < 0.66
      case 5:
        return Math.abs(u) > 0.39 && Math.abs(t) < 0.16 && v > 0.38
      case 6:
        return v > 0.87 && Math.abs(u) > 0.16
      case 8:
        return t > 0.39 && Math.abs(u) > 0.18 && v > 0.4
      case 10:
        return t < -0.35 && v > 0.42 && v < 0.66
      case 11:
        return Math.abs(u) > 0.37 && t < 0 && v < 0.52
      case 12:
        return t < -0.22 && v > 0.54
      case 14:
        return Math.abs(u) > 0.41 && t > 0.12 && t < 0.31
      case 15:
        return t < -0.31 && v > 0.42
      case 17:
        return Math.abs(u) > 0.39 && v < 0.37 && Math.abs(t) > 0.19
      case 18:
        return Math.abs(u) > 0.4 && v < 0.54 && Math.abs(t) > 0.27
      case 27:
        return t < -0.39 && v < 0.54
      case 28:
        return t < -0.44
      case 34:
        return t > 0.36 && v > 0.49
      case 39:
        return v > 0.37 && v < 0.69 && Math.abs(u) > 0.36
      case 44:
        return Math.abs(u) > 0.22 && v > 0.57
      case 45:
        return v > 0.55 && t < -0.35
      case 51:
        return t > 0.08 && Math.abs(u) < 0.29 && v > 0.4
    }
    const a = x / car.W,
      b = y / car.Y,
      c = z / car.L
    switch (focus) {
      case 0:
        return a < -0.22 && c > 0.34
      case 1:
        return b < 0.39 && Math.abs(a) > 0.29
      case 2:
        return Math.abs(a) > 0.32 && b > 0.35 && b < 0.78
      case 3:
        return Math.abs(a) > 0.34 && b < 0.45 && (car.id === 17 ? Math.abs(c) > 0.31 : Math.abs(c) < 0.37)
      case 4:
        return b > 0.87
      case 5:
        return c < -0.38 && b > 0.34
      case 6:
        return c > 0.38 && b < 0.58
      case 7:
        return Math.abs(a) > 0.38 && c < 0.06
      case 8:
        return b > 0.78 || b < 0.19
      default:
        return Math.sin(6 * x + car.id) * Math.cos(z * 4) + 0.42 * Math.sin(y * 8) > 0.39
    }
  }
  function measure(mesh) {
    if (car.id > 2)
      for (let k = 0; k < W; k++)
        for (let j = 0; j < V; j++)
          for (let i = 0; i < U; i++) {
            const x = ((i + 0.5) / U - 0.5) * bounds.x,
              y = ((j + 0.5) / V - 0.025) * bounds.y,
              z = ((k + 0.5) / W - 0.5) * bounds.z
            if (hard(x, y, z)) data[4 * (i + U * (j + V * k)) + 3] = 40
          }
    const ray = new T.Raycaster()
    ray.firstHitOnly = true
    const seen = new Set()
    for (const dir of [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 0, 1],
      [0, 0, -1],
      [0, 1, 0],
    ]) {
      const d = new vec(...dir),
        side = d.x ? bounds.z : bounds.x,
        up = d.y ? bounds.z : bounds.y
      const step = Math.max(0.135, car.L / 42)
      for (let i = -side / 2 + step / 2; i < side / 2; i += step)
        for (let j = step / 2; j < up; j += step) {
          const origin = d.y
            ? new vec(i, 9, j - up / 2)
            : d.x
              ? new vec(d.x * 9, j, i)
              : new vec(i, j, d.z * 9)
          ray.set(origin, d.clone().negate())
          const hit = ray.intersectObject(mesh, false)[0]
          if (!hit) continue
          const p = hit.point,
            k = index(p)
          if (seen.has(k) || p.y < 0.06) continue
          samples.push({ p, k, d, oil: hard(p.x, p.y, p.z) })
          seen.add(k)
        }
    }
  }
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  function tick(dt) {
    uni.clockTime.value += dt
    if (drying <= 0 || uni.showcase.value !== 0) return
    evaporation += dt
    drying -= dt
    if (evaporation < 0.165) return
    const loss = Math.round(evaporation * 35)
    evaporation = 0
    for (let k = 2; k < data.length; k += 4) if (data[k]) data[k] = Math.max(0, data[k] - loss)
    map.needsUpdate = true
  }
  function spray(point, soap, dt, near) {
    drying = 9.1
    let R = (soap ? 0.437 : 0.407) * (near ? 0.79 : 1) * Math.max(1, car.W / 2.0)
    const x0 = point.x,
      y0 = point.y,
      z0 = point.z
    let count = 0
    const x1 = clamp(Math.floor((0.5 + (x0 - R) / bounds.x) * U), 0, U - 1),
      x2 = clamp(Math.ceil((0.5 + (x0 + R) / bounds.x) * U), 0, U - 1)
    const z1 = clamp(Math.floor((0.5 + (z0 - R) / bounds.z) * W), 0, W - 1),
      z2 = clamp(Math.ceil((0.5 + (z0 + R) / bounds.z) * W), 0, W - 1)
    for (let i = x1; i <= x2; i++)
      for (let k = z1; k <= z2; k++) {
        const x = ((i + 0.5) / U - 0.5) * bounds.x,
          z = ((k + 0.5) / W - 0.5) * bounds.z
        const p = (x - x0) ** 2 + (z - z0) ** 2
        if (p > R * R) continue
        for (let j = 0; j < V; j++) {
          const y = ((j + 0.5) / V - 0.025) * bounds.y,
            dist = (p + 1.16 * (y - y0) ** 2) / (R * R)
          if (dist > 1) continue
          const a = 4 * (i + U * (j + V * k)),
            v = clamp((1 - dist) * 2.85, 0, 1),
            oil = hard(x, y, z)
          data[a + 2] = 255
          if (soap) {
            // Rinsed clearcoat sheds foam at the edges of the jet.
            if (data[a] >= 181 && v < 0.98) continue
            data[a + 1] = Math.min(255, data[a + 1] + Math.ceil(dt * 5300 * v))
            data[a + 3] = Math.max(data[a + 3], v * 255)
          } else {
            const force = oil ? (data[a + 3] > 60 ? 4.2 : 0.096) : 1
            if (data[a] < 220) count++
            data[a] = Math.min(255, data[a] + Math.ceil(v * dt * 4300 * force))
            data[a + 1] = Math.max(0, data[a + 1] - Math.ceil(v * dt * 5300))
          }
        }
      }
    map.needsUpdate = true
    changed = true
    return count
  }
  function remaining() {
    return samples.filter(({ k }) => data[k] < 181 || data[k + 1] > 127)
  }
  function pack() {
    if (!changed) return ''
    let encoded = '',
      a = new Uint8Array(N)
    for (let i = 0; i < N; i++)
      a[i] =
        (data[4 * i] >= 181 ? Math.max(11, data[4 * i] >> 4) : Math.min(10, data[4 * i] >> 4)) |
        ((data[4 * i + 1] >> 5) << 4) |
        (data[4 * i + 3] > 60 ? 128 : 0)
    const zip = zlibSync(a, { level: 1 })
    for (let x of zip) encoded += String.fromCharCode(x)
    return btoa(encoded)
  }
  function restore(raw) {
    if (!raw) return
    try {
      drying = 8
      const a = unzlibSync(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)))
      if (a.length !== N) return
      for (let i = 0; i < N; i++) {
        data[4 * i] = (a[i] & 15) * 17
        data[4 * i + 1] = ((a[i] >> 4) & 7) * 36
        data[4 * i + 2] = a[i] ? 200 : 0
        if (a[i] & 128) data[4 * i + 3] = 255
      }
      changed = true
      map.needsUpdate = true
    } catch {}
  }
  return {
    tick,
    measure,
    spray,
    remaining,
    pack,
    restore,
    material,
    uni,
    samples,
    hard,
    dispose() {
      material.dispose()
      map.dispose()
      uni.plateMap.value.dispose()
      uni.nameMap.value.dispose()
    },
  }
}
