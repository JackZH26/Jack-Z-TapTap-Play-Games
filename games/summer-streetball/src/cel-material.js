import * as T from '../vendor/three.module.min.js'

function backPrint() {
  const canvas =
    'undefined' === typeof document ? new OffscreenCanvas(384, 320) : document.createElement('canvas')
  canvas.width = 384
  canvas.height = 320
  const c = canvas.getContext('2d')
  c.translate(192, 160)
  c.rotate(-0.13)
  for (const [color, dy] of [
    ['#1c214c', 10],
    ['#fff4d8', 0],
  ]) {
    c.fillStyle = color
    c.save()
    c.translate(0, dy)
    c.fill(
      new Path2D(
        'M-119 -67L-140 -132L-68 -99Q0 -119 65 -98L128 -133L117 -71Q157 -31 99 12Q-8 52 -116 3Q-157 -27 -119 -67',
      ),
    )
    c.restore()
  }
  c.fillStyle = '#182047'
  c.fill(new Path2D('M-115 -18Q-64 -95 -12 -69L0 -55Q78 -100 109 -24Q69 17 0 -21Q-49 12 -115 -18'))
  c.fillStyle = '#ffb825'
  for (const k of [-1, 1]) {
    c.beginPath()
    c.ellipse(55 * k, -42, 12, 19, 0, 0, 2 * Math.PI)
    c.fill()
  }
  c.font = 'italic 900 89px "Arial Black", Arial'
  c.textAlign = 'center'
  c.strokeStyle = '#182047'
  c.lineWidth = 12
  c.strokeText('CINDY', 0, 105)
  c.fillStyle = '#fff6db'
  c.fillText('CINDY', 0, 105)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

const vertex =
  '\n#include <common>\n#include <skinning_pars_vertex>\nvarying vec2 costumeUv;\n#ifdef JACKET\nvarying vec3 bindPoint;\n#endif\nvarying vec3 viewNormal;\nvarying vec3 viewRay;\n#ifdef INK\nuniform vec2 pixels;\n#endif\nvoid main() {\n  costumeUv = uv;\n  #ifdef JACKET\n    bindPoint = position;\n  #endif\n  #include <skinbase_vertex>\n  #include <beginnormal_vertex>\n  #include <skinnormal_vertex>\n  #include <begin_vertex>\n  #include <skinning_vertex>\n  vec4 mv = modelViewMatrix * vec4(transformed, 1.0);\n  viewNormal = normalize(normalMatrix * objectNormal);\n  viewRay = -mv.xyz;\n  gl_Position = projectionMatrix * mv;\n  #ifdef INK\n    vec2 n = viewNormal.xy;\n    float strength = smoothstep(0.04, 0.65, length(n));\n    float width = mix(0.37, 0.86, 1.0 - smoothstep(5.0, 24.0, -mv.z));\n    gl_Position.xy += n / max(0.01, length(n)) * strength * width * pixels * gl_Position.w;\n    gl_Position.z += 0.00016 * gl_Position.w;\n  #endif\n}'

function legacySkinning(mesh, materials) {
  const rig = mesh.skeleton
  rig.boneTexture || rig.computeBoneTexture()
  const size = rig.boneTexture.image.width
  const joints = `\n    uniform mat4 bindMatrix, bindMatrixInverse;\n    uniform highp sampler2D boneTexture;\n    mat4 getBoneMatrix(const in float i) {\n      const float size = ${size}.0;\n      float j = i * 4.0;\n      vec2 texel = (vec2(mod(j,size), floor(j/size)) + .5) / size;\n      vec2 dx = vec2(1.0/size,0.0);\n      return mat4(texture2D(boneTexture,texel), texture2D(boneTexture,texel+dx),\n        texture2D(boneTexture,texel+2.0*dx), texture2D(boneTexture,texel+3.0*dx));\n    }`
  mesh.customDepthMaterial = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
  })
  for (const material of [...materials, mesh.customDepthMaterial]) {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace('#include <skinning_pars_vertex>', joints)
    }
    material.customProgramCacheKey = () => 'webgl1-bones-' + size
  }
}

