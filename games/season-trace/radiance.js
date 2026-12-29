import * as T from './vendor/three.module.js'

function receiver(mesh, uniforms) {
  const m = mesh.material
  if (m.isShaderMaterial) {
    Object.assign(m.uniforms, uniforms)
    m.vertexShader =
      'uniform mat4 sunMatrix; varying vec3 lightUV;\n' +
      m.vertexShader.replace(
        /void main\(\)\s*\{/,
        'void main(){\n      lightUV=(sunMatrix*modelMatrix*' +
          (mesh.isInstancedMesh ? 'instanceMatrix*' : '') +
          'vec4(position,1.)).xyz*.5+.5;',
      )
    m.fragmentShader =
      '\n  varying vec3 lightUV;\n  uniform sampler2D sunDepth;\n  uniform vec3 direct,indirect,sunVector;\n  uniform float penumbra;\n  float visibility(vec2 delta){\n    float baked=texture2D(sunDepth,lightUV.xy+delta*penumbra).r;\n    return smoothstep(-.0014,.00048,baked-lightUV.z+.00085);\n  }\n  vec3 irradiance(vec3 c) {\n    float light=visibility(vec2(0.))*.2;\n    light+=.14*(visibility(vec2(.8,-.61))+visibility(vec2(-.77,.6))\n        +visibility(vec2(-.61,-.81))+visibility(vec2(.61,.82)));\n    light+=.06*(visibility(vec2(1.98,.41))+visibility(vec2(-1.92,-.41))\n        +visibility(vec2(-.39,1.89))+visibility(vec2(.41,-1.94)));\n    light=mix(light,1.,smoothstep(.45,.49,max(abs(lightUV.x-.5),abs(lightUV.y-.5))));\n    float l=dot(c,vec3(.24,.66,.1));\n    vec3 diffuse=mix(vec3(l),c,.94);\n    vec3 lit=diffuse*mix(indirect,direct,light)+vec3(.013,.021,.032)*(1.-l);\n    // Soft shoulder preserves snow and sunlit timber instead of clipping to white.\n    vec3 excess=max(lit-.78,0.);\n    return lit-excess+excess/(1.+excess*3.9);\n  }\n' +
      m.fragmentShader.replace(/}\s*$/, '\n    gl_FragColor.rgb=irradiance(gl_FragColor.rgb);\n  }')
  }
}

export class Radiance {
  constructor(maps) {
    this.depth = new T.WebGLRenderTarget(2048, 2048, {
      depthTexture: new T.DepthTexture(2048, 2048),
    })
    this.water = new T.WebGLRenderTarget(768, 384)
    this.sun = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 110)
    this.mirror = this.sun.clone()
    this.solid = new T.MeshDepthMaterial({
      side: T.DoubleSide,
    })
    this.cut = new T.MeshDepthMaterial({
      side: T.DoubleSide,
      map: maps.flora,
      alphaTest: 0.32,
    })
    this.uniforms = {
      sunDepth: {
        value: this.depth.depthTexture,
      },
      sunMatrix: {
        value: new T.Matrix4(),
      },
      penumbra: {
        value: 1.65 / 2048,
      },
      sunVector: {
        value: new T.Vector3(),
      },
      direct: {
        value: new T.Vector3(),
      },
      indirect: {
        value: new T.Vector3(),
      },
    }
  }
  setup(scene, people, cfg) {
    const { season: s, span, depth } = cfg
    const [sky, ground, ...trees] = scene.children
    this.casters = trees.slice(0, -1)
    this.shade = trees.at(-1)
    this.sky = sky
    this.ground = ground
    const center = 0.21 * depth
    const radius = Math.max(14, 1.19 * span + 4, 0.35 * depth + 3)
    const sun = this.sun
    sun.left = sun.bottom = -radius
    sun.right = sun.top = radius
    const direction = this.uniforms.sunVector.value.fromArray(
      [
        [-1.37, 1, -0.81],
        [-0.82, 1, -0.51],
        [-0.98, 1, -0.61],
        [-1.59, 1, -0.87],
      ][s],
    )
    people.uniforms.sunVector.value.copy(direction)
    sun.position.copy(direction).normalize().multiplyScalar(53)
    sun.position.z += center
    sun.lookAt(0, 0, center)
    sun.updateMatrixWorld()
    sun.updateProjectionMatrix()
    this.uniforms.sunMatrix.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)
    const direct = [
      [1.19, 1.066, 0.936],
      [1.014, 1.07, 1.047],
      [1.16, 1.08, 0.938],
      [1.27, 1.018, 0.755],
    ][s]
    const ambient = [
      [0.395, 0.55, 0.755],
      [0.48, 0.635, 0.724],
      [0.392, 0.519, 0.638],
      [0.525, 0.463, 0.51],
    ][s]
    this.uniforms.direct.value.fromArray(direct)
    this.uniforms.indirect.value.fromArray(ambient)
    people.uniforms.lightColor.value.fromArray(direct).multiplyScalar(1.15)
    people.uniforms.sky.value.fromArray(ambient).lerp(new T.Vector3(1.27, 1.26, 1.32), 0.72)
    people.uniforms.daylightMap.value = this.depth.depthTexture
    people.uniforms.daylightMatrix.value = this.uniforms.sunMatrix.value
    people.uniforms.occlusion.value = 1
    for (const m of [ground, ...this.casters]) {
      receiver(m, this.uniforms)
    }
    const cam = this.mirror
    cam.left = 1.28 * -span
    cam.right = -cam.left
    cam.bottom = -7
    cam.top = 3
    cam.position.set(0, -40, Math.sqrt(8400))
    cam.lookAt(0, 0, 0)
    cam.updateMatrixWorld()
    cam.updateProjectionMatrix()
    ground.material.uniforms.reflected = {
      value: this.water.texture,
    }
    ground.material.uniforms.reflectionMatrix = {
      value: new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    }
    this.reflect = cfg.water || 1 === s || 3 === s
    this.dirty = !0
  }
  bake(renderer, scene) {
    if (!this.dirty) {
      return
    }
    const before = renderer.getRenderTarget()
    this.ground.visible = this.shade.visible = this.sky.visible = !1
    const mats = this.casters.map((m) => m.material)
    for (const m of this.casters) {
      m.material = m.material.uniforms.atlas?.value === this.cut.map ? this.cut : this.solid
    }
    renderer.setRenderTarget(this.depth)
    renderer.render(scene, this.sun)
    this.casters.forEach((m, i) => {
      m.material = mats[i]
    })
    this.sky.visible = !0
    if (this.reflect) {
      renderer.setRenderTarget(this.water)
      renderer.render(scene, this.mirror)
    }
    this.ground.visible = this.shade.visible = !0
    renderer.setRenderTarget(before)
    this.dirty = !1
  }
}
