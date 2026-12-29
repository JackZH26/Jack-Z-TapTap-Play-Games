'use strict'

const $ = (s) => document.querySelector(s),
  view = $('#view'),
  hud = $('#hud'),
  main = $('main'),
  tip = $('#tip'),
  pause = $('#pause')

const { sin, cos, atan, abs, PI, sqrt, min, max, exp, floor } = Math,
  clamp = (x, a, b) => min(b, max(a, x))

let seed = 893721

const routeSalt = 437

function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}

function canvas(w, h) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

const LOOP = 2112

const tunnel = {
  route: 4,
  start: 400,
  end: 576,
  spacing: 16,
}

const coveredSection = (s) => routeIndex === tunnel.route && s + 48 > tunnel.start && s < tunnel.end

function circuit(fn, z) {
  z = ((z % 2112) + 2112) % 2112
  if (z < 1680) {
    return fn(z)
  }
  let k = (z - 1680) / 432
  k = k * k * (3 - 2 * k)
  return fn(z) * (1 - k) + fn(z - 2112) * k
}

let routeIndex = 0

const bend = (z) =>
    -9 * cos(z / 44 + 1.17 * routeIndex) + 11 * sin(z / 86 - 0.8 * routeIndex) + 29 * sin(z / 176 + routeIndex),
  climb = (z) => 0.62 * cos(z / 62) + 1.1 * sin(z / 122),
  path = (z) => circuit(bend, z),
  rise = (z) => circuit(climb, z),
  yaw = (z) => atan(0.5 * (path(z + 1) - path(z - 1))),
  bank = (x, a) =>
    circuit(
      (z) =>
        rise(z) +
        min(1, max(0, (abs(x) - 4.1) / 11)) *
          (0.48 + 1.18 * sin(0.049 * z + 0.11 * x) + 1.29 * cos(0.025 * z + 0.18 * x)) +
        max(0, 0.018 * (abs(x) - 16)) * (sin(0.04 * z) + 0.6),
      a,
    )

const gl = view.getContext('webgl2', {
  antialias: !0,
  alpha: !1,
  preserveDrawingBuffer: !1,
})

const pics = {},
  assets = window.images || {}

let lakeTex, feastTex

let H = 1152,
  extra = 0,
  res = 1

let program,
  groundTexture,
  sprites,
  skyTex,
  carBatch,
  loc = {},
  scene = []

function shader(type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw Error(gl.getShaderInfoLog(s))
  }
  return s
}

function texture(c, wrap = !1) {
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
  gl.generateMipmap(gl.TEXTURE_2D)
  for (let p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, p, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  let an = gl.getExtension('EXT_texture_filter_anisotropic')
  an && gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4)
  return t
}

