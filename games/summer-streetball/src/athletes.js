import * as T from '../vendor/three.module.min.js'

import { GLTFLoader } from '../vendor/GLTFLoader.js'

import { actionPose } from './action-poses.js'

import { Footwork } from './footwork.js'

import { celSkin } from './cel-material.js'

import { side, clamp } from './match.js'

const loader = new GLTFLoader()

async function loadStarterGlb(base, id) {
  const response = await fetch(base + 'athlete-' + id + '.glb')
  if (!response.ok) {
    throw Error('athlete-' + id)
  }
  return response.arrayBuffer()
}

'undefined' === typeof document &&
  loader.register((parser) => ({
    name: 'AthleteWorkerTextures',
    beforeRoot() {
      parser.textureLoader.isImageBitmapLoader ||
        (parser.textureLoader = new T.ImageBitmapLoader(parser.options.manager))
    },
  }))

const heights = [1.73, 1.82, 1.7, 1.61, 1.85, 1.79]

const connections = [
  ['Arm', 'ForeArm'],
  ['ForeArm', 'Hand'],
  ['UpLeg', 'Leg'],
  ['Leg', 'Foot'],
]

const v = new T.Vector3(),
  direction = new T.Vector3(),
  q = new T.Quaternion(),
  parentQ = new T.Quaternion(),
  turn = new T.Quaternion()

const toeQ = new T.Quaternion(),
  euler = new T.Euler()

function catCharm() {
  const charm = new T.Group(),
    dark = new T.MeshLambertMaterial({
      color: 0x242638,
    })
  const body = new T.Mesh(new T.SphereGeometry(0.078, 16, 12), dark)
  body.scale.set(1, 0.94, 0.57)
  charm.add(body)
  for (const k of [-1, 1]) {
    const ear = new T.Mesh(new T.ConeGeometry(0.034, 0.066, 3), dark)
    ear.rotation.z = 0.23 * -k
    ear.position.set(0.047 * k, 0.051, 0)
    charm.add(ear)
    const eye = new T.Mesh(
      new T.SphereGeometry(0.013, 7, 5),
      new T.MeshBasicMaterial({
        color: 0xffcf64,
      }),
    )
    eye.position.set(0.026 * k, 0.007, -0.044)
    charm.add(eye)
  }
  const cord = new T.Mesh(
    new T.CylinderGeometry(0.007, 0.007, 0.09, 5),
    new T.MeshLambertMaterial({
      color: 0xa44261,
    }),
  )
  cord.position.y = 0.105
  charm.add(cord)
  const bell = new T.Mesh(
    new T.SphereGeometry(0.02, 8, 6),
    new T.MeshBasicMaterial({
      color: 0xffca2c,
    }),
  )
  bell.position.set(0, -0.078, -0.022)
  charm.add(bell)
  const ribbon = new T.Mesh(
    new T.TorusGeometry(0.046, 0.009, 5, 12),
    new T.MeshBasicMaterial({
      color: 0xff4861,
    }),
  )
  ribbon.rotation.x = Math.PI / 2
  ribbon.position.y = -0.056
  charm.add(ribbon)
  return charm
}

