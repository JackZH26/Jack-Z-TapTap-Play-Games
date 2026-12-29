import * as T from './three.module.min.js'

const pi = Math.PI

const axes = {
  P: [-0.6, 0.8, 0],
  L: [0, -1, 0],
  R: [0, 1, 0],
  U: [-1, 0, 0],
  D: [1, 0, 0],
}

function rose() {
  const geometry = new T.BufferGeometry(),
    pos = [],
    color = []
  const ring = (r, z, twist) =>
    Array.from(
      {
        length: 8,
      },
      (_, k) => {
        const a = (k * pi) / 4 + twist
        return [r * Math.cos(a), r * Math.sin(a), z]
      },
    )
  const table = ring(0.185, 0.265, pi / 8),
    crown = ring(0.32, 0.165, 0),
    edge = ring(0.385, 0, pi / 8)
  function face(a, b, c, tint) {
    pos.push(...a, ...b, ...c)
    const v = new T.Color(tint).toArray()
    color.push(...v, ...v, ...v)
  }
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    face([0, 0, 0.274], table[i], table[j], i % 2 ? 0xff4261 : 0xeb1444)
    face(table[i], crown[i], crown[j], i % 2 ? 0xff8381 : 0xc50842)
    face(table[i], crown[j], table[j], 0xff2a61)
    face(crown[i], edge[i], crown[j], i % 2 ? 0xbf0638 : 0xff3952)
    face(crown[j], edge[i], edge[j], 0x8f023b)
    face(edge[j], edge[i], [0, 0, -0.32], i % 2 ? 0xf71a52 : 0xab0341)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  geometry.computeVertexNormals()
  return geometry
}

export function makeView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
    preserveDrawingBuffer: !0,
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 25)
  camera.position.z = 10
  const group = new T.Group()
  scene.add(group, new T.HemisphereLight(0xfff9ef, 0xaaa2e8, 1.4))
  for (const [x, y, z, c, intensity] of [
    [-3, 5, 4, 0xffedd5, 2.4],
    [4, -1, 2, 0xffcf96, 1.1],
    [-2, 2, -2, 0x68caff, 2],
  ]) {
    const light = new T.DirectionalLight(c, intensity)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const gold = new T.MeshPhongMaterial({
    color: 0xe59841,
    specular: 0xfff3b7,
    shininess: 21,
  })
  const stone = new T.MeshPhongMaterial({
    vertexColors: !0,
    specular: 0xffcccc,
    shininess: 32,
    flatShading: !0,
  })
  const rim = new T.TorusGeometry(0.388, 0.038, 8, 32),
    gem = rose(),
    claw = new T.SphereGeometry(0.048, 10, 6)
  const bar = new T.CylinderGeometry(0.059, 0.059, 1, 10),
    collar = new T.CylinderGeometry(0.087, 0.087, 0.12, 12)
  const identity = new T.Quaternion(),
    mounts = [],
    axis = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function add(parent, geo, mat = gold) {
    const m = new T.Mesh(geo, mat)
    parent.add(m)
    return m
  }
  return {
    load: function load(points) {
      group.clear()
      mounts.length = 0
      points.forEach((p, i) => {
        const setting = new T.Group()
        group.add(setting)
        setting.position.set(...p)
        mounts.push(setting)
        add(setting, gem, stone)
        add(setting, rim)
        for (let k = 0; k < 4; k++) {
          const a = (k * pi) / 2 + pi / 4
          add(setting, claw).position.set(0.36 * Math.cos(a), 0.36 * Math.sin(a), 0.067)
        }
        if (i) {
          const previous = points.slice(0, i).find((q) => 1 === q.reduce((s, v, j) => s + Math.abs(v - p[j]), 0))
          const delta = new T.Vector3(...previous).sub(setting.position)
          for (const geo of [bar, collar]) {
            const m = add(group, geo)
            m.position.copy(setting.position).addScaledVector(delta, 0.5)
            m.quaternion.setFromUnitVectors(up, delta)
          }
        }
      })
    },
    draw: function draw(dir, amount) {
      group.quaternion.setFromAxisAngle(axis.set(...axes[dir || 'R']), (amount * pi) / 2)
      for (const m of mounts) {
        m.quaternion.copy(group.quaternion).invert()
        'P' === dir && m.quaternion.slerp(identity, 0.58)
        const depth = m.position.clone().applyQuaternion(group.quaternion).z
        m.scale.setScalar(0.98 + 0.135 * depth)
      }
      renderer.render(scene, camera)
    },
    resize: (n) => renderer.setSize(Math.min(760, n), Math.min(760, n), !1),
  }
}
