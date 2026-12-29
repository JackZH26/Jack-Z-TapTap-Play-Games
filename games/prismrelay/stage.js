import * as T from './three.module.min.js'

import { trace } from './logic.js'

const canvas = document.querySelector('canvas')

const renderer = new T.WebGLRenderer({
  canvas,
  alpha: !0,
  antialias: !0,
})

const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2400)

const deck = new T.Group(),
  V = T.Vector3,
  TAU = 2 * Math.PI

scene.add(deck, new T.HemisphereLight(0xddeaff, 0x363971, 1.9))

const sun = new T.DirectionalLight(0xfffaff, 3)

sun.position.set(-4, 6, 5)

scene.add(sun)

export const palette = ['#31f5db', '#ffb041', '#ca87ff', '#ff5386', '#62b5ff']

export const glyph = ['●', '▲', '◆', '✦', '■']

let w,
  h,
  cy,
  dx,
  dy,
  span,
  offsetX,
  offsetY,
  pulses = [],
  handles = [],
  low = !1

const point = (x, y, z = 0) => new V(x, y, z)

function mesh(g, m, p) {
  const o = new T.Mesh(g, m)
  o.position.copy(p)
  deck.add(o)
  return o
}

function flat(color, opacity = 1) {
  return new T.MeshBasicMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    depthWrite: 1 === opacity,
    blending: opacity < 1 ? T.AdditiveBlending : T.NormalBlending,
  })
}

function ring(p, r, thick, c, alpha = 1, segments = 48) {
  return mesh(new T.RingGeometry(r - thick, r, segments), flat(c, alpha), p)
}

function chip(p, r, c) {
  const geo = new T.CylinderGeometry(0.87 * r, r, 7, 8)
  geo.rotateX(Math.PI / 2)
  mesh(
    geo,
    new T.MeshStandardMaterial({
      color: 0x273559,
      metalness: 0.52,
      roughness: 0.24,
    }),
    p,
  )
  ring(point(p.x, p.y, p.z + 4), 0.91 * r, 1.7, c, 0.98, 8)
  ring(point(p.x, p.y, p.z + 4), 0.74 * r, 0.8, c, 0.39, 8)
}

function dust(points, colors, sizes) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('tint', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('sz', new T.Float32BufferAttribute(sizes, 1))
  const mat = new T.ShaderMaterial({
    transparent: !0,
    depthWrite: !1,
    blending: T.AdditiveBlending,
    uniforms: {
      dpi: {
        value: renderer.getPixelRatio(),
      },
    },
    vertexShader:
      'attribute vec3 tint;attribute float sz;uniform float dpi; varying vec3 rgb;void main(){rgb=tint; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=sz*dpi;}',
    fragmentShader:
      'varying vec3 rgb;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),2.);gl_FragColor=vec4(rgb,k);}',
  })
  const dots = new T.Points(geo, mat)
  dots.frustumCulled = !1
  deck.add(dots)
  return geo.attributes.position
}

let particles

