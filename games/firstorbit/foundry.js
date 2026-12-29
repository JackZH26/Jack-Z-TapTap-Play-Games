import * as T from './three.js'

import { RoundedBoxGeometry } from './three.js'

export const sides = [-1, 1],
  pi = Math.PI

export const Fe = [0x53606a, 0.43, 0.8, 1],
  carbon = [0x222b34, 0.58, 0.37, 0.52],
  alloy = [0xb6c1c5, 0.29, 0.93, 0.52],
  chrome = [0xd7dddd, 0.19, 0.98, 0.19],
  rubber = [0x22272b, 0.84, 0, 0.3],
  seal = [0x101519, 0.64, 0.04, 0.23],
  paint = [0xb5c6b7, 0.434, 0.11, 0.94],
  ash = [0x899295, 0.48, 0.16, 0.91],
  oxide = [0xc74b2a, 0.53, 0.16, 1],
  orange = [0xf9703d, 0.39, 0.14, 0.87],
  hazard = [0xd0e73a, 0.43, 0.11, 0.8],
  navy = [0x27465d, 0.52, 0.3, 0.9],
  gold = [0xc9984d, 0.35, 0.84, 0.88],
  glass = [0x1d3a4e, 0.091, 0.68, 0.035],
  lens = [0x083e57, 0.072, 0.66, 0.025],
  cord = [0x37383a, 0.68, 0.09, 0.36],
  copper = [0xb56d45, 0.37, 0.84, 0.66],
  work = [0xffe7bd, 0.23, 0.2, 0, 5],
  ice = [0xabebff, 0.21, 0.2, 0, 3],
  beacon = [0xff5909, 0.3, 0.12, 0, 4],
  green = [0x65ffce, 0.15, 0.04, 0, 3]

const hardware = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 1,
  metalness: 1,
})

const maps = {
  steel: {
    value: null,
  },
  arm: {
    value: null,
  },
  relief: {
    value: null,
  },
}

export function finishSurface(base, arm, normal) {
  for (let [slot, tex] of [
    [maps.steel, base],
    [maps.arm, arm],
    [maps.relief, normal],
  ]) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 4
    slot.value = tex
  }
}

