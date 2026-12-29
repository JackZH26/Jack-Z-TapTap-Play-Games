import { T, mesh } from './shapes.js'

import { surfaceInputs } from './surfaces.js'

export function lock(parent, color, keys, segments = 12, sides = 8, kind = 3, front = [0, 0, 1]) {
  let curve = new T.CatmullRomCurve3(keys.map((k) => new T.Vector3(...k)))
  let v = [],
    idx = [],
    tone = [],
    orient = new T.Vector3(...front),
    cross = new T.Vector3()
  for (let j = 0; j <= segments; j++) {
    let t = j / segments,
      l = t * (keys.length - 1),
      h = Math.min(keys.length - 2, 0 | l)
    let at = curve.getPoint(t),
      d = curve.getTangent(t),
      a = keys[h],
      b = keys[h + 1]
    cross.crossVectors(orient, d)
    cross.lengthSq() < 1e-5 && cross.set(1, 0, 0)
    cross.normalize()
    orient.crossVectors(d, cross).normalize()
    let w = T.MathUtils.lerp(a[3], b[3], l - h),
      dep = T.MathUtils.lerp(a[4], b[4], l - h)
    for (let k = 0; k < sides; k++) {
      let angle = (k / sides) * Math.PI * 2,
        u = Math.cos(angle),
        z = Math.sin(angle)
      let p = at
        .clone()
        .addScaledVector(cross, w * u)
        .addScaledVector(orient, z * dep)
      let value = (0.78 + 0.2 * z + 0.1 * Math.sin(3.14 * t)) * (1 - 0.19 * (1 - t) ** 4)
      v.push(p.x, p.y, p.z)
      tone.push(value, value, value)
      if (j) {
        let i = j * sides + k,
          n = j * sides + ((k + 1) % sides)
        idx.push(i - sides, n - sides, n, i - sides, n, i)
      }
    }
  }
  for (let k = 1; k < sides - 1; k++) {
    let a = segments * sides
    idx.push(0, k + 1, k, a, a + k, a + k + 1)
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tone, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = mesh(parent, g, color)
  m.userData.finish = kind
  return m
}

export function bakeContact(root, bodyH, leg, w, headScale) {
  root.updateMatrixWorld(!0)
  let chin = leg + bodyH + 0.46
  let proxies = [
    [0, chin, 0.018, 0.523 * headScale],
    [0, chin + 0.238, -0.201, 0.536 * headScale],
    [0, leg + 0.59 * bodyH, 0, 0.813 * w],
    [0, leg + 0.12, 0, 0.766 * w],
  ]
  for (let d of [-1, 1]) {
    proxies.push([0.88 * w * d, leg + 0.58 * bodyH, 0.008, 0.366 * w], [d * w * 0.414, 0.62 * leg, 0, 0.34 * w])
  }
  let v = new T.Vector3(),
    n = new T.Vector3(),
    mat = new T.Matrix3(),
    q = new T.Vector3()
  root.traverse((o) => {
    if (!o.isMesh) {
      return
    }
    let { position, normal, color } = o.geometry.attributes
    mat.getNormalMatrix(o.matrixWorld)
    for (let j = 0; j < position.count; j++) {
      v.fromBufferAttribute(position, j).applyMatrix4(o.matrixWorld)
      n.fromBufferAttribute(normal, j).applyMatrix3(mat).normalize()
      let occ = 0
      for (let [x, y, z, r] of proxies) {
        q.set(x, y, z).sub(v)
        let d = Math.max(0.02, q.length()),
          f = Math.max(0, n.dot(q) / d + 0.32)
        occ += 0.52 * f * Math.max(0, 1 - Math.max(0, d - r) / 0.36) ** 2
      }
      let m = Math.max(0.52, 1 - occ)
      color.setXYZ(j, color.getX(j) * m, color.getY(j) * m, color.getZ(j) * (0.15 + 0.85 * m))
    }
  })
}

export function textile(mat, h, skin, high, low) {
  mat.classify = (o, hex) =>
    null != o.userData.finish
      ? o.userData.finish
      : o.geometry.attributes.paintUV || hex === skin
        ? 1
        : [0xffaf22, 0xffb020, 0xf5aa2a, 0xf0880a, 0xffc415, 0xffc550, 0xd69230].includes(hex)
          ? 2
          : hex === h || [0x791399, 0x9914b1, 0x4b2223, 0x542527, 0x245053, 0xec3317, 0xc21a12].includes(hex)
            ? 3
            : [0x26f9de, 0xffff80, 0xc5ef26, 0xb8ea37, 0x77f9ef].includes(hex)
              ? 4
              : [0x753733, 0x522333, 0x381d28, 0x512532, 0x47232c].includes(hex)
                ? 5
                : 0
  const compose = mat.onBeforeCompile
  mat.customProgramCacheKey = () => (high ? 'portraitDetail' : low ? 'liteCostume' : 'arenaCostume')
  mat.onBeforeCompile = (sh) => {
    compose(sh)
    surfaceInputs(sh)
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        '\n   #include <roughnessmap_fragment>\n   if(surface>1.5 && surface<2.5)roughnessFactor=.285;\n   else if(surface>2.5)roughnessFactor=surface<3.5?.485:.409;\n   else roughnessFactor=surface<.5?.87:.665;\n  ',
      )
      .replace(
        '#include <opaque_fragment>',
        `\n   float edgeLight=saturate(.58*normal.y-.49*normal.x+.31);\n   float edge=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);\n   float cloth=1.-step(.5,surface);\n   ${high ? '\n    vec2 clothUV=atlasP.xy+atlasP.z*vec2(.29,.82);\n    float threads=sin(clothUV.x*294.)*sin(clothUV.y*294.);\n    float strand=sin(dot(atlasP,vec3(182.,22.,37.))+sin(atlasP.y*15.)*3.);\n    float magnified=1.-smoothstep(.008,.026,fwidth(clothUV.x)+fwidth(clothUV.y));\n    outgoingLight*=1.+magnified*(cloth*threads*.062+(abs(surface-3.)<.45?strand*.048:0.));\n   ' : ''}\n   if(surface>1.5 && surface<2.5){\n    float sheen=smoothstep(.54,.92,normal.y*.42+normal.z*.76-.33*normal.x);\n    outgoingLight+=vec3(.39,.231,.047)*(sheen+edge*.45);\n   }\n   if(surface>3.5 && surface<4.5)outgoingLight+=diffuseColor.rgb*.43;\n   if(surface>.5 && surface<1.5)outgoingLight+=diffuseColor.rgb*vec3(.066,.024,.018)*(.5+edge);\n   outgoingLight+=edgeLight*edge*vec3(.31,.184,.083);\n   outgoingLight*=1.-.53*edge*(1.-edgeLight);\n   #include <opaque_fragment>\n  `,
      )
  }
}

export function edgePass(source, focus) {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: !1,
    uniforms: {
      focus,
    },
    vertexShader:
      'uniform float focus;\n   #include <common>\n   #include <skinning_pars_vertex>\n   void main(){\n    #include <beginnormal_vertex>\n    #include <skinbase_vertex>\n    #include <skinnormal_vertex>\n    #include <begin_vertex>\n    #include <skinning_vertex>\n    vec4 mv=modelViewMatrix*vec4(transformed,1.);\n    vec3 n=normalize(normalMatrix*objectNormal);\n    mv.xy+=n.xy*(.013+.007*focus);\n    gl_Position=projectionMatrix*mv;\n    gl_Position.z+=(.007-.076*focus)*gl_Position.w;\n   }',
    fragmentShader:
      'uniform float focus;void main(){\n    gl_FragColor=vec4(mix(vec3(.18,.049,.063),vec3(.115,.022,.035),focus),1.);\n    #include <colorspace_fragment>\n   }',
  })
  let o = new T.SkinnedMesh(source.geometry, mat)
  o.frustumCulled = !1
  o.renderOrder = 3
  o.bind(source.skeleton, source.bindMatrix)
  source.parent.add(o)
  return o
}
