import { T, rng, vec } from './art.js'

import { cover } from './landscape.js'

export function starIcon() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  const points = Array.from(
    {
      length: 10,
    },
    (_, i) => {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 29 : 64
      return [64 + Math.sin(a) * r, 68 - Math.cos(a) * r]
    },
  )
  const facets = [
    '#ffdf56',
    '#fff8ad',
    '#ffb414',
    '#dc7707',
    '#ffbd12',
    '#ff9911',
    '#ffcc25',
    '#fff69d',
    '#ffd62f',
    '#fffbb8',
  ]
  points.forEach(([x, y], i) => {
    c.beginPath()
    c.moveTo(64, 64)
    c.lineTo(x, y)
    c.lineTo(...points[(i + 1) % 10])
    c.closePath()
    c.strokeStyle = c.fillStyle = facets[i]
    c.fill()
    c.stroke()
  })
  document.documentElement.style.setProperty('--pickup', 'url(' + canvas.toDataURL() + ')')
}

function particles(count, kind) {
  const pos = new T.BufferAttribute(new Float32Array(3 * count), 3).setUsage(T.DynamicDrawUsage)
  const geometry = new T.BufferGeometry()
  const data = new T.BufferAttribute(new Float32Array(4 * count), 4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', pos)
  geometry.setAttribute('tint', data)
  const material = new T.ShaderMaterial({
    uniforms: {
      pixels: {
        value: 1,
      },
    },
    transparent: !0,
    depthWrite: !1,
    blending: 'star' === kind ? T.AdditiveBlending : T.NormalBlending,
    vertexShader:
      '\n      attribute vec4 tint;\n      uniform float pixels;\n      varying vec4 color;\n      void main(){\n        vec4 p=modelViewMatrix*vec4(position,1.);\n        gl_Position=projectionMatrix*p;\n        gl_PointSize=clamp(abs(tint.w)*pixels/max(.1,-p.z),1.,156.);\n        color=tint;\n      }',
    fragmentShader: `\n      varying vec4 color;\n      void main(){\n        vec2 p=abs(gl_PointCoord*2.-1.);\n        ${'star' === kind ? 'float a=color.w < 0. ? .26*pow(max(0.,1.-dot(p,p)),2.) : 1.-smoothstep(.05,.95,p.x+p.y+8.*p.x*p.y);' : 'float a=.28*(1.-smoothstep(.04,1.,dot(p,p)));'}\n        gl_FragColor=vec4(color.rgb,a);\n        #include <colorspace_fragment>\n      }`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = !1
  return {
    points,
    pos,
    data,
    finish(size, px) {
      geometry.setDrawRange(0, size)
      points.visible = size > 0
      material.uniforms.pixels.value = px
      pos.needsUpdate = data.needsUpdate = !0
    },
  }
}

export function wake(road) {
  const rand = rng(731),
    dust = particles(40, 'dust'),
    lights = particles(32, 'star')
  const motes = Array.from(
    {
      length: 40,
    },
    () => ({
      p: vec(),
      v: vec(),
      life: 0,
    }),
  )
  const contact = vec(),
    point = vec()
  const sand = new T.Color(0xe4aa6c),
    snow = new T.Color(0xe2f3ff),
    tint = new T.Color()
  road.add(dust.points, lights.points)
  let cursor = 0,
    carry = 0
  return {
    reset: function reset() {
      for (const m of motes) {
        m.life = 0
      }
      carry = 0
      dust.points.visible = lights.points.visible = !1
    },
    update: function update(dt, wheel, grounded, distance, time, segments, pixels) {
      if (grounded) {
        wheel.getWorldPosition(contact)
        carry += 58 * dt
        while (carry >= 1) {
          carry--
          const mote = motes[cursor++ % motes.length]
          mote.p.copy(contact)
          mote.p.y -= 0.28
          mote.p.x += 0.19 * (rand() - 0.5)
          mote.p.z += 0.19
          mote.v.set(2.41 * (rand() - 0.5), 0.38 + 0.98 * rand(), 2.5 * rand())
          mote.life = 0.18 + 0.23 * rand()
        }
      }
      let n = 0
      tint.copy(sand).lerp(snow, cover(distance, 3))
      for (const m of motes) {
        if (!(m.life <= 0)) {
          m.p.addScaledVector(m.v, dt)
          m.life -= dt
          if (!(m.life <= 0)) {
            dust.pos.setXYZ(n, m.p.x, m.p.y, m.p.z)
            dust.data.setXYZW(n++, tint.r, tint.g, tint.b, 0.49 * Math.sin(7.2 * m.life))
          }
        }
      }
      dust.finish(n, pixels)
      n = 0
      for (const segment of segments) {
        for (const item of segment.items) {
          if ('star' !== item.kind || !item.mesh.visible || item.s < distance - 1 || item.s > distance + 48) {
            continue
          }
          item.mesh.getWorldPosition(point)
          const pulse = 0.5 + 0.5 * Math.sin(6 * time + item.s + 2 * item.lane)
          lights.pos.setXYZ(n, point.x - 0.19, point.y + 0.28, point.z + 0.17)
          lights.data.setXYZW(n++, 1, 0.93, 0.61, 0.13 + 0.3 * pulse)
          lights.pos.setXYZ(n, point.x, point.y, point.z - 0.06)
          lights.data.setXYZW(n++, 1, 0.42, 0.015, -1.3)
        }
      }
      lights.finish(n, pixels)
    },
  }
}