export function celSkin(mesh, id, legacy = !1) {
  const source = mesh.material
  const print = 0 === id ? backPrint() : null
  const skin = new T.ShaderMaterial({
    defines: print
      ? {
          JACKET: 1,
        }
      : id >= 3
        ? {
            VISITOR: 1,
          }
        : {},
    vertexShader: vertex,
    fragmentShader:
      '\nuniform sampler2D costume;\nuniform vec3 baseColor;\n#ifdef JACKET\nuniform sampler2D badge;\nvarying vec3 bindPoint;\n#endif\nvarying vec2 costumeUv;\nvarying vec3 viewNormal;\nvarying vec3 viewRay;\nvoid main() {\n  vec3 dye = texture2D(costume, costumeUv).rgb * baseColor;\n  vec3 n = normalize(viewNormal);\n  float paper = dot(dye, vec3(.24, .59, .17));\n  dye = max(vec3(0.), mix(vec3(paper), dye, 1.18));\n  #ifdef JACKET\n    float pink = smoothstep(.08,.20,dye.r-dye.g)*smoothstep(.0,.055,dye.b-dye.g);\n    float jacket = pink * smoothstep(.50,.59,bindPoint.y) * (1.-smoothstep(.745,.80,bindPoint.y));\n    float slash = abs(bindPoint.x) * .66 - bindPoint.y;\n    float stripe = smoothstep(-.575,-.568,slash)*(1.-smoothstep(-.533,-.526,slash));\n    dye = mix(dye,vec3(1.,.77,.53),stripe*jacket*.87);\n    vec2 at = vec2(.5) + vec2(-bindPoint.x,bindPoint.y-.639)/vec2(.156,.130);\n    vec4 paint = texture2D(badge,clamp(at,0.,1.));\n    dye = mix(dye, paint.rgb, paint.a * (1.-smoothstep(-.024,.0,bindPoint.z)));\n    float hair = (1.-smoothstep(.026,.106,paper))*smoothstep(.72,.83,bindPoint.y);\n    float streak = abs(bindPoint.y + .031 * bindPoint.x + .014 * n.x - .861);\n    dye += hair * (vec3(.008,.008,.036) + vec3(.034,.066,.17)*(1.-smoothstep(.005,.013,streak)));\n  #endif\n  // Cool the home fabric and push the opposition into vermilion while\n  // preserving the original skin, hair and highlights.\n  #ifdef VISITOR\n    float orange = smoothstep(.08,.30,dye.r-dye.g)*smoothstep(.04,.16,dye.g-dye.b);\n    dye = mix(dye,dye*vec3(1.22,.42,.43),orange*.82);\n  #else\n    float sea = smoothstep(.007,.05,dye.g-dye.r)*smoothstep(.015,.055,dye.b-dye.r);\n    dye = mix(dye,dye*vec3(.52,1.48,1.3),sea*.9);\n  #endif\n  vec3 sun = normalize((viewMatrix * vec4(-.48,.66,.57,0.)).xyz);\n  float light = dot(n, sun);\n  float edge = clamp(fwidth(light) * .78, .015, .095);\n  float middle = smoothstep(-.18-edge,-.18+edge,light);\n  float lit = smoothstep(.44-edge,.44+edge,light);\n  vec3 shadow = dye*vec3(.70,.62,.75) + vec3(.036,.021,.033);\n  vec3 halfTone = dye*vec3(1.04,.97,.99) + vec3(.021,.012,.018);\n  vec3 inked = mix(mix(shadow,halfTone,middle),dye*vec3(1.38,1.16,.95)+vec3(.12,.065,.02),lit);\n  float angle = abs(dot(n,normalize(viewRay)));\n  float rim = (1.-smoothstep(.13,.32,angle))*smoothstep(-.12,.50,light);\n  float bounce = smoothstep(.42,.78,-n.y)*(1.-middle);\n  gl_FragColor = vec4(inked + vec3(.82,.44,.16)*rim + vec3(.01,.061,.07)*bounce,1.);\n  #include <colorspace_fragment>\n}',
    uniforms: {
      badge: {
        value: print,
      },
      costume: {
        value: source.map,
      },
      baseColor: {
        value: source.color.clone(),
      },
    },
  })
  skin.extensions.derivatives = !0
  skin.map = source.map
  print && skin.addEventListener('dispose', () => print.dispose())
  mesh.material = skin
  source.dispose()
  const ink = new T.ShaderMaterial({
    defines: {
      INK: 1,
    },
    side: T.BackSide,
    depthWrite: !1,
    vertexShader: vertex,
    uniforms: {
      pixels: {
        value: new T.Vector2(),
      },
    },
    fragmentShader: 'void main(){gl_FragColor=vec4(.009,.013,.041,1.);\n#include <colorspace_fragment>\n}',
  })
  const hull = new T.SkinnedMesh(mesh.geometry, ink)
  hull.bindMode = mesh.bindMode
  hull.bind(mesh.skeleton, mesh.bindMatrix)
  hull.position.copy(mesh.position)
  hull.quaternion.copy(mesh.quaternion)
  hull.scale.copy(mesh.scale)
  hull.frustumCulled = !1
  hull.renderOrder = 1
  hull.onBeforeRender = (renderer) => {
    const canvas = renderer.domElement,
      ratio = renderer.getPixelRatio()
    ink.uniforms.pixels.value.set((2 * ratio) / canvas.width, (2 * ratio) / canvas.height)
  }
  mesh.parent.add(hull)
  const reveal = new T.MeshBasicMaterial({
    color: 0x6af3db,
    transparent: !0,
    opacity: 0.68,
    depthWrite: !1,
    depthFunc: T.GreaterDepth,
    stencilWrite: !0,
    stencilRef: 1,
    stencilFunc: T.NotEqualStencilFunc,
    stencilWriteMask: 0,
  })
  legacy && legacySkinning(mesh, [skin, ink, reveal])
  const occluded = new T.SkinnedMesh(mesh.geometry, reveal)
  occluded.bindMode = mesh.bindMode
  occluded.bind(mesh.skeleton, mesh.bindMatrix)
  occluded.position.copy(mesh.position)
  occluded.quaternion.copy(mesh.quaternion)
  occluded.scale.copy(mesh.scale)
  occluded.renderOrder = 8
  occluded.frustumCulled = !1
  occluded.visible = !1
  mesh.parent.add(occluded)
  skin.stencilRef = 1
  skin.stencilZPass = T.ReplaceStencilOp
  return (local) => {
    skin.stencilWrite = local
    mesh.renderOrder = local ? 2 : 0
    occluded.visible = local
  }
}