function prepareRoad() {
  if (!gl) {
    throw Error('需要支持 WebGL 2 的浏览器')
  }
  program = gl.createProgram()
  gl.attachShader(
    program,
    shader(
      gl.VERTEX_SHADER,
      '\n layout(location=0) in vec3 pos;\n layout(location=1) in vec2 uv;\n layout(location=2) in vec3 info;\n uniform vec3 eye; uniform vec4 proj; uniform vec4 rot;\n uniform float tile;uniform float mirror; out vec2 v; out float d; out vec3 attr;out vec3 world;\n void main(){\n  v=uv; attr=info;world=pos;\n  if(info.x< -0.5){gl_Position=vec4(pos.xy,.99999,1.); d=0.;return;}\n  vec3 t=pos-eye;t.z+=tile;\n  if(mirror>.5){\n    float b=mod(pos.z,2112.),k=smoothstep(1680.,2112.,b);\n    float h=mix(.62*cos(b/62.)+1.1*sin(b/122.),.62*cos((b-2112.)/62.)+1.1*sin((b-2112.)/122.),k);\n    t.y=2.*h-pos.y-eye.y;\n  }\n  float z=t.z*rot.x+t.x*rot.y;\n  vec2 q=vec2(t.x*rot.x-t.z*rot.y,t.y);\n  q=vec2(q.x*rot.z-q.y*rot.w,q.y*rot.z+q.x*rot.w);\n  gl_Position=vec4(q*proj.xy+proj.zw*z,z*1.0005-.8,z);\n  d=z;\n }',
    ),
  )
  gl.attachShader(
    program,
    shader(
      gl.FRAGMENT_SHADER,
      "\n uniform sampler2D tex,noiseMap,sky,pavement,meadow,pierre,mirrorMap;\n uniform highp sampler2DShadow shadowMap;\n uniform vec4 sun;uniform float meal;uniform vec2 climate;uniform vec4 haunt;uniform vec2 valley;\n uniform vec3 tunnelSpan;\n uniform vec3 eye; uniform float mirror;\n uniform vec4 screen;\n in vec2 v; in float d; in vec3 attr; in vec3 world;\n out vec4 outColor;\n float noise2(vec2 p){return texture(noiseMap,p).r-.5;}\n float soft(float x,float a,float b){return smoothstep(a,b,x);}\n float band(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,x);}\n float gray(vec3 c){return dot(c,vec3(.22,.69,.09));}\n float lightAt(vec3 pos){\n  // Directional shadow atlas. Same basis as the light's depth pass.\n  vec2 q=pos.xz+vec2(.46,-2.65)*pos.y;\n  float stripe=clamp(floor((q.y+48.)/640.),0.,3.);\n  vec2 uv=vec2((q.x+64.)/128.,(q.y+56.-stripe*640.)/656.);\n  if(uv.x<=.003||uv.x>=.997)return 1.;\n  uv.x=(uv.x+stripe)*.25;\n  float z=.8-(pos.y+.13)/40.;\n  vec2 o=vec2(.49/2048.,.49/2048.);\n  return .25*(texture(shadowMap,vec3(uv+o,z))+texture(shadowMap,vec3(uv-o,z))+texture(shadowMap,vec3(uv+vec2(o.x,-o.y),z))+texture(shadowMap,vec3(uv+vec2(-o.x,o.y),z)));\n }\n vec3 terrain(float sunlit,vec2 frag,float flare){\n  float a=abs(v.x),z=v.y;\n  float n=noise2(v*.058),m=noise2(v*.46),g=noise2(v*.008);\n  float grain=noise2(v*.19);\n  float x=a+n*.08+m*.04+grain*.03;\n  float lane=abs(a-1.79);\n  vec2 tc=vec2(v.x*.114+.50,z*.057);\n  vec3 base=texture(pavement,tc).rgb;\n  float grit=gray(base)-.343;\n  vec3 asphalt=vec3(.32,.33,.349)+grit*1.1+.10*grain+.085*n+.048*m+.11*g+.07*noise2(v*vec2(.12,.003));\n  float tire=band(abs(lane-.84),.16,.16);\n  asphalt+=.017*band(lane,.55,.32)-.038*tire;\n  asphalt+=vec3(.13,.113,.085)*soft(x,3.52,4.);\n  float aa=clamp(fwidth(a)*.55,.006,.12);\n  float worn=a+n*.019+grain*.009;\n  float divider=sin((z-8.)/68.)>.5?band(worn,.071,aa)*smoothstep(.0,.12,3.-abs(mod(z,12.)-6.)):band(worn,.067,aa);\n  float marks=max(divider,band(abs(worn-3.46),.078,aa));\n  float wear=clamp(.87+grain*.61+n*.28+g*.31,0.,1.);\n  asphalt=mix(asphalt,mix(vec3(.99,.71,.25),vec3(.89,.87,.77),step(1.,a))+grain*.18,marks*wear);\n  vec3 soil=base*vec3(1.15,1.07,.91)+.14*g+.13*m;\n  vec3 grass=texture(meadow,v*.16).rgb;\n  vec3 wide=texture(meadow,world.zx*.038).rgb;\n  grass=mix(grass,wide,.42)+g*.12;\n  grass*=mix(vec3(.79,.86,.8),vec3(1.19,1.097,.855),smoothstep(-.1,.2,g+.2*sin(.5*a+.12*z)));\n  vec3 c=mix(asphalt,soil,soft(x,3.78,3.98));\n  c=mix(c,grass,soft(x+n*.47,4.07,4.39));\n  return c;\n }\n void main(){\n  vec2 frag=gl_FragCoord.xy*screen.xy;\n  vec2 toSun=(frag-vec2(screen.z,screen.w))*vec2(1.,screen.x/screen.y);\n  float flare=exp(-3.45*length(toSun))*(1.-climate.x);\n  vec2 hillside=vec2(.45+(frag.x-.5)*.76,clamp(.47+(1.-frag.y-sun.z)*(.465/max(.42,sun.z)),.002,.998));\n  float kind=attr.x;\n  if(kind<-.5){\n    float f=mirror>0.5?2.*sun.z-v.y:v.y;\n    vec2 p=vec2(sun.x+(v.x-.5)*sun.y,(f-sun.z)*sun.w+.85-.095*valley.x);\n    vec3 l=texture(sky,vec2(1.-abs(mod(p.x,2.)-1.),clamp(p.y,.001,.994))).rgb;\n    vec3 moon=vec3(.024,.054,.092)+gray(l)*vec3(.29,.48,.67);\n    vec3 skyLight=mix(l*1.16,moon,climate.x);\n    if(valley.x>.5)skyLight=l*vec3(.83,1.02,1.05);\n    skyLight=mix(skyLight,vec3(.22,.29,.32),valley.y*smoothstep(.31,.88,p.y));\n    if(haunt.w>0.)skyLight=mix(vec3(.063,.108,.145),texture(sky,hillside).rgb*1.18,haunt.w);\n    outColor=vec4(skyLight,1.);return;\n  }\n  vec3 c; float alpha=1.;\n  if(kind>1.5&&kind<3.5){\n    float f=kind>2.5?1.-smoothstep(.1,1.,length(v)):texture(tex,v).a;\n    outColor=vec4(.041,.049,.065,f*attr.y*(1.-smoothstep(56.,121.,d)));return;\n  }\n  float sunlit=lightAt(world);\n  float dark=climate.x;\n  float lampZ=mod(world.z,48.)-24.;\n  float lampX=world.x-eye.x+4.86;\n  // Road markings and wet asphalt are in spline space.\n  if(kind<.5)lampX=v.x+3.2;\n  float pool=exp(-.029*lampZ*lampZ-.044*lampX*lampX);\n  float beamX=(frag.x-.5)*d*1.19;\n  float beam=1.-smoothstep(1.15+.085*d,2.65+.135*d,abs(beamX));\n  beam*=1.-smoothstep(12.,39.,d);\n  beam*=1.-smoothstep(eye.y-.38,eye.y+.54,world.y);\n  beam*=1.+haunt.x*1.32;\n  pool*=1.-haunt.y;\n  float dz=0.,tubes=0.,inside=0.;\n  if(tunnelSpan.y>0.){\n   float shelter=min(world.z-tunnelSpan.x,tunnelSpan.y-world.z);\n   inside=smoothstep(-2.,4.,shelter);\n   dz=mod(world.z-tunnelSpan.x,tunnelSpan.z)-tunnelSpan.z*.5;\n   tubes=exp(-.070*dz*dz);\n   pool=mix(pool,(.075+.45*tubes)*(.7+.3*smoothstep(0.,3.,abs(v.x))),inside);\n  }\n  vec3 warm=mix(vec3(1.,.62,.31),vec3(.55,.83,.98),haunt.z);\n  vec3 ambient=mix(vec3(.54,.57,.68),vec3(.06,.102,.154),dark);\n  vec3 light=ambient*(.78+.37*sunlit)+vec3(.94,.94,.78)*beam*(.66+.46*dark)+warm*pool*1.38;\n  vec3 emit=vec3(0.);\n  if(kind<.5){\n   c=terrain(sunlit,frag,flare)*light;\n\n   if(abs(v.x)<4.){\n    float n=noise2(v*vec2(.61,.91));\n    float wet=clamp(.45+.39*climate.y+noise2(v*.047)+n*.46,0.,1.);\n    vec3 reflected=textureLod(mirrorMap,frag+vec2(.009*n,.045*noise2(v*.29)),2.85-2.4*wet).rgb;\n    c=mix(c,reflected,(.085+.33*wet)*smoothstep(1.,13.,d));\n    float glint=mix(v.x+2.85,abs(v.x)-3.06,inside);\n    c+=warm*pool*exp(-glint*glint*1.3)*(.33+n*.65)*wet;\n    if(inside>0.)c+=vec3(1.,.62,.29)*inside*tubes*wet*exp(-glint*glint*7.)*(.17+.32*n);\n   }\n  }else if(kind<1.5){\n   vec2 at=v;\n   // Local movement in the dinner scene, with the chair legs anchored to the road.\n   if(attr.z>15.5&&attr.z<16.5){\n    vec2 seat=(v*vec2(3072.,2048.)-vec2(1320.,1747.))/vec2(395.,280.);\n    float lift=sin(meal*2.6+world.z*1.23+floor(seat.x*6.)*.89);\n    float chin=smoothstep(.04,.17,seat.y)*(1.-smoothstep(.22,.49,seat.y));\n    at.y+=.0012*chin*lift+.0024*exp(-pow(abs(seat.y-.37)*18.,2.))*lift;\n   }\n   vec4 f=texture(tex,at);\n   if(f.a<.39)discard;\n   alpha=smoothstep(.385,.54,f.a);\n   if(attr.z>44.5){\n    alpha*=attr.y;\n    c=f.rgb*(light*.73+vec3(.24,.27,.34));\n    if(attr.z>46.5)emit=vec3(1.6,.048,.01)*smoothstep(.27,.6,f.r-f.g);\n   }else if(attr.z>13.5&&attr.z<17.5){\n    c=f.rgb*(vec3(.44,.47,.55)+.54*light);\n    c*=attr.y;\n   }else if(attr.z<16.&&v.y<.5&&abs(attr.z-3.)>.2&&abs(attr.z-6.)>.2){\n    c=mix(vec3(gray(f.rgb)),f.rgb,.62)*attr.y*light*vec3(.6,.77,.8);\n   }else{\n    float shine=smoothstep(.4,.88,f.r)*smoothstep(.08,.34,f.r-f.b);\n    if(abs(attr.z-12.)<.1||abs(attr.z-3.)<.1)shine=0.;\n    emit=f.rgb*shine*1.43;\n    c=f.rgb*attr.y*(light+vec3(.33,.38,.40));\n   }\n  }else if(kind>13.5){\n   c=vec3(.35,.17,.05);\n   emit=vec3(.74,.44,.14)*(.84+.16*noise2(v*6.));\n  }else if(kind>11.5){\n   float r=dot(v,v);\n   float power=exp(-r*108.)*1.6+exp(-r*12.)*.48+exp(-r*3.)*.125;\n   vec3 lamp=kind<12.5?vec3(1.,.86,.58):vec3(1.,.07,.016);\n   outColor=vec4(lamp,clamp(power*attr.y*(1.-smoothstep(86.,163.,d)),0.,1.));return;\n  }else if(kind<4.5)c=vec3(attr.y)*light;\n  else if(kind<5.5)c=mix(vec3(.2),vec3(.78,.84,.85),attr.y)*(light+.08);\n  else if(kind<6.5)c=texture(pierre,v).rgb*attr.y*light;\n  else if(kind<7.5){\n   float r=length(v);\n   if(r>1.)discard;\n   float strength=exp(-11.*r)+.19*exp(-4.65*r);\n   outColor=vec4(1.,.71+strength,.35+strength,clamp(strength*2.,0.,1.)*(1.-haunt.y)*(1.-smoothstep(96.,190.,d)));return;\n  }else if(kind<8.5){\n   // Metres along the road and up the lining. Neither coordinate resets at a chunk.\n   float h=v.y;\n   float stain=noise2(v*vec2(.078,.008))+.45*noise2(v*vec2(.31,.022));\n   float concrete=gray(texture(pavement,v*.13).rgb);\n   float grime=.92+.32*stain+.56*(concrete-.36)+.17*noise2(v*.034);\n   float paint=1.-smoothstep(2.10,2.13,h+.035*stain);\n   vec3 base=mix(vec3(.31,.30,.29),vec3(.71,.72,.67),paint);\n   base=mix(base,vec3(.24,.38,.36),band(abs(h-1.15),.115,.014));\n   float joint=band(abs(mod(v.x+4.,8.)-4.),.017,.012);\n   base*=grime*(1.-.24*joint)*(.55+.45*smoothstep(.08,.76,h));\n   float offset=h-5.74;\n   float nearBulb=exp(-.32*offset*offset-.17*dz*dz);\n   vec3 sodium=vec3(1.,.64,.33);\n   c=base*(vec3(.12,.16,.20)+sodium*(.085+.39*tubes+1.38*nearBulb)+beam*.63);\n   emit=sodium*.43*nearBulb*nearBulb;\n  }else if(kind<9.5){\n   // Weathered portal concrete with hazard paint at the feet of the arch.\n   float grain=gray(texture(pavement,v*.21).rgb)+.28*noise2(v*vec2(.08,.27));\n   vec3 face=vec3(.56,.57,.55)+grain*.4;\n   if(v.x<1.64)face=mix(vec3(.085),vec3(.99,.64,.12),step(.5,fract(v.x*2.55-v.y)));\n   c=face*attr.y*(vec3(.31,.38,.48)+beam*.84);\n  }else if(kind<10.5){\n   // Project in world space to avoid pinching or mirrored seams above the arch.\n   vec2 cliff=world.xy+vec2(.24,-.19)*world.z;\n   float veins=noise2(cliff*.011)+.31*noise2(cliff*.063);\n   vec3 rock=texture(pierre,cliff*.09+veins*.09).rgb;\n   vec3 moss=texture(meadow,cliff*.135).rgb;\n   c=mix(rock,moss,smoothstep(-.23,.14,veins));\n   c*=vec3(.16,.23,.26)*(.87+.68*veins);\n  }else{\n   c=vec3(.22,.14,.09);\n   emit=vec3(1.65,1.14,.61);\n  }\n  float haze=1.-exp(-max(d-4.,0.)*mix(.006,.028,dark));\n  vec3 air=mix(vec3(.49,.38,.405),vec3(.069,.119,.151),dark);\n  air=mix(air,vec3(.067,.064,.068),inside);\n  c=mix(c,air,haze*.93)+emit*(1.-haze*.6);\n  c=mix(c,vec3(.24,.30,.34),valley.y*smoothstep(4.,86.,d));\n  if(kind<.5&&haunt.w>0.)c=mix(c,texture(sky,hillside).rgb*1.2,haunt.w*smoothstep(9.,37.,d));\n  alpha*=1.-smoothstep(205.,304.,d);\n  outColor=vec4(c,alpha);\n }",
    ),
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)
  for (let n of [
    'meal',
    'valley',
    'haunt',
    'tile',
    'climate',
    'eye',
    'proj',
    'rot',
    'sun',
    'tex',
    'noiseMap',
    'sky',
    'meadow',
    'pierre',
    'pavement',
    'mirrorMap',
    'shadowMap',
    'mirror',
    'screen',
    'tunnelSpan',
  ]) {
    loc[n] = gl.getUniformLocation(program, n)
  }
  let noise = canvas(512, 512),
    ct = noise.getContext('2d'),
    img = ct.createImageData(512, 512)
  for (let j = 0; j < img.data.length; j += 4) {
    img.data[j] = 255 * rand()
    img.data[j + 3] = 255
  }
  ct.putImageData(img, 0, 0)
  groundTexture = texture(noise, !0)
}

