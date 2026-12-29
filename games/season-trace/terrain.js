import * as T from './vendor/three.module.js'

import { random } from './mountains.js'

function canopy() {
  const image = new ImageData(128, 128)
  const r = random(47)
  ;[
    0xb5ccdd, 0x355937, 0xb93818, 0x6f9737, 0xffcece, 0x879742, 0x4a892f, 0xf3d897, 0xc25820, 0x9caf42, 0x78929f,
    0x395942, 0xabc0d0, 0x9c512b, 0xdf701c, 0x000000,
  ].forEach((rgb, id) => {
    for (let y = 0; y < 32; y++) {
      const v = (y + 0.5) / 32
      const width = 10 === id || 11 === id ? 1.2 * v : Math.sin(v * Math.PI)
      for (let x = 0; x < 32; x++) {
        if (Math.abs(x - 15.5) > width * (8 + 7 * r())) {
          continue
        }
        const i = 4 * (128 * (32 * (id >> 2) + y) + (id % 4) * 32 + x)
        const light = 0.68 + 0.54 * r()
        image.data[i] = (rgb >> 16) * light
        image.data[i + 1] = ((rgb >> 8) & 255) * light
        image.data[i + 2] = (255 & rgb) * light
        image.data[i + 3] = 255
      }
    }
  })
  return image
}

export function textures() {
  const maps = {}
  const sky = [142, 178, 206]
  const normal = [128, 128, 255]
  const colors = {
    flora: null,
    massif: sky,
    alps: sky,
    forest: [107, 100, 65],
    trail: [142, 126, 104],
    leaves: [196, 120, 52],
    rock: [129, 122, 115],
    'bark-pine': [83, 66, 55],
    wood: [137, 105, 72],
    'trail-normal': normal,
    'forest-normal': normal,
    'rock-normal': normal,
  }
  for (const [name, color] of Object.entries(colors)) {
    const image = color ? new ImageData(new Uint8ClampedArray([...color, 255]), 1) : canopy()
    const map = new T.Texture(image)
    'flora' !== name && 'massif' !== name && (map.wrapS = map.wrapT = T.RepeatWrapping)
    map.anisotropy = 'trail' === name || 'leaves' === name ? 4 : 2
    map.needsUpdate = !0
    maps[name] = map
  }
  return maps
}

const HD_TERRAIN_PACKS = ['flora', 'forest', 'trail', 'leaves', 'massif', 'alps', 'rock', 'wood']

export function upgradeTerrainPacks(maps, invalidate) {
  const upgrade = async (name) => {
    const map = maps[name]
    if (!map) {
      return
    }
    map.userData.packJob && (await map.userData.packJob)
    if (map.userData.packed || map.userData.packJob || document.hidden) {
      return
    }
    const load = new Promise((resolve, reject) => {
      const img = new Image()
      img.src = './packs/nature/' + name + '.webp'
      img.decode().then(() => resolve(img), reject)
    })
    map.userData.packJob = load
      .then((image) => {
        map.dispose()
        map.image = image
        map.needsUpdate = !0
        map.userData.packed = !0
        invalidate()
      })
      .catch(() => {})
      .finally(() => {
        map.userData.packJob = null
      })
  }
  for (const name of HD_TERRAIN_PACKS) {
    upgrade(name)
  }
}

export function loadTextures(maps, invalidate) {
  const loader = new T.ImageLoader()
  for (const [name, map] of Object.entries(maps)) {
    loader.load('./nature/' + name + '.webp', (image) => {
      if (!map.userData.packed) {
        map.dispose()
        map.image = image
        map.needsUpdate = !0
        invalidate()
      }
    })
  }
}