hardware.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, maps)
  s.vertexShader =
    'attribute vec4 finish;varying vec4 coat;varying vec3 pos;varying vec3 face;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ncoat=finish;pos=position;face=normal;',
    )
  s.fragmentShader =
    'varying vec4 coat;varying vec3 pos;varying vec3 face;\n uniform sampler2D steel,arm,relief;\n ' +
    s.fragmentShader
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n vec3 N0=abs(normalize(face));\n vec2 uvSteel=(N0.y>max(N0.x,N0.z)?pos.xz:N0.x>N0.z?pos.zy:pos.xy)*.31;\n vec3 packedMaps=texture2D(arm,uvSteel).rgb;\n vec3 baseSteel=texture2D(steel,uvSteel).rgb;\n vec3 fineSteel=texture2D(steel,uvSteel*3.8+vec2(.114,.07)).rgb;\n float grime=clamp(dot(baseSteel,vec3(1.74,2.04,1.16))*1.17+.59*fineSteel.g-.805,.2,1.44);\n float ridge=1.-max(N0.x,max(N0.y,N0.z));\n float wear=coat.z*clamp((ridge-.076)*4.4,0.,.78)*smoothstep(.19,.42,baseSteel.r);\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.39,.4),wear);\n float runoff=texture2D(steel,vec2(pos.x+pos.z*.68,pos.y*.056)*2.5).r;\n float oxidation=clamp((.42-runoff)*1.65,.0,.54)*coat.z;\n diffuseColor.rgb*=mix(1.,grime*mix(.52,1.,packedMaps.r),coat.z);\n // Recessed panel seams and varied batches of brushed titanium on large shells.\n float tileWear=step(.51,coat.z)*step(.24,coat.y)*smoothstep(5.,18.,length(pos));\n if(abs(coat.z-.136)<.0003){\n  vec2 tile=vec2(atan(pos.x,pos.z)*.42,pos.y)*54.;\n  tile.x+=mod(floor(tile.y),2.)*.5;\n  vec2 dist=abs(fract(tile)-.5);\n  float mortar=smoothstep(.404,.5,max(dist.x,dist.y));\n  float shade=fract(sin(dot(floor(tile),vec2(27.5,21.38)))*8591.);\n  diffuseColor.rgb*=.74+.4*shade+.67*mortar;\n }\n vec2 tiles=uvSteel*vec2(3.6,6.9);\n vec2 cellID=floor(tiles);\n float batch=fract(sin(dot(cellID,vec2(28.3,67.421)))*14387.);\n vec2 edgeDist=abs(fract(tiles)-.5);\n float width=max(fwidth(tiles.x),fwidth(tiles.y));\n float seam=1.-smoothstep(.0,max(.025,width),.5-max(edgeDist.x,edgeDist.y));\n diffuseColor.rgb*=mix(1.,(.72+batch*.33)*(1.-.57*seam),tileWear*(1.-smoothstep(.21,1.31,width)));\n diffuseColor.rgb*=1.-oxidation*vec3(.56,.68,.75)*(1.-N0.y);\n diffuseColor.rgb*=1.-coat.z*.18*(1.-smoothstep(.0,.48,pos.y));\n\n ',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '\n float roughnessFactor=clamp(coat.x+coat.z*((packedMaps.g-.55)*.42+(fineSteel.r-.32)*.42)-wear*.16,.064,.98);\n ',
      )
      .replace('#include <metalnessmap_fragment>', '\n float metalnessFactor=mix(coat.y,.94,wear);\n ')
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);\n vec2 st0=dFdx(uvSteel),st1=dFdy(uvSteel);\n vec3 a=cross(q1,normal),b=cross(normal,q0);\n vec3 tu=a*st0.x+b*st1.x,tv=a*st0.y+b*st1.y;\n vec2 detail=texture2D(relief,uvSteel).rg*2.-1.;\n float invLen=inversesqrt(max(1.e-12,max(dot(tu,tu),dot(tv,tv))));\n normal=normalize(normal+invLen*coat.z*.64*(tu*detail.x+tv*detail.y));\n ',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=coat.w*diffuseColor.rgb;\n if(coat.x<.12){\n  vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);\n  float grad=smoothstep(-.89,.09,refl.y);\n  totalEmissiveRadiance+=vec3(.029,.067,.098)*grad+vec3(.09,.149,.182)*exp(-7.*abs(refl.y+.46));\n  totalEmissiveRadiance*=.87+.13*sin(pos.x*7.+pos.y*2.);\n  totalEmissiveRadiance+=.075*smoothstep(.58,.61,fract((pos.x+pos.y*.61)*.58))*grad;\n }',
      )
}

const unit = new T.BoxGeometry(),
  cache = new Map(),
  ratio = new Map()

function cylinder(n, a = 1) {
  const key = n + '/' + a
  cache.has(key) || cache.set(key, new T.CylinderGeometry(a, 1, 1, n))
  return cache.get(key)
}

function bevel(x, y, z, r) {
  const key = [x, y, z, r].join()
  ratio.has(key) || ratio.set(key, new RoundedBoxGeometry(x, y, z, 1, Math.min(r, 0.45 * x, 0.45 * y, 0.45 * z)))
  return ratio.get(key)
}

const sphere = new T.SphereGeometry(1, 28, 16),
  up = new T.Vector3(0, 1, 0)