function initRenderer() {
  skyTex = texture(pics.hills)
  lakeTex = texture(pics.lake)
  feastTex = texture(pics.feast)
  sprites = texture(atlas())
  signKey = signLanguage()
  const asphalt = texture(pics.tarmac, !0),
    meadow = texture(pics.scrub, !0),
    pierre = texture(pics.pierre, !0)
  for (let [i, n, t] of [
    [0, 'tex', sprites],
    [1, 'noiseMap', groundTexture],
    [2, 'sky', skyTex],
    [3, 'pavement', asphalt],
    [4, 'meadow', meadow],
    [7, 'pierre', pierre],
  ]) {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.uniform1i(loc[n], i)
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  backdrop = buffer([
    -1, -1, 0, 0, 1, -1, 0, 0, 1, -1, 0, 1, 1, -1, 0, 0, 1, 1, 0, 1, 0, -1, 0, 0, -1, -1, 0, 0, 1, -1, 0, 0, 1, 1,
    0, 1, 0, -1, 0, 0, -1, 1, 0, 0, 0, -1, 0, 0,
  ])
  carBatch = buffer([])
  lighting()
  initLens()
}

let reflection, mirrorFBO, shadowDepth, shadowFBO, shadowProgram

const MW = 384,
  MH = 320

function target(unit, w, h, depth) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  let tx = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tx)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    depth ? gl.DEPTH_COMPONENT16 : gl.RGBA8,
    w,
    h,
    0,
    depth ? gl.DEPTH_COMPONENT : gl.RGBA,
    depth ? gl.UNSIGNED_SHORT : gl.UNSIGNED_BYTE,
    null,
  )
  for (let p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, depth ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  depth && gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
  let fb = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    depth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    tx,
    0,
  )
  if (depth) {
    gl.drawBuffers([gl.NONE])
    gl.readBuffer(gl.NONE)
  } else {
    let rb = gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb)
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw Error('Lighting buffer unsupported')
  }
  return [tx, fb]
}

function drawShadow(m, S) {
  gl.useProgram(m)
  gl.enable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  for (let i = 0; i < 4; i++) {
    gl.viewport((S / 4) * i, 0, S / 4, S)
    gl.uniform1f(gl.getUniformLocation(m, 'stripe'), i)
    for (let b of scene) {
      b.s > 640 * i - 160 && b.s < 640 * i + 700 && draw(b.obj)
    }
  }
}

function lighting() {
  ;[shadowDepth, shadowFBO] = target(5, 2048, 2048, !0)
  let m = (shadowProgram = gl.createProgram())
  gl.attachShader(
    m,
    shader(
      gl.VERTEX_SHADER,
      '\n layout(location=0) in vec3 pos;layout(location=1) in vec2 uv;layout(location=2) in vec3 info;\n uniform float stripe;out vec2 v;out float kind;\n void main(){\n  vec2 q=pos.xz+vec2(.46,-2.65)*pos.y;\n  gl_Position=vec4(q.x/64.,(q.y+56.-stripe*640.)/328.-1.,.6-pos.y/20.,1.);\n  v=uv;kind=info.x;\n }',
    ),
  )
  gl.attachShader(
    m,
    shader(
      gl.FRAGMENT_SHADER,
      '\n in vec2 v; in float kind; uniform sampler2D tex;\n void main(){if(kind<1.5&&texture(tex,v).a<.5)discard;}',
    ),
  )
  gl.linkProgram(m)
  if (!gl.getProgramParameter(m, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(m))
  }
  gl.useProgram(program)
  gl.uniform1i(loc.shadowMap, 5)
  ;[reflection, mirrorFBO] = target(6, MW, MH, !1)
  gl.uniform1i(loc.mirrorMap, 6)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.enable(gl.BLEND)
}

let lensProgram, lensFrame, lensLoc

function initLens() {
  const p = (lensProgram = gl.createProgram())
  gl.attachShader(
    p,
    shader(
      gl.VERTEX_SHADER,
      '\n layout(location=0) in vec3 pos;out vec2 uv;\n void main(){gl_Position=vec4(pos.xy,0.,1.);uv=pos.xy*.5+.5;}',
    ),
  )
  gl.attachShader(
    p,
    shader(
      gl.FRAGMENT_SHADER,
      '\n uniform sampler2D frame;\n uniform vec4 lens;\n in vec2 uv;out vec4 color;\n float luminance(vec3 c){return dot(c,vec3(.22,.68,.1));}\n float random(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}\n void main(){\n  vec3 c=textureLod(frame,uv,0.).rgb;\n  vec3 avg=textureLod(frame,uv,1.1).rgb;\n  vec3 soft=textureLod(frame,uv,3.2).rgb;\n  vec3 glow=textureLod(frame,uv,5.).rgb;\n  float border=smoothstep(.04,.19,length(c-avg));\n  c=mix(c,avg,.10+border*.22);\n  vec2 dist=lens.xy-uv;float radius=length(dist*vec2(1.,lens.w/lens.z));\n  float exposure=smoothstep(.60,.93,luminance(textureLod(frame,lens.xy,4.).rgb));\n  // Integrate scattering along occluded light paths. A slight dither avoids radial bands.\n  float r=random(gl_FragCoord.xy);\n  c+=max(soft-.55,0.)*.26+max(glow-.38,0.)*.28;\n  // Subtle windshield dust is only visible near a bright light source.\n  float speck=smoothstep(.92,1.,random(floor(uv*vec2(355.,327.))));\n  c+=vec3(1.,.84,.68)*exposure*speck*.104*exp(-radius*6.);\n  c=mix(c,vec3(luminance(c)),.045);\n  c=(c-.28)*1.055+.278;\n  c+=vec3(.004,.017,.033)*(1.-smoothstep(.05,.5,c.g));\n  c*=1.-.32*dot(uv-.5,uv-.5);\n  c=min(c,vec3(.84))+.16*(1.-exp(-max(c-.84,vec3(0.))*6.3));\n  color=vec4(c+(r-.5)*.009,1.);\n }',
    ),
  )
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(p))
  }
  gl.useProgram(p)
  gl.uniform1i(gl.getUniformLocation(p, 'frame'), 8)
  lensLoc = gl.getUniformLocation(p, 'lens')
  gl.activeTexture(gl.TEXTURE8)
  lensFrame = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, lensFrame)
  for (let e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.useProgram(program)
}

let frameW, frameH

function optics(x, y) {
  gl.activeTexture(gl.TEXTURE8)
  if (view.width !== frameW || view.height !== frameH) {
    frameW = view.width
    frameH = view.height
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, frameW, frameH, 0, gl.RGB, gl.UNSIGNED_BYTE, null)
  }
  gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, frameW, frameH)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.useProgram(lensProgram)
  gl.disable(gl.DEPTH_TEST)
  gl.uniform4f(lensLoc, x, y, frameW, frameH)
  draw(backdrop)
  gl.useProgram(program)
}

let backdrop

let shadows = []

function shadeAt(z) {
  let shade = 0
  for (let [center, w] of shadows) {
    let a = abs(z - center)
    a < w && (shade = max(shade, (1 - a / w) * (0.46 + 0.06 * sin(2 * z))))
  }
  return shade
}

