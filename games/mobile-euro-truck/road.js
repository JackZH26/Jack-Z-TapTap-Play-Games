'use strict'

const $ = (s) => document.querySelector(s),
  hud = $('#hud'),
  main = $('main'),
  tip = $('#tip'),
  pause = $('#pause')

const { sin, cos, atan, abs, PI, sqrt, min, max, exp, floor } = Math,
  clamp = (x, a, b) => min(b, max(a, x))

let seed

const routeSalt = Math.floor(4294967296 * Math.random())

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

const bend = (z) => -9 * cos(z / 44) + 11 * sin(z / 86) + 29 * sin(z / 176),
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

let gl,
  decals,
  view = $('#view'),
  opening = !1,
  warmAfter = 0

function roadContext() {
  return view.getContext('webgl2', {
    antialias: !1,
    alpha: !1,
    preserveDrawingBuffer: !1,
  })
}

const pics = {},
  assets = window.images || {}

let cabCrop = 0,
  H = 1152,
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

const surfaceUnits = {
    tarmac: 3,
    scrub: 4,
    pierre: 7,
  },
  surfaces = {},
  upgraded = new Set(),
  loading = new Set()

let roadBatch = null

function cancelRoad() {
  const batch = roadBatch
  if (batch) {
    roadBatch = null
    batch.controller.abort()
  }
}

async function standaloneSurface(name, signal) {
  const response = await fetch('packs/' + name + '.webp', {
    signal,
    priority: 'low',
    redirect: 'error',
  })
  if (!response.ok) {
    throw Error('Surface ' + response.status)
  }
  const blob = await response.blob()
  if (signal.aborted) {
    return
  }
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

function sharpenRoad() {
  const driving = () => loaded && human && active() && 'go' === state.phase
  if (!driving() || opening) {
    return cancelRoad()
  }
  for (const [name, unit] of Object.entries({
    ...surfaceUnits,
    sprites: 0,
  })) {
    if (upgraded.has(name) || loading.has(name) || assets[name]) {
      continue
    }
    const batch = (roadBatch ??= {
      controller: new AbortController(),
    })
    loading.add(name)
    async function upgrade() {
      const read = (k) => standaloneSurface(k, batch.controller.signal)
      const current = () => roadBatch === batch && driving() && !gl.isContextLost()
      if ('sprites' === name) {
        const keys = ['cab', 'verge', 'trees', 'cars', 'luberon']
        const images = await Promise.allSettled(keys.map(read))
        if (!current() || images.some((img) => 'fulfilled' !== img.status)) {
          return
        }
        const sources = Object.fromEntries(keys.map((key, i) => [key, images[i].value]))
        refineSprites(sources)
        upgraded.add(name)
        return
      }
      const source = await read(name)
      if (!current()) {
        return
      }
      const previous = gl.getParameter(gl.ACTIVE_TEXTURE)
      try {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, surfaces[name])
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        gl.generateMipmap(gl.TEXTURE_2D)
        pics[name] = source
        upgraded.add(name)
      } finally {
        gl.activeTexture(previous)
      }
    }
    upgrade()
      .catch(() => {})
      .finally(() => {
        loading.delete(name)
        roadBatch !== batch && driving() && sharpenRoad()
        loading.size || (roadBatch = null)
      })
  }
}

