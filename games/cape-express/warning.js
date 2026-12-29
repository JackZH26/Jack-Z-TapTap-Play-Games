let icon

export function warningIcon() {
  if (icon) {
    return icon
  }
  icon = document.createElement('canvas')
  icon.width = icon.height = 192
  const ctx = icon.getContext('2d')
  ctx.scale(2, 2)
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(7, 12)
  ctx.lineTo(89, 12)
  ctx.lineTo(48, 84)
  ctx.closePath()
  ctx.strokeStyle = 'rgba(58, 29, 17, .77)'
  ctx.lineWidth = 12
  ctx.stroke()
  ctx.strokeStyle = '#ffbf43'
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(48, 29)
  ctx.lineTo(48, 41)
  ctx.moveTo(48, 56)
  ctx.lineTo(48, 56.1)
  ctx.strokeStyle = 'rgba(255, 247, 215, .94)'
  ctx.lineWidth = 14
  ctx.stroke()
  ctx.lineWidth = 10
  ctx.globalCompositeOperation = 'destination-out'
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeStyle = 'rgba(255, 47, 35, .82)'
  ctx.stroke()
  return icon
}

export function warningSize(height) {
  return Math.max(19, Math.min(46, 0.044 * height))
}

export function warningSprite(T, camera, cab, roof) {
  const map = new T.CanvasTexture(warningIcon())
  map.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map,
      transparent: !0,
      depthWrite: !1,
      depthTest: !1,
      fog: !1,
      toneMapped: !1,
      sizeAttenuation: !1,
    }),
  )
  camera.layers.enable(1)
  sprite.layers.set(1)
  sprite.center.y = -0.1
  sprite.renderOrder = 10
  sprite.update = (warning) => {
    sprite.visible = warning
    if (!warning) {
      return
    }
    sprite.position.copy(roof).multiply(cab.scale).applyQuaternion(cab.quaternion).add(cab.position)
    const height = Math.max(1, innerHeight)
    sprite.scale.setScalar((2 * warningSize(height)) / (height * camera.projectionMatrix.elements[5]))
  }
  return sprite
}