const coords = []

let signKey

const signLanguage = () => nightText.locale() + '|' + nightText.line('白 水 隧 道')

function refreshSigns() {
  const key = signLanguage()
  if (signKey === key || !sprites) {
    return
  }
  const active = gl.getParameter(gl.ACTIVE_TEXTURE)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, sprites)
  coords.length = 0
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas())
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.activeTexture(active)
  signKey = key
}

function atlas() {
  const sheet = canvas(3072, 2048),
    ctx = sheet.getContext('2d', {
      willReadFrequently: !0,
    })
  let foliage = [
    [0, 0, 357, 404],
    [432, 0, 637, 406],
    [721, 6, 1080, 405],
    [870, 0, 986, 264],
    [0, 429, 360, 702],
    [721, 424, 1080, 711],
    [530, 292, 793, 496],
    [361, 418, 719, 709],
  ]
  const houses = [
    [43, 1, 278, 149],
    [365, 2, 597, 147],
    [49, 151, 274, 282],
    [342, 148, 608, 281],
    [124, 284, 187, 426],
    [338, 281, 610, 425],
  ]
  for (let i = 0; i < 14; i++) {
    const car = [3, 6, 11, 12].indexOf(i)
    if (car >= 0) {
      const [l, t, r, b] = [
        [9, 35, 316, 301],
        [337, 5, 641, 309],
        [12, 357, 312, 639],
        [377, 328, 603, 644],
      ][car]
      const sc = pics.cars.width / 650,
        x = (i % 4) * 512 + 8,
        y = 3 === i ? 148 : 512 * floor(i / 4) + 8
      const h = 3 === i ? 354 : 492,
        w = Math.round((h * (r - l)) / (b - t))
      ctx.drawImage(pics.cars, l * sc, t * sc, (r - l) * sc, (b - t) * sc, x, y, w, h)
      const img = ctx.getImageData(x, y, w, h),
        a = img.data
      for (let j = 0; j < a.length; j += 4) {
        const u = ((j / 4) % w) / w,
          v = j / 4 / w / h
        ;(u < 0.16 || u > 0.84 || v < 0.16 || v > 0.84) &&
          (a[j + 3] = 255 * clamp((251 - min(a[j], a[j + 1], a[j + 2])) / 10, 0, 1))
      }
      ctx.putImageData(img, x, y)
      const plate = [0.83, 0.68, 0.54, 0.82][car]
      ctx.fillStyle = 3 === car ? '#c49340' : '#26466a'
      ctx.fillRect(x + 0.35 * w, y + h * plate, 0.3 * w, 0.094 * h)
      ctx.fillStyle = '#d5d5bb'
      ctx.textAlign = 'center'
      ctx.font = 'bold ' + floor(0.06 * w) + 'px sans-serif'
      ctx.fillText(
        nightText.line(['山·3517', '山·0621', '山·8840', '山·1326'][car]),
        x + 0.5 * w,
        y + h * (plate + 0.065),
        0.28 * w,
      )
      coords.push([x, y, x + w, y + h])
      continue
    }
    let tree = i < 8,
      [l, t, r, b] = tree ? foliage[i] : houses[i - 8],
      x = (i % 4) * 512 + 8,
      y = 512 * floor(i / 4) + 8
    let f = tree ? pics.verge : pics.village,
      sc = f.width / (tree ? 1080 : 640)
    let w = Math.round(496 * min(1, (r - l) / (b - t))),
      h = Math.round(496 * min(1, (b - t) / (r - l)))
    ctx.drawImage(f, l * sc, t * sc, (r - l) * sc, (b - t) * sc, x, y, w, h)
    let im = ctx.getImageData(x, y, w, h),
      a = im.data
    for (let j = 0; j < a.length; j += 4) {
      let lo = min(a[j], a[j + 1], a[j + 2]),
        ch = max(a[j], a[j + 1], a[j + 2]) - lo
      let alpha = clamp(tree ? (247 - lo + 0.17 * ch) / 87 : (251 - lo) / 9, 0, 1)
      if (!tree) {
        let edge = a[j + 1] - max(a[j], a[j + 2])
        alpha = clamp(1 - (edge - 20) / 90, 0, 1)
        edge > 10 && (a[j + 1] = max(a[j], a[j + 2]) + 7)
      }
      if (alpha < 1 && tree) {
        for (let k = 0; k < 3; k++) {
          a[j + k] = max(0, a[j + k] - 213 * (1 - alpha))
        }
      }
      a[j + 3] = 255 * alpha
    }
    ctx.putImageData(im, x, y)
    coords.push([x, y, x + w, y + h])
  }
  function keyed(pic, bounds, x, y, w, h) {
    let [l, t, r, b] = bounds,
      sc = pic.width / 640
    ctx.drawImage(pic, l * sc, t * sc, (r - l) * sc, (b - t) * sc, x, y, w, h)
    let im = ctx.getImageData(x, y, w, h),
      a = im.data
    for (let j = 0; j < a.length; j += 4) {
      let edge = a[j + 1] - max(a[j], a[j + 2])
      a[j + 3] = 255 * clamp((132 - edge) / 103, 0, 1)
      a[j + 1] -= max(0, edge - 20)
    }
    ctx.putImageData(im, x, y)
    coords.push([x, y, x + w, y + h])
  }
  const prop = (bounds, ...cell) =>
    keyed(
      pics.props,
      bounds.map((v) => (640 * v) / 488),
      ...cell,
    )
  prop([62, 10, 193, 238], 1032, 1544, 278, 487)
  prop([249, 60, 480, 192], 1320, 1544, 341, 193)
  prop([0, 292, 266, 481], 1320, 1747, 395, 280)
  prop([291, 245, 444, 482], 1727, 1544, 311, 483)
  for (let j = 0; j < 8; j++) {
    let l = (j % 2) * 320,
      t = 106.67 * floor(j / 2)
    let x = 2056 + (j % 2) * 512,
      y = 8 + 208 * floor(j / 2)
    keyed(pics.places, [l + 10, t + 0.7, l + 310, t + 105.6], x, y, 496, 190)
    const name = [
      '月 塘 铺 子',
      '白 水 洗 衣',
      '老 戏 院',
      '缫 丝 厂',
      '松 岗 林 站',
      '转 播 塔',
      '山 脚 牌 坊',
      '夜 班 车 场',
    ][j]
    ctx.fillStyle = 2 === j ? '#63180f' : '#282620'
    ctx.fillRect(x + 113, y + 40, 270, 48)
    ctx.fillStyle = '#edd5a0'
    ctx.font = 'bold 31px serif'
    ctx.textAlign = 'center'
    ctx.fillText(nightText.line(name), x + 248, y + 75, 245)
  }
  for (let j = 0; j < 8; j++) {
    let l = (j % 4) * 160,
      t = 160 * floor(j / 4)
    keyed(
      pics.waiting,
      [l + 33, t + 0.4, l + 122, t + 159],
      2056 + (j % 4) * 250,
      852 + 448 * floor(j / 4),
      218,
      430,
    )
  }
  for (let j = 0; j < 10; j++) {
    let x = 2056 + (j % 5) * 202,
      y = 1755 + 140 * floor(j / 5)
    ctx.fillStyle = '#143b40'
    ctx.fillRect(x, y, 190, 111)
    ctx.lineWidth = 3
    ctx.strokeStyle = '#dddcc3'
    ctx.strokeRect(x + 4, y + 4, 182, 103)
    ctx.fillStyle = '#fcf5d5'
    ctx.font = 'bold 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(nightText.line(orders[j].to), x + 95, y + 52, 178)
    ctx.font = '23px sans-serif'
    ctx.fillText(nightText.line('乡道  041'), x + 95, y + 89)
    coords.push([x, y, x + 190, y + 111])
  }
  ctx.fillStyle = '#383a35'
  ctx.fillRect(1544, 8, 496, 124)
  ctx.strokeStyle = '#bdb99d'
  ctx.lineWidth = 4
  ctx.strokeRect(1553, 17, 478, 106)
  ctx.font = 'bold 76px serif'
  ctx.fillStyle = '#fff2cf'
  ctx.fillText(nightText.line('白 水 隧 道'), 1792, 96, 431)
  return sheet
}

function buffer(data, b) {
  b ||
    (b = {
      id: gl.createBuffer(),
    })
  gl.bindBuffer(gl.ARRAY_BUFFER, b.id)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
  b.n = data.length / 8
  return b
}

function draw(b) {
  gl.bindBuffer(gl.ARRAY_BUFFER, b.id)
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 1 == i ? 2 : 3, gl.FLOAT, !1, 32, [0, 12, 20][i])
  }
  gl.drawArrays(gl.TRIANGLES, 0, b.n)
}

