import * as T from 'three'

// Reflect the actual view vector, including changes in pitch made by an entrance
// or execution. The reflected world is projected back onto the floor in the
// shader. Neither weapon trails nor the hero require a duplicate skeleton.
const look = new T.Vector3(),
  hidden = []
function mask(item) {
  if (!item?.visible) return
  item.visible = false
  hidden.push(item)
}
export function wetSurface(stage, view, c, now) {
  const u = view.uniforms,
    gl = stage.driver,
    target = stage.mirror,
    rc = stage.refCamera
  const q = stage.q,
    moving = q >= 2,
    forge = view.r.id === 16
  u.uMirror.value = q > 0 && (u.uDamp.value > 0.27 || (forge && moving)) ? 1 : 0
  if (!u.uMirror.value) return
  const interval = q === 1 ? 145 : q === 2 ? (stage.touch ? 58 : 31) : 15
  if (now - stage.mirrorAt > interval) {
    const plane = view.water?.mesh?.visible ? 0.032 : 0
    const previous = gl.getRenderTarget(),
      shadow = view.sun.shadow,
      update = shadow.needsUpdate
    // The surface of each pool is at the undisturbed water level.
    rc.copy(c)
    rc.position.y = plane * 2 - c.position.y
    const direction = c.getWorldDirection(look)
    direction.y *= -1
    rc.up.set(c.up.x, -c.up.y, c.up.z)
    rc.lookAt(direction.add(rc.position))
    rc.updateMatrixWorld()
    const cast = stage.activeCast,
      fx = stage.fx,
      chain = fx?.thresher
    try {
      u.uPass.value = -1
      u.uSpec.value = null
      u.uMirror.value = 0
      // The shadow map belongs to the complete view. A stripped-down reflection
      // must never satisfy a pending shadow update on behalf of the main pass.
      shadow.needsUpdate = false
      mask(view.ground)
      mask(view.water?.mesh)
      if (!moving) mask(stage.actors)
      else if (cast)
        for (const a of cast.rows.values()) {
          mask(a.shade)
          mask(a.ghost)
        }
      // Telegraphed footprints are flat on the surface. Reflect only the
      // physical weapon and its fire, never a second copy of a danger mark.
      if (chain && moving) {
        for (const o of fx.group.children)
          if (o !== chain.mesh && o !== chain.head && o !== chain.fire) mask(o)
      } else mask(fx?.group)
      gl.setRenderTarget(target)
      gl.render(view.scene, rc)
      u.uView.value.multiplyMatrices(rc.projectionMatrix, rc.matrixWorldInverse)
      stage.mirrorAt = now
    } finally {
      shadow.needsUpdate = update
      for (const item of hidden) item.visible = true
      hidden.length = 0
      gl.setRenderTarget(previous)
      u.uPass.value = 0
      u.uMirror.value = 1
    }
  }
  u.uSpec.value = target.texture
}
