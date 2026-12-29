import * as T from 'three'

// Two-bone inverse kinematics in the avatar's shoulder frame. Keep the palm
// centred on the left edge of the same paper rectangle used for touch input.
export function grasp(peter) {
  const { arm, elbow, hand, curl } = peter.userData.grip
  const upper = elbow.position.clone().normalize(),
    lower = hand.position.clone().normalize()
  const shoulder = new T.Vector3(),
    dir = new T.Vector3(),
    goal = new T.Vector3(),
    bend = new T.Vector3()
  const q = new T.Quaternion(),
    parent = new T.Quaternion(),
    radial = new T.Vector3(),
    clip = new T.Vector3()
  const tip = peter.userData.leftTip
  function frameHand(camera, strength) {
    if (strength <= 0) return
    arm.getWorldPosition(shoulder)
    arm.parent.getWorldQuaternion(parent).invert()
    const bound = T.MathUtils.lerp(0.56, 0.86, T.MathUtils.smoothstep(camera.aspect, 0.6, 1.2))
    for (let i = 0; i < 2; i++) {
      tip.getWorldPosition(radial)
      clip.copy(radial).project(camera)
      if (clip.x <= bound) return
      clip.x -= strength * (clip.x - bound)
      dir.copy(radial).sub(shoulder).applyQuaternion(parent).normalize()
      goal.copy(clip).unproject(camera).sub(shoulder).applyQuaternion(parent).normalize()
      arm.quaternion.premultiply(q.setFromUnitVectors(dir, goal))
    }
  }
  return (camera, target, hold = 0, extension = 0.87, frame = 1) => {
    const release = Math.max(1 - hold, target?.release || 0)
    curl(0.37 * (1 - release) + (0.26 - 0.19 * extension) * release)
    if (target && hold > 0) {
      arm.getWorldPosition(shoulder)
      dir.set(target.x, target.y, 0.1).unproject(camera).sub(camera.position).normalize()
      const depth = goal.copy(shoulder).sub(camera.position).dot(dir)
      goal
        .copy(camera.position)
        .addScaledVector(
          dir,
          Math.max(
            0.65,
            depth - 0.23 + 0.095 * target.zoom * T.MathUtils.smoothstep(camera.aspect, 1.55, 2.05),
          ),
        )
      arm.parent.getWorldQuaternion(parent).invert()
      goal.sub(shoulder).applyQuaternion(parent)
      const scale = arm.getWorldScale(radial).x
      const A = elbow.position.length() * scale,
        B = (hand.position.length() + 0.065) * scale
      const dist = T.MathUtils.clamp(goal.length(), 0.16 * scale, A + B - 0.0001)
      dir.copy(goal).normalize()
      const h = (A * A - B * B + dist * dist) / (2 * dist)
      bend.set(-0.61, -1, 0.27).addScaledVector(dir, -bend.dot(dir)).normalize()
      bend.multiplyScalar(Math.sqrt(Math.max(0, A * A - h * h))).addScaledVector(dir, h)
      q.setFromUnitVectors(upper, radial.copy(bend).normalize())
      goal.copy(dir).multiplyScalar(dist).sub(bend).applyQuaternion(parent.copy(q).invert()).normalize()
      arm.quaternion.slerp(q, hold)
      elbow.quaternion.slerp(parent.setFromUnitVectors(lower, goal), hold)
      hand.rotation.x += hold * 0.88
    }
    frameHand(camera, frame * release)
  }
}
