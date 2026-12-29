import * as T from 'three'
import { v } from './geometry.js'
import { clamp } from '../game/dungeon.js'

const meshPoint = v(),
  base = v(),
  tip = v(),
  palm = v(),
  delta = v(),
  inverse = new T.Matrix4(),
  modelToRoot = new T.Matrix4()
const probes = new WeakMap()
const probesInRest = (skin) => {
  const geometry = skin.geometry
  if (probes.has(geometry)) return probes.get(geometry)
  const cells = new Map(),
    position = geometry.attributes.position
  const offset = new Float32Array(4 * position.count)
  const index = geometry.attributes.skinIndex,
    weight = geometry.attributes.skinWeight
  const bones = skin.skeleton.bones
  const hands = []
  skin.updateWorldMatrix(true, true)
  inverse.copy(skin.matrixWorld).invert()
  for (const side of ['Left', 'Right']) {
    const id = bones.findIndex((b) => b.name === 'mixamorig' + side + 'Hand')
    const tail = bones.find((b) => b.name === 'mixamorig' + side + 'HandMiddle4')
    if (id < 0 || !tail) continue
    bones[id].getWorldPosition(base).applyMatrix4(inverse)
    tail.getWorldPosition(tip).applyMatrix4(inverse)
    const axis = tip.clone().sub(base)
    hands.push({ id, axis, l2: axis.lengthSq(), origin: base.clone(), left: side === 'Left' })
  }
  geometry.computeBoundingBox()
  const box = geometry.boundingBox,
    extent = box.max.y - box.min.y
  for (let j = 0; j < position.count; j++) {
    meshPoint.fromBufferAttribute(position, j)
    const { x, y, z } = meshPoint
    // Retain only the low point in each small patch of the two soles.
    if (y < box.min.y + extent * 0.078) {
      const key = Math.floor((x * 18) / extent) * 256 + Math.floor((z * 22) / extent)
      if (!cells.has(key) || cells.get(key).y > y) cells.set(key, { j, y })
    }
    if (!index) continue
    for (const h of hands) {
      let influence = 0
      for (let k = 0; k < 4; k++)
        if (index.getComponent(j, k) === h.id) influence += weight.getComponent(j, k)
      if (influence < 0.1 || h.l2 < 1e-6) continue
      delta.subVectors(meshPoint, h.origin)
      const u = delta.dot(h.axis) / h.l2
      if (u < 0.24 || u > 1.64 || delta.lengthSq() > h.l2 * 2.62) continue
      // The rig ends at the wrist. Fold the fingers into a fist before skinning.
      // The off hand can return to its authored open shape as soon as the polearm is put away.
      const a = clamp((u - 0.24) / 0.78, 0, 1),
        f = 0.24 + 0.34 * Math.sin(a * 2.45)
      palm.copy(delta).addScaledVector(h.axis, -u)
      if (palm.lengthSq() > h.l2 * 0.5) continue
      const amount = clamp(influence * 1.35, 0, 1)
      delta
        .copy(h.axis)
        .multiplyScalar(f - u)
        .addScaledVector(palm, -0.35 * a)
        .multiplyScalar(amount)
      delta.toArray(offset, j * 4)
      offset[j * 4 + 3] = h.left ? 1 : 0
    }
  }
  if (hands.length) geometry.setAttribute('fist', new T.BufferAttribute(offset, 4))
  const sample = [...cells.values()].map((k) => k.j)
  probes.set(geometry, sample)
  return sample
}
export function skinFit(skin) {
  if (!skin?.isSkinnedMesh) return null
  const sample = probesInRest(skin)
  if (!sample.length) return null
  let amount = null
  return (root, pivot, dt, moving, attack, solved = false) => {
    pivot.updateWorldMatrix(true, true)
    // SkinnedMesh updates bindMatrixInverse only in updateMatrixWorld, including
    // when the pose root was reset to measure a new step.
    skin.updateMatrixWorld(true)
    modelToRoot.copy(root.matrixWorld).invert().multiply(skin.matrixWorld)
    let low = Infinity
    for (const index of sample) {
      skin.getVertexPosition(index, meshPoint).applyMatrix4(modelToRoot)
      low = Math.min(low, meshPoint.y)
    }
    const correction = clamp(0.002 - low, -0.145, 0.12)
    // A through-running stride has a flight phase. Correct penetration, never pin both boots to the floor.
    if (solved) {
      pivot.position.y += Math.max(0, correction)
      return
    }
    const ease = 1 - Math.exp(-dt * (moving ? 11 : attack ? 34 : 22))
    amount = amount == null ? correction : amount + ease * (correction - amount)
    pivot.position.y += amount
  }
}
function closeHands(shader, grip) {
  shader.uniforms.holdSecond = grip
  shader.vertexShader =
    'attribute vec4 fist;uniform float holdSecond;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n transformed+=fist.xyz*mix(1.,holdSecond,fist.w);',
    )
}
export function fitGrip(obj, grip) {
  if (!obj.geometry.attributes.fist) return
  const mat = obj.material,
    compile = mat.onBeforeCompile,
    key = mat.customProgramCacheKey()
  mat.customProgramCacheKey = () => key + '-grip'
  mat.onBeforeCompile = (shader) => {
    compile(shader)
    closeHands(shader, grip)
  }
  const depth = (obj.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }))
  depth.customProgramCacheKey = () => key + '-grip-depth'
  depth.onBeforeCompile = (shader) => closeHands(shader, grip)
}
