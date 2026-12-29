import * as T from 'three'
import { contour } from './contour'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin } from '@pixiv/three-vrm'

// The two entry points share a byte-identical VRM. Keep the source avatar
// uncompressed for DCC tools, and gzip the transport copy for offline + mobile.
export async function makePeter(url) {
  const data = await fetch(url)
  if (!data.ok) throw new Error('Peter ' + data.status)
  const bytes = new Uint8Array(await data.arrayBuffer())
  let source =
    bytes[0] === 31 && bytes[1] === 139
      ? await new Response(
          new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
        ).arrayBuffer()
      : bytes.buffer
  // Invert the lossless 12-byte transpose. The GLB header and every
  // attribute are restored before the standard VRM loader sees them.
  const packed = new Uint8Array(source)
  if (packed[0] !== 0x67 || packed[1] !== 0x6c) {
    const raw = new Uint8Array(packed.length)
    const stride = Math.floor(raw.length / 12)
    for (let k = 0; k < 12; k++) {
      for (let j = 0; j < stride; j++) raw[j * 12 + k] = packed[k * stride + j]
    }
    raw.set(packed.subarray(12 * stride), 12 * stride)
    source = raw.buffer
  }
  const loader = new GLTFLoader()
  loader.register((parser) => new VRMLoaderPlugin(parser, { autoUpdateHumanBones: false }))
  const vrm = (await loader.parseAsync(source, '')).userData.vrm
  const peter = new T.Group(),
    body = vrm.scene
  peter.add(body)
  body.rotation.y = Math.PI
  body.scale.setScalar(1.85 / 1.37)
  const bone = (name) => vrm.humanoid.getRawBoneNode(name)
  const face = vrm.expressionManager
  const wet = { value: 0 },
    now = { value: 0 }
  const cloth = new Set()
  body.traverse((obj) => {
    if (!obj.isMesh) return
    // Skinned bounds at rest don't describe the extended reach or a somersault.
    obj.frustumCulled = false
    const m = obj.material
    if (cloth.has(m)) return
    cloth.add(m)
    m.onBeforeCompile = (shader) => {
      shader.uniforms.wet = wet
      shader.uniforms.swimTime = now
      shader.fragmentShader =
        'uniform float wet,swimTime;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        vec2 p=vViewPosition.xy*14.;
        float wave=sin(p.x+1.2*sin(p.y+swimTime)+swimTime)+sin(1.54*p.y+.85*cos(p.x-swimTime));
        float lace=exp(-8.*abs(wave));
        outgoingLight*=mix(vec3(1.),vec3(.59,.85,.96),wet);
        outgoingLight+=mix(vec3(.62,.38,.08),vec3(.08,.68,.87),wet)*rim*.42;
        outgoingLight+=vec3(.12,.49,.56)*wet*lace*max(.0,normal.y+.28);
        #include <opaque_fragment>`,
        )
    }
  })
  peter.userData.contours = contour(body)
  const locks = ['Forelock', 'Tuft', 'Sweep', 'Curl'].map((n) => body.getObjectByName(n))
  const limbs = ['right', 'left'].map((side, i) => {
    const b = (k) => bone(side + k),
      sign = i ? 1 : -1
    const fingers = ['Index', 'Middle', 'Ring', 'Little'].map((k) =>
      ['Proximal', 'Intermediate', 'Distal'].map((j) => b(k + j)),
    )
    const thumb = b('ThumbProximal')
    return {
      sign,
      arm: b('UpperArm'),
      elbow: b('LowerArm'),
      hand: b('Hand'),
      hip: b('UpperLeg'),
      knee: b('LowerLeg'),
      ankle: b('Foot'),
      eye: b('Eye'),
      curl(f) {
        fingers.forEach((joints, j) =>
          joints.forEach((joint, k) => {
            joint.rotation.z = sign * (0.035 + f * (0.68 + 0.08 * j) * (k === 0 ? 0.73 : k === 1 ? 1 : 0.59))
            joint.rotation.y = sign * (k === 0 ? (0.08 - 0.046 * j) * (1 - f) : 0)
          }),
        )
        thumb.rotation.y = -sign * (0.15 + 0.42 * f)
      },
    }
  })
  peter.userData.leftTip = bone('leftIndexDistal')
  peter.userData.grip = limbs[1]
  const torso = new T.Object3D(),
    hood = new T.Object3D(),
    head = new T.Object3D()
  const arms = limbs.map(() => new T.Object3D())
  const legs = limbs.map(() => ({ hip: new T.Object3D(), knee: new T.Object3D(), ankle: new T.Object3D() }))
  const chest = bone('chest'),
    neck = bone('neck'),
    skull = bone('head'),
    spine = bone('spine'),
    rest = spine.position.y
  // Convert the stage (+Z) motion into the VRM 1.0 raw (-Z) rest space.
  function apply(node, pose) {
    const q = pose.quaternion
    node.quaternion.set(-q.x, q.y, -q.z, q.w)
  }
  const blink = (t) => {
    const phase = t % 5.71
    return Math.max(0, 1 - Math.abs(phase - 2.44) * 10.5, 1 - Math.abs(phase - 5.18) * 11.5)
  }
  function expression(name, weight = 1, lid = 0, gaze = 0, rise = 0) {
    face.resetValues()
    if (name !== 'neutral') face.setValue(name, weight)
    if (lid > 0 && name !== 'blink') face.setValue('blink', lid)
    face.update()
    for (const { eye } of limbs) eye.rotation.set(-rise * (1 - lid), gaze * (1 - lid), 0)
  }
  function pose(
    t,
    stop,
    look,
    celebrate,
    tall,
    reach,
    flight = 0,
    drive = 0,
    bank = 0,
    water = 0,
    plunge = 0,
    brake = 0,
    burst = 0,
    glide = 0,
    sweep = 0,
    windup = 0,
    salute = 0,
  ) {
    wet.value = water
    now.value = t
    const breathe = Math.sin(2.65 * t)
    spine.position.y = rest + 0.0028 * breathe
    torso.rotation.x = 0.016 * breathe - 0.039 * stop + 0.031 * celebrate
    torso.rotation.y = 0.035 * Math.sin(t * 1.47) + 0.1 * stop
    hood.rotation.y = look * 0.19
    hood.rotation.x = 0.036 * Math.sin(t * 1.1) - stop * 0.13
    head.rotation.y = 0.15 * look
    head.rotation.x = 0.04 + 0.036 * Math.cos(t * 1.5) - 0.165 * stop + 0.24 * celebrate - 0.06 * reach
    head.rotation.z = 0.06 + 0.034 * Math.sin(t * 1.1)
    arms[0].rotation.x = -0.07 + 0.04 * Math.sin(t * 2) - 0.23 * stop
    arms[1].rotation.x = -0.18 - 0.039 * breathe - 1.1 * stop + 0.81 * celebrate - 0.44 * reach
    arms[1].rotation.z = 0.07 + 0.3 * stop - 0.62 * tall * stop
    arms[1].rotation.y = -0.12 * tall * stop
    arms[0].rotation.z = -0.05 - 0.18 * stop
    // Arms lead the turn. Flex the trailing knee under the short trousers.
    const phase = t * 3.2,
      beat = Math.sin(phase)
    const blend = (a, b) => T.MathUtils.lerp(a, b, flight)
    torso.rotation.z = flight * bank * 0.24
    torso.rotation.x = blend(torso.rotation.x, 0.045 * beat)
    torso.rotation.y = blend(torso.rotation.y, -0.16 + 0.075 * Math.sin(t * 1.7))
    hood.rotation.x = blend(hood.rotation.x, -0.44 + 0.045 * beat)
    head.rotation.x = blend(head.rotation.x, -0.3 - 0.07 * drive)
    // A long two-arm reach through the surface, alternating strokes below it,
    // knees up during anticipation, then one arm forward for the launch.
    const stroke = water * glide * (0.5 + 0.5 * Math.cos(4.4 * t))
    const stream = Math.max(plunge, stroke)
    const swing = T.MathUtils.lerp(-0.24 + 0.32 * drive + 0.15 * beat, -2.78, stream)
    arms[0].rotation.x = blend(arms[0].rotation.x, swing + 0.45 * brake + 0.68 * burst)
    arms[0].rotation.z = blend(
      arms[0].rotation.z,
      -0.95 + 0.52 * drive - 0.21 * beat + 0.35 * stream - 0.5 * brake + 0.37 * bank,
    )
    arms[1].rotation.x = blend(
      arms[1].rotation.x,
      -2.03 - 0.71 * drive + 0.13 * beat + 1.12 * brake - 0.23 * burst + 0.72 * stroke,
    )
    arms[1].rotation.z = blend(
      arms[1].rotation.z,
      0.86 - 0.56 * drive + 0.52 * brake - 0.25 * plunge - 0.22 * bank,
    )
    // Tread water among the shoals. Then balance against the moving armature
    // with the other arm, braking into a knee-up landing on the platform.
    const strokePhase = 0.5 + 0.5 * Math.sin(3.1 * t)
    arms[0].rotation.x += sweep * (-0.79 - 1.57 * strokePhase) - 0.54 * windup + salute * 0.35
    arms[1].rotation.x += sweep * (0.83 * strokePhase + 0.21) - 0.23 * windup - 0.49 * salute
    arms[0].rotation.z -= sweep * 0.34 + windup * 0.7 + salute * 0.53
    arms[1].rotation.z += 0.3 * sweep - 0.36 * windup + 0.4 * salute
    torso.rotation.y += sweep * 0.16 * Math.sin(3.1 * t) + windup * 0.19 * bank
    torso.rotation.x -= 0.18 * sweep + 0.26 * salute
    head.rotation.z += 0.13 * sweep * Math.sin(2.5 * t) - 0.16 * windup * bank
    legs.forEach(({ hip, knee, ankle }, i) => {
      const kick = i ? 0.5 + 0.5 * beat : 0.5 - 0.5 * beat
      const fold =
        ((i ? 0.03 : 0.61) + 0.32 * kick + 0.58 * brake + 0.37 * glide * kick) *
        (1 - 0.93 * plunge) *
        (1 - 0.91 * burst)
      hip.rotation.x = -flight * (fold + 0.15 * (1 - drive))
      hip.rotation.z = flight * (i ? 1 : -1) * (0.09 + 0.07 * kick)
      knee.rotation.x = flight * (fold * 1.47 + 0.19 * (1 - drive))
      const tuck = sweep * (0.22 + 0.23 * kick) + salute * (i ? 0.85 : 0.18) + (i ? 0 : windup * 0.24)
      hip.rotation.x -= tuck
      knee.rotation.x += 1.28 * tuck
      ankle.rotation.x = flight * (0.18 + 0.19 * drive + 0.08 * kick) + 0.17 * tuck
    })

    apply(chest, torso)
    neck.rotation.set(-hood.rotation.x * 0.48, 0.18 * look, 0.023 * beat)
    apply(skull, head)
    limbs.forEach((l, i) => {
      apply(l.hip, legs[i].hip)
      apply(l.knee, legs[i].knee)
      apply(l.ankle, legs[i].ankle)
      apply(l.arm, arms[i])
      l.arm.rotateZ(l.sign * (1.3 + 0.226 * flight))
      l.elbow.rotation.set(0, -l.sign * (0.14 + 0.092 * beat + 0.36 * brake + 0.36 * sweep), 0)
      l.hand.rotation.set(-0.19, 0.015, l.sign * 0.04)
      l.curl(0.14 + 0.19 * brake + 0.21 * windup)
    })
    locks.forEach((lock, i) => {
      const sway = Math.sin(t * (3.1 + 0.26 * i) + i * 1.1)
      lock.rotation.x = (0.025 + 0.048 * flight + 0.023 * drive) * sway + 0.083 * flight
      lock.rotation.z = 0.024 * Math.sin(2.28 * t + 1.44 * i) + 0.044 * flight * bank
    })
    const mood =
      celebrate > 0.37 || salute > 0.25
        ? 'happy'
        : brake > 0.38 || plunge > 0.52
          ? 'surprised'
          : windup > 0.5
            ? 'angry'
            : 'grin'
    expression(
      mood,
      0.86 + 0.1 * Math.sin(t * 1.8),
      blink(t),
      0.036 * look + 0.016 * Math.sin(1.34 * t),
      0.044 * stop - 0.016 + 0.011 * breathe,
    )
  }
  // Keep eye and mouth weights independent. The ticket draws his gaze
  // before the eclipse makes him look up. Every pose is reversible when
  // the player lets go, even when the chapter clock has stopped.
  function react(t, stop, inspect, flash, reach, pull) {
    const ease = (a, b, u) => T.MathUtils.smoothstep(u, a, b)
    const second = t % 6.6
    const wink = inspect * ease(1.7, 1.83, second) * (1 - ease(2.02, 2.18, second))
    const peek = inspect * ease(0.8, 1.9, second) * (1 - ease(2.35, 2.85, second))
    const focus = (1 - inspect) * (1 - pull)
    const lift = ease(0.28, 0.95, stop) * focus
    const wonder = lift * (1 - ease(0.63, 1, stop) * 0.36) * (1 - 0.56 * reach)
    const joy = Math.min(1, pull + 0.74 * reach * focus + peek + 0.36 * flash)
    face.resetValues()
    face.setValue('grin', (0.84 + 0.13 * Math.cos(t * 1.86)) * (1 - wonder) * (1 - joy))
    face.setValue('surprised', wonder * (1 - joy))
    face.setValue('happy', joy)
    const lid = blink(t)
    face.setValue('blinkLeft', Math.max(lid, wink))
    face.setValue('blinkRight', lid)
    face.update()
    const glance = focus * (1 - lift) * (0.5 + 0.5 * Math.cos(t * 1.69)) ** 5
    skull.rotation.x += 0.055 * glance - 0.036 * peek
    skull.rotation.z += peek * 0.11 - 0.072 * lift
    for (const { eye, sign } of limbs) {
      const open = (1 - lid) * (sign === 1 ? 1 - wink : 1)
      eye.rotation.set(
        open * (0.041 * glance - 0.043 * lift),
        open * (0.036 * glance + 0.033 * lift + 0.01 * Math.sin(1.34 * t)),
        0,
      )
    }
  }
  return { peter, pose, expression, vrm, react }
}