export class Athlete {
  constructor(scene, id, texture, legacy = !1) {
    this.legacy = legacy
    this.id = id
    this.root = new T.Group()
    scene.add(this.root)
    this.card = new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        transparent: !0,
        depthWrite: !1,
      }),
    )
    this.card.center.set(0.5, 0)
    this.card.scale.set(1.13, heights[id], 1)
    this.root.add(this.card)
    this.movement = 0
    this.hand = new T.Vector3()
    this.arms = new Float32Array(12)
    this.charmSpeed = 0
    this.charmAngle = 0
    this.root.rotation.y = side(id) > 0 ? Math.PI : 0
  }
  async load(base) {
    const buf = await loadStarterGlb(base, this.id)
    await this.installBuffer(buf, base)
  }
  async upgradeFromBuffer(buf, base) {
    if (!this.disposed && !this.upgraded) {
      await this.installBuffer(buf, base)
      this.upgraded = !this.disposed
    }
  }
  async installBuffer(buf, base) {
    const id = this.id
    const gltf = await loader.parseAsync(buf.slice(0), base)
    if (this.disposed) {
      disposeTree(gltf.scene)
      return
    }
    const prev = this.model
    const model = gltf.scene
    model.updateMatrixWorld(!0)
    const box = new T.Box3()
    const skins = []
    model.traverse((o) => {
      if (o.isMesh) {
        o.isSkinnedMesh && skins.push(o)
        o.geometry.computeBoundingBox()
        box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
      }
    })
    if (!skins.length || skins.some((mesh) => !mesh.material.map?.image?.width)) {
      disposeTree(model)
      throw Error('Missing athlete texture: ' + id)
    }
    const size = box.getSize(new T.Vector3())
    const scale = heights[id] / size.y
    model.scale.multiplyScalar(scale)
    model.position.y -= box.min.y * scale
    this.root.scale.setScalar(1)
    this.root.add(model)
    this.root.updateMatrixWorld(!0)
    this.bones = {}
    this.limbs = {}
    this.soleBind = {}
    model.traverse((o) => {
      o.isBone && (this.bones[o.name.replace(/^mixamorig[:_]?/i, '')] = o)
      if (o.isMesh) {
        o.castShadow = !0
        o.receiveShadow = !1
        o.frustumCulled = !1
      }
    })
    this.visibilityPasses = skins.map((mesh) => celSkin(mesh, id, this.legacy))
    for (const prefix of ['Left', 'Right']) {
      const foot = this.bones[prefix + 'Foot']
      foot &&
        (this.soleBind[prefix] = this.root.quaternion.clone().invert().multiply(foot.getWorldQuaternion(toeQ)))
    }
    this.feet = new Footwork(this)
    for (const b of Object.values(this.bones)) {
      b.userData.rest = b.quaternion.clone()
    }
    for (const prefix of ['Left', 'Right']) {
      for (const [a, b] of connections) {
        const bone = this.bones[prefix + a],
          child = this.bones[prefix + b]
        bone &&
          child &&
          (this.limbs[prefix + a] = {
            bone,
            axis: child.position.clone().normalize(),
          })
      }
    }
    if (prev) {
      this.root.remove(prev)
      disposeTree(prev)
    }
    this.model = model
    this.card.visible = !1
    if (this.local) {
      for (const set of this.visibilityPasses) {
        set(!0)
      }
    }
    if (0 === id && !this.charm) {
      this.charm = catCharm()
      this.root.add(this.charm)
    }
  }
  setLocal(local) {
    if (this.visibilityPasses && this.local !== local) {
      this.local = local
      for (const set of this.visibilityPasses) {
        set(local)
      }
    }
  }
  point(name, x, y, z, weight = this.blend) {
    const joint = this.limbs[name]
    if (!joint) {
      return
    }
    const bone = joint.bone
    bone.parent.getWorldQuaternion(parentQ)
    q.copy(parentQ).multiply(bone.userData.rest)
    v.copy(joint.axis).applyQuaternion(q)
    direction.set(x, y, z).normalize().applyQuaternion(this.root.quaternion)
    turn.setFromUnitVectors(v, direction).multiply(q)
    bone.quaternion.slerp(parentQ.invert().multiply(turn), weight)
  }
  spine(name, x, y, z) {
    const b = this.bones[name]
    b && b.quaternion.copy(b.userData.rest).multiply(q.setFromEuler(euler.set(x, y, z)))
  }
  update(s, dt, scale = 1) {
    const source = s.players[this.id]
    const p =
        'cheer' === s.phase
          ? {
              ...source,
              jump: source.jump * clamp(1 - (s.length - s.left) / 0.24, 0, 1),
              move: s.length - s.left > 0.24 ? 'idle' : source.move,
              guard: !1,
              vx: 0,
              vz: 0,
            }
          : source,
      view = side(p.id),
      frame = Math.max(0.001, Math.min(0.1, dt))
    const travelled = this.feet ? Math.hypot(p.x - this.feet.x, p.z - this.feet.z) : 0
    const speed = Number.isFinite(travelled) && travelled < 1.3 ? travelled / frame : 0
    const run = clamp(Math.max(Math.abs(p.vx), speed) / 4.15, 0, 1)
    this.movement += (run - this.movement) * (1 - Math.exp(15 * -frame))
    const cycle = (this.feet?.phase ?? 0) * Math.PI * 2
    const stride = Math.sin(cycle) * this.movement
    const pose = actionPose(s, p, stride, this.movement, this.arms)
    const breath = 0.016 * Math.sin(s.t * (3.3 + 0.12 * p.id) + p.id)
    this.blend = this.posed
      ? 1 - Math.exp(-frame * (p.wind || 'pass' === p.move || 'jump' === p.move ? 47 : 26))
      : 1
    const glance = Math.atan2(s.ball.x - p.x, s.ball.z - p.z) - p.yaw
    const yaw =
        'play' !== s.phase || s.ball.owner === p.id
          ? 0
          : clamp(Math.atan2(Math.sin(glance), Math.cos(glance)), -1.24, 1.24),
      celebrate = 'cheer' === s.phase && s.goal.id === p.id && s.length - s.left >= 0.24
    const desired = celebrate
      ? Math.PI / 2 - (s.goalZ ? -0.24 : 0.24) + 0.11 * Math.sin(7 * (s.length - s.left))
      : p.yaw
    const diff = desired - this.root.rotation.y
    this.root.rotation.y +=
      Math.atan2(Math.sin(diff), Math.cos(diff)) * (this.posed && !celebrate ? 1 - Math.exp(21 * -frame) : 1)
    this.root.scale.setScalar(scale)
    this.root.position.set(
      p.x,
      (celebrate ? 0 : p.jump) +
        scale * (breath - pose.drop - 0.042 * this.movement + 0.034 * Math.cos(2 * cycle) * this.movement),
      p.z,
    )
    if (!this.model) {
      this.hand.set(p.x + 0.3 * view * scale, 1.38 * scale, p.z - 0.15 * view * scale)
      return
    }
    const brace = pose.guard * (1 - this.movement) * Math.sin(3.06 * s.t + 1.74 * p.id)
    this.spine('Hips', 0.19 * pose.pitch, 0.26 * pose.twist - 0.103 * stride, 0.26 * pose.roll + 0.043 * brace)
    this.spine('Spine', 0.65 * pose.pitch, 0.5 * pose.twist + 0.154 * stride, 0.56 * pose.roll)
    this.spine('Spine2', 0.22 * pose.pitch, 0.29 * pose.twist, 0.22 * pose.roll)
    this.spine('Neck', 0.27 * -pose.pitch, 0.28 * -pose.twist, 0.35 * -pose.roll)
    this.spine(
      'Head',
      0.27 * -pose.pitch + breath,
      0.44 * -yaw - 0.36 * pose.twist,
      0.3 * -pose.roll - 0.052 * brace,
    )
    for (const [prefix, i] of [
      ['Left', 0],
      ['Right', 6],
    ]) {
      this.point(prefix + 'Arm', this.arms[i], this.arms[i + 1], this.arms[i + 2])
      this.point(prefix + 'ForeArm', this.arms[i + 3], this.arms[i + 4], this.arms[i + 5])
      const sign = 0 === i ? 1 : -1
      this.spine(
        prefix + 'Hand',
        -0.13 * pose.reach + 0.15 * pose.push,
        sign * (0.27 * pose.cradle - 0.22 * pose.reach),
        sign * (0.23 * pose.reach - 0.31 * pose.push) + (6 === i ? 0.45 * pose.finish : 0),
      )
    }
    if (p.jump > 0.025 && !celebrate) {
      this.feet.x = NaN
      for (const [leg, k] of [
        ['Left', 1],
        ['Right', -1],
      ]) {
        const lay = 'lay' === p.wind?.style || 'lay' === p.move || 'dunk' === p.move || 'dunk' === p.wind?.style
        this.point(leg + 'UpLeg', 0.19 * k, lay && 1 === k ? -0.15 : -0.84, k * (lay ? 0.81 : 0.27) + 0.21)
        this.point(leg + 'Leg', 0.11 * k, -1, -0.62)
      }
    } else {
      this.feet.update(this, p, frame, pose)
    }
    this.posed = !0
    if (this.charm && this.bones.Hips) {
      this.bones.Hips.getWorldPosition(v)
      this.root.worldToLocal(v)
      this.charm.position.set(
        v.x - 0.216 - 0.127 * Math.sin(this.charmAngle),
        v.y - 0.135 * Math.cos(this.charmAngle),
        v.z - 0.147,
      )
      const target = 0.12 + 2 * breath + 0.32 * stride + 0.55 * pose.dash * p.hand + 0.16 * pose.twist
      const sub = Math.ceil(frame / 0.016)
      for (let i = 0; i < sub; i++) {
        const h = frame / sub
        this.charmSpeed += (128 * (target - this.charmAngle) - 15 * this.charmSpeed) * h
        this.charmAngle += this.charmSpeed * h
      }
      this.charm.rotation.z = -this.charmAngle
      this.charm.rotation.y = -0.4 * pose.twist - 0.24 * stride
    }
    const hand = 1 === p.hand || p.wind ? 'Right' : 'Left',
      palm = this.bones[hand + 'Hand']
    if (palm) {
      palm.getWorldPosition(this.hand)
      if ('dash' === p.move && p.oldHand !== p.hand && !p.wind) {
        const oldPalm = this.bones[1 === p.hand ? 'LeftHand' : 'RightHand']
        oldPalm && this.hand.lerp(oldPalm.getWorldPosition(v), 1 - clamp((s.t - p.at) / 0.21, 0, 1))
      }
      const fingers = this.bones[hand + 'HandMiddle4']
      fingers && this.hand.lerp(fingers.getWorldPosition(v), 0.52)
      ;((p.wind && 'dunk' === p.wind.style) || 'fake' === p.move || p.guard) &&
        this.hand.lerp(this.bones.LeftHand.getWorldPosition(v), 0.5)
      this.hand.y += 0.024
      this.hand.z -= 0.016 * view
    }
  }
  dispose() {
    this.disposed = !0
    disposeTree(this.root)
    this.root.removeFromParent()
  }
}

export function disposeTree(object) {
  object.traverse((item) => {
    item.geometry?.dispose()
    item.customDepthMaterial?.dispose()
    for (const m of [].concat(item.material || [])) {
      m.map?.dispose()
      m.dispose()
    }
    item.skeleton?.dispose()
  })
}
