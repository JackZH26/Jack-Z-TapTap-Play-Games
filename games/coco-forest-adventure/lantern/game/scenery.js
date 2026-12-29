import * as T from 'three'

// Three.js keys lighting programs by the number of lights, including lights
// that are nested in a hidden character. Keep the lighting layout stable when
// the camera cuts to the tent, a conversation or a restored trail lantern.
export function stableLighting(world, roots) {
  const pairs = []
  for (const root of roots)
    root.traverse((obj) => {
      if (!obj.isPointLight) return
      const silent = new T.PointLight(0, 0, 1)
      world.add(silent)
      pairs.push([root, silent])
    })
  return () => {
    for (const [root, silent] of pairs) silent.visible = !root.visible
  }
}

// Keep a single draw per scenery material. Cache spatial bins of indices once.
// Repack only when a bin enters or leaves the view or the shadow camera.
// The conservative margin covers sway, the snow shader and sub-cell camera motion.
export function tileForest(world, cam, key, shadow) {
  const batches = []
  const tileSize = 3.5
  for (const name of ['Island meadow', 'Boughs and roots', 'Ferns and wildflowers']) {
    world.getObjectByName(name).traverse((m) => {
      if (!m.isMesh || !m.geometry.index || m.geometry.index.count <= 35000) return
      const g = m.geometry,
        idx = g.index.array,
        pos = g.attributes.position
      const count = Math.min(idx.length, g.drawRange.count),
        bins = new Map()
      const p = new T.Vector3()
      for (let i = 0; i < count; i += 3) {
        const a = idx[i],
          b = idx[i + 1],
          c = idx[i + 2]
        const cell = Math.floor(pos.getX(a) / tileSize) + 128 * Math.floor(pos.getZ(a) / tileSize)
        let bin = bins.get(cell)
        if (!bin) {
          bin = { box: new T.Box3(), indices: [] }
          bins.set(cell, bin)
        }
        bin.indices.push(a, b, c)
        bin.box.expandByPoint(p.fromBufferAttribute(pos, a))
        bin.box.expandByPoint(p.fromBufferAttribute(pos, b))
        bin.box.expandByPoint(p.fromBufferAttribute(pos, c))
      }
      m.updateWorldMatrix(true, false)
      const cells = Array.from(bins.values())
      for (const cell of cells) {
        cell.indices = new idx.constructor(cell.indices)
        cell.box.applyMatrix4(m.matrixWorld).expandByScalar(0.91)
      }
      // Preserve full bounds for Three's own culling, including at tile boundaries.
      g.computeBoundingSphere()
      g.index.setUsage(T.DynamicDrawUsage)
      batches.push({ g, cells, cast: m.castShadow && shadow })
    })
  }
  const coverage = shadow ? key.shadow.clone() : null
  const view = new T.Frustum(),
    matrix = new T.Matrix4(),
    last = new T.Vector3(Infinity, 0, 0)
  const orientation = new T.Quaternion()
  let fov = 0,
    aspect = 0
  return () => {
    if (
      cam.position.distanceToSquared(last) < 0.12 &&
      orientation.angleTo(cam.quaternion) < 0.012 &&
      fov === cam.fov &&
      aspect === cam.aspect
    )
      return
    last.copy(cam.position)
    orientation.copy(cam.quaternion)
    fov = cam.fov
    aspect = cam.aspect
    view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    if (shadow) {
      key.updateWorldMatrix(true, false)
      key.target.updateWorldMatrix(true, false)
      coverage.updateMatrices(key)
    }
    for (const { g, cells, cast } of batches) {
      let changed = false
      for (const cell of cells) {
        const visible =
          view.intersectsBox(cell.box) || (cast && coverage.getFrustum().intersectsBox(cell.box))
        if (visible !== cell.visible) {
          cell.visible = visible
          changed = true
        }
      }
      if (!changed) continue
      let count = 0
      for (const cell of cells)
        if (cell.visible) {
          g.index.array.set(cell.indices, count)
          count += cell.indices.length
        }
      g.setDrawRange(0, count)
      g.index.clearUpdateRanges()
      if (count) g.index.addUpdateRange(0, count)
      g.index.needsUpdate = true
    }
  }
}
