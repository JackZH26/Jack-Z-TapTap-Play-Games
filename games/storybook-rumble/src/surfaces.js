import { gameIndices } from './distance.js'

import { T, solid } from './shapes.js'

import { grain } from './grain.js'

export function surfaceInputs(sh) {
  sh.vertexShader =
    'attribute float finishID; varying float surface; varying vec3 atlasP;\n' +
    sh.vertexShader.replace(
      '#include <begin_vertex>',
      '\n  #include <begin_vertex>\n  surface=finishID;\n  atlasP=position;\n ',
    )
  sh.fragmentShader = 'varying float surface; varying vec3 atlasP;\n' + sh.fragmentShader
}

let table = {}

const swatches = [
  [1, [0xbb868a, 0xe0a598, 0xd6a595, 0xa87583, 0xdbaa93, 0xb57c88]],
  [
    2,
    [
      0x986b73, 0x655676, 0x745a72, 0x856a7d, 0xbe7e79, 0xc58b76, 0xe9bc8d, 0xb5736b, 0xd8a075, 0x775060,
      0xb57a63, 0xc06d62,
    ],
  ],
  [3, [0xdf858d, 0xdc9384, 0x6eacad, 0xb882a2, 0x788bbd, 0xb97582, 0xdc8793, 0x68a6ab, 0xd5747c]],
  [4, [0xffdc9f, 0xffdd9d, 0xf7c57f, 0xfbd280, 0xf2c278, 0xeac68e, 0xe8bb78]],
  [5, [0x589fab]],
  [6, [0xffe1a6, 0x67ecea, 0x63d9db, 0xffeb99]],
]

for (let [id, colors] of swatches) {
  for (let color of colors) {
    table[color] = id
  }
}

let texture

