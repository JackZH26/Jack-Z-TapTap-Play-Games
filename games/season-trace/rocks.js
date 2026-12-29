import * as T from './vendor/three.module.js'

import { random } from './mountains.js'

export function outcrop(maps, { season, span, depth, site, boardwalk, plan }, shadow) {
  const r = random(39 * site + 779)
  const boulder = new T.IcosahedronGeometry(0.52, 1)
  const p = boulder.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const f = 1 + 0.15 * Math.sin(13 * x + 5 * y) * Math.cos(8 * z - 12 * y)
    p.setXYZ(i, x * f, Math.min(y, 0.39 + 0.07 * x) * f, z * f)
  }
  boulder.computeVertexNormals()
  const material = new T.ShaderMaterial({
    uniforms: {
      stone: {
        value: maps.rock,
      },
      facets: {
        value: maps['rock-normal'],
      },
      season: {
        value: season,
      },
    },
    vertexShader:
      '\n      varying vec3 pos;\n      varying vec3 n;\n      varying float height;\n      void main(){\n        vec4 world=instanceMatrix*vec4(position,1.);\n        pos=world.xyz;\n        n=normalize(mat3(instanceMatrix)*normal);\n        height=position.y;\n        gl_Position=projectionMatrix*modelViewMatrix*world;\n      }',
    fragmentShader:
      '\n      uniform float season;\n      uniform sampler2D stone,facets;\n      varying vec3 pos;\n      varying vec3 n;\n      varying float height;\n      void main(){\n        vec2 uv=(pos.xz+pos.y*vec2(.6,-.96))*.55;\n        vec3 tex=texture2D(stone,uv).rgb;\n        vec3 v=normalize(n+(texture2D(facets,uv).rgb-.5)*.53);\n        float l=clamp(dot(v,vec3(-.48,.81,.32)),0.,1.);\n        vec3 col=(tex*vec3(1.17,1.28,1.32)+.093)*(.53+.74*l);\n        if(season==0.)col=mix(col,vec3(.67,.8,.96)*(.8+.43*l),smoothstep(.04,.15,height+v.y*.145+tex.g*.23));\n        gl_FragColor=vec4(col*(.7+.32*smoothstep(-.07,.29,height)),1.);\n      }',
  })
  const count = Math.ceil(span * depth * 1.66)
  const stones = new T.InstancedMesh(boulder, material, count)
  const m = new T.Object3D()
  let n = 0
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * span * 3
    const z = i < 0.23 * count ? 1.34 * r() - 0.9 : r() * depth * 0.69
    const edge = Math.abs(x / span)
    const border = z < 1.2 || edge > 0.952 || z > 0.495 * depth
    if (z > 0.004 * depth && z < 0.168 * depth && Math.abs(x / span - 0.48 * plan.side) < 0.35) {
      continue
    }
    if (!border && (boardwalk || 0 === season || r() < 0.54)) {
      continue
    }
    const a = border ? 0.18 + r() ** 2 * 0.92 : 0.033 + r() ** 3 * 0.112
    const h = a * (0.45 + 0.57 * r())
    m.position.set(x, edge > 1 ? 0.15 : 0, z)
    m.scale.set(a, h, a * (0.67 + 0.54 * r()))
    m.rotation.set(0.45 * (r() - 0.5), r() * Math.PI * 2, 0.33 * (r() - 0.5))
    m.updateMatrix()
    stones.setMatrixAt(n++, m.matrix)
    shadow(x + 0.17 * a, z - 0.73 * a, 1.74 * a, 1.6 * a, 0.57)
  }
  stones.count = n
  return stones
}
