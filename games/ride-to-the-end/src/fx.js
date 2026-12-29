import * as T from 'three'
import { rand } from './desert.js'
// Each exhaust packet is a tumbling, lobed volume, emitted from the moving pipe.
export function smoke(scene) {
  const r = rand(389),
    count = 48,
    geo = new T.IcosahedronGeometry(0.5, 2),
    pos = geo.attributes.position
  for (let j = 0; j < pos.count; j++) {
    let x = pos.getX(j),
      y = pos.getY(j),
      z = pos.getZ(j)
    let f =
      0.91 + 0.112 * Math.sin(x * 11 + y * 5) * Math.cos(y * 12 + z * 6) + 0.078 * Math.sin(z * 15 - x * 4)
    pos.setXYZ(j, x * f, y * f, z * f)
  }
  geo.computeVertexNormals()
  let opacity = new T.InstancedBufferAttribute(new Float32Array(count), 1)
  geo.setAttribute('density', opacity)
  let material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
   attribute float density;
   varying vec4 puff;
   void main(){
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    vec3 n=normalize(mat3(viewMatrix*instanceMatrix)*normal);
    float light=.86+.16*dot(n,normalize(vec3(-.6,1.,.43)));
    float rim=clamp(dot(n,normalize(-mv.xyz)),0.,1.);
    puff=vec4(instanceColor*light,density*(.14+.86*smoothstep(.02,.71,rim)));
    gl_Position=projectionMatrix*mv;
   }`,
    fragmentShader: 'varying vec4 puff;void main(){gl_FragColor=puff;}',
  })
  let volume = new T.InstancedMesh(geo, material, count)
  volume.setColorAt(0, new T.Color(1, 1, 1))
  volume.name = 'Exhaust and dust'
  volume.frustumCulled = false
  volume.renderOrder = 2
  scene.add(volume)
  let list = Array.from({ length: count }, () => new T.Object3D()),
    col = new T.Color()
  let j = 0,
    acc = 0
  return (dt, speed, gas, vehicle, tip, edge, night = 0) => {
    let back = new T.Vector3(0, 0, 1).applyQuaternion(vehicle.getWorldQuaternion(new T.Quaternion()))
    let rate = 10 + speed * 2.73 + gas * 7
    acc += dt * rate
    while (acc >= 1) {
      acc--
      for (let dust of edge && speed > 5 ? [false, true] : [false]) {
        let p = list[j++ % list.length]
        p.visible = true
        p.position.copy(vehicle.localToWorld(dust ? new T.Vector3(0, 0.06, 0.77) : tip.clone()))
        p.rotation.set(r() * 6, r() * 6, r() * 6)
        p.userData = {
          dust,
          age: -dt,
          life: dust ? 0.45 : 0.77 / (1 + 0.169 * speed),
          d: back
            .clone()
            .multiplyScalar(0.77 + speed * 0.17 + gas * 1.35)
            .add(new T.Vector3((r() - 0.43) * 0.67, dust ? 0.1 : 0.25, 0)),
          r: 2.4 * r() - 1.2,
          w: (dust ? 0.71 : 0.316 + gas * 0.145) * (0.78 + 0.74 * r()),
          a: dust ? 0.44 : 0.38 + gas * 0.193,
        }
        let lag = acc / rate
        p.userData.age += lag
        p.position.addScaledVector(back, lag * (speed * 1.17 + 1))
      }
    }
    let m = 0
    for (let p of list) {
      let u = p.userData
      if (!u.d || !p.visible) continue
      let t = (u.age += dt) / u.life
      if (t >= 1) {
        p.visible = false
        continue
      }
      p.position.addScaledVector(u.d, dt)
      p.position.y += dt * (0.21 + t * 0.55)
      let w = u.w * (0.28 + t * 1.48)
      p.scale.set(w, w, w * (1 + 0.37 * t))
      p.rotation.z += dt * u.r
      p.rotation.x += dt * 0.56
      p.updateMatrix()
      opacity.setX(m, u.a * (1 - t) ** 1.63)
      col
        .set(u.dust ? 0xf4bb94 : 0xffeee3)
        .convertLinearToSRGB()
        .multiplyScalar(1 - night * 0.316)
      volume.setColorAt(m, col)
      volume.setMatrixAt(m++, p.matrix)
    }
    volume.count = m
    opacity.needsUpdate = volume.instanceMatrix.needsUpdate = true
    if (volume.instanceColor) volume.instanceColor.needsUpdate = true
  }
}
export function contact(vehicle) {
  let c = document.createElement('canvas')
  c.width = 256
  c.height = 512
  let g = c.getContext('2d')
  for (let [x, y, w, h, a] of [
    [136, 246, 112, 224, 0.69],
    [128, 85, 31, 73, 0.97],
    [128, 426, 31, 73, 0.97],
    [151, 271, 55, 137, 0.45],
  ]) {
    g.save()
    g.translate(x, y)
    g.scale(w, h)
    let m = g.createRadialGradient(0, 0, 0.05, 0, 0, 1)
    m.addColorStop(0, 'rgba(37,19,43,' + a + ')')
    m.addColorStop(1, 'rgba(42,20,45,0)')
    g.fillStyle = m
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  let o = new T.Mesh(
    new T.PlaneGeometry(1.36, 2.24),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }),
  )
  o.rotation.x = -Math.PI / 2
  o.position.y = 0.014
  vehicle.add(o)
}