export function assembly(fn) {
  const positions = [],
    normals = [],
    colors = [],
    finishes = [],
    indices = []
  const pt = new T.Vector3(),
    nv = new T.Vector3(),
    scale = new T.Vector3(),
    offset = new T.Vector3(),
    quat = new T.Quaternion(),
    rot = new T.Euler(),
    col = new T.Color()
  function add(geo, mat, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const start = positions.length / 3,
      attr = geo.attributes,
      idx = geo.index
    rx instanceof T.Quaternion ? quat.copy(rx) : quat.setFromEuler(rot.set(rx, ry, rz, 'ZYX'))
    offset.set(x, y, z)
    scale.set(w, h, d)
    col.setHex(mat[0])
    for (let i = 0; i < attr.position.count; i++) {
      pt.fromBufferAttribute(attr.position, i).multiply(scale).applyQuaternion(quat).add(offset)
      nv.fromBufferAttribute(attr.normal, i).divide(scale).applyQuaternion(quat).normalize()
      positions.push(pt.x, pt.y, pt.z)
      normals.push(nv.x, nv.y, nv.z)
      colors.push(col.r, col.g, col.b)
      finishes.push(mat[1], mat[2], mat[3], mat[4] || 0)
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(start + idx.getX(i))
      }
    } else {
      for (let i = 0; i < attr.position.count; i++) {
        indices.push(start + i)
      }
    }
  }
  function cyl(m, x, y, z, r, h, axis = 'y', n = 16, top = 1) {
    add(cylinder(n, top), m, x, y, z, r, h, r, 'z' === axis ? pi / 2 : 0, 0, 'x' === axis ? -pi / 2 : 0)
  }
  fn({
    box: function box(...p) {
      add(unit, ...p)
    },
    hull: function hull(m, x, y, z, w, h, d, r = 0.04, ...rot) {
      add(bevel(w, h, d, r), m, x, y, z, 1, 1, 1, ...rot)
    },
    cyl,
    link: function link(m, p, q, r, d = 0, n = 8) {
      const a = new T.Vector3(...p),
        b = new T.Vector3(...q),
        v = b.clone().sub(a),
        size = v.length()
      if (size < 0.00001) {
        return
      }
      let c = a.lerp(b, 0.5),
        turn = new T.Quaternion().setFromUnitVectors(up, v.normalize())
      add(d ? unit : cylinder(n), m, c.x, c.y, c.z, r, size, d || r, turn)
    },
    ring: function ring(m, x, y, z, r, t, axis = 'y', n = 32) {
      let key = 'r' + [r, t, n]
      cache.has(key) || cache.set(key, new T.TorusGeometry(r, t, 6, n))
      add(cache.get(key), m, x, y, z, 1, 1, 1, 'y' === axis ? pi / 2 : 0, 'x' === axis ? pi / 2 : 0)
    },
    pipe: function pipe(m, r, points, segments = 10) {
      let p = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
      add(new T.TubeGeometry(p, segments, r, 6, !1), m, 0, 0, 0, 1, 1, 1)
    },
    prism: function prism(m, xy, z, depth, bev = 0.025) {
      const outline = new T.Shape(xy.map((a) => new T.Vector2(...a)))
      const g = new T.ExtrudeGeometry(outline, {
        depth: depth - 2 * bev,
        bevelEnabled: bev > 0,
        bevelSize: bev,
        bevelThickness: bev,
        bevelSegments: 2,
      })
      add(g, m, 0, 0, z - depth / 2 + bev, 1, 1, 1)
    },
    oval: function oval(...args) {
      add(sphere, ...args)
    },
    studs: function studs(x, y, z, r0, n, rad = 0.038, axis = 'z', m = alloy) {
      for (let i = 0; i < n; i++) {
        let u = Math.cos((i * pi * 2) / n) * r0,
          v = Math.sin((i * pi * 2) / n) * r0
        cyl(
          m,
          x + ('x' === axis ? 0 : u),
          y + ('y' === axis ? 0 : v),
          z + ('z' === axis ? 0 : 'y' === axis ? v : u),
          rad,
          1.22 * rad,
          axis,
          6,
        )
      }
    },
    arc: function arc(m, r, y, width, height, span, start = 0, steps = 6) {
      const shape = new T.Shape(),
        a = pi / 2 - start - span / 2,
        b = a + span
      shape.absarc(0, 0, r + width / 2, a, b, !1)
      shape.absarc(0, 0, r - width / 2, b, a, !0)
      shape.closePath()
      const g = new T.ExtrudeGeometry(shape, {
        depth: height,
        curveSegments: steps,
        bevelEnabled: !1,
      })
      add(g, m, 0, y + height / 2, 0, 1, 1, 1, pi / 2)
    },
    turn: function turn(m, x, y, z, points, n = 56, start = 0, span = 2 * pi) {
      const g = new T.LatheGeometry(
        points.map(([r, h]) => new T.Vector2(r, h)),
        n,
        start,
        span,
      )
      add(g, m, x, y, z, 1, 1, 1)
    },
  })
  const geo = new T.BufferGeometry()
  for (let [name, ar, n] of [
    ['position', positions, 3],
    ['normal', normals, 3],
    ['color', colors, 3],
    ['finish', finishes, 4],
  ]) {
    geo.setAttribute(name, new T.Float32BufferAttribute(ar, n))
  }
  geo.setIndex(indices)
  geo.computeBoundingSphere()
  let mesh = new T.Mesh(geo, hardware)
  mesh.castShadow = mesh.receiveShadow = !0
  let out = new T.Group()
  out.add(mesh)
  return out
}
