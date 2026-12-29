import * as T from './three.module.min.js'

export function makeFish() {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-62, 62, 62, -62, 1, 340)
  camera.position.z = 180
  const renderer = new T.WebGLRenderer({
    alpha: !0,
    antialias: !0,
    powerPreference: 'low-power',
  })
  const group = new T.Group(),
    ball = new T.SphereGeometry(1, 36, 24)
  scene.add(group)
  const paint = (color, shine = 32) =>
    new T.MeshPhongMaterial({
      color,
      shininess: shine,
      specular: 0x463833,
    })
  const orange = paint(0xff7d17),
    yellow = paint(0xffb126),
    coral = paint(0xff4845),
    cream = paint(0xfff2c8)
  const ink = paint(0x240f29, 65),
    white = new T.MeshBasicMaterial({
      color: 0xfffdf1,
    })
  function part(parent, geometry, material, x, y, z, w = 1, h = 1, d = 1) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }
  const globe = part(group, ball, orange, 0, 0, 0, 34, 32, 31)
  const skin = (globe.geometry = ball.clone()),
    pos = skin.attributes.position,
    colors = []
  globe.material = paint(0xffffff)
  globe.material.vertexColors = !0
  for (let i = 0; i < pos.count; i++) {
    const v = pos.getY(i),
      u = pos.getX(i)
    const col = new T.Color(0xff6b12).lerp(new T.Color(0xffcf2e), Math.max(0, v))
    col.lerp(new T.Color(0xfff0c8), T.MathUtils.smoothstep(-v + 0.09 * Math.cos(6 * u), 0.15, 0.26))
    colors.push(col.r, col.g, col.b)
  }
  skin.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const spike = new T.ConeGeometry(3.7, 9, 14)
  for (let i = -3; i <= 3; i++) {
    let a = 0.38 * i
    part(group, spike, yellow, 34.7 * Math.sin(a), 34 * Math.cos(a), 0).rotation.z = -a
  }
  const fins = [],
    eyes = []
  for (const side of [-1, 1]) {
    const fin = new T.Group()
    group.add(fin)
    fins.push(fin)
    fin.position.set(28 * side, -5, 0)
    for (let i = -1; i <= 1; i++) {
      const ray = part(fin, ball, i ? coral : yellow, 10 * side, 5 * i, 0, 12, 4, 4)
      ray.rotation.z = i * side * 0.43
    }
    for (let i = 0; i < 3; i++) {
      const x = side * (18 + 4 * i),
        y = 19 - 4 * i
      part(
        group,
        ball,
        cream,
        x,
        y,
        31 * Math.sqrt(1 - (x / 34) ** 2 - (y / 32) ** 2),
        2.4 - 0.25 * i,
        2.6 - 0.25 * i,
        2,
      )
    }
    const eye = new T.Group()
    eye.position.set(13 * side, 4.3, 27)
    group.add(eye)
    eyes.push(eye)
    part(eye, ball, cream, 0, 0, 0, 8, 10, 6)
    part(eye, ball, ink, 0.7 * -side, 0, 3.3, 6.4, 8.4, 4.6)
    part(eye, ball, white, -2, 3, 7.6, 2.35, 2.35, 1)
    part(eye, ball, white, 1, -3, 7.7, 1, 1, 0.6)
    part(group, ball, coral, 20 * side, -6, 24, 5, 2.6, 2).rotation.y = 0.55 * side
    part(group, ball, orange, 7 * side, 20, 23, 2.1, 3, 2)
  }
  part(group, ball, ink, 0, -5, 31, 4, 4, 2)
  const lips = part(group, new T.TorusGeometry(4, 1.65, 10, 32), coral, 0, -5, 33)
  const sun = new T.DirectionalLight(0xfff5d5, 2.12),
    rim = new T.DirectionalLight(0x7affff, 3.4)
  sun.position.set(-3, 6, 4)
  rim.position.set(1, 3, -4)
  scene.add(new T.HemisphereLight(0xfff9e2, 0xffead9, 1.84), sun, rim)
  let yaw = 0
  return (s, t, px) => {
    renderer.domElement.width !== px && renderer.setSize(px, px, !1)
    yaw = 0.45 * Math.tanh(s.vx / 240)
    group.rotation.set(
      0.18 * Math.tanh(s.vy / 300),
      yaw + 0.1 * Math.sin(2 * t),
      -0.55 * yaw + 0.07 * Math.sin(4 * t),
    )
    const squash = (0.18 * Math.cos(26 * (0.34 - s.jet)) * s.jet) / 0.34
    group.scale.set(1.09 + squash, 1.09 - squash, 1.09)
    eyes.forEach((e) => (e.scale.y = s.hurt > 0.24 || t % 3.3 > 3.19 ? 0.1 : 1))
    lips.scale.y = 1 + 0.18 * Math.sin(5 * t) + 0.65 * s.ring
    fins.forEach((f, i) => {
      f.rotation.z = (2 * i - 1) * (0.42 * Math.sin(11 * t) + s.jet)
      f.rotation.y = 0.4 * Math.cos(12 * t)
    })
    renderer.render(scene, camera)
    return renderer.domElement
  }
}
