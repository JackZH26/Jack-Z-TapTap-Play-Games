import { tex, models, sky } from '../assets.js'

// The renderer replaces its WebGL caches on restore. Detach their dispose
// handlers while the old context is still lost. Keep all CPU-side meshes,
// images, poses and clocks so that the next render uploads them in place.
export function retireContext(stage, exhibit) {
  const released = new Set()
  const release = (obj) => {
    if (!obj || released.has(obj)) return
    released.add(obj)
    obj.dispatchEvent({ type: 'dispose' })
  }
  const texture = (t) => {
    if (t?.isTexture && !t.isRenderTargetTexture) release(t)
  }
  const material = (m) => {
    if (!m || released.has(m)) return
    if (Array.isArray(m)) {
      m.forEach(material)
      return
    }
    for (const t of Object.values(m)) texture(t)
    if (m.uniforms) for (const slot of Object.values(m.uniforms)) texture(slot.value)
    release(m)
  }
  const scan = (node) => {
    if (!node?.traverse) return
    node.traverse((o) => {
      if (o.isInstancedMesh || o.isBatchedMesh) release(o)
      release(o.geometry)
      texture(o.skeleton?.boneTexture)
      material(o.material)
      material(o.customDepthMaterial)
      material(o.customDistanceMaterial)
      material(o.overrideMaterial)
      const shadow = o.shadow
      if (shadow) {
        release(shadow.map)
        release(shadow.mapPass)
        shadow.needsUpdate = true
      }
    })
  }
  const f = stage.finish
  for (const target of [stage.mirror, f.solid, f.shroud, ...(f.streaks || []), f.silver?.tile])
    release(target)
  for (const m of [f.light, f.soft, f.mist, f.compose]) material(m)
  scan(f.scene)
  scan(f.silver?.cover)
  scan(exhibit?.scene)
  const views = new Set([...stage.cache.values(), stage.current])
  for (const view of views) {
    if (!view) continue
    view.shadowAt = -5000
    for (const gate of view.portals) {
      release(gate.rt)
      gate.time = -1e6
      gate.ready = 0
    }
    const data = view.mat.userData
    texture(data.field)
    texture(data.transmission)
    texture(data.contact?.map)
    for (const u of Object.values(view.uniforms)) texture(u.value)
    scan(view.scene)
  }
  texture(sky)
  Object.values(tex).forEach(texture)
  for (const model of Object.values(models)) scan(model?.root)
  stage.mirrorAt = -5000
  stage.activeCast?.dropPrimer?.()
  stage.warmed.clear()
}
