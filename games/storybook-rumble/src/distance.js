import { T } from './shapes.js'

const cache = new WeakMap()

function remap(n, m, wrap = !1) {
  return Array.from(
    {
      length: n + 1,
    },
    (_, i) => {
      let j = Math.round((Math.round((i * m) / n) * n) / m)
      return wrap && j === n ? 0 : j
    },
  )
}

function compact(g, low) {
  let p = g.parameters || {},
    a = g.userData.rings,
    idx = g.index?.array
  if (!idx) {
    return null
  }
  let get
  if ('BoxGeometry' === g.type && 4 === p.widthSegments) {
    let side = remap(4, 2)
    get = (i) => 25 * Math.floor(i / 25) + 5 * side[Math.floor(i / 5) % 5] + side[i % 5]
  } else if ('SphereGeometry' === g.type) {
    let w = p.widthSegments,
      h = p.heightSegments,
      n = Math.min(w, low ? 4 : w > 10 ? 8 : 5)
    let X = remap(w, n),
      Y = remap(h, Math.min(h, Math.max(3, n - 2)))
    get = (i) => Y[Math.floor(i / (w + 1))] * (w + 1) + X[i % (w + 1)]
  } else if ('TorusGeometry' === g.type || 'TubeGeometry' === g.type) {
    let w = 'TubeGeometry' === g.type ? p.radialSegments : p.tubularSegments
    let h = 'TubeGeometry' === g.type ? p.tubularSegments : p.radialSegments
    let X = remap(w, Math.min(w, w < 10 ? 4 : low ? 12 : 18)),
      Y = remap(h, h < 12 ? 4 : Math.ceil(0.64 * h))
    get = (i) => Y[Math.floor(i / (w + 1))] * (w + 1) + X[i % (w + 1)]
  } else {
    if ('CylinderGeometry' === g.type && p.radialSegments > 8) {
      return null
    }
    if (!a) {
      return null
    }
    {
      const [stride, rows, wrap, drip] = a,
        n = wrap ? stride : stride - 1
      let across = drip ? Math.ceil(n * (low ? 0.41 : 0.561)) : Math.min(n, low ? 10 : 16)
      let X = remap(n, across, wrap),
        Y = drip ? [0, 1, 1, 3, 4, 5, 5, 7, 8] : remap(rows - 1, Math.min(rows - 1, low ? 5 : 6))
      get = (i) => Y[Math.floor(i / stride)] * stride + X[i % stride]
    }
  }
  let map = Array.from(
      {
        length: g.attributes.position.count,
      },
      (_, i) => get(i),
    ),
    out = []
  for (let i = 0; i < idx.length; i += 3) {
    let x = map[idx[i]],
      y = map[idx[i + 1]],
      z = map[idx[i + 2]]
    x !== y && y !== z && z !== x && out.push(x, y, z)
  }
  return out.length && out.length < idx.length ? out : null
}

export function gameIndices(g, low) {
  let key = low ? 1 : 0,
    slots = cache.get(g)
  if (!slots) {
    slots = []
    cache.set(g, slots)
  }
  void 0 === slots[key] && (slots[key] = compact(g, low))
  return slots[key]
}

export function detailSwitch(scene) {
  let list = []
  scene.traverse((o) => {
    o.gameIndex && list.push([o.geometry, o.geometry.index, o.gameIndex])
  })
  let active
  return (battle) => {
    if (active !== battle) {
      active = battle
      for (let [geometry, high, lite] of list) {
        geometry.setIndex(battle ? lite : high)
      }
    }
  }
}
