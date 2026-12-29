import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin } from '@pixiv/three-vrm'
import { contour } from './contour.js'
const { sin, cos } = Math,
  V = (...p) => new T.Vector3(...p)
export async function lan(url) {
  let loader = new GLTFLoader().register((p) => new VRMLoaderPlugin(p, { autoUpdateHumanBones: false }))
  const gltf = await loader.loadAsync(url),
    vrm = gltf.userData.vrm,
    root = vrm.scene
  let b = {}
  root.traverse((m) => {
    if (m.isBone) b[m.name] = m
    if (!m.isMesh) return
    m.frustumCulled = false
    let mat = m.material
    mat.metalness *= 0.74
    mat.roughness = mat.name === 'metal' ? 0.35 : 0.78
    if (m.name === 'Locks') {
      mat.roughness = 0.56
      mat.customProgramCacheKey = () => 'rose-silk'
      mat.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    // Anisotropic fibre response in the tangent frame of each skinned lock.
    vec3 Vh=normalize(vViewPosition),A=dFdx(vViewPosition),B=dFdy(vViewPosition);
    vec3 along=A*dFdy(vMapUv.x)-B*dFdx(vMapUv.x);
    along=normalize(along+vec3(1e-10));
    vec3 lightDir=normalize(mat3(viewMatrix)*vec3(-.54,.85,.24));
    vec3 Hv=normalize(Vh+lightDir);
    float shift=.11+.044*sin(vMapUv.x*173.);
    float wave=dot(Hv,normalize(along+normal*shift));
    float sheen=exp(-wave*wave*61.)*.71+.37*exp(-pow(abs(wave+.23),2.)*141.);
    float rim=pow(1.-max(0.,dot(normal,Vh)),3.);
    outgoingLight+=diffuseColor.rgb*(sheen*max(.01,dot(lightDir,normal))*.68+rim*.25);
    outgoingLight+=vec3(.047,.022,.034)*rim;
    #include <opaque_fragment>`,
        )
      }
    } else if (mat.name === 'eyes') {
      mat.roughness = 0.25
      mat.customProgramCacheKey = () => 'iris-depth'
      mat.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
   outgoingLight=outgoingLight*.88+diffuseColor.rgb*.26+vec3(.018,.009,.04)*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
   #include <opaque_fragment>`,
        )
      }
    }
  })
  contour(root)
  const pos = (name) => b[name].getWorldPosition(V())
  function aim(name, next, to, twist = 0) {
    let bone = b[name],
      p = pos(name),
      q = to.clone().sub(p).normalize()
    let world = bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
    let rest = b[next].position.clone().normalize()
    bone.quaternion.setFromUnitVectors(rest, q.applyQuaternion(world))
    if (twist) bone.quaternion.multiply(new T.Quaternion().setFromAxisAngle(rest, twist))
  }
  function ik(A, B, C, end, bend, twist) {
    const start = pos(A),
      d = start.distanceTo(end),
      dir = end.clone().sub(start).normalize(),
      l = b[B].position.length(),
      r = b[C].position.length()
    const f = (d * d + l * l - r * r) / (2 * d),
      side = bend.addScaledVector(dir, -dir.dot(bend)).normalize()
    aim(A, B, start.addScaledVector(dir, f).addScaledVector(side, Math.sqrt(Math.max(0, l * l - f * f))))
    aim(B, C, end, twist)
  }
  function pose(ride = false) {
    for (let k in b) b[k].rotation.set(0, 0, 0)
    b.hips.position.set(0, ride ? 0.914 : 0.89, ride ? 0.238 : 0)
    b.spine.rotation.x = ride ? -0.55 : 0
    b.chest.rotation.x = ride ? -0.12 : 0
    b.neck.rotation.x = ride ? 0.4 : 0
    b.head.rotation.x = ride ? 0.23 : 0
    for (let s of [-1, 1]) {
      let h = s === -1 ? 'left' : 'right'
      if (ride) {
        ik(h + 'UpperLeg', h + 'LowerLeg', h + 'Foot', V(s * 0.202, 0.347, 0.15), V(0.2 * s, 0, -1))
        b[h + 'Foot'].quaternion
          .copy(b[h + 'LowerLeg'].getWorldQuaternion(new T.Quaternion()))
          .invert()
          .multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.09))
        ik(
          h + 'UpperArm',
          h + 'LowerArm',
          h + 'Hand',
          V(s * 0.342, 1.155, -0.376),
          V(0.25 * s, -1, 0.5),
          s * 0.36,
        )
        aim(h + 'Hand', h + 'MiddleProximal', V(s * 0.348, 1.158, -0.52), s * 1.55)
        for (let f of ['Little', 'Ring', 'Middle', 'Index'])
          for (let part of ['Proximal', 'Intermediate', 'Distal'])
            b[h + f + part].rotation.z = -s * (part === 'Proximal' ? 1.05 : 1.28)
        b[h + 'ThumbMetacarpal'].rotation.z = -s * 0.65
      } else {
        b[h + 'UpperArm'].rotation.z = -s * 1.18
        b[h + 'LowerArm'].rotation.y = s * 0.1
      }
    }
  }
  const eyelids = []
  root.traverse((m) => {
    if (!m.isMesh || !m.morphTargetDictionary) return
    const map = m.morphTargetDictionary
    if (map.blinkLeft !== undefined || map.blinkRight !== undefined) eyelids.push(m)
  })
  let wind = 0,
    lateral = 0,
    headTurn = 0,
    eyes = 0,
    alert = 0
  const curve = T.MathUtils.smootherstep
  // Shorter closing phase and a slower release. Occasional double blinks.
  const beats = [2.31, 6.74, 10.62, 10.96, 15.43, 19.31, 23.97, 27.39]
  function tick(t, speed, lean, ride = true, look = 0, dt = 1 / 60, attention = 0, sincePass = Infinity) {
    const phase = t % 31.57
    let blink = 0
    for (let peak of beats) {
      const f = phase - peak
      if (f > -0.1 && f < 0.162) blink = curve(f, -0.1, -0.012) * (1 - curve(f, 0.012, 0.162))
    }
    // Attention leads the head. Release the brows and lift the cheeks once clear.
    const relieved = curve(sincePass, 0.025, 0.54) * (1 - curve(sincePass, 0.86, 2.68))
    const glance = 0.009 * Math.tanh(6 * sin(0.94 * t)) + 0.004 * sin(2.61 * t)
    alert += (attention - alert) * (1 - Math.exp(-dt * 7.8))
    headTurn += (look - headTurn) * (1 - Math.exp(-dt * 4.8))
    eyes += (look - eyes) * (1 - Math.exp(-dt * 18))
    const happy = (ride ? 0.139 : 0.231) + 0.047 * sin(1.83 * t) + 0.026 * sin(t * 3.07) + relieved * 0.538
    const smile = happy * (1 - 0.77 * alert)
    const interest = 0.184 * alert * (1 - relieved)
    const face = vrm.expressionManager
    face.setValue('blink', blink)
    face.setValue('happy', smile)
    face.setValue('relaxed', (0.235 + 0.069 * cos(1.55 * t)) * (1 - alert) * (1 - relieved))
    face.setValue('surprised', interest)
    for (let eye of [b.leftEye, b.rightEye]) {
      eye.rotation.set(
        (0.005 * sin(1.36 * t) - 0.012 * alert + 0.006 * relieved) * (1 - blink),
        (0.23 * eyes - 0.122 * headTurn + glance) * (1 - blink),
        0,
      )
    }
    wind += (Math.min(1, speed / 28) - wind) * (1 - Math.exp(-dt * 3))
    lateral += (lean - lateral) * (1 - Math.exp(-dt * 3.5))
    let w = wind
    b.head.rotation.set(
      (ride ? 0.23 : 0) + 0.016 * sin(t * 1.94) - 0.024 * alert + 0.019 * relieved,
      headTurn + 0.034 * sin(0.9 * t),
      lean * 0.25 + 0.014 * sin(1.28 * t) - 0.057 * relieved,
    )
    b.Forelock.rotation.x = 0.05 * w * sin(t * 6.7)
    b.Sweep.rotation.x = -0.13 * w + 0.05 * sin(t * 3)
    b.Curl.rotation.x = -0.12 * w + 0.06 * sin(t * 4)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        const f = t * (3.3 + 2 * w) + i * 1.17 - j * 0.95
        let base = (ride ? -0.36 : 0) - w * (0.6 + 0.05 * cos(i))
        b['Wind' + i + '_' + j].rotation.set(
          (j == 0 ? base * 0.55 : j == 1 ? base * 0.49 : 0.03) +
            (0.021 + w * (0.058 + j * 0.046)) * sin(f) +
            w * 0.054 * sin(2.3 * f + i),
          (i - 2) * 0.034 * sin(f),
          (0.023 + w * 0.06) * cos(f * 0.84) +
            0.046 * cos(i + t * 2.5) +
            w * 0.043 * sin(2.3 * t - j * 0.64) +
            (j == 0 ? lateral * 0.77 : 0.02),
        )
      }
    for (let j = 0; j < 3; j++)
      b['Silk' + j].rotation.set(
        (j == 0 ? 0.44 - w * 0.32 : 0) + (0.05 + w * 0.18) * sin(t * 5 - j),
        0.12 * sin(3 * t - j),
        0.16 * cos(4 * t - j) - 0.22 * lateral,
      )
    face.update()
    // VRM morph weights add linearly. The skin and smile can keep moving during
    // a blink, but the narrowing of the aperture must vanish at full closure.
    if (blink > 0)
      for (let m of eyelids)
        for (let key of ['happy', 'surprised']) {
          const i = m.morphTargetDictionary[key]
          if (i !== undefined) m.morphTargetInfluences[i] *= 1 - blink
        }
  }
  pose()
  return {
    root,
    pose,
    tick,
    pos,
    b,
    reset() {
      headTurn = eyes = alert = wind = lateral = 0
    },
  }
}