function* prepareRoad() {
  if (!gl) {
    throw Error('需要支持 WebGL 2 的浏览器')
  }
  seed = 893721
  scene.length = shadows.length = 0
  frameW = frameH = 0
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
      "\n uniform sampler2D tex,noiseMap,sky,pavement,meadow,pierre,mirrorMap;\n uniform highp sampler2DShadow shadowMap;\n uniform vec4 sun;uniform vec2 climate;\n uniform vec3 eye; uniform float mirror;\n uniform vec4 screen;\n in vec2 v; in float d; in vec3 attr; in vec3 world;\n out vec4 outColor;\n float noise2(vec2 p){return texture(noiseMap,p).r-.5;}\n float soft(float x,float a,float b){return smoothstep(a,b,x);}\n float band(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,x);}\n float gray(vec3 c){return dot(c,vec3(.22,.69,.09));}\n uniform vec4 detour;\n uniform sampler2D printMap;\n float night(int m){return m==3||m==4?1.:m==6?.66:m==8?.64:m==9?.28:m==5?.35:0.;}\n vec3 bodyPaint(float k){\n  if(k<1.5)return vec3(.03,.205,.364);\n  if(k<2.5)return vec3(.89,.84,.71);\n  if(k<3.5)return vec3(.81,.318,.078);\n  if(k<4.5)return vec3(.05,.43,.37);\n  if(k<5.5)return vec3(.57,.075,.105);\n  return vec3(.226,.203,.355);\n }\n vec3 paintCar(vec3 c,float k,vec2 uv){\n  float bright=gray(c);\n  float base=smoothstep(.18,.56,bright)*step(.59,uv.y);\n  float color=smoothstep(.031,.16,abs(c.r-c.b));\n  float mask=mix(color,base,step(.25,uv.x)-step(.75,uv.x));\n  vec3 tone=.72+.41*cos(vec3(0.,2.1,4.2)+k*2.52);\n  return mix(c,bright*tone*1.19,mask*.92);\n }\n vec3 landscape(vec3 c,float kind,vec2 frag){\n  int m=int(detour.x+.5);float a=detour.y;\n  if(m<3||a<=0.)return c;\n  float k=night(m);\n  vec3 n=c*mix(vec3(1.),vec3(.24,.361,.568),k);\n  if(m==3)n+=vec3(.009,.043,.045);\n  if(m==6)n+=vec3(.18,.047,.002)*smoothstep(.16,.8,gray(c));\n  if(m==10)n=c*vec3(1.14,.76,.63)+vec3(.037,.004,.013);\n  if(m==9){\n   float snow=kind<.5?smoothstep(3.68,4.6,abs(v.x)+.22*noise2(v*.125)):kind<1.5&&v.y<.5?smoothstep(.31,.66,gray(c)):0.;\n   n=mix(n,vec3(.74,.812,.88)+gray(c)*.17,snow*.88);\n   n=mix(n,vec3(.744,.79,.84),.59*smoothstep(18.,137.,d));\n  }\n  if(kind>9.5&&attr.y>1.1){\n   float rr=length((abs(vec2(v.x-.122,v.y*1.875-.917))-vec2(.082,0.))*vec2(1.,1.45));\n   n+=k*vec3(1.37,1.33,1.05)*exp(-rr*103.);\n  }\n  if(kind<.5){\n   float beam=(1.-smoothstep(.18,.62,abs(frag.x-.562)))*(1.-smoothstep(13.,66.,d));\n   n+=k*beam*(c*.68+.093)*vec3(.97,.931,.832);\n   if(m==3)n+=vec3(.028,.23,.155)*(.69+.25*sin(world.z*.044+detour.z))*(.72+.6*noise2(v*.06))*smoothstep(3.,13.,d)*(1.-smoothstep(21.,48.,d))*(1.-smoothstep(2.9,3.66,abs(v.x)));\n  }else if(kind<1.5&&v.y>.5&&v.y<.75){\n   vec2 q=fract(4.*v)-.016;\n   int i=int(v.x*4.);\n   vec2 lens=i==0?vec2(.285,.461):i==1?vec2(.328,.47):i==2?vec2(.303,.387):vec2(.233,.789);\n   float t=abs(abs(q.x-(i==3?.348:.48))-lens.x);\n   float r=length(vec2(t,(q.y-lens.y)*1.83));\n   vec3 bulb=i>=2?vec3(1.45,.158,.027):vec3(1.27,1.2,.87);\n   n+=k*bulb*(.79*exp(-r*19.)+1.-smoothstep(.023,.067,r));\n   if(i==3)n+=vec3(.093,.074,.027);\n  }else if(kind>9.5)n+=c*.43*k;\n  return mix(c,n,a);\n }\n float lightAt(vec3 pos){\n  // Directional shadow atlas. Same basis as the light's depth pass.\n  vec2 q=pos.xz+vec2(.46,-2.65)*pos.y;\n  float stripe=clamp(floor((q.y+48.)/640.),0.,3.);\n  vec2 uv=vec2((q.x+64.)/128.,(q.y+56.-stripe*640.)/656.);\n  if(uv.x<=.003||uv.x>=.997)return 1.;\n  uv.x=(uv.x+stripe)*.25;\n  float z=.8-(pos.y+.13)/40.;\n  vec2 o=vec2(.49/3072.,.49/3072.);\n  return .25*(texture(shadowMap,vec3(uv+o,z))+texture(shadowMap,vec3(uv-o,z))+texture(shadowMap,vec3(uv+vec2(o.x,-o.y),z))+texture(shadowMap,vec3(uv+vec2(-o.x,o.y),z)));\n }\n vec3 terrain(float sunlit,vec2 frag,float flare){\n  float a=abs(v.x),z=v.y;\n  float n=noise2(v*.058),m=noise2(v*.46),g=noise2(v*.008);\n  float grain=noise2(v*.19);\n  float x=a+n*.08+m*.04+grain*.03;\n  float lane=abs(a-1.79);\n  vec2 tc=vec2(v.x*.114+.50,z*.057);\n  vec3 base=texture(pavement,tc).rgb;\n  float grit=gray(base)-.343;\n  vec3 asphalt=vec3(.32,.33,.349)+grit*1.1+.10*grain+.085*n+.048*m+.11*g+.07*noise2(v*vec2(.12,.003));\n  float tire=band(abs(lane-.84),.16,.16);\n  asphalt+=.017*band(lane,.55,.32)-.038*tire;\n  asphalt+=vec3(.13,.113,.085)*soft(x,3.52,4.);\n  float aa=clamp(fwidth(a)*.55,.006,.12);\n  float worn=a+n*.019+grain*.009;\n  float divider=sin((z-8.)/68.)>.5?band(worn,.071,aa)*smoothstep(.0,.12,3.-abs(mod(z,12.)-6.)):band(worn,.067,aa);\n  float marks=max(divider,band(abs(worn-3.46),.078,aa));\n  float wear=clamp(.87+grain*.61+n*.28+g*.31,0.,1.);\n  asphalt=mix(asphalt,vec3(.97,.956,.916)+grain*.18,marks*wear);\n  vec3 soil=base*vec3(1.15,1.07,.91)+.14*g+.13*m;\n  vec3 grass=texture(meadow,v*.16).rgb;\n  vec3 wide=texture(meadow,world.zx*.038).rgb;\n  grass=mix(grass,wide,.42)+g*.12;\n  grass*=mix(vec3(.79,.86,.8),vec3(1.19,1.097,.855),smoothstep(-.1,.2,g+.2*sin(.5*a+.12*z)));\n  float strips=sin((a+.12*sin(.13*z)+.02*z)*3.3);\n  vec3 lav=mix(grass*.64,vec3(.361,.311,.459)+.085*strips,soft(strips,-.78,.21))+.25*m+.20*n+.14*g;\n  float field=sin(.024*z+(v.x>0.?1.48:-1.));\n  grass=mix(grass,lav,soft(field,.04,.15)*soft(x,6.23,7.31));\n  vec3 c=mix(asphalt,soil,soft(x,3.78,3.98));\n  c=mix(c,grass,soft(x+n*.47,4.07,4.39));\n  vec3 ambient=vec3(.50,.58,.71);\n  vec3 warm=vec3(1.23,1.108,.94);\n  c*=mix(ambient,warm,sunlit);\n  if(a<4.1){\n   // Rain darkens the aggregate. Patches of standing water reflect the valley and passing traffic.\n   float water=climate.y*.24+noise2(v*vec2(.002,.0015))+.42*g+.23*n+.2*tire+.21*soft(a,3.01,3.9);\n   float wet=soft(water,.055,.265)*(1.-soft(a,3.76,4.06));\n   float puddle=soft(water,.188,.23);\n   float grazing=pow(1.-clamp(2.8/max(d,2.8),0.,1.),4.);\n   vec2 ripple=vec2(m*.006,(n+.6*grain)*.048)*(1.-puddle*.85);\n   vec3 refl=textureLod(mirrorMap,frag+ripple,3.1-2.65*puddle).rgb;\n   c*=1.-.28*wet;\n   float fresnel=(.075+.34*grazing)*(.22+wet*.69+puddle*.68)*(1.-marks*.53);\n   c=mix(c,refl,fresnel);\n   float spec=exp(-pow(abs(frag.x-screen.z)*3.95,2.)-pow(abs(1.-frag.y-sun.z-(.85-.444)/sun.w)*2.9,2.));\n   c+=vec3(1.,.824,.59)*sunlit*spec*(.163+.21*wet+.156*tire)*clamp(1.+grain*2.55+g,0.,2.);\n  }\n  return c;\n }\n void main(){\n  vec2 frag=gl_FragCoord.xy*screen.xy;\n  vec2 toSun=(frag-vec2(screen.z,screen.w))*vec2(1.,screen.x/screen.y);\n  float flare=exp(-3.45*length(toSun))*(1.-climate.x);\n  float kind=attr.x;\n  vec3 c; float alpha=1.;\n  if(kind>1.5&&kind<3.5){\n    float f=kind>2.5?1.-smoothstep(.1,1.,length(v)):texture(tex,v).a;\n    outColor=vec4(.041,.049,.065,f*attr.y*(1.-smoothstep(56.,121.,d)));return;\n  }\n  float sunlit=mix(lightAt(world),.34,climate.x);\n  if(kind<.5)c=terrain(sunlit,frag,flare);\n  else if(kind<1.5){\n    vec4 f=texture(tex,v);\n    if(f.a<.43)discard; alpha=smoothstep(.415,.52,f.a);\n    c=f.rgb*attr.y;\n    if(attr.z>1.5)c=paintCar(c,attr.z,v);\n    bool leaf=v.y<.5 && !(v.x>.50 && v.x<.75 && v.y>.25);\n    if(leaf){\n     c=mix(vec3(gray(c)),c,.83)*vec3(.89,.98,.926);\n     float canopy=step(v.y,.25);\n     c*=mix(vec3(1.),vec3(.77,.80,.83),canopy);\n     c=mix(c*.65*vec3(.80,.96,1.18),c*vec3(1.135,1.025,.93),sunlit);\n     c*=1.-.36*smoothstep(.118,.238,mod(v.y,.25));\n     c+=vec3(.93,.61,.22)*smoothstep(.1,.72,gray(c))*flare*.44;\n    }else{\n     c=mix(c,vec3(gray(c)),.12);\n     c*=mix(vec3(.56,.62,.72),vec3(.97,.93,.88),sunlit);\n    }\n  }else if(kind<4.5){c=vec3(attr.y,attr.y*.987,attr.y*.956)*mix(vec3(.57,.64,.75),vec3(1.1,1.,.9),sunlit);}\n  else if(kind>9.5){vec4 deco=textureLod(printMap,v,clamp(log2(d*.126),0.,4.)); if(deco.a<.45)discard; c=deco.rgb*mix(vec3(.68,.74,.87),vec3(1.14,1.045,.925),sunlit)*attr.y;}\n  else if(kind>7.5){\n   float r=length(v);if(r>1.)discard;\n   c=vec3(r<.2?.14:r<.36?.32:r<.48?.49:r<.53?.21:.065+.024*sin(r*25.));\n   c*=.65+.29*v.y+.3*sunlit;\n  }else if(kind>6.5){\n   float groove=sin(v.x*28.);\n   c=bodyPaint(attr.z)*(.55+.44*sunlit+.19*groove+.12*noise2(v*.13));\n   c+=vec3(.04,.065,.099)*smoothstep(1.,3.7,v.y);\n   if(v.y>3.52&&v.y<3.56)c=vec3(.78,.59,.23);\n  }\n  else if(kind>5.5){\n   c=texture(pierre,v).rgb*attr.y*mix(vec3(.56,.62,.76),vec3(1.16,1.04,.92),sunlit);\n   c*=1.-smoothstep(.42,.89,v.y)*.38;\n  }else {\n   // Zinc rail facets: sky on upward normals, warm reflected earth below.\n   float dirt=noise2(vec2(v.x*.06,v.y*.3));\n   c=mix(vec3(.31,.29,.255),vec3(.77,.814,.84),attr.y)+dirt*.12;\n   c*=mix(vec3(.56,.61,.74),vec3(1.07,.97,.85),sunlit);\n   c+=sunlit*vec3(.36,.26,.155)*smoothstep(.88,.99,attr.y);\n  }\n  float haze=1.-exp(-max(d-4.,0.)*.00385);\n  vec3 air=mix(vec3(.575,.622,.69),vec3(.998,.826,.626),min(1.,flare*1.79+.12));\n  c=mix(c,air,haze*.85);\n  c+=vec3(1.,.732,.426)*(flare*.118+flare*flare*.179)*(1.-detour.y*night(int(detour.x+.5)));\n  c=mix(vec3(gray(c)),c,.94);\n  c+=vec3(.012,.011,.014);\n  vec3 storm=mix(c,vec3(gray(c)),.23)*vec3(.82,.92,1.04);\n  storm=mix(storm,vec3(.51,.58,.655),1.-exp(-d*.0062));\n  c=mix(c,storm,climate.x);\n  c=landscape(c,kind,frag);\n  alpha*=1.-smoothstep(205.,304.,d);\n  outColor=vec4(c,alpha);\n }",
    ),
  )
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)
  for (let n of [
    'detour',
    'printMap',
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
  yield
  let noise = canvas(512, 512),
    ct = noise.getContext('2d'),
    img = ct.createImageData(512, 512)
  for (let j = 0; j < img.data.length; j += 4) {
    img.data[j] = 255 * rand()
    img.data[j + 3] = 255
  }
  ct.putImageData(img, 0, 0)
  groundTexture = texture(noise, !0)
  for (let s = -48; s < 2112; s += 48) {
    s >= 192 && (seed = (seed ^ routeSalt) >>> 0)
    const piece = section(s)
    if (s >= 0) {
      scene.push(piece)
    } else {
      for (let key of ['road', 'obj', 'shadow']) {
        gl.deleteBuffer(piece[key].id)
      }
    }
    s % 288 === 0 && (yield)
  }
}

function* initRenderer() {
  yield* prepareRoad()
  skyTex = texture(pics.luberon)
  sprites = texture(detailedSprites || pics.sprites)
  const asphalt = texture(pics.tarmac, !0),
    meadow = texture(pics.scrub, !0),
    pierre = texture(pics.pierre, !0)
  Object.assign(surfaces, {
    tarmac: asphalt,
    scrub: meadow,
    pierre,
  })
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
  gl.activeTexture(gl.TEXTURE9)
  texture(decals || printSheet())
  gl.uniform1i(loc.printMap, 9)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  backdrop = buffer([
    -1, -1, 0, 0, 1, -1, 0, 0, 1, -1, 0, 1, 1, -1, 0, 0, 1, 1, 0, 1, 0, -1, 0, 0, -1, -1, 0, 0, 1, -1, 0, 0, 1, 1,
    0, 1, 0, -1, 0, 0, -1, 1, 0, 0, 0, -1, 0, 0,
  ])
  carBatch = buffer([])
  yield
  lighting()
  yield
  initLens()
  initDome()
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

function lighting() {
  const S = roadScale < 0.65 ? 1536 : 3072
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
      '\n uniform sampler2D frame;\n uniform vec4 lens;\n in vec2 uv;out vec4 color;\n float luminance(vec3 c){return dot(c,vec3(.22,.68,.1));}\n float random(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}\n void main(){\n  vec3 c=textureLod(frame,uv,0.).rgb;\n  vec3 avg=textureLod(frame,uv,1.1).rgb;\n  vec3 soft=textureLod(frame,uv,3.2).rgb;\n  vec3 glow=textureLod(frame,uv,5.).rgb;\n  float border=smoothstep(.04,.19,length(c-avg));\n  c=mix(c,avg,.10+border*.22);\n  vec2 dist=lens.xy-uv;float radius=length(dist*vec2(1.,lens.w/lens.z));\n  float exposure=smoothstep(.60,.93,luminance(textureLod(frame,lens.xy,4.).rgb));\n  // Integrate scattering along occluded light paths. A slight dither avoids radial bands.\n  float r=random(gl_FragCoord.xy);\n  float sum=0.;\n  for(int i=0;i<9;i++){\n   float f=(float(i)+r)*.11111;\n   vec3 px=textureLod(frame,uv+dist*f,2.8).rgb;\n   sum+=smoothstep(.63,.945,luminance(px));\n  }\n  float beam=sum/9.*exp(-radius*3.4);\n  c+=vec3(1.,.78,.46)*beam*.24;\n  c+=max(soft-.72,0.)*.13+max(glow-.67,0.)*.15;\n  // Subtle windshield dust is only visible near a bright light source.\n  float speck=smoothstep(.92,1.,random(floor(uv*vec2(355.,327.))));\n  c+=vec3(1.,.84,.68)*exposure*speck*.104*exp(-radius*6.);\n  c=mix(c,vec3(luminance(c)),.045);\n  c=(c-.46)*1.093+.435;\n  c+=vec3(.004,.017,.033)*(1.-smoothstep(.05,.5,c.g));\n  c*=1.-.32*dot(uv-.5,uv-.5);\n  c=min(c,vec3(.84))+.16*(1.-exp(-max(c-.84,vec3(0.))*6.3));\n  color=vec4(c+(r-.5)*.009,1.);\n }',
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

function unpackDaybreak() {
  function unpack(k, x, y, w, h) {
    const image = (pics[k] = canvas(w, h))
    image
      .getContext('2d', {
        willReadFrequently: !0,
      })
      .drawImage(pics.early, x, y, w, h, 0, 0, w, h)
  }
  unpack('cab', 896, 0, 504, 896)
  unpack('sprites', 0, 0, 384, 384)
  unpack('luberon', 384, 0, 512, 320)
  for (const [i, k] of ['scrub', 'pierre', 'tarmac'].entries()) {
    unpack(k, 208 * i, 384, 208, 176)
  }
  unpack('lane', 441, 384, 156, 176)
}

const coords = [
  [8, 8, 446, 504],
  [520, 8, 770, 504],
  [1032, 8, 1478, 504],
  [1544, 8, 1762, 504],
  [8, 520, 504, 896],
  [520, 520, 1016, 917],
  [1032, 520, 1528, 905],
  [1544, 520, 2040, 923],
  [8, 1032, 504, 1463],
  [520, 1032, 1016, 1528],
  [1032, 1032, 1528, 1498],
  [1544, 1032, 1899, 1528],
  [5, 1541, 507, 2043],
  [517, 1541, 1019, 2043],
  [1029, 1541, 1531, 2043],
  [1541, 1541, 2043, 2043],
]

let detailedSprites

function refineSprites(sources) {
  const sheet = atlas(sources)
  const previous = gl.getParameter(gl.ACTIVE_TEXTURE)
  try {
    gl.activeTexture(gl.TEXTURE0)
    const old = sprites
    sprites = texture(sheet)
    gl.deleteTexture(old)
    detailedSprites = sheet
    gl.activeTexture(gl.TEXTURE2)
    const oldSky = skyTex
    skyTex = texture(sources.luberon)
    gl.deleteTexture(oldSky)
    pics.luberon = sources.luberon
    pics.cab = sources.cab
    cabin()
  } finally {
    gl.activeTexture(previous)
  }
}

function atlas(sources) {
  const sheet = canvas(2048, 2048),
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
  let cars = [
    [10, 35, 316, 301],
    [337, 5, 641, 309],
    [12, 357, 312, 639],
    [377, 328, 603, 644],
  ]
  for (let i = 0; i < 12; i++) {
    let tree = i < 8,
      [l, t, r, b] = tree ? foliage[i] : cars[i - 8],
      x = (i % 4) * 512 + 8,
      y = 512 * floor(i / 4) + 8
    let fresh = tree && 3 !== i && 6 !== i
    let f = fresh ? sources.verge : tree ? sources.trees : sources.cars,
      sc = f.width / (fresh ? 1080 : tree ? 1056 : 650)
    const w = coords[i][2] - x,
      h = coords[i][3] - y
    ctx.drawImage(f, l * sc, t * sc, (r - l) * sc, (b - t) * sc, x, y, w, h)
    let im = ctx.getImageData(x, y, w, h),
      a = im.data
    for (let j = 0; j < a.length; j += 4) {
      let lo = min(a[j], a[j + 1], a[j + 2]),
        ch = max(a[j], a[j + 1], a[j + 2]) - lo
      let alpha = clamp(tree ? (247 - lo + 0.17 * ch) / 87 : (251 - lo) / 9, 0, 1)
      !tree &&
        j / (4 * w) > 0.15 &&
        j / (4 * w) < 0.85 &&
        (j / 4) % w > 0.16 * w &&
        (j / 4) % w < 0.84 * w &&
        (alpha = 1)
      if (alpha < 1 && tree) {
        for (let k = 0; k < 3; k++) {
          a[j + k] = max(0, a[j + k] - 213 * (1 - alpha))
        }
      }
      a[j + 3] = 255 * alpha
    }
    ctx.putImageData(im, x, y)
  }
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.translate(512 * i, 1536)
    if (0 == i || 3 == i) {
      ctx.fillStyle = '#191915'
      ctx.beginPath()
      ctx.roundRect(10, 133, 492, 248, 14)
      ctx.fill()
      ctx.fillStyle = '#fff9e9'
      ctx.beginPath()
      ctx.roundRect(19, 142, 474, 230, 8)
      ctx.fill()
      ctx.fillStyle = '#ffc532'
      ctx.fillRect(161, 50, 190, 79)
      ctx.fillStyle = '#1d1e1c'
      ctx.textAlign = 'center'
      ctx.font = 'bold 57px Arial'
      ctx.fillText('D 900', 256, 110)
      ctx.font = 'bold 72px Arial'
      ctx.fillText(i ? 'APT    1' : 'GORDES', 256, 238)
      ctx.fillText(i ? 'SAIGNON' : 'APT     2', 256, 333)
    } else if (1 == i) {
      ctx.fillStyle = '#edeadf'
      ctx.beginPath()
      ctx.roundRect(219, 15, 74, 480, 16)
      ctx.fill()
      ctx.fillStyle = '#b52216'
      ctx.fillRect(219, 73, 74, 87)
      ctx.fillStyle = '#ffefe1'
      ctx.fillRect(230, 98, 51, 30)
      ctx.fillStyle = '#18171c44'
      ctx.fillRect(266, 18, 26, 475)
    } else {
      ctx.fillStyle = '#eee9d9'
      ctx.beginPath()
      ctx.arc(256, 247, 216, 0, 7)
      ctx.fill()
      ctx.strokeStyle = '#c52920'
      ctx.lineWidth = 36
      ctx.stroke()
      ctx.fillStyle = '#202020'
      ctx.textAlign = 'center'
      ctx.font = 'bold 235px Arial'
      ctx.fillText('80', 256, 326)
    }
    ctx.restore()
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
    a[0],
    a[1],
    a[2],
    u,
    s,
    k,
    light,
    blue,
    b[0],
    b[1],
    b[2],
    r,
    s,
    k,
    light,
    blue,
    c[0],
    c[1],
    c[2],
    r,
    v,
    k,
    light,
    blue,
    a[0],
    a[1],
    a[2],
    u,
    s,
    k,
    light,
    blue,
    c[0],
    c[1],
    c[2],
    r,
    v,
    k,
    light,
    blue,
    d[0],
    d[1],
    d[2],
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

function sprite(arr, shadow, i, x, z, w, h, br = 1, up = 0, paint = 0.97) {
  ;(0 !== i && 2 !== i && 6 !== i) || (x = Math.sign(x) * max(abs(x), 4.3 + 0.55 * w))
  let p = pt(x, z, up),
    t = yaw(z) + (4 === i || 5 === i || 7 === i ? 0.85 * sin(41 * z + 1.65 * x) : 0),
    u = (w * cos(t)) / 2,
    v = (w * sin(t)) / 2
  let [a, b, c] = p,
    uv = coords[i].map((n) => n / 2048)
  if (1 === i && sin(z) > 0.06) {
    uv[0] += 69 / 2048
    uv[2] -= 62 / 2048
    u *= 0.48
    v *= 0.48
  }
  i < 6 && sin(1.157 * z) < 0 && ([uv[0], uv[2]] = [uv[2], uv[0]])
  quad(arr, [a - u, b, c + v], [a + u, b, c - v], [a + u, b + h, c - v], [a - u, b + h, c + v], uv, 1, br, paint)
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
    const railSide =
      side < 0
        ? (s >= 0 && s <= 96) || (s > 766 && s < 960) || 1824 === s
        : (s >= 192 && s < 336) || (s >= 1056 && s < 1296) || 1728 === s
    const stoneSide =
      (1 === side && [48, 96, 672, 720, 1536, 2016, 2064].includes(s)) ||
      (-1 === side && [336, 384, 1200, 1248, 1584].includes(s))
    railSide && rail(obj, s, side)
    stoneSide && wall(obj, s, side)
    if (!railSide) {
      for (let z = s; z < s + 48; z += 24) {
        sprite(obj, null, 13, 4.15 * side, z + 15, 1.12, 1.12)
      }
    }
    for (let z = s; z < s + 48; z += 1.2) {
      let x = side * (4.98 + 1.29 * rand())
      sprite(obj, null, 7, x, z, 1.69 + 1.64 * rand(), 0.51 + 0.67 * rand(), 0.55 + 0.38 * rand(), -0.22)
      let n = 0.43 * sin(33.16 * z + side)
      n > -0.3 && sprite(obj, null, 7, side * (4.73 + n), z + 0.73, 1.16, 0.48 + 0.3 * n, 0.76, -0.135)
      rand() < 0.18 &&
        !(side > 0 && s % 1344 === 0 && z - s < 17) &&
        sprite(obj, shadow, 4, x + 1.1 * side, z, 1.2 + 2 * rand(), 0.7 + rand(), 0.87)
      if (sin(0.024 * z + (side > 0 ? 1.48 : -1)) > 0) {
        for (let j = 0; j < 5; j++) {
          sprite(
            obj,
            null,
            5,
            side * (6.64 + 1.91 * j - 0.055 * sin(0.4 * z)),
            z + 0.45 * rand(),
            1.93,
            0.81 + 0.42 * rand(),
            0.9 + 0.26 * rand(),
            -0.25,
          )
        }
      }
    }
    for (let j = 0; j < 12; j++) {
      let z = s + 48 * rand(),
        x = side * (19 + 64 * rand()),
        h = 3 + 7 * rand()
      sprite(obj, shadow, rand() < 0.6 ? 0 : 2, x, z, 1.3 * h, h, 0.41 + 0.32 * rand(), -0.24)
    }
    if (s >= 48) {
      let type = (floor((s + 48) / 96) + (1 == side ? 1 : 0)) % 4
      for (let i = 0; i < 4; i++) {
        let z = s + 12 * i + 8 + 3.4 * sin(s + 3.2 * i)
        if ((0 == type && i > 0) || (2 == type && i % 2) || (1 == type && (i % 2 === 1 || rand() < 0.13))) {
          continue
        }
        let h = 7 + 6 * rand()
        sprite(
          obj,
          shadow,
          type,
          side * (8.3 + 6 * rand()),
          z,
          h * [0.91, 0.48, 1.08, 0.33][type],
          h,
          0.59 + 0.23 * rand(),
        )
      }
    }
    if (0 === s) {
      if (side < 0) {
        sprite(obj, shadow, 0, -10.8, 26, 10.3, 9.4, 0.62)
        sprite(obj, shadow, 4, -7.4, 22, 7.8, 2.1, 0.68)
        sprite(obj, shadow, 1, -10, 41, 4.6, 9, 0.61)
      } else {
        sprite(obj, shadow, 1, 12, 30, 4.32, 8.69, 0.67)
        sprite(obj, shadow, 4, 9, 26, 4.3, 2, 0.74)
      }
    }
    if (s > 0 && rand() < 0.23) {
      let x = side * (14 + 13 * rand())
      sprite(obj, shadow, 6, x, s + 28, 11, 8.2)
      sprite(obj, shadow, 1, x + 8 * side, s + 24, 5.2, 11.4, 0.75)
    }
  }
  if ((s >= 384 && s < 624) || (s >= 1440 && s <= 1584)) {
    for (let j = 0; j < 8; j++) {
      for (let side of [-1, 1]) {
        let z = s + 6 * j,
          h = 10 + 7 * rand()
        sprite(obj, shadow, j % 2 ? 2 : 0, side * (8.2 + 4 * rand()), z, 1.06 * h, h, 0.74 + 0.24 * rand())
        sprite(obj, shadow, 4, 6.53 * side, z, 6.8, 2 + rand(), 0.78)
      }
    }
  }
  if (0 === s || 1344 === s) {
    let z = s + 15
    pole(obj, 4.97, z + 0.15, 0.08, 2.35, 0.46)
    sprite(obj, null, s < 900 ? 12 : 15, 5, z, 2.51, 2.51, 1, 0.91)
  } else if (s % 192 === 48) {
    pole(obj, 4.54, s + 11.12, 0.067, 2.1)
    sprite(obj, null, 14, 4.58, s + 11, 0.92, 0.92, 1, 1.66)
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
  return {
    s,
    road: buffer(road),
    obj: buffer(obj),
    shadow: buffer(shadow),
  }
}

function truckSide(arr, sh, v, distance) {
  const t = yaw(v.z),
    co = cos(t),
    sn = sin(t)
  const p = pt(v.x, v.z)
  function at(x, z, h) {
    return [p[0] + co * x + sn * z, rise(v.z + co * z) + h, p[2] + co * z - sn * x]
  }
  for (let i = 0; i < 4; i++) {
    oval(sh, v.x, v.z + (1 + 2.75 * i) * co, 1.88, 2.8, 0.84)
  }
  for (let side of [-1, 1]) {
    function panel(z0, z1, h0, h1, x, br, kind = 4) {
      let q = side * x
      quad(
        arr,
        at(q, z0, h0),
        at(q, z1, h0),
        at(q, z1, h1),
        at(q, z0, h1),
        [z0, h0, z1, h1],
        kind,
        br,
        v.ink || 1,
      )
    }
    panel(0.02, 8.86, 0.91, 3.78, 1.244, 1, 7)
    panel(0.05, 9.13, 0.58, 0.99, 1.14, 0.11)
    panel(0.08, 8.93, 0.8, 0.915, 1.252, 0.45)
    panel(0.02, 8.91, 3.715, 3.79, 1.253, 0.76)
    panel(8.76, 8.9, 0.83, 3.77, 1.254, 0.46)
    panel(9.04, 11.15, 0.63, 3.57, 1.146, 0.74)
    panel(9.02, 11.16, 1.37, 1.54, 1.167, 0.22)
    panel(9.53, 11.18, 1.97, 2.98, 1.16, 0.14)
    panel(9.58, 11.11, 2.04, 2.91, 1.175, 0.237)
    panel(10.86, 11.02, 1.98, 2.92, 1.293, 0.11)
    panel(10.79, 11.03, 2.14, 2.82, 1.44, 0.21)
    panel(9.08, 11.19, 0.53, 0.72, 1.18, 0.22)
    panel(4.32, 6.71, 0.32, 0.77, 1.11, 0.44)
    if (distance < 65) {
      for (let j = 0; j < 9; j++) {
        panel(0.33 + j, 0.42 + j, 0.93, 1.18, 1.26, 0.158)
        panel(0.32 + j, 0.43 + j, 1.04, 1.09, 1.28, 0.66)
      }
      for (let axle of [1.32, 2.41, 3.5, 7.72, 10.35]) {
        let x = 1.24 * side
        quad(
          arr,
          at(x, axle - 0.49, 0),
          at(x, axle + 0.49, 0),
          at(x, axle + 0.49, 0.98),
          at(x, axle - 0.49, 0.98),
          [-1, 1, 1, -1],
          8,
          0.13,
        )
      }
    }
  }
}

function approach(c, s) {
  const z = s.z,
    t = yaw(z + 2) + s.look,
    cs = cos(t),
    sn = sin(t)
  const horizon = 246 + 0.83 * extra + 0.23 * cabCrop + (545 * (rise(z + 6) - rise(z))) / 6 + s.bob
  const eyeX = path(z) + 1.78 + s.x,
    eyeY = rise(z) + 3.14
  function point(x, d, y = 0) {
    const dx = path(d) + x - eyeX,
      dz = d - z
    const k = 545 / max(1, dz * cs + dx * sn)
    return [(dx * cs - dz * sn) * k, (eyeY - rise(d) - y) * k, k]
  }
  c.save()
  c.translate(371, horizon)
  c.rotate(-s.roll)
  const h = 269 + 0.843 * extra
  c.fillStyle = '#91b5cf'
  c.fillRect(-500, -horizon - 55, 1000, horizon + 85)
  c.drawImage(pics.luberon, -371 - 905 * (0.033 + 0.534 * t), 0.85 * -h, 905, h)
  c.drawImage(pics.scrub, -500, 10, 1000, 280)
  const asphalt = c.createPattern(pics.lane, 'repeat')
  asphalt.setTransform(new DOMMatrix().translate(0, (12 * s.meters) % 176))
  function strip(l, r, a, b, color) {
    c.beginPath()
    for (const [x, d] of [
      [l, a],
      [r, a],
      [r, b],
      [l, b],
    ]) {
      const p = point(x, d)
      c.lineTo(p[0], p[1])
    }
    c.fillStyle = color
    c.fill()
  }
  const near = floor(z) + 4
  for (let i = near + 128; i >= near;) {
    const step = i > near + 32 ? 4 : 1
    const a = i - step
    strip(-4.08, 4.08, a, i, asphalt)
    strip(-4.5, -4.12, a, i, '#d1cfc3')
    for (const x of [-3.68, 3.56]) {
      strip(x, x + 0.12, a, i, '#e5decd')
    }
    a % 10 < 3 && strip(-0.072, 0.072, a, i, '#f8edcf')
    i = a
  }
  function image(i, x, d, w, h, y = 0) {
    const [px, py, k] = point(x, d, y),
      [u, v, r, b] = coords[i],
      f = 0.1875
    c.drawImage(pics.sprites, u * f, v * f, (r - u) * f, (b - v) * f, px - (k * w) / 2, py - k * h, k * w, k * h)
  }
  for (let d = near + 120; d > near; d--) {
    for (const side of [-1, 1]) {
      d % 14 === 2 && image(2, side * (16 + 3 * sin(d)), d, 13, 9.2)
      d % 24 === 6 && image(1, side * (10 + 2 * sin(d)), d, 4.3, 8.6)
      if (d % 3 === 0) {
        image(5, side * (7.5 + sin(d)), d, 5, 1.28)
        image(7, 5.75 * side, d, 3.4, 0.85)
      }
      d % 24 === 15 && image(13, 4.21 * side, d, 1.12, 1.12)
    }
  }
  z < 13 && image(12, 5, 15, 2.51, 2.51, 0.91)
  z < 57 && image(14, 4.58, 59, 0.92, 0.92, 1.66)
  decals ??= printSheet()
  for (const v of s.traffic.slice().sort((a, b) => b.z - a.z)) {
    if (v.z - z < 1 || v.z - z > 155) {
      continue
    }
    const [x, y, k] = point(v.x, v.z)
    c.fillStyle = '#211c198a'
    c.beginPath()
    c.ellipse(x, y, 1.3 * k, 0.22 * k, 0, 0, 7)
    c.fill()
    function sticker(i, w, h, up, offset = 0) {
      c.drawImage(
        decals,
        (i % 4) * 256 + 2,
        120 * floor(i / 4) + 2,
        252,
        116,
        x + k * (offset - w / 2),
        y - k * (up + h),
        k * w,
        k * h,
      )
    }
    if (v.star) {
      c.drawImage(decals, 0, 846, 250, 169, x - 1.05 * k, y - 1.56 * k, 2.1 * k, 1.56 * k)
      !v.hideGuest &&
        0 === s.lane &&
        s.x > -0.45 &&
        !s.lock &&
        sticker(16 + (floor(8 * s.time) % 4), 1.66, 0.98, 1.16, -0.63)
    } else {
      image(8 + v.type, v.x, v.z, [2.06, 2.32, 2.07, 2.58][v.type], [1.61, 2.34, 1.83, 3.83][v.type])
      3 === v.type && 4 === v.load && sticker([30, 31, 34, 35][floor(10 * s.time) % 4], 2.25, 2.49, 1.06)
    }
  }
  const light = c.createLinearGradient(0, -60, 0, 95)
  light.addColorStop(0, '#ffd08c00')
  light.addColorStop(0.45, '#ffdd9950')
  light.addColorStop(1, '#ffdf9800')
  c.fillStyle = light
  c.fillRect(-500, -60, 1000, 160)
  c.restore()
}

function render(st) {
  const z = st.z,
    t = yaw(z + 2) + st.look,
    a = st.roll,
    vh = 452 + extra
  const hy = 246 + 0.83 * extra + 0.23 * cabCrop + (545 * (rise(z + 6) - rise(z))) / 6 + st.bob
  gl.viewport(0, 0, view.width, view.height)
  gl.uniform3f(loc.eye, path(z) + 1.78 + st.x, rise(z) + 3.14, z)
  gl.uniform4f(loc.rot, cos(t), sin(t), cos(a), sin(a))
  gl.uniform4f(loc.proj, 545 / 324, 1090 / vh, 371 / 324 - 1, 1 - (2 * hy) / vh)
  const ax = 0.391 + 0.534 * t,
    skaly = vh / (269 + 0.843 * extra)
  const sx = 0.5 + (0.371 - ax) / 0.716,
    sy = 1 - hy / vh + 0.406 / skaly
  gl.uniform4f(loc.sun, ax, 0.716, hy / vh, skaly)
  gl.uniform2f(loc.climate, st.cloud, max(st.wet, st.sheen || 0))
  gl.uniform4f(loc.detour, st.show || 0, st.mix || 0, st.time % 4096, st.reward || 0)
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
  for (let v of st.traffic) {
    let dz = v.z - z
    if (dz < (3 === v.type ? -11.4 : 0.65) || dz > 284) {
      continue
    }
    let i = v.type,
      w = [2.06, 2.32, 2.07, 2.58][i],
      h = [1.61, 2.34, 1.83, 3.83][i]
    oval(sh, v.x, v.z, 0.9 * w, 2.45, 0.92)
    oval(sh, v.x, v.z, 0.68 * w, 1.28, 0.91)
    3 === i && truckSide(cars, sh, v, dz)
    dz > 0.65 && !v.star && sprite(cars, null, 8 + i, v.x, v.z, w, h, 0.97, 0, v.ink || 1)
    costume(cars, v, st, dz)
  }
  roadAds(cars, st)
  buffer(cars, carBatch)
  gl.activeTexture(gl.TEXTURE6)
  gl.bindTexture(gl.TEXTURE_2D, skyTex)
  gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorFBO)
  gl.viewport(0, 0, MW, MH)
  gl.uniform4f(loc.screen, 1 / MW, 1 / MH, sx, sy)
  gl.uniform1f(loc.mirror, 1)
  gl.disable(gl.DEPTH_TEST)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  drawDome(st, 1, ax, 0.716, hy / vh, skaly, sx, sy)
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
  drawDome(st, 0, ax, 0.716, hy / vh, skaly, sx, sy)
  gl.enable(gl.DEPTH_TEST)
  pieces('road')
  gl.depthMask(!1)
  pieces('shadow', 123)
  draw(buffer(sh, carBatch))
  gl.depthMask(!0)
  draw(buffer(cars, carBatch))
  pieces('obj')
  optics(sx, sy)
}