export function scenery(low, tint) {
  let mat = solid.clone()
  texture ??= grain()
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  mat.gameIndices = (g) => gameIndices(g, low)
  mat.classify = (obj, color) => obj.userData.finish ?? table[color] ?? 0
  mat.customProgramCacheKey = () => (low ? 'confectionLite' : 'confectionFull')
  mat.time = {
    value: 0,
  }
  const simple = new Map()
  mat.geometryFor = (o) => {
    let g = o.geometry,
      params = g.parameters
    if ('SphereGeometry' === g.type) {
      let s = Math.max(o.scale.x, o.scale.y, o.scale.z)
      let n = s < 0.125 ? 5 : s < 0.268 ? 6 : s < 0.561 ? 8 : 12
      low && (n = Math.max(4, n - 2))
      if (n >= params.widthSegments) {
        return
      }
      simple.has(n) || simple.set(n, new T.SphereGeometry(1, n, Math.max(3, Math.floor(0.61 * n))))
      return simple.get(n)
    }
    if ('ExtrudeGeometry' === g.type) {
      simple.has(g) ||
        simple.set(
          g,
          new T.ExtrudeGeometry(params.shapes, {
            ...params.options,
            curveSegments: low ? 4 : 6,
            bevelEnabled: !1,
          }),
        )
      return simple.get(g)
    }
    if (
      low &&
      'BoxGeometry' === g.type &&
      params.widthSegments > 1 &&
      Math.min(params.width, params.height, params.depth) < 0.19
    ) {
      simple.has(g) || simple.set(g, new T.BoxGeometry(params.width, params.height, params.depth))
      return simple.get(g)
    }
  }
  mat.onBeforeCompile = (sh) => {
    surfaceInputs(sh)
    sh.uniforms.reflectionPass = mat.reflectionPass
    sh.vertexShader =
      'varying float quayHeight;\n' +
      sh.vertexShader.replace('atlasP=position;', 'atlasP=position;quayHeight=(modelMatrix*vec4(position,1.)).y;')
    sh.fragmentShader =
      'uniform float reflectionPass;varying float quayHeight;\n' +
      sh.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(reflectionPass>.5&&quayHeight < -1.192)discard;',
      )
    sh.uniforms.wafer = tint.wafer
    sh.uniforms.roof = tint.roof
    sh.uniforms.districtMix = tint.change
    sh.fragmentShader = 'uniform vec3 wafer,roof; uniform float districtMix;\n' + sh.fragmentShader
    sh.uniforms.grain = {
      value: texture,
    }
    sh.uniforms.localTime = mat.time
    sh.fragmentShader = 'uniform sampler2D grain;uniform float localTime;\n' + sh.fragmentShader
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <color_fragment>',
        `\n   #include <color_fragment>\n   if(surface>10.5){\n    vec3 glaze=wafer*mix(.49,1.35,smoothstep(.23,.77,diffuseColor.r));\n    diffuseColor.rgb=mix(diffuseColor.rgb,glaze,districtMix*.95);\n   }else if(quayHeight>1.4 && surface>7.5){\n    float red=smoothstep(.08,.46,diffuseColor.r-diffuseColor.g);\n    diffuseColor.rgb=mix(diffuseColor.rgb,roof,districtMix*red*.89);\n   }\n   vec3 P=atlasP;vec2 q=P.xz+P.y*vec2(.48,.89);\n   vec3 fleck=texture2D(grain,q*.39).rgb-.5;\n   float speck=${low ? 'fleck.g' : 'texture2D(grain,q*1.64).r-.5'};\n   float soft=.025+fwidth(q.x)+fwidth(q.y);\n   float detail=1.-smoothstep(.12,.55,soft);\n   float water=0.;\n   if(surface<.5){\n    // Chalky painted plaster\n    diffuseColor.rgb*=1.+.137*fleck.b+.126*speck;\n   }else if(surface<1.5){\n    // Sandstone veins follow the height of each cliff.\n    float strata=P.y*4.7+fleck.r*.75+.17*sin(q.x*3.+q.y);\n    float seam=1.-smoothstep(.008,.083+fwidth(strata)*.21,abs(fract(strata)-.5));\n    diffuseColor.rgb*=1.+fleck.r*.19+.173*speck-detail*seam*.095;\n    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.16,.23),.21*(1.-smoothstep(.0,.68,P.y)));\n   }else if(surface<2.5){\n    float timber=sin(24.*(P.z*.58+P.y)+fleck.b*9.+1.2*sin(2.*P.x+P.y));\n    diffuseColor.rgb*=1.+fleck.g*.28+detail*(timber*.083+.153*speck);\n   }else if(surface<3.5){\n    float tile=smoothstep(.375,.49,abs(fract(q.y*1.72+.07*fleck.r)-.5));\n    diffuseColor.rgb*=1.+fleck.r*.14+.13*speck-detail*tile*.095;\n   }else if(surface<4.5){\n    diffuseColor.rgb*=1.+speck*.113;\n   }else if(surface<5.5){\n    vec2 r=vec2(sin(q.x*2.+localTime),cos(q.y*3.+localTime*.7));\n    water=texture2D(grain,q*.24+r*.08).r;\n    diffuseColor.rgb*=.86+water*.38;\n   }else if(surface>6.5 && surface<7.5){\n    diffuseColor.rgb*=1.+.25*speck+.15*fleck.r;\n   }else if(surface>7.5){\n    diffuseColor.rgb*=1.+.046*speck;\n   }\n  `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '\n   #include <roughnessmap_fragment>\n   if(surface>2.5)roughnessFactor=surface<3.5?.61:surface<4.5?.31:surface>6.5&&surface<7.5?.89:surface>7.5?.321:.255;\n  ',
      )
      .replace(
        '#include <opaque_fragment>',
        '\n   float tilt=saturate(dot(normal,normalize(vViewPosition)));\n   if(surface>3.5 && surface<4.5)outgoingLight+=vec3(.32,.16,.054)*pow(1.-tilt,2.);\n   if(surface>4.5 && surface<5.5)outgoingLight+=vec3(.093,.197,.23)*(water+.3);\n   if(surface>5.5 && surface<6.5)outgoingLight+=diffuseColor.rgb*.36;\n   if(surface>6.5){\n     vec3 reflected=reflect(-normalize(vViewPosition),normal);\n     float topLight=pow(max(0.,dot(reflected,normalize(vec3(-.32,.81,.52)))),22.);\n     float fillLight=pow(max(0.,dot(reflected,normalize(vec3(.64,.24,.72)))),36.);\n     float gloss=surface>10.5||surface<7.5?.041:surface<8.5?.398:.159;\n     float edge=pow(1.-tilt,3.);\n     outgoingLight+=vec3(1.,.967,.908)*(topLight+.56*fillLight+edge*.33)*gloss;\n     outgoingLight+=vec3(.033,.013,.017)*max(0.,normal.y);\n    }\n   vec3 candy=sqrt(max(outgoingLight,vec3(0.)));\n   float light=dot(candy,vec3(.297,.611,.092));\n   candy=mix(vec3(light*1.033),candy,surface>7.5&&surface<10.5?.646:.595);\n   // A small shoulder in the brightest icing preserves cream versus white.\n   outgoingLight=candy*candy;\n   vec3 high=max(vec3(0.),outgoingLight-.818);\n   outgoingLight=outgoingLight-high+high/(1.+high*4.38);\n   #include <opaque_fragment>\n  ',
      )
  }
  return mat
}