function quad(arr, a, b, c, d, uv, k, light = 1, blue = 1) {
  const [u, v, r, s] = uv
  arr.push(
    ...a,
    u,
    s,
    k,
    light,
    blue,
    ...b,
    r,
    s,
    k,
    light,
    blue,
    ...c,
    r,
    v,
    k,
    light,
    blue,
    ...a,
    u,
    s,
    k,
    light,
    blue,
    ...c,
    r,
    v,
    k,
    light,
    blue,
    ...d,
    u,
    v,
    k,
    light,
    blue,
  )
}

function pt(x, z, dy = 0) {
  return [path(z) + x, bank(x, z) + dy, z]
}

function pole(arr, x, z, w, h, shade = 0.31) {
  let p = pt(x, z)
  quad(arr, p, [p[0] + w, p[1], z], [p[0] + w, p[1] + h, z], [p[0], p[1] + h, z], [0, 0, 1, 1], 4, shade)
}

function oval(arr, x, z, w, l, f) {
  quad(
    arr,
    pt(x - w, z - l, 0.028),
    pt(x + w, z - l, 0.028),
    pt(x + w, z + l, 0.028),
    pt(x - w, z + l, 0.028),
    [-1, -1, 1, 1],
    3,
    f,
  )
}

function sprite(arr, shadow, i, x, z, w, h, br = 1, up = 0) {
  ;(0 !== i && 2 !== i) || (x = Math.sign(x) * max(abs(x), 4.3 + 0.55 * w))
  let p = pt(x, z, up),
    t = yaw(z) + (4 === i || 5 === i || 7 === i ? 0.85 * sin(41 * z + 1.65 * x) : 0),
    u = (w * cos(t)) / 2,
    v = (w * sin(t)) / 2
  let [a, b, c] = p,
    uv = coords[i].map((n, k) => n / (k % 2 ? 2048 : 3072))
  if (1 === i && sin(z) > 0.06) {
    uv[0] += 69 / 3072
    uv[2] -= 62 / 3072
    u *= 0.48
    v *= 0.48
  }
  i < 6 && 3 !== i && sin(1.157 * z) < 0 && ([uv[0], uv[2]] = [uv[2], uv[0]])
  quad(arr, [a - u, b, c + v], [a + u, b, c - v], [a + u, b + h, c - v], [a - u, b + h, c + v], uv, 1, br, i)
  if (shadow) {
    oval(shadow, x, z, 0.77 * w, 0.29 * w + 0.2, 0.64)
    if (i <= 4 || 6 == i) {
      const shift = 0.46 + 2.65 * Math.tan(yaw(z))
      abs(x + shift * h * 0.76 - 1.8) < 0.52 * w && h > 4 && shadows.push([z - 2.1 * h, 0.66 * w])
    }
  }
}

function rail(arr, s, side) {
  const shape = [
    [0.095, 0.43],
    [0.01, 0.484],
    [0.01, 0.54],
    [0.088, 0.592],
    [0.013, 0.65],
    [0.013, 0.714],
    [0.11, 0.766],
    [0.147, 0.766],
  ]
  const zinc = [0.21, 0.47, 0.92, 0.14, 0.49, 0.88, 1]
  for (let z = s; z < s + 48; z += 3) {
    const at = (i, q) => pt(side * (4.11 + shape[i][0]), q, shape[i][1])
    for (let i = 0; i < 7; i++) {
      quad(
        arr,
        at(i, z),
        at(i, z + 3),
        at(i + 1, z + 3),
        at(i + 1, z),
        [z, 0.08 * i, z + 3, 0.08 * i + 0.08],
        5,
        zinc[i],
      )
    }
    pole(arr, 4.29 * side - 0.06, z, 0.12, 0.73, 0.29)
    quad(
      arr,
      pt(4.29 * side, z - 0.06),
      pt(4.29 * side, z + 0.09),
      pt(4.29 * side, z + 0.09, 0.74),
      pt(4.29 * side, z - 0.06, 0.74),
      [0, 0, 1, 1],
      4,
      0.17,
    )
    if (z % 12 === 0) {
      pole(arr, 4.16 * side - 0.066, z, 0.13, 0.86, 0.19)
      quad(
        arr,
        pt(4.16 * side - 0.056, z - 0.02, 0.735),
        pt(4.16 * side + 0.056, z - 0.02, 0.735),
        pt(4.16 * side + 0.056, z - 0.02, 0.829),
        pt(4.16 * side - 0.056, z - 0.02, 0.829),
        [0, 0, 1, 1],
        4,
        0.97,
      )
    }
  }
}

function wall(arr, s, side) {
  const point = (z, x = 0, y = 1) =>
    pt(side * (5.12 + x), z, y * (0.96 + 0.12 * sin(0.21 * z) + 0.05 * sin(2.4 * z)))
  for (let z = s; z < s + 48; z += 1.5) {
    let end = z + 1.5
    quad(
      arr,
      point(z, 0, -0.19),
      point(end, 0, -0.19),
      point(end),
      point(z),
      [z / 3.2, 0, end / 3.2, 0.8],
      6,
      0.82,
    )
    quad(arr, point(z), point(end), point(end, 0.53), point(z, 0.53), [z / 3.2, 0, end / 3.2, 0.26], 6, 1.25)
  }
  for (let z of [s, s + 48]) {
    quad(arr, point(z, 0, -0.1), point(z, 0.53, -0.1), point(z, 0.53), point(z), [0, 0, 0.26, 0.8], 6, 0.76)
  }
}

const roads = [
  'hhvpttbbph',
  'vphhttcppbbph',
  'phhvttpccvvphhh',
  'tvhcpbbvvttphh',
  'chhvtpppttttphh',
  'pphvbbbbvptccvp',
  'hvhcttpvppbbvhh',
  'vvhptttccpvvbbph',
  'phhvvbttppccpvppppppp',
  'vvppccvtbbtppvhthh',
  'hppttbbvccvphhvtptccvbh',
]

const stationArt = [10, 18, 21, 23, 19, 13, 22, 20, 24, null, 10]

function isStop(s) {
  if (!orders[routeIndex]) {
    return !1
  }
  const { at, end } = orders[routeIndex]
  return s === at - 18 || s === 48 * floor(end / 48)
}

function switchRoad(n) {
  if (routeIndex !== n || !scene.length) {
    routeIndex = n
    seed = 37687 + 8192 * n
    for (let chunk of scene) {
      for (let k of ['road', 'obj', 'shadow']) {
        gl.deleteBuffer(chunk[k].id)
      }
    }
    scene = []
    shadows.length = 0
    for (let z = 0; z < 1152; z += 48) {
      scene.push(section(z))
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFBO)
    drawShadow(shadowProgram, 2048)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.enable(gl.BLEND)
    gl.useProgram(program)
  }
}

function tunnelPoint(side, z, h, out = 0) {
  const a = max(0, h - 2.6) / 4
  const x = (4.4 + out) * cos(a),
    y = min(h, 2.6) + (3.5 + out) * sin(a)
  return [path(z) + side * x, rise(z) + y, z]
}

function portal(obj, z, dir, side, profile) {
  if (1 === side && 1 === dir) {
    const edge = (x, y) => [path(z) + x, rise(z) + y, z - 0.04]
    quad(
      obj,
      edge(-2.1, 6.34),
      edge(2.1, 6.34),
      edge(2.1, 7.39),
      edge(-2.1, 7.39),
      [1544 / 3072, 8 / 2048, 0.6640625, 132 / 2048],
      1,
      1.12,
      44,
    )
  }
  const rock = (i, j) => {
    const h = profile[i],
      a = max(0, h - 2.6) / 4
    const rough = sin(5 * a + 1.3 * j + side * cos(a) * 4) + 0.51 * sin(19 * a + j + side * cos(a) * 8)
    const r = 0 === j ? 0.86 : 1.15 + 1.4 * j + rough * j * 0.36
    const p = tunnelPoint(side, z + dir * (0 === j ? 0.54 : 0.76 * j + 0.47 * rough), h, r)
    p[0] += side * j * j * 1.65 * cos(a)
    p[1] += 0.12 * j * j * sin(6 * a + 1.3 + 3 * side * cos(a)) * sin(a)
    0 === i && (p[1] -= j)
    return p
  }
  for (let i = 1; i < profile.length; i++) {
    const lo = profile[i - 1],
      hi = profile[i]
    const rim = (r, d, shade, r2, d2) =>
      quad(
        obj,
        tunnelPoint(side, z + dir * d, lo, r),
        tunnelPoint(side, z + dir * d, hi, r),
        tunnelPoint(side, z + dir * d2, hi, r2),
        tunnelPoint(side, z + dir * d2, lo, r2),
        [lo, r2, hi, r],
        9,
        shade,
      )
    rim(0, 0, 1, 0.68, 0)
    rim(0.68, 0, 0.72, 0.86, 0.15)
    rim(0.86, 0.15, 0.46, 0.86, 0.54)
    for (let j = 0; j < 5; j++) {
      const p = rock(i - 1, j),
        q = rock(i, j),
        r = rock(i, j + 1),
        t = rock(i - 1, j + 1)
      quad(obj, p, q, r, t, [0, 0, 1, 1], 10)
    }
  }
  for (let i = 0; i < 21; i++) {
    const x = side * (0.8 + 2.2 * i),
      q = z + dir * (5 + 1.4 * sin(i))
    sprite(
      obj,
      null,
      i % 4 === 0 ? 1 : 2,
      x,
      q,
      i % 4 === 0 ? 4 : 11,
      11 + 4 * cos(7 * i + side),
      0.74,
      8 + 2 * sin(i + side) - 0.26 * i,
    )
  }
  for (let i = 0; i < 8; i++) {
    sprite(obj, null, 4, side * (7.7 + 2.4 * i), z - 1.4 * dir, 4.4, 2.1 + sin(i), 0.86, -0.23)
  }
  for (let i = 0; i < 9; i++) {
    sprite(obj, null, 1, side * (7 + 2.8 * i), z - 0.7 * dir, 3.4, 8 + 3 * cos(i + side), 0.77, -0.4)
  }
  for (let i = 0; i < 14; i++) {
    sprite(
      obj,
      null,
      1,
      side * (1.5 + 1.7 * i),
      z + 3.3 * dir,
      3.1,
      7 + 2 * sin(4 * i + side),
      0.83,
      7.35 + cos(i),
    )
  }
}

