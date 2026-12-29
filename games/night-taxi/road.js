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

let lakeTex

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

function initRenderer() {
  if (!gl) {
    throw Error(taxiText.line('需要支持 WebGL 2 的浏览器'))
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
      "\n uniform sampler2D tex,noiseMap,sky,pavement,meadow,pierre,mirrorMap;\n uniform highp sampler2DShadow shadowMap;\n uniform vec4 sun;uniform vec2 climate;uniform vec4 haunt;uniform vec2 valley;\n uniform vec3 eye; uniform float mirror;\n uniform vec4 screen;\n in vec2 v; in float d; in vec3 attr; in vec3 world;\n out vec4 outColor;\n float noise2(vec2 p){return texture(noiseMap,p).r-.5;}\n float soft(float x,float a,float b){return smoothstep(a,b,x);}\n float band(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,x);}\n float gray(vec3 c){return dot(c,vec3(.22,.69,.09));}\n float lightAt(vec3 pos){\n  // Directional shadow atlas. Same basis as the light's depth pass.\n  vec2 q=pos.xz+vec2(.46,-2.65)*pos.y;\n  float stripe=clamp(floor((q.y+48.)/640.),0.,3.);\n  vec2 uv=vec2((q.x+64.)/128.,(q.y+56.-stripe*640.)/656.);\n  if(uv.x<=.003||uv.x>=.997)return 1.;\n  uv.x=(uv.x+stripe)*.25;\n  float z=.8-(pos.y+.13)/40.;\n  vec2 o=vec2(.49/2048.,.49/2048.);\n  return .25*(texture(shadowMap,vec3(uv+o,z))+texture(shadowMap,vec3(uv-o,z))+texture(shadowMap,vec3(uv+vec2(o.x,-o.y),z))+texture(shadowMap,vec3(uv+vec2(-o.x,o.y),z)));\n }\n vec3 terrain(float sunlit,vec2 frag,float flare){\n  float a=abs(v.x),z=v.y;\n  float n=noise2(v*.058),m=noise2(v*.46),g=noise2(v*.008);\n  float grain=noise2(v*.19);\n  float x=a+n*.08+m*.04+grain*.03;\n  float lane=abs(a-1.79);\n  vec2 tc=vec2(v.x*.114+.50,z*.057);\n  vec3 base=texture(pavement,tc).rgb;\n  float grit=gray(base)-.343;\n  vec3 asphalt=vec3(.32,.33,.349)+grit*1.1+.10*grain+.085*n+.048*m+.11*g+.07*noise2(v*vec2(.12,.003));\n  float tire=band(abs(lane-.84),.16,.16);\n  asphalt+=.017*band(lane,.55,.32)-.038*tire;\n  asphalt+=vec3(.13,.113,.085)*soft(x,3.52,4.);\n  float aa=clamp(fwidth(a)*.55,.006,.12);\n  float worn=a+n*.019+grain*.009;\n  float divider=sin((z-8.)/68.)>.5?band(worn,.071,aa)*smoothstep(.0,.12,3.-abs(mod(z,12.)-6.)):band(worn,.067,aa);\n  float marks=max(divider,band(abs(worn-3.46),.078,aa));\n  float wear=clamp(.87+grain*.61+n*.28+g*.31,0.,1.);\n  asphalt=mix(asphalt,mix(vec3(.99,.71,.25),vec3(.89,.87,.77),step(1.,a))+grain*.18,marks*wear);\n  vec3 soil=base*vec3(1.15,1.07,.91)+.14*g+.13*m;\n  vec3 grass=texture(meadow,v*.16).rgb;\n  vec3 wide=texture(meadow,world.zx*.038).rgb;\n  grass=mix(grass,wide,.42)+g*.12;\n  grass*=mix(vec3(.79,.86,.8),vec3(1.19,1.097,.855),smoothstep(-.1,.2,g+.2*sin(.5*a+.12*z)));\n  vec3 c=mix(asphalt,soil,soft(x,3.78,3.98));\n  c=mix(c,grass,soft(x+n*.47,4.07,4.39));\n  return c;\n }\n void main(){\n  vec2 frag=gl_FragCoord.xy*screen.xy;\n  vec2 toSun=(frag-vec2(screen.z,screen.w))*vec2(1.,screen.x/screen.y);\n  float flare=exp(-3.45*length(toSun))*(1.-climate.x);\n  float kind=attr.x;\n  if(kind<-.5){\n    float f=mirror>0.5?2.*sun.z-v.y:v.y;\n    vec2 p=vec2(sun.x+(v.x-.5)*sun.y,(f-sun.z)*sun.w+.85-.095*valley.x);\n    vec3 l=texture(sky,vec2(1.-abs(mod(p.x,2.)-1.),clamp(p.y,.001,.994))).rgb;\n    vec3 moon=vec3(.024,.054,.092)+gray(l)*vec3(.29,.48,.67);\n    vec3 skyLight=mix(l*1.16,moon,climate.x);\n    if(valley.x>.5)skyLight=l*vec3(.83,1.02,1.05);\n    skyLight=mix(skyLight,vec3(.22,.29,.32),valley.y*smoothstep(.31,.88,p.y));\n    outColor=vec4(skyLight,1.);return;\n  }\n  vec3 c; float alpha=1.;\n  if(kind>1.5&&kind<3.5){\n    float f=kind>2.5?1.-smoothstep(.1,1.,length(v)):texture(tex,v).a;\n    outColor=vec4(.041,.049,.065,f*attr.y*(1.-smoothstep(56.,121.,d)));return;\n  }\n  float sunlit=lightAt(world);\n  float dark=climate.x;\n  float lampZ=mod(world.z,48.)-24.;\n  float lampX=world.x-eye.x+4.86;\n  // Road markings and wet asphalt are in spline space.\n  if(kind<.5)lampX=v.x+3.2;\n  float pool=exp(-.029*lampZ*lampZ-.044*lampX*lampX);\n  float beamX=(frag.x-.5)*d*1.19;\n  float beam=1.-smoothstep(2.+.11*d,4.2+.18*d,abs(beamX));\n  beam*=1.-smoothstep(11.,52.,d);\n  beam*=1.-smoothstep(eye.y-.38,eye.y+.54,world.y);\n  beam*=1.+haunt.x*1.32;\n  pool*=1.-haunt.y;\n  vec3 warm=mix(vec3(1.,.62,.31),vec3(.55,.83,.98),haunt.z);\n  vec3 ambient=mix(vec3(.54,.57,.68),vec3(.078,.146,.204),dark);\n  vec3 light=ambient*(.78+.37*sunlit)+vec3(.94,.94,.78)*beam*(.66+.46*dark)+warm*pool*1.38;\n  vec3 emit=vec3(0.);\n  if(kind<.5){\n   c=terrain(sunlit,frag,flare)*light;\n   if(haunt.w>.01){\n    float wave=sin(v.y*11.+noise2(v*.19)*6.);\n    c=mix(c,vec3(.028,.145,.18)+.05*wave+.155*beam,haunt.w*.67);\n   }\n   if(abs(v.x)<4.){\n    float n=noise2(v*vec2(.61,.91));\n    float wet=clamp(.45+.39*climate.y+noise2(v*.047)+n*.46,0.,1.);\n    vec3 reflected=textureLod(mirrorMap,frag+vec2(.009*n,.045*noise2(v*.29)),2.85-2.4*wet).rgb;\n    c=mix(c,reflected,(.085+.33*wet)*smoothstep(1.,13.,d));\n    c+=warm*pool*exp(-pow(abs(v.x+2.85)*1.14,2.))*(.33+n*.65)*wet;\n   }\n  }else if(kind<1.5){\n   vec4 f=texture(tex,v);\n   if(f.a<.39)discard;\n   alpha=smoothstep(.385,.54,f.a);\n   if(attr.z>15.5&&attr.z<17.5){\n    c=f.rgb*(vec3(.55,.63,.74)+.47*light);\n    alpha*=attr.y;\n   }else if(attr.z<16.&&v.y<.5&&abs(attr.z-3.)>.2&&abs(attr.z-6.)>.2){\n    c=mix(vec3(gray(f.rgb)),f.rgb,.62)*attr.y*light*vec3(.6,.77,.8);\n   }else{\n    float shine=smoothstep(.4,.88,f.r)*smoothstep(.08,.34,f.r-f.b);\n    if(abs(attr.z-12.)<.1||abs(attr.z-3.)<.1)shine=0.;\n    emit=f.rgb*shine*1.43;\n    c=f.rgb*attr.y*(light+vec3(.33,.38,.40));\n   }\n  }else if(kind<4.5)c=vec3(attr.y)*light;\n  else if(kind<5.5)c=mix(vec3(.2),vec3(.78,.84,.85),attr.y)*(light+.08);\n  else if(kind<6.5)c=texture(pierre,v).rgb*attr.y*light;\n  else{\n   float r=length(v);\n   if(r>1.)discard;\n   float strength=exp(-11.*r)+.19*exp(-4.65*r);\n   outColor=vec4(1.,.71+strength,.35+strength,clamp(strength*2.,0.,1.)*(1.-haunt.y)*(1.-smoothstep(96.,190.,d)));return;\n  }\n  float haze=1.-exp(-max(d-4.,0.)*mix(.006,.017,dark));\n  vec3 air=mix(vec3(.49,.38,.405),vec3(.092,.164,.20),dark);\n  c=mix(c,air,haze*.93)+emit*(1.-haze*.6);\n  c=mix(c,vec3(.24,.30,.34),valley.y*smoothstep(4.,86.,d));\n  alpha*=1.-smoothstep(205.,304.,d);\n  outColor=vec4(c,alpha);\n }",
    ),
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)
  for (let n of [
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
  skyTex = texture(pics.hills)
  lakeTex = texture(pics.lake)
  sprites = texture(atlas())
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
  for (let s = -48; s < 1152; s += 48) {
    s >= 192 && (seed = (437 ^ seed) >>> 0)
    if (s >= 0) {
      scene.push(section(s))
    } else {
      const skip = section(s)
      for (let k of ['road', 'obj', 'shadow']) {
        gl.deleteBuffer(skip[k].id)
      }
    }
  }
  lighting()
  initLens()
}

let reflection, mirrorFBO, shadowDepth, shadowProgram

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
  const S = 2048
  let fb
  ;[shadowDepth, fb] = target(5, S, S, !0)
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
  drawShadow(m, S)
  gl.useProgram(program)
  gl.uniform1i(loc.shadowMap, 5)
  ;[reflection, mirrorFBO] = target(6, MW, MH, !1)
  gl.uniform1i(loc.mirrorMap, 6)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(fb)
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
    let studio = 3 === i || 6 === i,
      tree = i < 8 && !studio,
      [l, t, r, b] = studio
        ? 3 === i
          ? [25, 20, 151, 355]
          : [165, 3, 625, 355]
        : tree
          ? foliage[i]
          : houses[i - 8],
      x = (i % 4) * 512 + 8,
      y = 512 * floor(i / 4) + 8
    let fresh = tree && 3 !== i && 6 !== i
    let f = studio ? pics.studio : fresh ? pics.verge : tree ? pics.trees : pics.village,
      sc = f.width / (fresh ? 1080 : tree ? 1056 : 640)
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
  for (let i = 0; i < 2; i++) {
    let x = 1024 + 512 * i
    ctx.save()
    ctx.translate(x, 1536)
    ctx.fillStyle = '#123647'
    ctx.fillRect(6, 6, 500, 220)
    ctx.strokeStyle = '#fff6ce'
    ctx.lineWidth = 6
    ctx.strokeRect(12, 12, 488, 208)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff6ce'
    ctx.font = 'bold 80px sans-serif'
    ctx.fillText(taxiText.line(i ? '白水渡口' : '槐 树 坪'), 256, 108, 459)
    ctx.font = 'bold 46px sans-serif'
    ctx.fillText(taxiText.line(i ? '渡 船 停 运' : '乡 道   0 4 1'), 256, 186, 462)
    ctx.restore()
    coords.push([x + 5, 1541, x + 507, 1763])
  }
  const ghost = pics.apparition,
    k = ghost.width / 640
  for (const [x, l, t, r, b] of [
    [232, 41, 7, 239, 693],
    [372, 418, 36, 592, 690],
  ]) {
    const y = 1558,
      w = 128,
      h = Math.round((w * (b - t)) / (r - l))
    ctx.drawImage(ghost, l * k, t * k, (r - l) * k, (b - t) * k, x, y, w, h)
    let im = ctx.getImageData(x, y, w, h),
      a = im.data
    for (let j = 0; j < a.length; j += 4) {
      let edge = a[j + 1] - max(a[j], a[j + 2])
      a[j + 3] = 255 * clamp((110 - edge) / 97, 0, 1)
      a[j + 1] -= max(0, edge - 5)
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
  for (let j = 0; j < 8; j++) {
    let l = (j % 2) * 320,
      t = 106.67 * floor(j / 2)
    keyed(
      pics.places,
      [l + 10, t + 0.7, l + 310, t + 105.6],
      2056 + (j % 2) * 512,
      8 + 208 * floor(j / 2),
      496,
      190,
    )
  }
  for (let j = 0; j < 8; j++) {
    let l = (j % 4) * 160,
      t = 160 * floor(j / 4)
    keyed(
      pics.waiting,
      7 === j ? [496, 216, 623, 266] : [l + 41, t + 1, l + 119, t + 159],
      2056 + (j % 4) * 250,
      852 + 448 * floor(j / 4),
      218,
      7 === j ? 86 : 430,
    )
  }
  for (let j = 0; j < 8; j++) {
    let x = 2056 + (j % 4) * 252,
      y = 1755 + 140 * floor(j / 4)
    ctx.fillStyle = '#143b40'
    ctx.fillRect(x, y, 237, 111)
    ctx.lineWidth = 3
    ctx.strokeStyle = '#dddcc3'
    ctx.strokeRect(x + 4, y + 4, 229, 103)
    ctx.fillStyle = '#fcf5d5'
    ctx.font = 'bold 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(taxiText.line(orders[j + 2].to), x + 118, y + 52, 222)
    ctx.font = '23px sans-serif'
    ctx.fillText(taxiText.line('乡道  041'), x + 118, y + 89, 219)
    coords.push([x, y, x + 237, y + 111])
  }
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

function isStop(s) {
  if (!routeIndex) {
    return [96, 384, 672].includes(s)
  }
  let { at, end } = orders[routeIndex]
  return s === at - 18 || s === end - 18 || (2 === routeIndex && s === at + 78)
}

function switchRoad(n) {
  const key = n < 2 ? 0 : n
  if (routeIndex === key) {
    return
  }
  routeIndex = key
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
  const fb = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowDepth, 0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  drawShadow(shadowProgram, 2048)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(fb)
  gl.enable(gl.BLEND)
  gl.useProgram(program)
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
  for (let side of [-1, 1]) {
    const stop = isStop(s),
      town = routeIndex
        ? (s + 48 * routeIndex) % 240 < 94
        : s < 144 || 288 === s || 576 === s || 768 === s || 912 === s || 960 === s || 1008 === s
    ;-1 === side && s >= 144 && rail(obj, s, side)
    1 === side && !stop && [192, 240, 480, 528].includes(s) && wall(obj, s, side)
    for (let j = 0; j < 26; j++) {
      let z = s + 1.86 * j,
        x = side * (4.92 + 1.14 * rand())
      side > 0 && (town || stop) && (x += 4)
      sprite(obj, null, 7, x, z, 2.12 + rand(), 0.57 + 0.55 * rand(), 0.72, -0.17)
      rand() < 0.21 && sprite(obj, shadow, 4, x + 1.4 * side, z, 3.5, 1.38, 0.9)
    }
    for (let j = 0; j < ([5, 8, 9].includes(routeIndex) ? 3 : 14); j++) {
      let z = s + 48 * rand(),
        x = side * (17 + 55 * rand()),
        h = 6 + 11 * rand()
      sprite(obj, shadow, rand() < 0.5 ? 0 : 2, x, z, 1.18 * h, h, 0.59 + 0.31 * rand(), -0.3)
    }
    for (let j = 0; j < 4; j++) {
      let z = s + 12 * j + 6
      if (!((stop || 1008 === s || (960 === s && j > 1)) && side > 0)) {
        if (town && 1 !== j) {
          let i = 0 === j ? 13 : 2 === j && 1 === side ? 9 : 8
          sprite(
            obj,
            shadow,
            i,
            side * (13 === i ? 11.8 : 9.7),
            z,
            13 === i ? 13 : 9.7,
            13 === i ? 7 : 6.2,
            1.04,
            -0.15,
          )
        } else if (!([5, 8, 9].includes(routeIndex) && side < 0) && (side > 0 || 1 === j || sin(s) > 0)) {
          let h = 8 + 5 * rand()
          sprite(
            obj,
            shadow,
            j % 2 ? 1 : 2,
            side * (8.8 + 3 * rand()),
            z,
            h * (j % 2 ? 0.42 : 1.1),
            h,
            0.86,
            -0.2,
          )
        }
      }
    }
  }
  if (routeIndex) {
    let job = orders[routeIndex],
      a = job.at - 18,
      b = job.end - 18
    if (s === a || s === b) {
      let id = routeIndex + 16 - (s === a ? 1 : 0)
      2 === routeIndex && s === a && (id = 6)
      sprite(obj, shadow, id, 8.48, s + 31, 10.5, 6 === id ? 7.8 : 4.55, 1.04, -0.1)
    }
    if (s === b - 48) {
      pole(obj, 4.55, s + 34, 0.1, 2.15, 0.5)
      sprite(obj, null, routeIndex + 32, 4.61, s + 33.9, 3.15, 1.49, 1.17, 1.35)
    }
    9 === routeIndex && s === a + 384 && sprite(obj, shadow, 11, -7.1, s + 30, 7, 3.9, 1.22)
    2 === routeIndex && s === a + 96 && sprite(obj, shadow, 18, 8.48, s + 31, 10.5, 4.55, 1.1)
  } else {
    ;[96, 384, 672].includes(s) && sprite(obj, shadow, 96 === s ? 10 : 11, 6.36, s + 29, 6.9, 3.84, 1.25, -0.05)
    if ([0, 336, 624].includes(s)) {
      let z = s + (0 === s ? 15 : 36)
      pole(obj, 4.5, z + 0.16, 0.1, 2.42, 0.61)
      sprite(obj, null, 0 === s ? 14 : 15, 4.56, z, 2.8, 1.23, 1.2, 1.62)
    }
    1008 === s && sprite(obj, shadow, 6, 7.8, s + 6, 9.4, 7.4, 1.07, -0.1)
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

function render(st) {
  const z = st.z,
    t = yaw(z + 2) + st.look,
    a = st.roll
  const vw = stage.width,
    vh = stage.top + H - (wide ? 0 : 516)
  const f = wide ? clamp(0.58 * W, 570, 1010) : 556
  const hx = wide ? 0.47 * W : 321,
    hy = (wide ? 0.46 * H : H - 735) + ((rise(z + 6) - rise(z)) * f) / 6 + st.bob
  const horizon = (stage.top + hy) / vh
  gl.viewport(0, 0, view.width, view.height)
  gl.uniform3f(loc.eye, path(z) + 1.58 + st.x, rise(z) + 1.61, z)
  gl.uniform4f(loc.rot, cos(t), sin(t), cos(a), sin(a))
  gl.uniform4f(loc.proj, (2 * f) / vw, (2 * f) / vh, (2 * (stage.left + hx)) / vw - 1, 1 - 2 * horizon)
  const byWater = [5, 8, 9].includes(st.n)
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D, byWater ? lakeTex : skyTex)
  gl.uniform2f(loc.valley, byWater ? 1 : 0, [0, 0.21, 0.07, 0.53, 0.12, 0.06, 0.27, 0.05, 0.16, 0.28][st.n])
  const span = ((wide ? (0.47 * W) / f : 0.52) * vw) / W,
    skaly = ((byWater ? 0.9 : 1.01) * vh) / (vh - stage.top)
  const ax = (byWater ? 0.55 : 0.422) + 0.421 * t + span * (0.5 - (stage.left + W / 2) / vw)
  const sx = 0.5 + (0.371 - ax) / span,
    sy = 1 - horizon + 0.406 / skaly
  gl.uniform4f(loc.sun, ax, span, horizon, skaly)
  gl.uniform2f(loc.climate, st.night, st.wet)
  const flood =
    5 !== st.n || st.chosen || 'ride' !== st.phase ? 0 : unit((trip(st) - 215) / 28) * unit((504 - trip(st)) / 36)
  gl.uniform4f(
    loc.haunt,
    min(1, 3 * st.high),
    st.blackout > 0 ? 0.98 : 0,
    [3, 5, 7].includes(st.n) ? 0.85 : 0,
    flood,
  )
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
    sh = []
  if (st.n >= 2) {
    if (!st.boarded) {
      let sign = 9 === st.n
      sprite(cars, sh, 24 + st.n, 3.29, st.job.at + 9, sign ? 0.96 : 0.87, sign ? 0.38 : 1.77, 1.13)
    }
  } else {
    for (let stop of st.second ? [690] : [114, 402, 690]) {
      stop + 9 < z ||
        stop - z > 156 ||
        ((114 === stop || st.second) && st.boarded) ||
        st.gone === stop ||
        sprite(cars, sh, st.second ? 3 : 12, 3.29, stop + 9, st.second ? 0.68 : 0.76, 1.72, 1.18)
    }
  }
  const ghost = phantom(st)
  if (ghost) {
    const { id, z, alpha } = ghost
    sprite(cars, null, 16 + id, id ? 1.18 : 1.47, z, id ? 0.392 : 0.52, id ? 1.47 : 1.79, alpha)
    oval(sh, id ? 1.18 : 1.47, z, 0.49, 0.38, 0.78 * alpha)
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
  gl.depthMask(!0)
  optics(sx, sy)
}
