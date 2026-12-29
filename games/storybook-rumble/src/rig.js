import { T } from './shapes.js'

export function bindRig(root, mat) {
  let surface = [],
    uv = [],
    points = [],
    normals = [],
    colors = [],
    indices = [],
    bone = [],
    weight = [],
    pieces = []
  root.updateMatrixWorld(!0)
  root.traverse((o) => {
    o.isMesh && pieces.push(o)
  })
  const bones = []
  for (let o of pieces) {
    let g = o.geometry,
      a = g.attributes.position,
      n = g.attributes.normal,
      c = g.attributes.color
    let m = o.matrixWorld.clone(),
      im = new T.Matrix3().getNormalMatrix(m),
      v = new T.Vector3()
    let start = points.length / 3,
      idx = bones.length
    let joint = new T.Bone()
    o.parent.add(joint)
    bones.push(joint)
    for (let j = 0; j < a.count; j++) {
      v.fromBufferAttribute(a, j).applyMatrix4(m)
      points.push(v.x, v.y, v.z)
      v.fromBufferAttribute(n, j).applyMatrix3(im).normalize()
      normals.push(v.x, v.y, v.z)
      mat.classify && surface.push(g.attributes.finishID.getX(j))
      mat.map && uv.push(g.attributes.uv.getX(j), g.attributes.uv.getY(j))
      colors.push(c.getX(j), c.getY(j), c.getZ(j))
      bone.push(idx, 0, 0, 0)
      weight.push(1, 0, 0, 0)
    }
    for (let i of g.index.array) {
      indices.push(start + i)
    }
    o.removeFromParent()
    g.dispose()
  }
  const geo = new T.BufferGeometry()
  for (let [k, a] of [
    ['position', points],
    ['normal', normals],
    ['color', colors],
  ]) {
    geo.setAttribute(k, new T.Float32BufferAttribute(a, 3))
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(bone, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4))
  surface.length && geo.setAttribute('finishID', new T.Uint8BufferAttribute(surface, 1))
  uv.length && geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  let mesh = new T.SkinnedMesh(geo, mat)
  mesh.castShadow = !0
  mesh.receiveShadow = !0
  mesh.frustumCulled = !1
  root.updateMatrixWorld(!0)
  let skeleton = new T.Skeleton(bones)
  mesh.bind(skeleton, new T.Matrix4())
  root.add(mesh)
  return mesh
}
