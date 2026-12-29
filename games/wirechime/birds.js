import * as T from './three.module.min.js'

export function flock(canvas) {
  const gl = new T.WebGLRenderer({
      canvas,
      alpha: !0,
      antialias: !0,
    }),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera()
  cam.position.z = 800
  cam.near = 1
  cam.far = 1600
  scene.add(new T.HemisphereLight(0xfff6eb, 0xaea8dc, 1.72))
  const sun = new T.DirectionalLight(0xffe3c0, 2.35)
  sun.position.set(-3, 6, 4)
  scene.add(sun)
  const rim = new T.DirectionalLight(0xffae78, 3)
  rim.position.set(1, 3, -4)
  scene.add(rim)
  const geo = new T.SphereGeometry(1, 20, 14),
    mats = new Map()
  function bead(root, color, x, y, z, a, b, c, turn = 0) {
    mats.has(color) ||
      mats.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: 0.68,
        }),
      )
    let mesh = new T.Mesh(geo, mats.get(color))
    mesh.position.set(x, y, z)
    mesh.scale.set(a, b, c)
    mesh.rotation.z = turn
    root.add(mesh)
    return mesh
  }
  function build(n) {
    let root = new T.Group(),
      coat = ['', '#148db0', '#ed583f', '#513c98'][n],
      dark = ['', '#0c4767', '#872442', '#271e57'][n]
    for (let s of [-1, 1]) {
      bead(root, '#55233a', 5 * s, 4, 0, 1.25, 5, 1.3)
      bead(root, '#ffac28', 5 * s, 1, 1, 2.2, 1.65, 4)
    }
    for (let k = -1; k <= 1; k++) {
      bead(root, k ? dark : coat, -15, 13 + 3 * k, -5, 11, 3.1, 3, 0.18 * k - 0.32)
    }
    bead(root, coat, 0, 17, 0, 16, 14, 14)
    bead(root, '#fff4cf', 3, 14, 3, 13.3, 10.1, 12.3)
    bead(root, coat, 2, 26, 0, 14.9, 12.8, 13.5)
    for (let k = 0; k < n; k++) {
      bead(root, k % 2 ? '#ffac28' : coat, 4 * k - 5, 38 - k, 0, 3.2, 6.2, 2.6, 0.8 - 0.26 * k)
    }
    for (let s of [-1, 1]) {
      bead(root, dark, 7, 26, 9 * s, 7.2, 7, 4.7)
      bead(root, '#17142a', 8, 26.8, 12 * s, 3.8, 4.4, 2.65)
      bead(root, '#ffffff', 8.7, 28.2, 14.5 * s, 1.37, 1.39, 1)
      bead(root, '#fff4cf', 6, 33, 10 * s, 5.8, 1.55, 2.1, 0.13)
      bead(root, '#ff9a65', 3.1, 21.7, 13 * s, 3.4, 1.6, 1.3)
    }
    bead(root, '#ffac28', 16.4, 23, 0, 5, 2.85, 3.9, -0.14)
    const wing = new T.Group()
    root.add(wing)
    wing.position.set(-3, 20, 12)
    for (let i = 0; i < 4; i++) {
      bead(wing, i ? coat : dark, -6 + i, -1 - 1.9 * i, 0.9 * i, 10 - 0.75 * i, 3.6, 3.2, 0.36 + 0.12 * i)
    }
    for (let i = 0; i < n; i++) {
      bead(wing, '#fff4cf', 3 * i - 8, -5, 5.5, 1, 2, 1, -0.4)
    }
    scene.add(root)
    return {
      root,
      wing,
    }
  }
  let birds = []
  return {
    resize(w, h, d) {
      gl.setPixelRatio(Math.min(d, 1.6))
      gl.setSize(w, h, !1)
      Object.assign(cam, {
        left: 0,
        right: w,
        top: h,
        bottom: 0,
      })
      cam.updateProjectionMatrix()
    },
    paint(arr, h, t) {
      birds.forEach((o) => (o.root.visible = !1))
      arr.forEach(({ x, y, n, scale, lift }, i) => {
        let o = birds[i]
        if (!o || o.n !== n) {
          o && scene.remove(o.root)
          o = birds[i] = {
            ...build(n),
            n,
          }
        }
        let { root, wing } = o
        root.visible = !0
        root.scale.setScalar(scale * (0.81 + 0.113 * n))
        root.scale.y *= 1 + 0.027 * Math.sin(3 * t + i)
        root.position.set(x, h - y, 10 + 2 * i)
        root.rotation.y = (x > 0.53 * cam.right ? Math.PI : 0) - 0.42 + 0.12 * Math.sin(2 * t + i)
        x > 0.53 * cam.right && (root.rotation.y = Math.PI + 0.42 + 0.12 * Math.sin(2 * t + i))
        root.rotation.z = 0.036 * Math.sin(3 * t + i)
        wing.rotation.z = -lift * (1.1 + 0.6 * Math.sin(31 * t))
        x > 0.53 * cam.right ? (wing.position.z = -12) : (wing.position.z = 12)
      })
      gl.render(scene, cam)
    },
  }
}