export function floorMesh(maps, cfg) {
  const { season, site, span, depth, water, boardwalk } = cfg
  const { start, step, half, last } = cfg.walk
  const values = {
    walk: new T.Vector4(start, step, half, last),
    season,
    site,
    depth,
    span,
    side: cfg.plan.side,
    water: +water,
    boardwalk: +boardwalk,
    moss: maps.forest,
    trail: maps.trail,
    leaf: maps.leaves,
    stone: maps.rock,
    ruts: maps['trail-normal'],
    duff: maps['forest-normal'],
    granite: maps['rock-normal'],
    wood: maps.wood,
  }
  const uniforms = Object.fromEntries(
    Object.entries(values).map(([k, value]) => [
      k,
      {
        value,
      },
    ]),
  )
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader:
      '\n  varying vec3 point;\n  void main(){\n    point=position;\n    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n  }\n',
    fragmentShader:
      '\n  varying vec3 point;\n  uniform sampler2D reflected;\n  uniform mat4 reflectionMatrix;\n  uniform sampler2D trail,leaf,moss,stone,ruts,duff,granite,wood;\n  uniform float season,water,boardwalk,depth,span,site,side;\n  uniform vec4 walk;\n  float hash(vec2 p) {\n    vec3 t=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));\n    t+=dot(t,t.yzx+33.33);\n    return fract((t.x+t.y)*t.z);\n  }\n  float noise(vec2 p) {\n    vec2 a=floor(p), f=fract(p); f=f*f*(3.-2.*f);\n    return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),\n               mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);\n  }\n  void main(){\n    vec2 p=point.xz;\n    float d=p.y/depth;\n    if (p.y< -5.)discard;\n    float center=sin(p.y*.33+site)*.72+sin(p.y*.8+site*.41)*.21;\n    float x=(p.x-center)/span;\n    float h=noise(p*.42+site), b=noise(.92*p+site)+.4*noise(p*3.26);\n    vec2 uv=p*.172+site*.127;\n    vec3 earth=texture2D(trail,uv).rgb;\n    vec3 mulch=texture2D(moss,uv*1.38).rgb;\n    vec3 leaves=texture2D(leaf,uv*1.67).rgb;\n    vec3 rock=texture2D(stone,uv*1.49).rgb;\n    float grit=texture2D(ruts,uv*1.7).r-.5;\n    float blades=texture2D(duff,uv*2.8).g-.5;\n    float lumps=texture2D(granite,uv*.52).g-.5;\n    float grain=dot(earth,vec3(.24,.57,.19));\n    float path=1.-smoothstep(.31,.72,abs(x)+.31*(h-.5)+.19*(b-.65)+grit*.34);\n    float bank=smoothstep(.64,1.,abs(x)+.18*b);\n    float row=clamp(floor(.5+(d-walk.x)/walk.y),0.,walk.w);\n    float lane=abs(d-walk.x-row*walk.y)/walk.z;\n    float crossing=1.-smoothstep(.54,1.66,lane+.6*(b-.54)+grit);\n    path=max(path,crossing*.54*(1.-bank));\n    float tracks=sin((p.x+.1*sin(p.y*.4)+.09*p.y)*84.);\n    float glade=smoothstep(.26,.9,h+.12*blades);\n    vec3 turf=mix(vec3(.39,.44,.14),vec3(.52,.68,.23),glade);\n    if(season==2.) turf=mix(vec3(.23,.37,.105),vec3(.42,.58,.2),glade);\n    turf*=.32+mulch.r*1.28+blades*.46+lumps*.18;\n    vec3 dirt=earth*vec3(1.07,.95,.84)*(.82+.31*h+.24*grit);\n    dirt=mix(dirt,rock*vec3(1.22,1.27,1.26),smoothstep(.74,1.11,b+grit)*.37);\n    vec3 rgb=mix(turf,dirt,.88*path);\n    if(season==3.){\n      // A shifting carpet of leaves. Packed soil shows through along the footpath.\n      vec3 litter=mix(leaves*vec3(1.18,.42,.21),leaves*vec3(1.12,.83,.43),glade);\n      rgb=mix(litter,mulch*vec3(1.05,.85,.58),.12+.24*bank);\n      rgb=mix(rgb,dirt,.33*path);\n      rgb*=1.04+.22*blades;\n    }\n    if(season==0.){\n      float strip=smoothstep(.02,.26,abs(sin((x+.07*b)*3.4)));\n      float drift=noise(p*.31)+.36*noise(vec2(p.x*.58,p.y*1.6));\n      float sastrugi=sin(p.y*6.+noise(p*.9)*4.+p.x*.6)*.017;\n      float grooves=.011*tracks*strip+.008*sin(2.*tracks);\n      float ski=1.-smoothstep(.004,.029,abs(abs(x-.08*sin(p.y*.38))-.18));\n      float fine=(grain-.55)*.15+grit*.062+blades*.031+lumps*.029;\n      vec3 snow=mix(vec3(.65,.75,.89),vec3(.99,.99,1.),smoothstep(.16,1.18,drift));\n      rgb=mix(snow+fine+sastrugi,vec3(.83,.894,.967)+fine+grooves-.055*ski,path*.71);\n    }\n    float plaza=abs(p.x/span-side*.48)+.012*(b-.5);\n    float edge=.348-.09*smoothstep(.125,.17,d);\n    float bankLine=.164+.012*grit+.006*noise(p*5.1);\n    bool decking=plaza<edge && d>.008 && d<bankLine;\n    if(decking || (boardwalk>.5 && lane<.99)){\n      float w=decking?p.y*3.12:p.x*2.42;\n      float gap=smoothstep(.005,.055,min(fract(w),1.-fract(w)));\n      vec3 timber=texture2D(wood,vec2((decking?p.x:p.y)*.29,fract(w)*.23+hash(vec2(floor(w),0.)))).rgb;\n      rgb=timber*vec3(1.07,.93,.81)*(.55+.49*gap);\n      if(decking&&(plaza>edge-.014||d>.159))rgb*=.69;\n      if(season==0.)rgb=mix(rgb,vec3(.768,.813,.9)+.1*blades,.31+.69*smoothstep(.29,.83,h+.13*lane+.16*grit+.19*b));\n    }\n    vec2 mirror=(reflectionMatrix*vec4(point,1.)).xy*.5+.5;\n    vec2 ridges=texture2D(ruts,uv*1.7).rg*2.-1.;\n    vec3 normal=normalize(vec3(ridges.x*.71,1.,ridges.y*.71));\n    vec3 halfDir=normalize(normalize(sunVector)+vec3(0.,.4,.9165));\n    float spec=max(0.,dot(halfDir,normal));\n    float ao=1.-.19*smoothstep(.2,.62,length(ridges));\n    vec2 detail=texture2D(duff,uv*3.85+p.yx*.016).rg*2.-1.;\n    float contour=dot(normalize(sunVector),normalize(normal+vec3(detail.x,0.,detail.y)*.36));\n    ao*=1.+(contour-normalize(sunVector).y)*(season==0.?.29:.36);\n    rgb*=ao;\n    float grainLight=hash(floor(p*172.));\n    if(season==0.){\n      float sparkle=smoothstep(.966,1.,grainLight)*smoothstep(.59,.97,spec);\n      float crest=noise(p*vec2(.42,2.3)+vec2(0.,b*2.7));\n      rgb*=.781+.122*crest+.053*glade;\n      rgb+=.097*pow(spec,13.)+.24*sparkle;\n      rgb+=.044*(noise(p*26.)-.5)-.077*lumps+.11*blades;\n    }else if(season==1.||season==3.){\n      float wet=(1.-smoothstep(.28,.424,h+.14*grit+.07*grain+.035*b))*path;\n      if(decking || (boardwalk>.5 && lane<.99))wet*=.24;\n      float rain=season==1.?1.:.42;\n      rgb*=1.-rain*(.12+.14*wet);\n      vec3 reflectedSky=texture2D(reflected,mirror+ridges*.009).rgb;\n      rgb=mix(rgb,reflectedSky*vec3(.82,.95,1.08)+vec3(.07,.1,.12),rain*wet*.75);\n      rgb+=rain*(.27*pow(spec,13.)+.13*wet);\n    }else rgb+=.093*pow(spec,9.);\n    if(water>.5){\n      float shore=min(depth*min(.061,walk.x-walk.z),1.9+.39*sin(.95*p.x+site)+.32*(b-.6));\n      float a=(1.-smoothstep(shore-.08,shore+.08,p.y))*smoothstep(.06,.23,p.y+.12*b);\n      float ripples=.5*noise(vec2(p.x*1.7,p.y*22.))+.4*noise(vec2(p.x*3.3,p.y*.9));\n      vec3 brook=mix(vec3(.054,.23,.28),vec3(.42,.77,.81),ripples*.79+.12*h);\n      vec2 distort=vec2(grit*.014,(ripples-.38)*.091);\n      vec3 refl=texture2D(reflected,mirror+distort).rgb;\n      brook=mix(brook,refl,.54)+.15*smoothstep(.6,.76,ripples);\n      if(season==0.)brook=vec3(.5,.71,.82)+.21*glade+.075*ripples;\n      rgb=mix(rgb,brook,a);\n    }\n    // Dappled light cast across the clearing. The centre stays open for the clues.\n    float branch=noise(vec2(p.x*.86-p.y*.55,p.y*1.2)+site*.46);\n    float crown=smoothstep(.54,.82,.53*h+.16*b+.26*branch+.12*noise(p*4.7));\n    float shadow=clamp((.24+bank*.23)*crown+.19*bank+.27*(1.-smoothstep(.0,.104,d)),0.,1.);\n    rgb*=mix(vec3(1.04,1.,.96),vec3(.49,.57,.64),shadow);\n    rgb=mix(rgb,vec3(.62,.72,.81),.15*(1.-smoothstep(0.,.16,d)));\n    rgb=mix(rgb,season==0.?vec3(.64,.76,.87):season==3.?vec3(.46,.31,.145):vec3(.2,.3,.14),1.-smoothstep(-4.,-.12,p.y));\n    vec3 farMist=season==0.?vec3(.79,.86,.95):season==3.?vec3(.97,.78,.56):vec3(.69,.8,.8);\n    rgb=mix(rgb,farMist,smoothstep(1.,5.,-p.y)*.87);\n    // Pools of broken skylight from the canopy at the edge of the terrace.\n    vec2 canopy=vec2(p.x*.48-p.y*.58,p.x*.26+p.y*.31);\n    float pool=noise(canopy*.56+site*.43)*.56+.25*noise(canopy*1.49)+.19*noise(canopy*4.42);\n    float dapples=smoothstep(.38,.64,pool);\n    rgb*=mix(vec3(.69,.789,.916),vec3(1.076,1.046,1.),dapples);\n    rgb*=1.-.21*smoothstep(.43,.59,d);\n    gl_FragColor=vec4(rgb,1.);\n  }\n',
  })
  const geometry = new T.PlaneGeometry(6 * span, 1.54 * depth, 112, 90)
  geometry.rotateX(-Math.PI / 2).translate(0, 0, 0.51 * depth - 1)
  const points = geometry.attributes.position
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i)
    const rim = Math.min(1, 4 * Math.max(0, Math.abs(x) / span - 0.89))
    points.setY(i, (0.22 + 0.12 * Math.sin(2 * x + z) + 0.06 * Math.cos(2 * z)) * rim - 0.008)
  }
  return new T.Mesh(geometry, material)
}

