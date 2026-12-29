import * as T from './three.js'

import {
  assembly,
  carbon,
  alloy,
  seal,
  Fe,
  ash,
  paint,
  orange,
  work,
  ice,
  copper,
  glass,
  chrome,
} from './foundry.js'

export function distantBay(room, environment) {
  const far = new T.Scene()
  const gantry = assembly(({ cyl, box, link, pipe, hull }) => {
    for (let k = -4; k <= 4; k++) {
      let x = 3.52 * k
      for (let j = 0; j < 4; j++) {
        const y = 9.64 + 4.29 * j
        box(carbon, x, y, -4.84, 3.48, 3.9, 0.4)
        for (let i = 0; i < 5; i++) {
          box(2 === j ? glass : Fe, x - 1.28 + 0.64 * i, y + 0.04, -4.6, 0.56, 2.74, 0.15)
          box(2 === j ? ice : alloy, x - 1.28 + 0.64 * i, y + 1.31, -4.48, 0.516, 0.063, 0.085)
        }
        box(ash, x, y - 1.22, -4.45, 3.46, 0.127, 0.15)
        for (let i = 0; i < 2; i++) {
          box(Fe, x, y - 0.32 + 0.95 * i, -4.47, 3.49, 0.056, 0.064)
        }
        box(Fe, x + 1.76, y, -4.41, 0.18, 4.3, 0.25)
        if (1 === j) {
          for (let n = 0; n < 2; n++) {
            hull(n ? paint : ash, x + 0.54 + 0.55 * n, 14.37, -3.97, 0.51, 1.19, 0.78, 0.04)
          }
          box(work, x - 0.63, 15.6, -3.71, 1.22, 0.052, 0.11)
        }
      }
    }
    for (let s of [-1, 1]) {
      let x = 4.33 * s
      for (let k = 0; k < 7; k++) {
        let z = -1.93 - 0.11 * k
        cyl(1 === k ? copper : Fe, x + 0.18 * s * k, 16, z, 0.093, 23)
        for (let y = 8; y < 24; y += 2.84) {
          cyl(alloy, x + 0.18 * s * k, y, z, 0.118, 0.16)
        }
      }
      for (let j = 0; j < 7; j++) {
        let y = 7.4 + 2.88 * j
        box(carbon, x, y, -2.16, 1.5, 0.32, 1.62)
        link(ash, [x - 0.65, y, -1.34], [x + 0.65, y + 2.88, -1.34], 0.062)
        box(orange, x, y, -1.32, 1.52, 0.163, 0.057)
        box(ice, x, y - 0.2, -1.48, 1.15, 0.094, 0.076)
      }
      for (let u of [-0.7, 0.7]) {
        box(Fe, x + u, 16, -1.38, 0.157, 23, 0.21)
      }
      for (let j = 0; j < 4; j++) {
        pipe(j % 2 ? chrome : seal, 0.056, [
          [0.79 * x, 18.9, -2.4 - 0.23 * j],
          [0.66 * x, 18.66, -2.4 - 0.23 * j],
          [0.6 * x, 17.43, -2.4 - 0.23 * j],
          [0.5 * x, 16.42, -2.4 - 0.23 * j],
        ])
      }
    }
    box(Fe, 0, 19.75, -2.76, 22, 0.61, 0.87)
    box([0xcd792b, 0.52, 0.34, 0.61], 0, 19.73, -2.26, 21, 0.38, 0.13)
    for (let x = -10; x < 11; x += 0.43) {
      box(seal, x, 19.72, -2.18, 0.185, 0.44, 0.036, 0, 0, -0.48)
    }
    for (let i = -3; i <= 3; i++) {
      box(carbon, 2.35 * i, 19.19, -2.55, 2.06, 0.21, 0.54)
      box(ice, 2.35 * i, 19.105, -2.26, 1.92, 0.1, 0.08)
      box(ash, 2.35 * i, 19.55, -2.15, 0.13, 1.16, 0.08)
      box(Fe, 2.35 * i, 13.14, -2.71, 2.12, 0.24, 0.72)
      box(work, 2.35 * i, 13.06, -2.33, 1.97, 0.08, 0.06)
    }
  })
  room.add(gantry)
  const sun = new T.DirectionalLight(0xc8e6ff, 1.22)
  sun.position.set(4, 12, 3)
  far.add(room, sun, new T.HemisphereLight(0xb5d4e4, 0x675b50, 0.84))
  far.environment = environment
  far.environmentIntensity = 0.29
  const buffer = new T.WebGLRenderTarget(256, 256, {
    depthBuffer: !0,
    stencilBuffer: !1,
  })
  const surface = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        source: {
          value: buffer.texture,
        },
        texel: {
          value: new T.Vector2(),
        },
      },
      depthTest: !1,
      depthWrite: !1,
      toneMapped: !1,
      vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 st; uniform sampler2D source;uniform vec2 texel;\n  void main(){\n    vec3 color=texture2D(source,st).rgb*.32;\n    for(int i=0;i<6;i++){\n      float a=float(i)*1.0472;\n      color+=texture2D(source,st+vec2(cos(a),sin(a))*texel*1.4).rgb*.1133;\n    }\n    vec3 linearLight=pow(color,vec3(.62))*vec3(.48,.535,.565)+vec3(.028,.056,.072);\n    linearLight+=.042*vec3(.76,.86,1.)*exp(-10.*abs(st.y-.8));\n    linearLight*=1.-.62*dot(st-.5,st-.5);\n    gl_FragColor=vec4(linearLight,1.);\n  }',
    }),
  )
  surface.frustumCulled = !1
  surface.renderOrder = -981
  let lastKey = ''
  return {
    surface,
    expose: function expose(renderer, cam) {
      const key = [cam.aspect, cam.position.x, cam.position.y, cam.position.z, room.scale.x]
        .map((n) => n.toFixed(3))
        .join('/')
      if (lastKey === key) {
        return
      }
      lastKey = key
      let w = Math.min(710, Math.round(337 * cam.aspect)),
        h = Math.min(432, Math.round(w / cam.aspect))
      buffer.setSize(w, h)
      surface.material.uniforms.texel.value.set(1 / w, 1 / h)
      let previous = renderer.getRenderTarget()
      renderer.setRenderTarget(buffer)
      renderer.render(far, cam)
      renderer.setRenderTarget(previous)
    },
  }
}
