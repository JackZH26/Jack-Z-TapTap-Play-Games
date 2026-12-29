import * as T from 'three'
import { outline } from './island.js'

// A continuous subgrade, wet sand, eroded capes and a shallow breaker.
export function coast(scene, plan, time) {
  const strips = [],
    bottom = [],
    foam = []
  function point(vertices, pt, col) {
    vertices.push(...pt, ...col)
  }
  const paint = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 2 })
  for (const loop of outline(plan)) {
    const n = loop.length
    const bands = loop.map(([x, z], i) => {
      const a = loop[(i + n - 1) % n],
        b = loop[(i + 1) % n]
      const dx = b[1] - a[1],
        dz = a[0] - b[0],
        d = Math.hypot(dx, dz)
      const stone = Math.min(
        1,
        Math.max(0, 0.25 + 0.62 * Math.sin(0.27 * x + 0.55 * z) + 0.38 * Math.sin(z * 0.32 - 0.85 * x)),
      )
      const rough = Math.cos(2.618 * i) * 0.118 + Math.sin(1.857 * i) * 0.061
      const sand = 1 - stone
      const w = (z > 13 && z < 25 ? 1.05 : 1.63) * (0.94 + 0.28 * sand + rough)
      const colour = (c, t) => new T.Color(c).multiplyScalar(t * (1 + rough * 0.44)).toArray()
      const v = (r, h) => [x + (dx / d) * r, h, z + (dz / d) * r]
      return [
        [v(-1.35, -0.279), colour(0xecc596, 0.93)],
        [v(0.34, -0.141 + rough * 0.21), colour(0xffda9d, 1)],
        [v(0.71 + rough, -0.182 + rough * 0.29), colour(0xffda9d, 1)],
        [v(w * 0.79, -0.437 + rough * 0.95), colour(stone > 0.47 ? 0xba8966 : 0xfcd99a, 0.938)],
        [v(w, -0.81 + rough * 0.62), colour(stone > 0.38 ? 0x8a6c65 : 0xf4bd81, 0.934)],
        [v(w + 0.41, -0.947), colour(0xe9c98d, 1)],
        [v(w + 1.17, -1.026), colour(0xffeab3, 0.95)],
        [v(w + 2.1, -1.34), colour(0x69cfb8, 1)],
      ]
    })
    for (let j = 0; j < n; j++) {
      const a = bands[j],
        b = bands[(j + 1) % n]
      for (let k = 0; k < b.length - 1; k++)
        for (const q of [a[k], a[k + 1], b[k], a[k + 1], b[k + 1], b[k]]) point(strips, ...q)
      for (const [seg, v] of [
        [a, 0],
        [a, 1],
        [b, 0],
        [a, 1],
        [b, 1],
        [b, 0],
      ]) {
        const [x, , z] = seg[5 + v][0]
        foam.push(x, -0.923, z, v, j, 0)
      }
    }
    // Fill the footprint beneath destroyed sugar paving. No permanent props.
    const poly = loop.map(([x, z]) => new T.Vector2(x, z))
    for (const tri of T.ShapeUtils.triangulateShape(poly, []))
      for (const vi of tri) point(bottom, [poly[vi].x, -0.28, poly[vi].y], [0.675, 0.457, 0.291])
  }
  function build(data, mat) {
    const g = new T.BufferGeometry(),
      buf = new T.InterleavedBuffer(new Float32Array(data), 6)
    g.setAttribute('position', new T.InterleavedBufferAttribute(buf, 3, 0))
    g.setAttribute('color', new T.InterleavedBufferAttribute(buf, 3, 3))
    g.computeVertexNormals()
    scene.add(new T.Mesh(g, mat))
  }
  build(strips, paint)
  build(bottom, paint)
  build(
    foam,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { time },
      vertexShader: `attribute vec3 color;varying vec2 uv2d;void main(){
      uv2d=color.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `uniform float time;varying vec2 uv2d;void main(){
      float x=uv2d.x,v=uv2d.y;
      float w=.41+.1*sin(time*1.62+v*.95)+.049*sin(v*3.3-time);
      float foam=(1.-smoothstep(.04,.24,abs(x-w)))+.56*(1.-smoothstep(0.,.07,abs(x-w-.37)));
      gl_FragColor=vec4(.89,1.,.96,.83*foam+.23*(1.-x));
    }`,
    }),
  )
}
