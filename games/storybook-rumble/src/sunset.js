import { T } from './shapes.js'

export function contacts(scene) {
  let c = document.createElement('canvas')
  c.width = c.height = 64
  let p = c.getContext('2d')
  let g = p.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#381932e6')
  g.addColorStop(0.49, '#45224488')
  g.addColorStop(1, '#47254300')
  p.fillStyle = g
  p.fillRect(0, 0, 64, 64)
  let tx = new T.CanvasTexture(c)
  tx.colorSpace = T.SRGBColorSpace
  let o = new T.InstancedMesh(
    new T.PlaneGeometry(2.54, 2.31).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: tx,
      transparent: !0,
      depthWrite: !1,
    }),
    24,
  )
  o.frustumCulled = !1
  scene.add(o)
  let m = new T.Matrix4()
  return (g, cover) => {
    let i = 0
    for (let b of g.boxes) {
      o.setMatrixAt(i++, m.makeTranslation(b.x, 0.003, b.y))
    }
    if (!cover) {
      for (let a of g.alive) {
        g.visible(g.me, a) && o.setMatrixAt(i++, m.makeTranslation(a.x, 0.012, a.y))
      }
    }
    o.count = i
    o.instanceMatrix.needsUpdate = !0
  }
}

export function finishFrame(gl, low) {
  if (low) {
    return (s, c) => gl.render(s, c)
  }
  let target = new T.WebGLRenderTarget(1, 1, {
    samples: 2,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: !0,
  })
  let size = new T.Vector2(),
    quad = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 2)
  let mat = new T.ShaderMaterial({
    uniforms: {
      image: {
        value: target.texture,
      },
      intro: {
        value: 0,
      },
    },
    vertexShader: 'varying vec2 pos;void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:
      'varying vec2 pos;uniform sampler2D image; uniform float intro;\n   void main(){\n    vec3 rgb=texture2D(image,pos).rgb;\n    vec3 haze=textureLod(image,pos,3.6).rgb;\n    vec3 halo=textureLod(image,pos,5.).rgb;\n    float v=dot(rgb,vec3(.235,.66,.105));\n    float ray=pow(max(0.,pos.y-.36*pos.x),3.);\n    rgb=mix(rgb,haze,smoothstep(.77,1.,pos.y)*.17);\n    rgb=mix(vec3(v),rgb,.925);\n    rgb+=.076*max(haze-.48,0.)+.039*max(halo-.44,0.);\n    rgb+=vec3(.198,.094,.048)*ray*ray+vec3(.003,.001,.005)*(1.-v);\n    rgb=rgb*vec3(1.004,.997,1.008);\n    rgb*=1.-.18*dot(pos-.5,pos-.5);\n    gl_FragColor=vec4(rgb,1.);\n    #include <colorspace_fragment>\n   }',
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  return (s, c, opening) => {
    let d = gl.getDrawingBufferSize(size)
    target.setSize(d.x, d.y)
    gl.setRenderTarget(target)
    gl.render(s, c)
    let { calls, triangles } = gl.info.render
    mat.uniforms.intro.value = opening
    gl.setRenderTarget(null)
    gl.render(quad, cam)
    gl.info.render.calls += calls
    gl.info.render.triangles += triangles
  }
}
