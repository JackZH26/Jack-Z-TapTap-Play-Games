import { T, height, soil, turf } from './art.js'

export const length = 32,
  spacing = 1.85

const areas = [
  ['红土林场', 0xba7043, 0xa1ae43, 0.56, -0.66],
  ['灰岩采石场', 0xc3af8e, 0x96935d, 0.96, -0.23],
  ['云海山脊', 0xc59f6d, 0x8dad56, -0.65, -0.82],
  ['积雪山口', 0xbed6f2, 0xe1edfb, 0.42, -0.38],
].map(([name, road, verge, left, right]) => ({
  name,
  road: new T.Color(road),
  verge: new T.Color(verge),
  left,
  right,
}))

export const areaIndex = (s) => Math.floor(Math.max(0, s) / 192) % areas.length

export const areaName = (s) => areas[areaIndex(s)].name

function region(s) {
  const zone = areaIndex(s),
    previous = areaIndex(s - 192)
  const t = T.MathUtils.smoothstep(Math.max(0, s) % 192, 0, 19)
  return {
    zone,
    previous,
    t,
  }
}

export function cover(s, type) {
  const { zone, previous, t } = region(s)
  return T.MathUtils.lerp(Number(previous === type), Number(zone === type), t)
}

export function vergeHeight(s, x) {
  const edge = Math.max(0, Math.abs(x) - 3.35)
  if (!edge) {
    return height(s)
  }
  const { zone, previous, t } = region(s)
  const side = x < 0 ? 'left' : 'right'
  const slope = T.MathUtils.lerp(areas[previous][side], areas[zone][side], t)
  const shoulder = Math.min(4.5, Math.max(0, edge - 1.65))
  const undulation = 0.09 * Math.sin(0.29 * s + 0.38 * x) + 0.06 * Math.cos(0.49 * s - x)
  const drop = 0.64 * Math.max(0, edge - 5.65)
  return (
    height(s) -
    drop -
    0.045 * edge +
    shoulder * (slope + undulation) +
    0.06 * Math.min(edge, 1) * Math.sin(0.8 * s + x)
  )
}

const panorama = new T.TextureLoader().load('./summit.webp')

panorama.colorSpace = T.SRGBColorSpace

const horizon = {
  panorama: {
    value: panorama,
  },
  planetView: {
    value: 1,
  },
  cloudSea: {
    value: 0,
  },
}

const peaks =
  '\n  uniform float planetView, cloudSea;\n  uniform sampler2D panorama;\n  vec3 mountains(vec3 ray) {\n    vec3 d=normalize(ray);\n    float bearing=atan(d.x,-d.z);\n    float u=.506+bearing*.84;\n    float v=.44+d.y*2.52;\n    if(planetView>.5) {\n      u=.55+bearing*.19;\n      v=.817+(d.y+.33)*.57;\n    }\n    vec3 color=texture2D(panorama,vec2(1.-abs(mod(u,2.)-1.),v)).rgb;\n    color=mix(color,vec3(.041,.22,.58),smoothstep(.93,1.12,v));\n    color=mix(color,vec3(.55,.74,.92),1.-smoothstep(-.30,.05,v));\n    float mist=.016*sin(u*38.)+.007*sin(u*94.);\n    float haze=1.-smoothstep(-.09+mist,-.017+mist,d.y);\n    return mix(color,vec3(.84,.91,1.),cloudSea*haze);\n  }'

export function sky(scene) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: !1,
    uniforms: horizon,
    vertexShader:
      '\n      varying vec3 ray;\n      void main(){\n        ray=position;\n        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n      }',
    fragmentShader:
      peaks +
      '\n      varying vec3 ray;\n      void main(){\n        gl_FragColor=vec4(mountains(ray),1.);\n        #include <colorspace_fragment>\n      }',
  })
  const dome = new T.Mesh(new T.SphereGeometry(420, 48, 24), material)
  dome.renderOrder = 1
  scene.add(dome)
  return dome
}

const faded = new WeakSet()

export function fadeDistant(material) {
  if (faded.has(material)) {
    return
  }
  faded.add(material)
  const hook = material.onBeforeCompile,
    key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-peaks'
  material.onBeforeCompile = (shader, renderer) => {
    hook.call(material, shader, renderer)
    Object.assign(shader.uniforms, horizon)
    shader.vertexShader =
      'varying vec3 skyline;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nskyline=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;',
      )
    shader.fragmentShader =
      peaks +
      '\nvarying vec3 skyline;\n' +
      shader.fragmentShader.replace(
        '#include <fog_fragment>',
        '\n        #include <fog_fragment>\n        if (vFogDepth>62.) {\n          vec3 distant=linearToOutputTexel(vec4(mountains(skyline),1.)).rgb;\n          gl_FragColor.rgb=mix(gl_FragColor.rgb,distant,smoothstep(62.,121.,vFogDepth));\n        }',
      )
  }
}