function bore(obj, s) {
  const start = max(s, tunnel.start),
    end = min(s + 48, tunnel.end)
  const profile = [-0.2, 2.6]
  for (let j = 1; j <= 10; j++) {
    profile.push(2.6 + (j * PI) / 5)
  }
  for (const side of [-1, 1]) {
    start === tunnel.start && portal(obj, start, 1, side, profile)
    end === tunnel.end && portal(obj, end, -1, side, profile)
    for (let z = start; z < end; z += 2) {
      const strip = (lo, hi, r, r2, kind, shade = 1, a = z, b = z + 2) =>
        quad(
          obj,
          tunnelPoint(side, a, lo, r),
          tunnelPoint(side, b, lo, r),
          tunnelPoint(side, b, hi, r2),
          tunnelPoint(side, a, hi, r2),
          [a, hi, b, lo],
          kind,
          shade,
        )
      for (let i = 1; i < profile.length; i++) {
        strip(profile[i - 1], profile[i], 0, 0, 8)
      }
      strip(-0.1, 0.21, -0.48, -0.48, 4, 0.42)
      strip(0.21, 0.21, -0.48, 0, 4, 0.83)
      strip(2.33, 2.4, -0.05, -0.05, 4, 0.13)
      strip(5.57, 5.91, -0.055, -0.055, 4, 0.19)
      z % 8 === 0 && strip(0.55, 0.68, -0.035, -0.035, 4, 2.6, z, z + 0.24)
      ;(z - tunnel.start) % tunnel.spacing === tunnel.spacing / 2 &&
        strip(5.63, 5.85, -0.115, -0.115, 11, 1, z - 1.1, z + 1.1)
    }
  }
}

function courtyard(obj, shadow, side, z) {
  const x = side * (10 + 3.4 * rand()),
    w = 3.4 + 1.6 * rand(),
    h = 3.2 + 2.4 * floor(2 * rand())
  const y = bank(x, z) - 0.45
  const at = (a, b, c = 0) => [path(z) + x + side * a, y + b, z + c]
  const face = (a, b, c, d, shade, kind = 4) => quad(obj, a, b, c, d, [0, 0, 2, 2], kind, shade)
  face(at(-w, -0.8), at(w, -0.8), at(w, h), at(-w, h), 0.9, 6)
  face(at(-w, 0, -0.06), at(w, 0, -0.06), at(w, 0.72, -0.06), at(-w, 0.72, -0.06), 0.51, 6)
  face(at(-w, 0), at(-w, 0, 6), at(-w, h, 6), at(-w, h), 0.34, 6)
  face(
    at(-w - 0.65, h, -0.74),
    at(w + 0.65, h, -0.74),
    at(w + 0.65, h + 1.55, 3),
    at(-w - 0.65, h + 1.55, 3),
    0.46,
    6,
  )
  for (let i = 0; i < 6; i++) {
    const b = h + 0.253 * i,
      c = 0.62 * i - 0.77
    face(at(-w - 0.65, b, c), at(w + 0.65, b, c), at(w + 0.65, b + 0.08, c), at(-w - 0.65, b + 0.08, c), 0.14)
  }
  face(at(-w - 0.32, h), at(w + 0.32, h), at(w + 0.32, h + 0.25), at(-w - 0.32, h + 0.25), 0.14)
  for (let b = 1; b < h - 1; b += 2.4) {
    for (let a = -2.4; a < 3; a += 2.4) {
      face(
        at(a - 0.7, b, -0.03),
        at(a + 0.7, b, -0.03),
        at(a + 0.7, b + 1.24, -0.03),
        at(a - 0.7, b + 1.24, -0.03),
        0.09,
      )
      face(
        at(a - 0.83, b - 0.09, -0.1),
        at(a + 0.83, b - 0.09, -0.1),
        at(a + 0.83, b, -0.1),
        at(a - 0.83, b, -0.1),
        0.47,
      )
      if (rand() < 0.27) {
        for (let k of [-0.54, 0.05]) {
          face(
            at(a + k, b + 0.12, -0.05),
            at(a + k + 0.47, b + 0.12, -0.05),
            at(a + k + 0.47, b + 1, -0.05),
            at(a + k, b + 1, -0.05),
            1,
            14,
          )
        }
      }
    }
  }
  oval(shadow, x, z, w, 2, 0.6)
}

function bridge(obj, s, side) {
  rail(obj, s, side)
  const p = (z, h) => pt(4.48 * side, z, h)
  for (let z = s; z < s + 48; z += 8) {
    const tip = (q) => 1.32 + 4.65 * sin((PI * (q - s)) / 48)
    const girder = (a, b, w) =>
      quad(obj, p(z, a), p(z + 8, b), p(z + 8, b + w), p(z, a + w), [0, 0, 1, 1], 4, 0.47)
    girder(1.12, 1.12, 0.15)
    girder(tip(z), tip(z + 8), 0.29)
    girder(1.15, tip(z + 8), 0.13)
    pole(obj, 4.48 * side, z, 0.15, tip(z), 0.52)
    z !== s &&
      quad(
        obj,
        p(z - 0.08, 1.17),
        p(z + 0.08, 1.17),
        p(z + 0.08, tip(z)),
        p(z - 0.08, tip(z)),
        [0, 0, 1, 1],
        4,
        0.38,
      )
  }
}

function terraces(obj, s, side) {
  for (let row = 0; row < 5; row++) {
    for (let z = s; z < s + 48; z += 4) {
      const bed = (q, w, h) => pt(side * (7 + 3.7 * row + w), q, 0.64 * row + h)
      quad(
        obj,
        bed(z, 0, -1),
        bed(z + 4, 0, -1),
        bed(z + 4, 0, 0.3),
        bed(z, 0, 0.3),
        [z / 3, 0, (z + 4) / 3, 0.6],
        6,
        0.8,
      )
      quad(obj, bed(z, 0, 0.3), bed(z + 4, 0, 0.3), bed(z + 4, 3.7, 0.3), bed(z, 3.7, 0.3), [0, 0, 1, 1], 4, 0.33)
      sprite(obj, null, 7, side * (8 + 3.7 * row), z, 4.6, 0.78, 0.92, 0.64 * row + 0.25)
    }
  }
}

