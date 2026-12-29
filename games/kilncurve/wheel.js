import * as T from './three.module.min.js'

import { N, forms } from './clay.js'

export function wheel(canvas) {
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-200, 200, 280, -280, 1, 1400)
  camera.position.set(0, 85, 800)
  camera.lookAt(0, 0, 0)
  const spin = new T.Group()
  scene.add(spin)
  function band(y, rt, rb, h, color, metalness = 0.25) {
    const mesh = new T.Mesh(
      new T.CylinderGeometry(rt, rb, h, 96),
      new T.MeshStandardMaterial({
        color,
        metalness,
        roughness: 0.42,
      }),
    )
    mesh.position.y = y
    spin.add(mesh)
  }
  band(-166, 117, 100, 22, 0x381d1b)
  band(-157, 142, 134, 9, 0xb5713d)
  band(-148, 147, 143, 12, 0x612d1d)
  band(-141, 145, 147, 4, 0xc18a50)
  band(-139, 141, 142, 2, 0x623327)
  for (let i = 0; i < 7; i++) {
    band(0.09 * i - 138, 134 - 13 * i, 134 - 13 * i, 0.14, i % 2 ? 0x82452d : 0x49271e)
  }
  const studs = new T.InstancedMesh(
    new T.SphereGeometry(2.35, 8, 6),
    new T.MeshStandardMaterial({
      color: 0xffca70,
      metalness: 0.28,
    }),
    24,
  )
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12
    studs.setMatrixAt(i, new T.Matrix4().makeTranslation(145 * Math.sin(angle), -148, 145 * Math.cos(angle)))
  }
  spin.add(studs)
  const sun = new T.DirectionalLight(0xffefcf, 3.6)
  sun.position.set(-4, 6, 3)
  scene.add(sun, new T.HemisphereLight(0xfff1d0, 0xff885d, 1.25))
  const rows = N + 25
  const geometry = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(97 * rows * 3), 3)
  const coords = new T.BufferAttribute(new Float32Array(97 * rows * 2), 2)
  const indices = [],
    sn = [],
    cs = []
  for (let j = 0; j < 97; j++) {
    sn.push(Math.sin((2 * j * Math.PI) / 96))
    cs.push(Math.cos((2 * j * Math.PI) / 96))
    for (let i = 0; i < rows; i++) {
      const k = 97 * i + j
      coords.setXY(k, j / 96, (i - 24) / N)
      i && j && indices.push(k - 97 - 1, k - 1, k, k - 97 - 1, k, k - 97)
    }
  }
  geometry.setAttribute('position', pos)
  geometry.setAttribute('uv', coords)
  geometry.setIndex(indices)
  const ink = {
      value: new T.Color(),
    },
    fire = {
      value: 0,
    }
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      ink,
      fire,
    },
    vertexShader:
      'varying vec3 P; varying vec2 U;\n    void main(){U=uv;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:
      '\n    varying vec3 P;varying vec2 U;uniform vec3 ink;uniform float fire;\n    float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}\n    void main(){\n      vec3 n=normalize(cross(dFdx(P),dFdy(P)));\n      float y=U.y,a=U.x*6.283185;\n      float wake=sin(y*360.+1.3*sin(y*35.+a)+sin(2.*a));\n      float grit=grain(floor(U*vec2(620.,320.)));\n      n.y+=.034*wake+.012*sin(y*768.)+.033*(grit-.5);\n      n=normalize(n);\n      float light=max(0.,dot(n,normalize(vec3(-.68,.63,.53))));\n      float edge=pow(1.-abs(n.z),2.);\n      float t=smoothstep(.0,.16,fire-y*.82);\n      vec3 clay=vec3(.73,.228,.088)*(.88+.055*wake+.1*grit+.05*sin(77.*y+sin(a*4.)));\n      float arch=abs(fract(U.x*8.)-.5);\n      float motif=abs(y-.54-.16*cos(arch*6.283));\n      float aa=clamp(fwidth(motif)*.55,.002,.032);\n      float gold=max(1.-smoothstep(.009-aa,.009+aa,motif),\n                     1.-smoothstep(.006-aa,.006+aa,abs(motif-.035)));\n      gold*=min(1.,.016/aa);\n      vec2 flower=vec2((fract(U.x*8.)-.5)*.28,(y-.254)*1.28);\n      float petal=length(flower)-.044-.016*cos(5.*atan(flower.y,flower.x));\n      gold=max(gold,1.-smoothstep(.002,.006,abs(petal)));\n      if(length(flower)<.011||abs(y-.82)<.004)gold=1.;\n      if(y<.025||abs(y-.085)<.007||abs(y-.905)<.009||abs(y-.938)<.004)gold=1.;\n      vec3 glaze=mix(ink*(.89+.16*sin(y*39.+sin(a*3.))+.22*grit),vec3(1.,.59,.12),gold);\n      vec3 c=mix(clay,glaze,t)*(.24+light*.94);\n      c+=edge*vec3(.39,.21,.085)+vec3(.22,.075,.035)*pow(max(0.,n.x),4.);\n      float h=dot(n,normalize(vec3(-.42,.33,.88)));\n      c+=vec3(1.,.8,.57)*(.23+.51*t)*pow(max(0.,h),27.+60.*t);\n      c+=vec3(.82,.91,1.)*t*.37*exp(-140.*pow(abs(n.x+.55),2.))*smoothstep(-.6,.2,n.y);\n      c*=.63+.37*smoothstep(0.,.14,1.-y);\n      if(y<-.009)c*=.14+.65*smoothstep(-.06,-.009,y);\n      if(fire>0.&&fire<1.)c+=vec3(.96,.55,.14)*exp(-1400.*pow(abs(fire-.82*y-.06),2.));\n      gl_FragColor=vec4(sqrt(max(c,vec3(.0))),1.);\n    }',
  })
  const body = new T.Mesh(geometry, mat)
  body.frustumCulled = !1
  spin.add(body)
  return {
    resize(w) {
      gl.setSize(w, Math.round(1.4 * w), !1)
    },
    draw(s, time, heat) {
      const r = s.radius
      for (let i = 0; i < rows; i++) {
        const inner = Math.max(0, 22 - i)
        const rad = 0 === i ? 0 : i <= 22 ? r[inner] - 8 : 23 === i ? r[0] - 4 : r[i - 24]
        const y = 0 === i ? 93 : i <= 22 ? 138 - 2 * inner : 23 === i ? 139 : 138 - 2 * (i - 24)
        for (let j = 0; j < 97; j++) {
          pos.setXYZ(97 * i + j, rad * sn[j], y, rad * cs[j])
        }
      }
      pos.needsUpdate = !0
      spin.rotation.y = 1.65 * time
      ink.value.setHex(forms[s.index][1])
      fire.value = heat
      gl.render(scene, camera)
    },
  }
}
