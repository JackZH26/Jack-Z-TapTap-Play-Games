import { AnimationClip, Quaternion, QuaternionKeyframeTrack } from 'three'

// A shared bone name does not imply shared bind axes. The shroud and the
// hollow sun have nearly half-turn differences from the pilgrim at rest.
// Blend each walk back to its own neutral skeleton. The resting arms use the
// midpoint of opposing steps to keep a natural elbow bend before grip IK.
const neutralByRig = new WeakMap()
export function restClip(data) {
  let clip = neutralByRig.get(data)
  if (clip) return clip
  const tracks = []
  data.root.traverse((bone) => {
    if (!bone.isBone) return
    const key = bone.name + '.quaternion'
    const q = bone.quaternion.clone()
    if (/Arm|Hand/.test(bone.name)) {
      const walk = data.clip.tracks.find((t) => t.name === key)
      if (walk) {
        const k = walk.createInterpolant()
        q.fromArray(k.evaluate(0)).slerp(
          new Quaternion().fromArray(k.evaluate(data.clip.duration * 0.5)),
          0.5,
        )
      }
    }
    tracks.push(new QuaternionKeyframeTrack(key, [0], q.normalize().toArray()))
  })
  clip = new AnimationClip('rest', 4, tracks)
  neutralByRig.set(data, clip)
  return clip
}

// Work in local bind space. Roll and nod consume part of the same angular
// budget as yaw. Ease the last few degrees instead of using a hard stop.
export function jointLimit(bone, degrees) {
  const bind = bone.quaternion.clone(),
    max = (degrees * Math.PI) / 180,
    start = max * 0.73
  return () => {
    const q = bone.quaternion,
      turn = q.angleTo(bind)
    if (turn > start) {
      const span = max - start,
        reach = start + span * Math.tanh((turn - start) / span)
      q.slerp(bind, 1 - reach / turn).normalize()
    }
  }
}

// Capture the skull frame while still in the model's own bind pose.
// Face markers are not guaranteed to exist or point along the same axis.
export function headMount(skull, mask, up = 0, forward = 0) {
  const pivot = skull.getWorldQuaternion(new Quaternion()).invert()
  const inv = new Quaternion()
  mask.userData.skull = true
  return (root) => {
    const q = mask.quaternion
    skull.getWorldQuaternion(q).premultiply(root.getWorldQuaternion(inv).invert()).multiply(pivot).normalize()
    if (up) mask.translateY(up)
    if (forward) mask.translateZ(forward)
  }
}