function section(s) {
  let road = [],
    shadow = [],
    obj = []
  let xs = [-155, -75, -52, -39, -30, -23, -18, -13, -8, -5, -4, 0, 4, 5, 8, 13, 18, 23, 30, 39, 52, 75, 155]
  for (let z = s; z < s + 48; z += 2) {
    for (let i = 1; i < xs.length; i++) {
      let l = xs[i - 1],
        r = xs[i]
      quad(road, pt(l, z), pt(r, z), pt(r, z + 2), pt(l, z + 2), [l, z + 2, r, z], 0)
    }
  }
  if (coveredSection(s)) {
    bore(obj, s)
    return {
      s,
      road: buffer(road),
      obj: buffer(obj),
      shadow: buffer(shadow),
    }
  }
  for (let side of [-1, 1]) {
    if (8 === routeIndex && s >= 672) {
      continue
    }
    const stop = isStop(s),
      zone = roads[routeIndex][s / 48] || 'v'
    const town = 'h' === zone,
      open = 'v' === zone || 'b' === zone
    if ('b' !== zone || stop) {
      ;-1 === side && s >= 144 && !stop && rail(obj, s, side)
      stop || 'c' !== zone || 1 !== side || wall(obj, s, side)
      stop || 't' !== zone || 1 !== side || terraces(obj, s, side)
      for (let j = 0; j < 26; j++) {
        let z = s + 1.86 * j,
          x = side * (5.43 + 1.14 * rand())
        ;(town || (side > 0 && stop)) && (x += 3.5 * side)
        sprite(obj, null, 7, x, z, 2.12 + rand(), 0.57 + 0.55 * rand(), 0.72, -0.17)
        rand() < 0.21 && sprite(obj, shadow, 4, x + 1.4 * side, z, 3.5, 1.38, 0.9)
      }
      for (let j = 0; j < (open ? 2 : 'p' === zone ? 16 : 8); j++) {
        let z = s + 48 * rand(),
          x = side * (17 + 55 * rand()),
          h = 6 + 11 * rand()
        sprite(obj, shadow, rand() < 0.5 ? 0 : 2, x, z, 1.18 * h, h, 0.59 + 0.31 * rand(), -0.3)
      }
      if (!((side > 0 && (stop || 't' === zone)) || (open && side < 0))) {
        for (let j = 0; j < 4; j++) {
          let z = s + 12 * j + 5 + 4 * rand()
          if (town && j === (side < 0 ? 0 : 2)) {
            const i = side < 0 !== !!(routeIndex % 2) ? 8 : 13
            const landmark = i === stationArt[routeIndex] || i === stationArt[routeIndex + 1]
            if (landmark || s !== 48 * roads[routeIndex].indexOf('h')) {
              if (0 === routeIndex && 48 === s) {
                continue
              }
              courtyard(obj, shadow, side, z)
              continue
            }
            const w = (8 === i ? 9 : 12) * (0.82 + 0.24 * rand())
            sprite(
              obj,
              shadow,
              i,
              side * (0.54 * w + 5 + 2.8 * rand()),
              z,
              w,
              w * (8 === i ? 0.66 : 0.53),
              0.78 + 0.39 * rand(),
              -0.17,
            )
          } else if (!town || 1 === j) {
            let h = 6 + 8 * rand()
            const pine = 'p' === zone || rand() < 0.45
            sprite(
              obj,
              shadow,
              pine ? 1 : 2,
              side * (7.7 + 5 * rand()),
              z,
              h * (pine ? 0.42 : 1.1),
              h,
              0.86,
              -0.2,
            )
          }
        }
      }
    } else {
      bridge(obj, s, side)
    }
  }
  const job = orders[routeIndex]
  if (job) {
    const a = job.at - 18,
      b = 48 * floor(job.end / 48)
    if (s === a || s === b) {
      const id = stationArt[routeIndex + (s === a ? 0 : 1)]
      const q = (s === a ? job.at : job.end) + 16
      null != id
        ? sprite(obj, shadow, id, 10, q, 10.5, 13 === id ? 6.1 : 4.65, 1.04, -0.1)
        : s === a && sprite(obj, shadow, 16, 6.1, q, 3.75, 2.75, 0.91)
    }
    if (s === a + 48) {
      pole(obj, 4.55, s + 34, 0.1, 2.15, 0.5)
      sprite(obj, null, 34 + routeIndex, 4.61, s + 33.9, 2.75, 1.49, 1.17, 1.35)
    }
  }
  let z = s + 24
  pole(obj, -5.8, z, 0.19, 8.65, 0.24)
  pole(obj, -5.8, z - 0.01, 0.049, 8.57, 0.44)
  for (let j of [-1, 1]) {
    quad(
      obj,
      pt(0.58 * j - 5.8, z, 8.36),
      pt(0.58 * j - 5.72, z, 8.36),
      pt(0.58 * j - 5.72, z, 8.77),
      pt(0.58 * j - 5.8, z, 8.77),
      [0, 0, 1, 1],
      4,
      0.15,
    )
    if (!coveredSection(s + 48)) {
      for (let n = 0; n < 12; n++) {
        const end = (k) => [
          path(z) + ((path(z + 48) - path(z)) * k) / 12 - 5.8 + 0.58 * j,
          bank(-5.8, z) + 8.72 - 0.94 * sin((PI * k) / 12) + ((bank(-5.8, z + 48) - bank(-5.8, z)) * k) / 12,
          z + 4 * k,
        ]
        let a = end(n),
          b = end(n + 1)
        quad(obj, a, b, [b[0], b[1] + 0.039, b[2]], [a[0], a[1] + 0.039, a[2]], [0, 0, 1, 1], 4, 0.21)
      }
    }
  }
  quad(obj, pt(-6.46, z, 8.37), pt(-5.07, z, 8.37), pt(-5.07, z, 8.49), pt(-6.46, z, 8.49), [0, 0, 1, 1], 4, 0.19)
  quad(obj, pt(-5.8, z, 5.75), pt(-3, z, 5.18), pt(-3, z, 5.27), pt(-5.8, z, 5.84), [0, 0, 1, 1], 4, 0.38)
  quad(obj, pt(-3.52, z, 5.1), pt(-2.85, z, 5.1), pt(-2.85, z, 5.26), pt(-3.52, z, 5.26), [0, 0, 1, 1], 4, 0.24)
  return {
    s,
    road: buffer(road),
    obj: buffer(obj),
    shadow: buffer(shadow),
  }
}

function vehicleMesh(v, z, cars, sh, glows) {
  const i = v.type,
    front = i < 2,
    truck = 3 === i
  const w = [2, 2.2, 2.02, 2.38][i],
    h = [1.58, 2.27, 1.82, 3.22][i]
  const dz = v.z - z
  if (dz < -v.length || dz > 168) {
    return
  }
  const t = yaw(v.z),
    co = cos(t),
    sn = sin(t),
    base = path(v.z) + v.x
  const p = (x, d, y) => [base + x * co + d * sn, rise(v.z + d * co) + y, v.z + d * co - x * sn]
  const face = coords[[3, 6, 11, 12][i]].map((a, k) => a / (k % 2 ? 2048 : 3072))
  const length = v.length,
    fade = min(1, 1.55 * v.age)
  quad(cars, p(-w / 2, 0, 0), p(w / 2, 0, 0), p(w / 2, 0, h), p(-w / 2, 0, h), face, 1, fade, 45 + i)
  oval(sh, v.x, v.z + length / 2, 0.73 * w, 0.72 * abs(length), 0.84)
  for (const side of [-1, 1]) {
    const x = side * w * 0.46,
      lx = x * (truck ? 0.72 : 0.78),
      ly = h * [0.47, 0.41, 0.61, 0.21][i],
      size = front ? 1.23 : 0.71
    quad(
      glows,
      p(lx - size, -0.08, ly - size),
      p(lx + size, -0.08, ly - size),
      p(lx + size, -0.08, ly + size),
      p(lx - size, -0.08, ly + size),
      [-1, -1, 1, 1],
      front ? 12 : 13,
      fade * (front ? 1 : 0.84),
    )
    if (!(dz > 55)) {
      panel(0.04, 0.94, 0.28, 0.58 * h, 0.33)
      panel(0.1, 0.79, 0.58 * h, 0.93 * h, truck ? 0.58 : 0.14)
      panel(0.12, 0.78, 0.91 * h, 0.94 * h, 0.58, 0.01)
      if (truck) {
        panel(0.02, 0.78, 0.73, 0.98 * h, 0.39, 0.016)
        for (let j = 0; j < 9; j++) {
          panel(0.05 + 0.08 * j, 0.061 + 0.08 * j, 0.78, 0.96 * h, 0.24, 0.035)
        }
        panel(0.79, 0.97, 0.42, 2.78, 0.52)
        panel(0.83, 0.96, 1.49, 2.32, 0.09, 0.02)
      } else {
        panel(0.41, 0.45, 0.57 * h, 0.92 * h, 0.37, 0.025)
      }
      for (let u of [0.2, 0.8]) {
        const center = length * u,
          r = truck ? 0.42 : 0.32
        for (const [radius, out, shade] of [
          [r, 0.045, 0.038],
          [0.51 * r, 0.058, 0.34],
        ]) {
          const wheel = (a) => p(x + side * out, center + radius * cos(a), r + radius * sin(a))
          const hub = p(x + side * out, center, r)
          for (let k = 0; k < 12; k += 2) {
            quad(
              cars,
              hub,
              wheel((k * PI) / 6),
              wheel(((k + 1) * PI) / 6),
              wheel(((k + 2) * PI) / 6),
              [0, 0, 1, 1],
              4,
              shade,
            )
          }
        }
      }
    }
    function panel(a, b, y1, y2, bright, out = 0) {
      const at = (u, y) => p(x + side * out, length * u, y)
      quad(cars, at(a, y1), at(b, y1), at(b, y2), at(a, y2), [0, 0, 1, 1], 4, bright)
    }
  }
}

