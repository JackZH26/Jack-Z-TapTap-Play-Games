import * as T from 'three'
import { lamps, clerestory } from './clerestory.js'
import { faultMap } from './fault.js'
import { embersOnStone } from './brand.js'
import { tex } from '../assets.js'
import { v } from './geometry.js'

const names = [
  'moss',
  'slate',
  'marble',
  'shale',
  'basalt',
  'frieze',
  'screen',
  'brass',
  'carpet',
  'glass0',
  'glass1',
  'glass2',
  'glass3',
  'oak',
  'patina',
  'rime',
]
let atlas,
  last = ''
export function atlasMap() {
  const k = names.map((n) => tex[n]?.name || '').join()
  if (k === last) return atlas
  const c = atlas?.image || document.createElement('canvas')
  if (!atlas) {
    c.width = c.height = 2048
    atlas = new T.CanvasTexture(c)
    atlas.colorSpace = T.SRGBColorSpace
    atlas.anisotropy = 4
  }
  const ctx = c.getContext('2d')
  if (!last) {
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, c.width, c.height)
  }
  names.forEach((n, i) => {
    if (!n || (last && last.split(',')[i] === (tex[n]?.name || ''))) return
    const t = tex[n] || tex[i === 8 ? 'brass' : 'slate']
    ctx.drawImage(t.image, (i % 4) * 512, (3 - (i >> 2)) * 512, 512, 512)
  })
  last = k
  atlas.needsUpdate = true
  return atlas
}
import { palettes } from './radiance.js'
export { palettes }
const U = (value) => ({ value })
export function stone(r, values, paint = clerestory(r)) {
  const p = palettes[r.id]
  const mat = new T.MeshStandardMaterial({
    roughness: 0.83,
    metalness: 0.04,
    vertexColors: true,
    side: T.DoubleSide,
  })
  const field = new T.DataTexture(values, 160, 160)
  field.magFilter = field.minFilter = T.LinearFilter
  field.needsUpdate = true
  const [key, fill, dx, dz, ambient] = lamps[r.id]
  const filter = new T.DataTexture(paint, 256, 256)
  filter.magFilter = filter.minFilter = T.LinearFilter
  filter.needsUpdate = true
  mat.userData.transmission = filter
  const contact = r.id === 16 ? embersOnStone(r.w + 1, r.h + 1) : null
  mat.userData.contact = contact
  const u = {
    uLimits: U(new Float32Array(32).fill(18)),
    uKinetic: U(0),
    uSwells: U(contact?.swells || new Float32Array(12)),
    uBrand: U(contact?.glints || new Float32Array(32)),
    uFissure: U(r.id === 16 ? faultMap() : field),
    uThermal: U(contact?.map || field),
    uTime: U(0),
    uRoom: U(r.id),
    uSize: U(new T.Vector2(r.w + 1, r.h + 1)),
    uPlayer: U(v(0, 1, 0)),
    uRival: U(new T.Vector4(0, 0, 0, 0)),
    uWindow: U(filter),
    uLamp: U(new T.Color(key)),
    uIndirect: U(new T.Color(fill)),
    uShaft: U(v(dx, dz, ambient)),
    uAtlas: U(atlasMap()),
    uGround: U(field),
    uDamp: U(p[5]),
    uPass: U(0),
    uSpec: U(null),
    uView: U(new T.Matrix4()),
    uMirror: U(0),
    uActorLight: U(1),
  }
  mat.userData.u = u
  mat.userData.field = field
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader =
      'uniform float uTime,uKinetic;uniform vec4 uSwells[3];attribute vec3 tile;varying vec3 vMosaic;varying vec3 vWorld;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   vMosaic=tile; vWorld=(modelMatrix*vec4(position,1.)).xyz;
   if(tile.z==19.&&uKinetic>0.){
    float rise=0.;
    for(int j=0;j<3;j++){
     vec4 hit=uSwells[j];
     float t=uTime-hit.z;
     if(t<=0.||t>.78||hit.w<=0.)continue;
     float radius=length(vWorld.xz-hit.xy);
     float dt=t-radius*.077;
     // A shallow compression wave only lifts the fractured top stones.
     float pulse=smoothstep(0.,.078,dt)*(1.-smoothstep(.078,.264,dt));
     rise+=pulse*(1.-smoothstep(.35,5.37,radius))*hit.w;
    }
    float lift=min(.111,rise*.085)*uKinetic*smoothstep(-.24,.02,vWorld.y);
    transformed.y+=lift;
    vWorld.y+=lift;
   }
  `,
      )
    s.fragmentShader =
      `
   varying vec3 vMosaic; varying vec3 vWorld;
   uniform sampler2D uAtlas, uGround, uSpec, uThermal, uFissure;
   uniform vec3 uPlayer,uLamp,uIndirect,uShaft;
   uniform sampler2D uWindow;
   uniform vec4 uRival;
   uniform float uLimits[32];
   uniform vec4 uBrand[8];
   uniform mat4 uView;
   uniform vec2 uSize;
   uniform float uRoom,uTime,uDamp,uPass,uMirror,uActorLight;
   float hsh(vec2 q){vec3 p=fract(q.xyx*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
   float coarse(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);
   }
   vec3 sampleCraft(float k,vec2 q){
    vec2 spot=vec2(mod(k,4.),floor(k/4.));
    return textureGrad(uAtlas,(spot+.009+.982*fract(q))*.25,dFdx(q)*.242,dFdy(q)*.242).rgb;
   }
   ` + s.fragmentShader
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   float code=floor(vMosaic.z+.5);
   float kind=mod(code,32.);
   vec2 sc=vMosaic.xy;
   bool isFloor=vWorld.y<.113;
   vec3 D=cameraPosition-uPlayer, V=vWorld-uPlayer;
   if(uPass<-.5&&vWorld.y<.05)discard;
   // The jamb, cornice and stair nosing may extend beyond the collision core.
   // Clear any raised stone actually intersecting a body before the sight test.
   if(uPass==0.&&vWorld.y>.157){
    if(dot(V.xz,V.xz)<.91)discard;
    if(uRival.w>0.&&distance(vWorld.xz,uRival.xz)<1.44)discard;
   }
   if(uPass==0.&&vWorld.y>.14&&code>=32.){
    float ceiling=uLimits[clamp(int(floor(code/32.))-1,0,31)];
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(vWorld.y>ceiling+.138*jitter)discard;
   }else if(uPass==0.&&vWorld.y>.14){
    float a=clamp(dot(V,D)/dot(D,D),0.,1.);
    float b=length(V-a*D);
    // The distance to the tracking camera can triple on a narrow screen.
    // Keep the silhouette clearance in metres, including close walls.
    float stepOut=dot(V.xz,D.xz)/max(.25,length(D.xz));
    float vanish=smoothstep(.08,.63,stepOut)*(1.-smoothstep(1.45+a*2.5,2.75+a*4.5,b));
    if(a>.2&&abs(vWorld.x)>uSize.x-1.72&&vWorld.x*D.x>0.)vanish=max(vanish,smoothstep(.7,1.45,vWorld.y));
    if(a>.2&&abs(vWorld.z)>uSize.y-1.72&&vWorld.z*D.z>0.)vanish=max(vanish,smoothstep(.7,1.45,vWorld.y));
    bool parapet=abs(vWorld.x)>uSize.x-2.87&&vWorld.x*D.x>0. || abs(vWorld.z)>uSize.y-2.87&&vWorld.z*D.z>0.;
    if(parapet&&stepOut>.57&&vWorld.y>mix(.82,.18,smoothstep(.9,3.6,stepOut)))discard;
    // The opponent's raised weapon must still read when the hero is at the far gate.
    // Clip intervening stone only, never punch into the floor behind the feet.
    if(uRival.w>0.){
     vec3 toEye=cameraPosition-uRival.xyz, toStone=vWorld-uRival.xyz;
     float along=clamp(dot(toStone,toEye)/max(dot(toEye,toEye),1.),0.,1.);
     float radius=uRival.w*(1.+along*.45);
     float miss=length(toStone-along*toEye);
     float ahead=dot(toStone.xz,toEye.xz)/max(.25,length(toEye.xz));
     float arch=smoothstep(.0,.62,ahead)*(1.-smoothstep(radius*.9,1.24*radius,miss));
     vanish=max(vanish,arch);
    }
    if(vanish>.49)discard;
   }
   vec4 lm=texture2D(uGround,.5+.5*vWorld.xz/uSize);
   vec4 vaulted=texture2D(uWindow,.5+.5*(vWorld.xz+uShaft.xy*vWorld.y)/uSize);
   bool engraved=kind>0.&&kind<=12.;
   bool windowPane=kind>=9.&&kind<=12.;
   bool metal=kind==13.||kind==7.;
   float slotId=kind==16.?13.:kind==17.?15.:kind==18.?0.:kind==13.?14.:kind;
   if(kind==22.)slotId=14.;
   if(kind==13.)sc=vWorld.xz*.72+vWorld.y*vec2(.537,.687);
   bool basalt=kind==19.||kind==20.||kind==21.;
   if(basalt){slotId=4.;sc+=vWorld.xz*.113+vWorld.y*vec2(.3,.73);}
   vec3 pigment=sampleCraft(slotId,sc);
   float plume=0.,sear=0.,scatterRock=0.,soot=0.,shed=0.;
   float patina=coarse(vWorld.xz*1.67+vWorld.y*1.07);
   if(basalt){
    vec2 xz=vWorld.xz;
    float lode=coarse(xz*.33+vec2(.6,.33)*coarse(xz*1.71));
    float fuel=.49+.33*sin(.73*uTime+4.7*lode)+.17*cos(xz.x*1.8-.79*uTime+xz.y);
    vec2 scorch=texture2D(uThermal,.5+.5*xz/uSize).rg;
    sear=scorch.r;
    vec4 stoneField=texture2D(uFissure,xz*.113+.039*patina);
    float edge=(1.-smoothstep(-.115,.019+.012*patina,vWorld.y))*(kind==21.?.046:1.);
    plume=(.16+.84*fuel)*smoothstep(.56,.74,lode)*edge;
    float grit=coarse(xz*9.33+patina);
    vec3 rock=sampleCraft(4.,xz*.169+.017*patina);
    float fault=smoothstep(.024,.077,stoneField.r);
    pigment=mix(rock,pigment,.21+.27*patina)*(vec3(.46)+.34*fault+.232*stoneField.a+.15*stoneField.g);
    float charred=smoothstep(.08,.89,lode);
    vec4 ash=texture2D(uFissure,xz*.324+stoneField.ga*.132);
    float crust=smoothstep(.19,.74,stoneField.g+.21*(ash.a-.5));
    float ashbed=smoothstep(.25,.78,ash.a)*smoothstep(.27,.69,ash.g);
    scatterRock=(.48+.52*crust)*(.6+.4*smoothstep(.027,.13,ash.r));
    diffuseColor.rgb*=mix(vec3(.47,.59,.973),vec3(.67,.51,.47),charred)*(.53+.72*grit+.22*ashbed)*pigment*1.716;
    soot=smoothstep(.027,.63,scorch.g*(.14+.77*ash.g+.61*grit));
    shed=smoothstep(.22,.73,ash.g*.59+stoneField.g*.47+.21*patina-.13);
    diffuseColor.rgb*=(.15+.561*scatterRock)*(.62+.72*shed)*(1.-.72*soot);
    float cleft=1.-smoothstep(.002,.097,ash.r);
    float cooled=(.29+.71*ash.g)*smoothstep(.57,.82,lode+.12*patina)*cleft;
    float live=(.28+fuel)*(.19+1.24*edge)*cooled;
    totalEmissiveRadiance+=vec3(1.49,.24,.036)*live;
    diffuseColor.rgb*=1.-.81*edge;
    float vein=1.-smoothstep(.012,.057,stoneField.r);
    float erupt=(kind==20.?.87:.216*edge)*(sear*1.47+plume*.76);
    float hot=sear*(.014+.509*edge+.311*vein+.146*cleft)*(.24+.987*grit)*(.41+.73*stoneField.a);
    hot+=smoothstep(.57,.84,ash.a)*sear*.172;
    float white=clamp((hot+erupt-.26)*1.37,.0,1.);
    totalEmissiveRadiance+=(erupt+hot)*mix(vec3(3.41,.245,.012),vec3(4.92,1.67,.087),white*white);
   }else if(engraved)diffuseColor.rgb*=pigment*(kind<5.?1.68:1.4);
   else if(kind==13.){
    float wear=smoothstep(.04,.42,dot(pigment,vec3(.32,.61,.07)));
    diffuseColor.rgb*=vec3(.24,.206,.17)+wear*vec3(.84,.76,.68);
    diffuseColor.rgb+=pigment*.072;
   }else if(kind>=16.&&kind<=18.)diffuseColor.rgb*=pigment*(kind==16.?1.67:kind==17.?1.85:2.21);
   else diffuseColor.rgb*=.79+.28*patina;
   float wetZone=coarse(vWorld.xz*.43)+.31*coarse(vWorld.zx*1.48+.33);
   float trace=isFloor?vaulted.a*smoothstep(.32,.98,patina*.53+wetZone*.62):0.;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.32,.207,.18),trace);
   float damp=isFloor?uDamp*smoothstep(.25,.91,wetZone+.23*uDamp):.0;
   if(kind==16.||kind==18.)damp*=.28;
   if(kind==17.)damp+=.32;
   if(basalt)damp=kind==21.?.036:(.128+.745*smoothstep(.22,.84,wetZone+.254*scatterRock-.245*shed))*(1.-.66*soot);
   float heightValue=(engraved||slotId==14.||kind>=16.?dot(pigment,vec3(.3,.57,.13)):.14*patina);
   if(basalt){
    // Height derivatives come from long-wavelength structure. Filter the
    // subpixel fragments into roughness rather than specular sparkles.
    vec2 st=vWorld.xz*.146;
    vec4 rockLow=texture2D(uFissure,st);
    heightValue=.48*rockLow.g+.19*rockLow.a+.147*rockLow.r+.07*scatterRock+.197*heightValue+.036*shed;
   }
   if(kind==22.){
    // Vellum has two stitched borders and a ragged carbonised edge.
    vec2 page=vMosaic.xy;
    vec2 fold=abs(page-.5);
    float edge=.5-max(fold.x,fold.y);
    float singe=smoothstep(.05,.27,edge+.26*coarse(vWorld.xz*14.)-.035);
    float rough=length(fwidth(page));
    vec2 lines=(page-.112)*vec2(24.,16.);
    float rowNoise=hsh(vec2(floor(lines.y),.2));
    float ink=step(.34,hsh(floor(lines)))*smoothstep(.07,.22,fract(lines.y))*(1.-smoothstep(.53,.79,fract(lines.y)));
    float liveInk=mix(ink,.22,smoothstep(.036,.161,rough));
    float block=smoothstep(.114,.157,edge)*(1.-smoothstep(.68+.146*rowNoise,.72+.146*rowNoise,page.x));
    float border=(1.-smoothstep(.009,.028,abs(edge-.095)))*.51;
    diffuseColor.rgb*=mix(vec3(.143,.071,.036),vec3(1.1,.98,.83),singe)*(.83+.19*patina)*(1.-.86*liveInk*block-border);
    heightValue=.26*patina-.28*border;
    damp=0.;
   }
   if(windowPane)totalEmissiveRadiance+=pigment*(uRoom==4.?3.54:1.92);
   if(kind==14.)totalEmissiveRadiance+=diffuseColor.rgb*(3.3+.23*sin(7.*uTime+vWorld.x));
   if(kind==15.){
    vec2 drift=vWorld.xz+vec2(vWorld.y*.15,-uTime*.41+vWorld.y);
    float bed=coarse(drift*1.86)+.47*coarse(drift*4.67+uTime*.25);
    float flame=smoothstep(.035,.228,abs(.76-bed)+.07*coarse(drift*14.));
    float crack=1.-flame;
    diffuseColor.rgb*=vec3(.144,.064,.056)*(.56+.68*crack);
    totalEmissiveRadiance+=vec3(4.08,.48,.03)*crack*crack+vec3(.33,.016,.002)*(.35+.72*bed);
   }
   `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
   float roughnessFactor=clamp((metal?.46:.88)-.49*damp+(.5-patina)*.19,.23,.99);
   `,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `
   float metalnessFactor=metal?.62:mix(.035,.10,damp);
   `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
   vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
   vec3 r1=cross(sy,normal),r2=cross(normal,sx);
   float det=dot(sx,r1);
   float depth=(basalt?.107:metal?.033:.043)*(1.-.63*damp);
   normal=normalize(normal*max(abs(det),.0000001)-sign(det)*(dFdx(heightValue)*r1+dFdy(heightValue)*r2)*depth);
   `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
   float g=smoothstep(.03,5.,vWorld.y);
   float contact=mix(lm.w,1.,g);
   vec3 spill=lm.rgb*(.54+.055*sin(7.*uTime+vWorld.z*4.))*(1.-.89*g);
   if(!windowPane&&kind!=14.&&kind!=15.&&!basalt){
    float level=uShaft.z;
    float reach=(1.-smoothstep(3.1,12.4,vWorld.y));
    float through=mix(level,1.,vaulted.r);
    float occlude=(1.-.51*trace)*(.946+.062*patina);
    float stage=mix(1.,through,reach*.946)*occlude;
    vec3 windowTint=uLamp*vaulted.g*(.72+.32*patina)+uIndirect*vaulted.b*.627;
    vec3 shaft=windowTint*reach*(1.1-.18*g)*(diffuseColor.rgb+.019);
    outgoingLight*=max(.196,stage);
    outgoingLight+=shaft*(metal?.524:1.);
   }
   outgoingLight=outgoingLight*contact+(diffuseColor.rgb+.028)*spill*2.96*contact*(metal?.31:1.);
   if(basalt){
    vec2 q=vWorld.xz+patina*.09;
    float smoke=coarse(q*.26+uTime*vec2(.059,.021));
    // Integrate reflected fire separately from the emissive fissures. The
    // chain can illuminate a bevel without also turning it into lava.
    vec3 R=normalize(vViewPosition);
    vec3 reflected=reflect(-R,normal);
    float maskLight=0., gloss=0.;
    for(int j=0;j<8;j++){
     vec4 handle=uBrand[j];if(handle.w<=0.)break;
     vec3 toSource=handle.xyz-vWorld;
     float d2=dot(toSource,toSource);
     vec3 toLight=mat3(viewMatrix)*toSource*inversesqrt(d2+.00001);
     float visibility=handle.w/(.45+.55*d2);
     float shine=max(0.,dot(reflected,toLight));
     float reflectedBand=pow(shine,mix(8.,29.,damp));
     maskLight+=visibility*(.23+.77*max(.0,dot(toLight,normal)));
     gloss+=visibility*reflectedBand;
    }
    float slope=clamp(normal.y*.55+.56,0.,1.);
    float stoneMask=(.17+.83*scatterRock)*(1.-.476*soot);
    outgoingLight*=.58+.32*scatterRock;
    outgoingLight+=soot*(.42+.58*scatterRock)*vec3(.004,.007,.011);
    outgoingLight+=vec3(1.375,.403,.092)*(.128+.52*diffuseColor.rgb)*maskLight*stoneMask;
    outgoingLight+=vec3(2.145,.795,.317)*gloss*(.183+.89*damp)*(.24+.91*slope)*stoneMask;
    outgoingLight+=vec3(.124,.051,.024)*plume;
    outgoingLight+=vec3(.006,.014,.046)*smoothstep(.39,.91,smoke);
    vec3 rim=normalize(vec3(-.593,.342,-.561));
    vec3 sky=normalize(mat3(viewMatrix)*rim);
    float streak=pow(max(dot(normalize(vViewPosition),reflect(-sky,normal)),0.),12.);
    outgoingLight+=vec3(.167,.244,.418)*(streak+.019)*(.14+.96*scatterRock)*damp*lm.w;
    outgoingLight+=vec3(.834,.364,.179)*pow(max(.0,dot(normalize(vViewPosition),reflect(-normalize(mat3(viewMatrix)*vec3(.48,.63,-.82)),normal))),29.)*damp*lm.w;
    vec3 lavaGlow=normalize(mat3(viewMatrix)*vec3(-.49,.53,-.43));
    float flashBand=pow(max(0.,dot(reflected,lavaGlow)),52.);
    outgoingLight+=vec3(.39,.17,.077)*flashBand*damp*damp*(.01+.87*shed)*stoneMask*contact;
   }
   if(isFloor&&uDamp>.89&&uRoom!=1.)outgoingLight*=.56;
   if(isFloor&&uRoom==8.){
    float scatter=smoothstep(.063,.82,wetZone-.186);
    outgoingLight+=vec3(.11,.16,.254)*scatter*scatter*contact;
   }
   if(vWorld.y>.09&&uRoom==13.){
    float veil=(1.-smoothstep(.0,1.45,vWorld.y))*smoothstep(.73,1.,sin(vWorld.y*7.+coarse(vWorld.xz*4.6-uTime)*8.));
    outgoingLight+=vec3(.02,.22,.24)*veil;
   }
   if(uRoom==4.||uRoom==3.){
    vec2 tc=mat2(.85,-.52,.52,.85)*vWorld.xz+vec2(.29,.41)*vWorld.y;
    float lane=floor((tc.x+2.)/4.);
    vec2 pr=vec2(tc.x*.25+.5,tc.y*.072+.52);
    float slot=1.-smoothstep(.46,.5,abs(fract(pr.x)-.5));
    float amt=slot*(1.-smoothstep(6.,9.,abs(tc.y)))*(.25+.75*coarse(tc*.27));
    vec3 stain=sampleCraft((tc.x<0.?9.:11.)+mod(lane,2.),pr);
    float screen=smoothstep(1.21,4.55,abs(vWorld.x)+abs(vWorld.z)*.27);
    // Reserve contrast for boots, the telegraph and weapon contacts. Keep
    // the stained caustics bright between combatants and on the far stone.
    float quiet=smoothstep(.47,2.84,length(vWorld.xz-uPlayer.xz));
    if(uRival.w>0.)quiet=min(quiet,smoothstep(uRival.w*.43,uRival.w*1.77,length(vWorld.xz-uRival.xz)));
    screen*=mix(.24,1.,quiet)*mix(.68,1.,1.-smoothstep(.0,.87,vWorld.y));
    if(windowPane)screen=0.;
    vec3 glassHue=tc.x<0.?vec3(.16,.92,1.61):vec3(1.49,.61,.18);
    float rays=smoothstep(.023,.19,max(stain.r,max(stain.g,stain.b)));
    vec3 castLight=stain*glassHue*(uRoom==3.?1.46:2.6)+.18*glassHue*rays;
    outgoingLight+=amt*castLight*(diffuseColor.rgb+.065)*(.11+.89*screen);
   }
   if(isFloor&&damp>.04&&uMirror>.01){
    vec4 proj=uView*vec4(vWorld.x,0.,vWorld.z,1.);
    vec2 uv=proj.xy/proj.w*.5+.5;
    vec3 wetN=normal*mat3(viewMatrix);
    vec3 observer=normalize(cameraPosition-vWorld);
    vec2 droplets=vec2(sin(4.*vWorld.z+1.5*uTime),cos(5.*vWorld.x-1.7*uTime));
    float shallow=1.-clamp(dot(observer,wetN),.0,1.);
    uv+=wetN.xz*(basalt?.021:.013)+droplets*(uRoom==1.?.0013:.00033);
    float safe=smoothstep(.0,.044,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    float xBlur=(basalt?.008:.004)*(.39+roughnessFactor);
    vec2 a=vec2(xBlur*.58,xBlur*.436),b=vec2(-a.y,a.x)*1.49;
    vec3 reflected=texture2D(uSpec,uv).rgb*.444;
    reflected+=.139*(texture2D(uSpec,uv-a).rgb+texture2D(uSpec,uv+a).rgb+
      texture2D(uSpec,uv-b).rgb+texture2D(uSpec,uv+b).rgb);
    float l=max(reflected.r,max(reflected.g,reflected.b));
    reflected/=1.+.41*max(.0,l-.78);
    float reflectivity=.225+.38*shallow*shallow;
    // Scorched crevices stay emissive. Only the planar crowns catch the whip.
    if(basalt)reflectivity*=.71*smoothstep(.48,.93,wetN.y)*smoothstep(-.05,.05,vWorld.y)*(1.-.81*sear);
    outgoingLight=mix(outgoingLight,reflected,reflectivity*damp*uMirror*safe);
   }
   #include <opaque_fragment>
   `,
      )
  }
  return mat
}