const trailSoil = soil.clone()

trailSoil.bumpMap = trailSoil.map

trailSoil.bumpScale = 0.039

trailSoil.onBeforeCompile = (shader) => {
  shader.uniforms.grassMap = {
    value: turf,
  }
  shader.vertexShader =
    'attribute vec4 bank; varying vec4 vBank; attribute vec3 bays; varying vec3 vBays;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBank=bank; vBays=bays;')
  shader.fragmentShader =
    'varying vec3 vBays; varying vec4 vBank; uniform sampler2D grassMap;\n' +
    shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `\n      vec2 metres=vMapUv/vec2(.46,.24);\n      float x=abs(metres.x), s=metres.y;\n      float snow=vBank.a;\n      float nearDetail=1.-smoothstep(10.,35.,vViewPosition.z);\n      vec3 gravel=texture2D(map,vMapUv).rgb;\n      float grit=dot(gravel,vec3(.54,.38,.08));\n      vec3 sod=texture2D(grassMap,metres*.34).rgb;\n      float macro=texture2D(map,metres.yx*.079).r;\n      float fines=texture2D(map,metres*vec2(.122,.097)+.28).g;\n      float margin=x-3.38 + (grit-.36)*1.24 + (macro-.6)*1.33 + .10*sin(s*2.1);\n      float grass=smoothstep(-.18,.17,margin);\n      float lane=min(x,abs(x-${(1.85).toFixed(2)}));\n      float track=lane + .036*sin(.63*s+x) + .09*(macro-.58);\n      float pressed=1.-smoothstep(.05,.49,track);\n      float groove=1.-smoothstep(.012,.081,abs(track-.23));\n      float tread=smoothstep(.55,.94,sin(s*30.+track*17.))*groove*nearDetail;\n      float wear=(.16+.14*snow)*pressed+.101*groove+.086*tread;\n      vec3 soilColor=vColor.rgb*(.135+1.88*grit+.22*macro+.40*fines-wear);\n      soilColor=mix(soilColor,vColor.rgb*(1.01+.32*(grit-.35)-wear),snow);\n      float fleck=nearDetail*smoothstep(.45,.67,grit);\n      soilColor+=vec3(.30,.22,.13)*fleck*(1.-snow);\n      vec3 vergeColor=vBank.rgb*mix(vec3(.5+.20*macro)+sod*1.8,vec3(.88+.22*grit),snow);\n      // Contact darkening stays on the curved ground beyond the dynamic shadow map.\n      vec3 across=abs(metres.x-vec3(-${(1.85).toFixed(2)},0.,${(1.85).toFixed(2)}));\n      vec3 contact=1.-smoothstep(vec3(.46),vec3(1.05),across);\n      float underCar=dot(vBays,contact)*(1.-smoothstep(.86,1.88,abs(mod(s,${(32).toFixed(1)})-${(16).toFixed(1)})));\n      soilColor*=1.-.54*underCar;\n      float edgeShadow=smoothstep(2.1,4.7,x)*(.08+macro*.27);\n      diffuseColor.rgb*=mix(soilColor,vergeColor,grass)*(1.-edgeShadow*(1.-snow));\n    `,
      )
      .replace('#include <color_fragment>', '')
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor-=.19*pressed;',
      )
}

export function surfaceRow(s, z, banks) {
  const { zone, previous, t } = region(s)
  const color = areas[previous].road.clone().lerp(areas[zone].road, t).getHex()
  const bank = areas[previous].verge.clone().lerp(areas[zone].verge, t)
  const snow = cover(s, 3)
  return [-18, -11, -7, -5, -4, -3.35, -2.8, -2.1, -1.65, -0.28, 0.25, 1.6, 2.08, 2.8, 3.35, 4, 5, 7, 11, 18].map(
    (x) => {
      banks.push(bank.r, bank.g, bank.b, snow)
      return [x, vergeHeight(s, x), z, color, 0.46 * x, 0.24 * s]
    },
  )
}

export function finishGround(mesh, banks, items) {
  const occupied = new T.Vector3()
  for (const item of items) {
    'truck' === item.kind && occupied.setComponent(item.lane + 1, 1)
  }
  const bays = new T.BufferAttribute(new Uint8Array(3 * mesh.geometry.attributes.position.count), 3)
  for (let i = 0; i < bays.count; i++) {
    bays.setXYZ(i, occupied.x, occupied.y, occupied.z)
  }
  mesh.geometry.setAttribute('bays', bays)
  mesh.geometry.setAttribute('bank', new T.Float32BufferAttribute(banks, 4))
  mesh.material = trailSoil
}