function render(st) {
  const z = st.z,
    t = yaw(z + 2) + st.look,
    a = st.roll
  const vw = stage.width,
    vh = stage.top + H - (wide ? 0 : 516)
  const f = wide ? min(794, 0.59 * W) : 556
  const hx = W / 2 - 3,
    hy = (wide ? H - 395 : H - 735) + ((rise(z + 6) - rise(z)) * f) / 6 + st.bob
  const horizon = (stage.top + hy) / vh
  gl.viewport(0, 0, view.width, view.height)
  gl.uniform3f(loc.eye, path(z) + 1.58 + st.x, rise(z) + 1.61, z)
  gl.uniform4f(loc.rot, cos(t), sin(t), cos(a), sin(a))
  gl.uniform4f(loc.proj, (2 * f) / vw, (2 * f) / vh, (2 * (stage.left + hx)) / vw - 1, 1 - 2 * horizon)
  const feast = 8 === st.n ? unit((trip(st) - 595) / 80) : 0
  const byWater = [5, 9].includes(st.n)
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D, feast > 0 ? feastTex : byWater ? lakeTex : skyTex)
  gl.uniform2f(loc.valley, byWater ? 1 : 0, [0, 0.21, 0.07, 0.53, 0.12, 0.06, 0.27, 0.05, 0.16, 0.28][st.n])
  const span = ((wide ? 0.79 : 0.52) * vw) / W,
    skaly = ((byWater ? 0.9 : 1.01) * vh) / (vh - stage.top)
  const ax = (byWater ? 0.55 : 0.422) + 0.421 * t + span * (0.5 - (stage.left + W / 2) / vw)
  const sx = 0.5 + (0.371 - ax) / span,
    sy = 1 - horizon + 0.406 / skaly
  gl.uniform4f(loc.sun, ax, span, horizon, skaly)
  gl.uniform2f(loc.climate, st.night, st.wet)
  const inRoute = routeIndex === tunnel.route
  gl.uniform3f(loc.tunnelSpan, tunnel.start, inRoute ? tunnel.end : -1, tunnel.spacing)
  gl.uniform1f(loc.meal, st.tableTime ?? st.time)
  gl.uniform4f(loc.haunt, st.braking ? 0.04 : 0, 0.26 * st.night, [3, 5, 7].includes(st.n) ? 0.69 : 0, feast)
  const nearby = scene.filter((b) => b.s > z - 86 && b.s < z + 320),
    next = scene.filter((b) => b.s + 2112 < z + 320)
  function pieces(key, far = 320) {
    for (let b of nearby) {
      b.s < z + far && draw(b[key])
    }
    if (next.length) {
      gl.uniform1f(loc.tile, 2112)
      for (let b of next) {
        b.s + 2112 < z + far && draw(b[key])
      }
      gl.uniform1f(loc.tile, 0)
    }
  }
  let cars = [],
    sh = [],
    glows = []
  for (const v of st.flow.cars) {
    vehicleMesh(v, z, cars, sh, glows)
  }
  if (!st.boarded && !st.run) {
    const empty = 9 === st.n
    if ('pickup' === st.phase && !st.described) {
      const dz = st.job.at + 10 - z,
        dx = path(z + dz) + 3.14 - path(z) - 1.58 - st.x
      const depth = dz * cos(t) + dx * sin(t),
        cx = hx + (f * (dx * cos(t) - dz * sin(t))) / depth
      const seen =
        depth > 0 && (1.74 * f) / depth >= 42 && cx > 46 && cx < (wide ? W - 252 : 570) && st.zoom < 0.18
      st.seenAt = seen ? (st.seenAt ?? st.time) : null
    }
    sprite(cars, sh, empty ? 14 : 8 === st.n ? 30 : 26 + st.n, 3.14, st.job.at + 10, 0.98, 1.74, 1.47)
  }
  st.marker = null
  if ('ride' === st.phase || 'reveal' === st.phase) {
    for (let seat of st.seats) {
      const dz = seat.at - trip(st),
        fake = isPhantomChair(st, seat)
      if (dz < -9 || dz > 56 || (!seat.used && !enabled(st, seat))) {
        continue
      }
      const px = st.left ? -1.05 : -0.48,
        pz = fake ? z + 12 : st.job.at + seat.at + 12
      const dx = path(pz) + px - path(z) - 1.58 - st.x,
        dy = bank(px, pz) - rise(z) - 1.61
      const depth = (pz - z) * cos(t) + dx * sin(t),
        rx = dx * cos(t) - (pz - z) * sin(t),
        scale = f / depth
      fake || sprite(cars, sh, 14, px, pz, 0.98, 1.69, seat.used ? 0.82 : 1.46)
      dz <= 42 &&
        (st.marker = {
          seat,
          scale,
          fake,
          x: hx + (rx * cos(a) - dy * sin(a)) * scale,
          y: hy - (dy * cos(a) + rx * sin(a)) * scale,
        })
    }
  }
  if (5 === st.n && null != st.dogAt) {
    const u = (st.time - st.dogAt) / (gentle ? 1.56 : 1.05)
    u < 1 &&
      sprite(cars, sh, 15, -0.05 - 3.86 * u, st.z + 10 - 1.9 * u, 2.36, 1.27, 1.23, 0.14 * abs(sin(3 * PI * u)))
  }
  if (door(st) && st.taken && !st.done && 'ride' === st.phase) {
    const q = st.job.at + st.seats[1 + (st.run ? 3 * st.part : 0)].at + 14
    let late = st.run ? leg(st).late : 6 === st.n
    if (q > z && q - z < 94) {
      const open = gateOpen(st),
        lift = open ? 2.65 : 0.28
      for (const x of [-7.9, -3.9]) {
        pole(cars, x, q, 0.22, 3.55, 0.82)
      }
      quad(
        cars,
        pt(-7.9, q, 3.2),
        pt(-3.66, q, 3.2),
        pt(-3.66, q, 3.62),
        pt(-7.9, q, 3.62),
        [0, 0, 1, 1],
        4,
        0.63,
      )
      for (let k = 0; k < 14; k++) {
        const u = k / 14,
          r = (k + 1) / 14
        const point = (a, b) => pt(3.8 * a - 7.7, q - 0.04, lift + (3.2 - lift) * b)
        const p = late ? (a, b) => point(a, b) : (a, b) => point(b, a)
        quad(cars, p(u, 0), p(r, 0), p(r, 1), p(u, 1), [0, 0, 1, 1], 4, (late ? 0.22 : 0.55) + (k % 2) * 0.12)
      }
    }
  }
  if (feast) {
    for (let j = 0; j < 34; j++) {
      let q = st.job.at + 622 + 8.2 * j
      if (!(q < z - 3 || q > z + 63)) {
        for (let dir of [-1, 1]) {
          let x = dir * (3.86 + 0.35 * sin(2 * j + dir)),
            offset = 1 === dir ? 1.5 : 0
          sprite(cars, sh, 17, 1.36 * x, q + offset + 4, 1.65, 2.53, 0.78)
          const seated = st.departed ? 0 : 1
          const nod = seated * sin(3 * st.time + j + dir)
          sprite(
            cars,
            sh,
            16,
            x,
            q + offset + 7.9 * st.move,
            3.45 + 0.44 * abs(sin(j)),
            2.57 + 0.037 * nod,
            0.89 + 0.08 * nod,
          )
          ;(j + dir) % 3 === 0 && sprite(cars, sh, 17, 1.78 * x, q + offset + 2, 2.4, 3.65, 0.7)
        }
      }
    }
  }
  buffer(cars, carBatch)
  gl.activeTexture(gl.TEXTURE6)
  gl.bindTexture(gl.TEXTURE_2D, skyTex)
  gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorFBO)
  gl.viewport(0, 0, MW, MH)
  gl.uniform4f(loc.screen, 1 / MW, 1 / MH, sx, sy)
  gl.uniform1f(loc.mirror, 1)
  gl.disable(gl.DEPTH_TEST)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  draw(backdrop)
  gl.enable(gl.DEPTH_TEST)
  draw(carBatch)
  pieces('obj', 130)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.bindTexture(gl.TEXTURE_2D, reflection)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.viewport(0, 0, view.width, view.height)
  gl.uniform1f(loc.mirror, 0)
  gl.uniform4f(loc.screen, 1 / view.width, 1 / view.height, sx, sy)
  gl.disable(gl.DEPTH_TEST)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  draw(backdrop)
  gl.enable(gl.DEPTH_TEST)
  pieces('road')
  gl.depthMask(!1)
  pieces('shadow', 123)
  draw(buffer(sh, carBatch))
  gl.depthMask(!0)
  draw(buffer(cars, carBatch))
  pieces('obj')
  gl.depthMask(!1)
  let lamps = []
  for (let b of nearby) {
    let q = b.s + 24
    q < z ||
      q > z + 190 ||
      coveredSection(b.s) ||
      quad(
        lamps,
        pt(-5.82, q - 0.14, 2.44),
        pt(-0.62, q - 0.14, 2.44),
        pt(-0.62, q - 0.14, 7.64),
        pt(-5.82, q - 0.14, 7.64),
        [-1, -1, 1, 1],
        7,
      )
  }
  draw(buffer(lamps, carBatch))
  glows.length && draw(buffer(glows, carBatch))
  gl.depthMask(!0)
  optics(sx, sy)
}
