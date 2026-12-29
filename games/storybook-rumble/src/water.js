import { T } from './shapes.js'

export function waterfront(scene, renderer, low, mat) {
  const mix = {
      value: 0,
    },
    image = {
      value: null,
    },
    projection = {
      value: new T.Matrix4(),
    }
  const clip = {
    value: 0,
  }
  mat.reflectionPass = clip
  let target,
    ortho = !1,
    stamp = ''
  const shore = new T.OrthographicCamera(-41, 41, 34, -34, 0.1, 200)
  const photo = new T.PerspectiveCamera()
  const down = new T.Vector3()
  return {
    refresh: function refresh(cam, tilt, town, t) {
      if (low) {
        return
      }
      const battle = cam.isOrthographicCamera
      if (!battle && cam.fov < 40) {
        mix.value = 0
        return
      }
      mix.value = battle ? 0.329 : 0.396
      if (battle && ortho) {
        return
      }
      const id = battle ? 'play' : cam.matrixWorld.elements.join('/') + cam.fov + cam.aspect
      if (stamp === id) {
        return
      }
      target ??= new T.WebGLRenderTarget(1024, 864, {
        minFilter: T.LinearFilter,
        generateMipmaps: !1,
      })
      const c = battle ? shore : photo
      if (battle) {
        c.position.set(0, -1.192 - 87 * Math.sin(tilt), 87 * Math.cos(tilt))
        c.lookAt(0, -1.192, 0)
      } else {
        c.copy(cam)
        c.position.y = -2.384 - cam.position.y
        cam.getWorldDirection(down)
        down.y = -down.y
        c.lookAt(down.add(c.position))
      }
      c.layers.set(2)
      c.updateMatrixWorld()
      const bg = scene.background,
        fog = scene.fog,
        previous = renderer.getRenderTarget(),
        auto = renderer.shadowMap.autoUpdate,
        alpha = renderer.getClearAlpha()
      const color = renderer.getClearColor(new T.Color())
      scene.traverse((n) => {
        n.isLight && n.layers.enable(2)
      })
      try {
        scene.background = scene.fog = null
        renderer.shadowMap.autoUpdate = !1
        clip.value = 1
        renderer.setRenderTarget(target)
        renderer.setClearColor(0x000000, 0)
        town(t, c)
        renderer.render(scene, c)
        projection.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
        image.value = target.texture
        stamp = id
        ortho = battle
      } finally {
        clip.value = 0
        renderer.setRenderTarget(previous)
        renderer.setClearColor(color, alpha)
        renderer.shadowMap.autoUpdate = auto
        scene.background = bg
        scene.fog = fog
      }
    },
    shader: function shader(sh) {
      if (!low) {
        Object.assign(sh.uniforms, {
          quay: image,
          reflectAmount: mix,
          mirrorPV: projection,
        })
        sh.fragmentShader =
          'uniform sampler2D quay;uniform mat4 mirrorPV;uniform float reflectAmount;\n' +
          sh.fragmentShader.replace(
            '#include <opaque_fragment>',
            '\n    vec4 proj=mirrorPV*vec4(w.x,-1.192,w.y,1.);\n    vec2 coord=proj.xy/max(.01,proj.w)*.5+.5;\n    coord+=vec2((a.y-.5)*.007,v*.0017+(a.r-.5)*.004);\n    vec4 shop=texture2D(quay,coord);\n    float coverage=step(0.,min(coord.x,coord.y))*step(max(coord.x,coord.y),1.)*step(.1,proj.w);\n    outgoingLight=mix(outgoingLight,shop.rgb*vec3(.95,1.08,1.13)+vec3(.018,.093,.139),reflectAmount*shop.a*coverage*(.91+.09*v));\n    outgoingLight+=.166*glint;\n    #include <opaque_fragment>\n  ',
          )
      }
    },
    invalidate() {
      stamp = ''
      ortho = !1
    },
  }
}