export function build(s, safe = {}) {
  const retired = deck.children.slice()
  deck.clear()
  pulses = []
  handles = []
  w = innerWidth
  h = innerHeight
  const W = w - (safe.right || 0),
    H = h - (safe.top || 0) - (safe.bottom || 0)
  const pane = document.querySelector('main')
  pane.style.cssText =
    'top:' + (safe.top || 0) + 'px;right:' + (safe.right || 0) + 'px;bottom:' + (safe.bottom || 0) + 'px'
  cy = (safe.top || 0) + H / 2
  span = Math.max(150, Math.min(H - (H < 510 ? 170 : 198), 690))
  dx = Math.min((W - 14) / s.n, Math.max(64, 0.235 * span), 112)
  dy = span / (s.depth + 1)
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.55, Math.sqrt(1350000 / (w * h))))
  renderer.setSize(w, h, !1)
  Object.assign(camera, {
    left: -w / 2,
    right: w / 2,
    top: h / 2,
    bottom: -h / 2,
  })
  camera.position.z = 1200
  camera.updateProjectionMatrix()
  deck.position.set((W - w) / 2, h / 2 - cy, 0)
  const rows = trace(s),
    x = (j) => (j - (s.n - 1) / 2) * dx,
    y = (r) => span / 2 - (r + 0.5) * dy
  let verts = [],
    colors = [],
    sizes = []
  function dot(p, c, size, l = 1) {
    verts.push(...p.toArray())
    colors.push(...new T.Color(c).multiplyScalar(l).toArray())
    sizes.push(size)
  }
  let seed = 397
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  for (let k = 0; k < (low ? 230 : 730); k++) {
    dot(
      point((rand() - 0.5) * w * 1.2, (rand() - 0.5) * h * 1.2, 200 * -rand() - 40),
      0x99baff,
      4 * rand() + 1,
      0.9 * rand(),
    )
  }
  for (let r = 0; r <= s.depth; r++) {
    const tint = new T.Color(0x39e5ed)
      .lerp(new T.Color(0xa74dff), Math.min(1, (r / s.depth) * 1.5))
      .lerp(new T.Color(0xff9221), Math.max(0, (r / s.depth) * 3 - 2))
    const width = dx * (s.n - 0.18)
    for (let i = 0; i < 2; i++) {
      const edge = ((i ? 1 : -1) * width) / 2
      const jewel = mesh(
        new T.OctahedronGeometry(5),
        new T.MeshStandardMaterial({
          color: tint,
          emissive: tint,
          emissiveIntensity: 0.44,
          metalness: 0.65,
          roughness: 0.25,
        }),
        point(edge, y(r), 1),
      )
      jewel.scale.set(0.75, 1.6, 1)
      dot(jewel.position, tint, 33, 0.88)
    }
    mesh(new T.BoxGeometry(width, 6, 45), flat(tint, 0.067), point(0, y(r), -12))
    for (let i = 0; i < 4; i++) {
      mesh(new T.BoxGeometry(width, 0.72, 1), flat(tint, 0.42), point(0, y(r), 9 - 13 * i))
    }
    for (let i = 0; i < width / 1.3; i++) {
      dot(
        point((rand() - 0.5) * width, y(r) + 13 * rand() - 6.5, 82 * rand() - 46),
        tint,
        2 + 6 * rand(),
        1.8 * rand(),
      )
    }
  }
  const host = document.getElementById('ports')
  host.replaceChildren()
  offsetX = (W - dx * s.n) / 2
  offsetY = cy - span / 2 - 24
  Object.assign(host.style, {
    left: offsetX + 'px',
    top: offsetY + 'px',
    width: dx * s.n + 'px',
    height: span + 48 + 'px',
  })
  pane.classList.toggle('short', H < 510)
  function anchor(p, type, txt, color, i) {
    const el = document.createElement('switch' === type ? 'button' : 'span')
    el.className = type
    el.textContent = txt
    el.style.setProperty('--tone', color)
    host.append(el)
    if (null != i) {
      el.dataset.gate = i
      el.setAttribute('aria-label', '光闸 ' + (i + 1) + ' ' + ('╳' === txt ? '交叉' : '直通'))
    }
    handles.push([el, p])
  }
  s.gates.forEach(({ r, j }, i) => {
    const p = point(x(j + 0.5), y(r + 0.5), 23),
      on = (s.mask >> i) & 1
    chip(p, Math.min(24, Math.max(17, 0.4 * dy)), on ? 0xffca68 : 0x9efaff)
    anchor(p, 'switch', on ? '╳' : '⇄', on ? '#ffe7a0' : '#d4fdff', i)
  })
  for (let i = 0; i < s.n; i++) {
    const color = palette[i],
      out = rows.at(-1).indexOf(i)
    const start = point(x(i), span / 2, 0),
      end = point(x(out), -span / 2, 0)
    const path = [start]
    for (let r = 0; r <= s.depth; r++) {
      const j = rows[r].indexOf(i),
        next = rows[r + 1]?.indexOf(i)
      path.push(point(x(j), y(r), 0))
      if (null != next && next !== j) {
        path.push(point(0.82 * x(j) + 0.18 * x(next), y(r + 0.19), next > j ? 9 : -10))
        path.push(point(0.82 * x(next) + 0.18 * x(j), y(r + 0.81), next > j ? 9 : -10))
      }
    }
    path.push(end)
    const curve = new T.CatmullRomCurve3(path, !1, 'catmullrom', 0.28)
    for (const [radius, alpha] of [
      [1.15, 1],
      [2.9, 0.31],
      [6, 0.115],
      [11, 0.034],
    ]) {
      ;(low && radius > 6) ||
        mesh(new T.TubeGeometry(curve, 84, radius, 6, !1), flat(color, alpha), point(0, 0, 0))
    }
    const lines = []
    for (let k = 0; k < (low ? 5 : 13); k++) {
      const a = rand() * TAU,
        b = rand() * TAU,
        rad = 4 + 10 * rand()
      for (let m = 0; m <= 48; m++) {
        const p = curve.getPoint(m / 48)
        p.x += Math.sin(a + (b * m) / 22) * rad
        p.z += Math.cos(a + m / 6) * rad
        lines.push(...p.toArray())
        m && m < 48 && lines.push(...p.toArray())
      }
    }
    deck.add(
      new T.LineSegments(
        new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(lines, 3)),
        new T.LineBasicMaterial({
          color,
          transparent: !0,
          opacity: 0.12,
          depthWrite: !1,
          blending: T.AdditiveBlending,
        }),
      ),
    )
    for (const [p, k] of [
      [start, i],
      [end, s.target[out]],
    ]) {
      const c = palette[k],
        match = k === i
      dot(p, c, 90, match ? 0.58 : 0.18)
      ring(p, 22, 1.55, c, match ? 1 : 0.7, match ? 48 : 8)
      ring(p, 19, 1, c, 0.5)
      mesh(new T.CircleGeometry(17, 40), flat(match ? c : '#10152c'), p)
      anchor(p, match ? 'lit' : 'empty', glyph[k], c)
    }
    for (let t = 0; t < 54; t++) {
      dot(curve.getPoint(t / 54), color, 3 + 5 * rand(), 0.95)
    }
    pulses.push(curve)
  }
  dust(verts, colors, sizes)
  verts = []
  colors = []
  sizes = []
  pulses.forEach((_, i) => {
    for (let j = 0; j < 16; j++) {
      dot(point(0, 0), j ? palette[i] : 0xffffff, j ? 13 - 0.63 * j : 12, j ? 1.65 : 3)
    }
  })
  particles = dust(verts, colors, sizes)
  requestAnimationFrame(() => {
    for (const o of retired) {
      o.material.dispose()
      o.geometry.dispose()
    }
  })
}

const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches

export function draw(t, age, phase) {
  const a = reduce ? 0 : Math.max(0, 1 - age / 2) ** 2
  deck.rotation.set(-0.24 - 0.12 * a, 0.36 * a, 0.036 * a)
  deck.updateMatrixWorld()
  for (const [el, p] of handles) {
    const q = p.clone().applyMatrix4(deck.matrixWorld)
    el.style.transform =
      'translate(-50%,-50%) translate(' + (w / 2 + q.x - offsetX) + 'px,' + (h / 2 - q.y - offsetY) + 'px)'
  }
  pulses.forEach((path, i) => {
    for (let j = 0; j < 16; j++) {
      const f = (1 + t / ('win' === phase ? 1 : 3.55) - 0.004 * j + 0.047 * i) % 1
      const p = path.getPoint(f)
      particles.setXYZ(16 * i + j, p.x, p.y, p.z + 6)
    }
  })
  particles.needsUpdate = !0
  renderer.render(scene, camera)
}

export function economy() {
  low = !0
}
