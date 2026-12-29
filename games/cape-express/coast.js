import * as T from './three.module.min.js'

export const light = {
  dusk: {
    value: 0,
  },
  moon: {
    value: 0,
  },
  clock: {
    value: 0,
  },
}

export function enamel(material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, light)
    shader.vertexShader =
      'varying vec3 carWorld;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncarWorld=(modelMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 carWorld; uniform float dusk, moon, clock;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        '\n      float wind=carWorld.z*.37+clock*.35;\n      float cloudMask=sin(wind+carWorld.x*.44+sin(carWorld.z*.81))+.55*cos(carWorld.x*1.7-wind*1.3);\n      float shade=smoothstep(.14,1.06,cloudMask);\n      vec3 view=normalize(vViewPosition);\n      float rim=pow(1.-abs(dot(normal,view)),3.);\n      float highlight=pow(max(dot(normal,normalize(vec3(-.31,.93,.20))),0.),22.);\n      float roll=.5+.5*sin(carWorld.x*1.1+wind*.41);\n      outgoingLight*=mix(vec3(1.),vec3(.57,.62,.82),shade*(1.-moon));\n      outgoingLight+=vec3(1.,.68,.38)*highlight*(.08+.26*dusk);\n      outgoingLight+=rim*mix(vec3(.26,.36,.49),vec3(1.,.52,.24),dusk)*(.15+.49*roll);\n      outgoingLight+=vec3(.21,.076,.028)*dusk*(1.-shade)*(.28+roll);\n      outgoingLight*=mix(vec3(1.),vec3(.91,.91,.99),dusk);\n      #include <opaque_fragment>',
      )
  }
}

export const village = new T.MeshBasicMaterial({
  side: T.DoubleSide,
})

village.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, light)
  shader.fragmentShader =
    'uniform float dusk, moon;\n' +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      '\n    #include <map_fragment>\n    vec3 ink=diffuseColor.rgb;\n    if(max(ink.r,max(ink.g,ink.b))<.105)discard;\n    vec2 pane=floor(vMapUv*vec2(116.,40.));\n    float lamp=step(.77,fract(sin(dot(pane,vec2(17.6,23.7)))*4384.));\n    float windowMask=(1.-smoothstep(.054,.22,ink.b))*smoothstep(.05,.23,ink.r);\n    diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.54,.50),dusk);\n    diffuseColor.rgb*=mix(vec3(1.),vec3(.13,.18,.37),moon);\n    diffuseColor.rgb+=vec3(1.,.54,.14)*lamp*windowMask*(moon+.37*dusk);\n    ',
    )
}

export const trackBed = new T.MeshStandardMaterial({
  color: 0xeee5da,
  roughness: 0.94,
})

export function loadCoast() {
  if (village.map) {
    return
  }
  const loader = new T.TextureLoader()
  village.map = loader.load(new URL('./village.webp', import.meta.url).href)
  village.map.colorSpace = T.SRGBColorSpace
  trackBed.map = loader.load(new URL('./timber.webp', import.meta.url).href)
  trackBed.map.colorSpace = T.SRGBColorSpace
  trackBed.map.anisotropy = 4
}

export const strips = Array.from(
  {
    length: 6,
  },
  (_, i) => {
    const plane = new T.PlaneGeometry().rotateX(-Math.PI / 2)
    const uv = plane.attributes.uv
    for (let k = 0; k < uv.count; k++) {
      uv.setY(k, (uv.getY(k) + i) / 6)
    }
    return plane
  },
)
