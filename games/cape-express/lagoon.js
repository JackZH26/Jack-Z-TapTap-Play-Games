import * as T from './three.module.min.js'

import { hash } from './route.mjs'

export function causticTile() {
  const data = new Uint8Array(65536)
  for (let i = 0; i < data.length; i++) {
    const x = ((i % 256) * 12) / 256,
      y = (12 * Math.floor(i / 256)) / 256
    let nearest = 4,
      second = 4
    for (let u = Math.floor(x) - 1; u <= Math.floor(x) + 1; u++) {
      for (let v = Math.floor(y) - 1; v <= Math.floor(y) + 1; v++) {
        const key = ((u + 12) % 12) + ((v + 12) % 12) * 12
        const dx = u + hash(37, key, 1) - x,
          dy = v + hash(37, key, 2) - y
        const dist = dx * dx + dy * dy
        second = Math.min(second, Math.max(dist, nearest))
        nearest = Math.min(nearest, dist)
      }
    }
    data[i] = 255 * Math.exp(-14 * (second - nearest))
  }
  const tex = new T.DataTexture(data, 256, 256, T.RedFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = !0
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = !0
  return tex
}

export const lagoon =
  '\nvarying vec4 R;\nvarying vec3 P;\nuniform sampler2D ref, sand, lace, reef, shoal;\nuniform vec2 origin;\nuniform float horizontalScale;\nuniform vec3 sea, shine, mist;\nuniform float t, night, sunset, baseZ, mirrorWeight;\nuniform float piers[PIER_COUNT];\n\nfloat bathymetry(vec2 p) {\n  float shelf = sin(p.x*.19 + sin(p.y*.09)) * cos(p.y*.14);\n  return 1.8 + .65*shelf + 5.*smoothstep(9.,44.,abs(p.x)+7.*shelf);\n}\nvoid main(){\n  vec3 V = normalize(cameraPosition-P);\n  float dist = distance(P,cameraPosition);\n  vec2 p = P.xz;\n  vec2 ripple = vec2(sin(p.y*3.2+t+sin(p.x*1.7+t)),cos(p.x*2.7-t+sin(p.y*2.-t)));\n  ripple += .45*vec2(sin(6.*p.y-t),cos(5.*p.x+t));\n  vec3 N = normalize(vec3(.043*ripple.x,1.,.04*ripple.y));\n  vec3 ray = refract(-V,N,.75);\n  vec2 slope = ray.xz / max(.35,-ray.y);\n  vec2 bed = p + slope*bathymetry(p);\n  float depth = bathymetry(bed);\n  bed = p + slope*depth;\n  vec3 sandColor = texture2D(sand,bed/24.).rgb;\n  vec2 tile = bed / vec2(10.,13.);\n  vec2 cell = floor(tile);\n  float seed = fract(sin(dot(cell,vec2(42.13,67.7)))*3456.7);\n  vec2 q=fract(tile)-.5;\n  float angle=seed*6.28;\n  vec2 sampleUV=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*q;\n  sampleUV*=mix(1.48,2.75,seed);\n  sampleUV.y+=.078*sin(sampleUV.x*9.+seed*23.);\n  sampleUV.x*=.74+.4*fract(seed*17.);\n  vec3 coral=texture2D(reef,clamp(sampleUV+.5,.001,.999)).rgb;\n  coral=mix(coral,coral.gbr,.31*seed);\n  float mask=smoothstep(.012,.11,max(coral.r,max(coral.g,coral.b)))*\n    (1.-smoothstep(.42,.5,max(abs(sampleUV.x),abs(sampleUV.y))))*\n    (1.-smoothstep(40.,83.,dist));\n  sandColor=mix(sandColor,coral*vec3(1.32,1.05,1.),mask);\n  depth-=.52*mask;\n  vec2 uv = bed*.056 + ripple*.004 + sin(bed.yx*1.5+t*.4)*.009;\n  float caustic = texture2D(lace,uv+t*.009).r *\n     (.42 + texture2D(lace,uv.yx*.78-t*.013).r);\n  float light = (1.-night)*(1.-.65*sunset);\n  sandColor *= vec3(.92,1.,.98) + caustic*1.34*light;\n  // Refract only the submerged part of the nearest 24-unit bridge support.\n  float index = clamp(floor((-p.y-baseZ)/float(PIER_SPACING)+.5),0.,float(PIER_COUNT-1));\n  vec2 pier = vec2(piers[int(index)],-baseZ-index*float(PIER_SPACING));\n  vec2 offset = bed-pier;\n  float shadow = 1.-smoothstep(1.,2.7,length((offset-vec2(2.,1.))*vec2(.56,.84)));\n  sandColor *= 1.-.40*shadow;\n  vec2 inv = sign(slope)/max(abs(slope),vec2(.0001));\n  vec2 a = (pier-p-1.1)*inv, b = (pier-p+1.1)*inv;\n  vec2 lo = min(a,b), hi = max(a,b);\n  float hit = max(0.,max(lo.x,lo.y));\n  if(hit < min(depth,min(hi.x,hi.y))){\n    depth = hit;\n    sandColor = vec3(.32,.50,.50) * (.8+.4*caustic);\n  }\n  vec3 transmission = exp(-vec3(.39,.112,.102)*depth/max(.4,-ray.y));\n  vec2 swim=(p+slope*.16-origin)/vec2(48.,-80.)+.5;\n  float fade=1.-smoothstep(.40,.495,max(abs(swim.x-.5),abs(swim.y-.5)));\n  vec4 animals=texture2D(shoal,clamp(swim,.001,.999));\n  float shadowFish=texture2D(shoal,clamp(swim+vec2(-.009,.008),.001,.999)).a;\n  sandColor*=1.-.22*fade*shadowFish;\n  vec3 water = mix(sea,sandColor*mix(vec3(1.),vec3(.12,.18,.37),night)\n      *mix(vec3(1.),vec3(1.,.59,.55),sunset),transmission);\n  vec3 skin=animals.rgb*1.23*vec3(.94,1.,1.)*(1.+.45*caustic*light);\n  skin*=mix(vec3(1.),vec3(.31,.41,.65),night);\n  water=mix(water,skin+sea*.15,animals.a*fade*.94);\n  vec2 st = R.xy/max(.001,R.w)*.5+.5 + ripple*.005;\n  float edge = min(min(st.x,st.y),min(1.-st.x,1.-st.y));\n  vec3 reflected = mix(mix(sea,mist,.55),texture2D(ref,clamp(st,.001,.999)).rgb,\n      smoothstep(.0,.05,edge)*mirrorWeight*(1.-smoothstep(90.,185.,dist)));\n  float f = .025+.915*pow(1.-clamp(dot(N,V),0.,1.),5.);\n  float glitter = smoothstep(1.08,1.42,ripple.x)*smoothstep(.72,1.3,ripple.y);\n  vec3 color = mix(water,reflected,f) + shine*glitter*.35*exp(-dist*.017);\n  vec3 eye=(viewMatrix*vec4(-V,0.)).xyz;\n  float sx=eye.x*horizontalScale/max(.2,-eye.z);\n  float strand=sx+.405+.13*ripple.x+.038*sin(1.3*p.x+t);\n  float gold=exp(-abs(strand)*8.)*(.17+.87*smoothstep(.1,1.2,ripple.y));\n  float sunsetLight=sunset*smoothstep(15.,65.,dist);\n  color=mix(color,vec3(.58,.255,.38),sunsetLight*.34);\n  color+=sunsetLight*vec3(1.,.50,.16)*gold;\n  vec3 horizonColor=mix(mist,vec3(.17,.52,.71),.42*(1.-sunset-night));\n  gl_FragColor = vec4(mix(color,horizonColor,smoothstep(90.,446.,dist)),1.);\n  #include <colorspace_fragment>\n}'

export const horizon =
  '\nvarying vec3 D;\nuniform sampler2D cloudBank,dusk;\nuniform float skyTime, twilight, night, horizontalScale;\nuniform vec3 zen, horizon, farWater;\nvoid main(){\n  vec3 d=normalize(D);\n  vec3 eye=(viewMatrix*vec4(d,0.)).xyz;\n  // Fit the painted coast to the visible frustum, including landscape screens.\n  float screenX=eye.x*horizontalScale/max(.2,-eye.z);\n  float u=.5+screenX*.405+d.x*.055+sin(skyTime*.012)*.012;\n  float v=.116+max(-.04,d.y)*2.34;\n  vec3 paint=texture2D(cloudBank,vec2(clamp(u,.002,.998),clamp(v,.004,.997))).rgb;\n  float value=dot(paint,vec3(.24,.60,.16));\n  vec3 evening=texture2D(dusk,vec2(clamp(u,.002,.998),clamp(v,.004,.997))).rgb;\n  vec3 moon=mix(vec3(.09,.13,.30),vec3(.57,.57,.78),pow(value,3.));\n  vec3 tint=mix(mix(paint,evening,twilight),moon,night);\n  vec3 base=mix(horizon,zen,smoothstep(.0,.38,d.y));\n  float weight=smoothstep(-.045,.0,d.y)*(1.-smoothstep(.96,1.35,v));\n  u=clamp(u,0.,1.);\n  vec3 c=mix(base,pow(tint,vec3(2.2)),weight);\n  vec2 skyUV=vec2(u,v)*vec2(96.,43.);\n  float star=fract(sin(dot(floor(skyUV),vec2(13.7,47.3)))*4212.);\n  float radius=length(fract(skyUV)-.5);\n  c+=night*step(.955,star)*smoothstep(.3,.6,v)*(1.-smoothstep(.015,.085,radius))*\n     (.53+.21*sin(skyTime*1.4+star*91.));\n  float windows=step(.77,star)*smoothstep(.66,.82,u)*(1.-smoothstep(.19,.34,v));\n  c+=night*windows*smoothstep(.115,.13,v)*vec3(.83,.46,.16)*(1.-smoothstep(.03,.17,radius));\n  float disc=length(vec2(eye.x+.405/horizontalScale,d.y-mix(.112,.034,twilight)));\n  c+=twilight*vec3(1.,.38,.085)*(.52*exp(-disc*14.)+.26*exp(-disc*45.));\n  c+=vec3(1.,.78,.56)*(.9*twilight+.54*night)*(1.-smoothstep(.019,.021,disc)+.13*exp(-disc*20.));\n  vec3 waterline=mix(farWater,vec3(.17,.52,.71),.42*(1.-twilight-night));\n  c=mix(c,waterline,1.-smoothstep(-.023,-.001,d.y));\n  gl_FragColor=vec4(c,1.);\n  #include <colorspace_fragment>\n}'
