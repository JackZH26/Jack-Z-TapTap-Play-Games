import * as T from '../vendor/three.module.min.js'

import { actionPose } from './action-poses.js'

import { Footwork } from './footwork.js'

import { celSkin } from './cel-material.js'

import { side, clamp } from './match.js'

let loader = null

const gltfLoader = () => (loader ??= import('../vendor/GLTFLoader.js').then((m) => new m.GLTFLoader()))

let starterBuf = null

const compiled = new Set()

function loadStarterGlb(base) {
  starterBuf ||
    (starterBuf = fetch(base + 'athlete-2.glb').then((r) => {
      if (!r.ok) {
        throw Error('athlete-2')
      }
      return r.arrayBuffer()
    }))
  return starterBuf
}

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
    gltfLoader().catch(() => {})
    const buf = await loadStarterGlb(base)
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
    const gltf = await (await gltfLoader()).parseAsync(buf.slice(0), base)
    if (this.disposed) {
      disposeTree(gltf.scene)
      return
    }
    const prev = this.model
    const model = gltf.scene
    model.updateMatrixWorld(!0)
    const box = new T.Box3()
    model.traverse((o) => {
      if (o.isMesh) {
        o.geometry.computeBoundingBox()
        box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
      }
    })
    const size = box.getSize(new T.Vector3())
    const scale = heights[id] / size.y
    model.scale.multiplyScalar(scale)
    model.position.y -= box.min.y * scale
    model.visible = !1
    this.root.scale.setScalar(1)
    this.root.add(model)
    this.root.updateMatrixWorld(!0)
    const bones = {},
      skins = []
    model.traverse((o) => {
      o.isBone && (bones[o.name.replace(/^mixamorig[:_]?/i, '')] = o)
      if (o.isMesh) {
        o.castShadow = !0
        o.receiveShadow = !1
        o.frustumCulled = !1
        o.isSkinnedMesh && skins.push(o)
      }
    })
    const visibilityPasses = skins.map((mesh) => celSkin(mesh, id, this.legacy))
    await this.warmUp(model)
    if (!this.disposed) {
      this.root.scale.setScalar(1)
      this.root.updateMatrixWorld(!0)
      this.bones = bones
      this.limbs = {}
      this.soleBind = {}
      this.visibilityPasses = visibilityPasses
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
      model.visible = !0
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
  }
  async warmUp(model) {
    if (!this.warm) {
      return
    }
    const meshes = []
    model.traverse((o) => {
      o.isMesh && meshes.push(o)
    })
    for (const mesh of meshes) {
      const material = mesh.material,
        key = material.type + JSON.stringify(material.defines || {}) + material.side
      if (!compiled.has(key)) {
        compiled.add(key)
        await new Promise((resolve) => requestAnimationFrame(resolve))
        if (this.disposed) {
          return
        }
        this.warm(mesh)
      }
    }
    await new Promise((resolve) => requestAnimationFrame(resolve))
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
    const p = s.players[this.id],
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
      ? 1 - Math.exp(-frame * ('throw' === p.pose || 'pass' === p.pose || 'catch' === p.pose ? 47 : 26))
      : 1
    const yaw = pose.held
      ? clamp((p.shoulder - p.x) / 12, -0.49, 0.49)
      : clamp(((s.ball.x ?? 0) - p.x) / 18, -0.31, 0.31)
    const homeYaw = view > 0 ? Math.PI : 0
    if ('pass' === s.ball.kind && s.ball.from === p.id) {
      const mate = s.players[s.ball.to]
      const turn = Math.atan2(mate.x - p.x, mate.z - p.z) - homeYaw
      this.passYaw = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -1.38, 1.38)
    }
    const passTurn = 'pass' === p.pose ? (this.passYaw ?? 0) * clamp(1 - (s.t - p.poseAt - 0.17) / 0.25, 0, 1) : 0
    const desired = homeYaw - view * yaw + (pose.held ? 0.24 : 0) + 0.3 * pose.twist + passTurn + 0.92 * breath
    this.root.rotation.y += this.posed
      ? (desired - this.root.rotation.y) * (1 - Math.exp(16 * -frame))
      : desired - this.root.rotation.y
    this.root.scale.setScalar(scale)
    this.root.position.set(
      p.x,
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
    this.feet.update(this, p, frame, pose)
    this.posed = !0
    if (this.charm && this.bones.Hips) {
      this.bones.Hips.getWorldPosition(v)
      this.root.worldToLocal(v)
      this.charm.position.set(
        v.x - 0.216 - 0.127 * Math.sin(this.charmAngle),
        v.y - 0.135 * Math.cos(this.charmAngle),
        v.z - 0.147,
      )
      const target = 0.12 + 2 * breath + 0.32 * stride + 0.55 * pose.dash * p.dashDir + 0.16 * pose.twist
      const sub = Math.ceil(frame / 0.016)
      for (let i = 0; i < sub; i++) {
        const h = frame / sub
        this.charmSpeed += (128 * (target - this.charmAngle) - 15 * this.charmSpeed) * h
        this.charmAngle += this.charmSpeed * h
      }
      this.charm.rotation.z = -this.charmAngle
      this.charm.rotation.y = -0.4 * pose.twist - 0.24 * stride
    }
    const palm = this.bones.RightHand
    if (palm) {
      palm.getWorldPosition(this.hand)
      const fingers = this.bones.RightHandMiddle4
      fingers && this.hand.lerp(fingers.getWorldPosition(v), 0.52)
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