export function horizon(maps, cfg) {
  const { season, site, span, depth } = cfg
  const uniforms = {
    summit: {
      value: maps.massif,
    },
    field: {
      value: maps.alps,
    },
    season: {
      value: season,
    },
    offset: {
      value: ((13 * site) % 23) / 23,
    },
    aspect: {
      value: (2 * span) / (0.4 * depth),
    },
    depth: {
      value: depth,
    },
  }
  const geometry = new T.PlaneGeometry(2, 2)
  const material = new T.ShaderMaterial({
    uniforms,
    depthWrite: !1,
    depthTest: !1,
    vertexShader:
      '\n      varying vec2 v;\n      uniform float depth;\n      void main(){\n        vec2 world=(position.xy-projectionMatrix[3].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);\n        v=world/(depth*.4);\n        // The follow camera sees over the treetops. Project the panorama\n        // from its view ray instead of the orthographic courtyard plane.\n        if(projectionMatrix[2].w<-.5){\n          vec3 ray=normalize(vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix));\n          v=vec2(atan(ray.x,-ray.z)*.62,.16+.44*ray.y);\n        }\n        gl_Position=vec4(position.xy,1.,1.);\n      }',
    fragmentShader:
      '\n      uniform sampler2D summit,field;\n      uniform float season,offset,aspect;\n      varying vec2 v;\n      void main(){\n        float x=.5+(.44*(offset-.5))*(1.-smoothstep(.43,2.,aspect));\n        vec2 uv=vec2(x+v.x*.52,v.y*2.25);\n        float u=1.-abs(mod(uv.x,2.)-1.);\n        vec3 sky=texture2D(summit,vec2(u,clamp(uv.y,0.,1.))).rgb;\n        if(season>0.){\n          vec3 hill=texture2D(field,vec2(.36+offset*.31+v.x*.29,.45+v.y*.68)).rgb;\n          float fog=smoothstep(.0,.16,v.y);\n          hill=mix(vec3(.44,.57,.58),hill,fog);\n          sky=mix(sky,hill,season==2.?.95:season==1.?.44:.23);\n          if(season==3.) sky=sky*vec3(1.19,1.01,.85)+vec3(.075,.015,.0);\n        }\n        vec3 mist=season==0.?vec3(.8,.87,.95):season==3.?vec3(.97,.78,.56):vec3(.76,.86,.82);\n        sky=mix(sky,mist,(1.-smoothstep(.01,.22,v.y))*.78);\n        float glow=length((v-vec2(-.272,.234))*vec2(1.,1.75));\n        sky+=vec3(1.,.812,.543)*exp(-6.*glow)*.64;\n        sky*=1.-.21*smoothstep(.302,.4,v.y);\n        gl_FragColor=vec4(sky,1.);\n      }',
  })
  const m = new T.Mesh(geometry, material)
  m.frustumCulled = !1
  m.renderOrder = -100
  return m
}
