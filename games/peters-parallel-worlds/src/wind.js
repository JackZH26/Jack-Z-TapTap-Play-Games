import * as T from 'three'

// The lag, rise and pitch sequence follows tokyo-platform/src/lift.ts (MIT).
// A single draw call carries all the individually bent and printed slips.
function slip() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 112
  const g = canvas.getContext('2d')
  g.fillStyle = '#fff6d6'
  g.fillRect(0, 0, 256, 112)
  g.fillStyle = '#fa764a'
  g.fillRect(0, 0, 256, 15)
  g.fillStyle = '#674541'
  g.font = 'bold 30px Georgia'
  g.fillText('TOKYO', 12, 50)
  g.fillRect(10, 57, 161, 2)
  g.font = 'bold 26px monospace'
  g.fillText('2026', 11, 89)
  g.strokeStyle = '#e53b27'
  g.lineWidth = 6
  g.beginPath()
  g.arc(190, 63, 32, 0, Math.PI * 2)
  g.stroke()
  g.fillStyle = '#ca3721'
  g.fillText('01', 174, 72)
  for (let i = 0; i < 11; i++) g.fillRect(84 + i * 6, 70, (i % 3) + 1, 25)
  g.save()
  g.strokeStyle = '#994432aa'
  g.lineWidth = 2
  g.setLineDash([4, 3])
  g.beginPath()
  g.moveTo(146, 0)
  g.lineTo(146, 112)
  g.stroke()
  g.restore()
  for (const x of [0, 146, 256])
    for (const y of x === 146 ? [0, 112] : [56]) {
      g.globalCompositeOperation = 'destination-out'
      g.beginPath()
      g.arc(x, y, x === 146 ? 5 : 10, 0, 6.2832)
      g.fill()
    }
  g.globalCompositeOperation = 'source-over'
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function paperWind(scene) {
  let n = 3031
  const rand = () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296
  const total = 218
  const geo = new T.PlaneGeometry(1, 0.438, 8, 2)
  const vertices = geo.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    vertices.setZ(i, 0.21 * x * x - 0.05 * Math.sin(x * 5) + vertices.getY(i) * x * 0.16)
  }
  geo.computeVertexNormals()
  const map = slip()
  const mat = new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffc981,
    emissiveIntensity: 0.65,
    roughness: 0.88,
    side: T.DoubleSide,
    alphaTest: 0.33,
  })
  const air = { value: 0 }
  mat.onBeforeCompile = (s) => {
    s.uniforms.breeze = air
    s.vertexShader =
      'uniform float breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      vec3 transformed=position;
      float q=breeze+float(gl_InstanceID)*5.29;
      transformed.z+=.043*sin(q+7.*position.x)*(.48+position.x)+.085*position.y*cos(q);
    `,
      )
    // Print on both faces of each slip, readable whichever side turns towards us.
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
      vec2 printUV=gl_FrontFacing?vMapUv:vec2(1.-vMapUv.x,vMapUv.y);
      diffuseColor*=texture2D(map,printUV);
    `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance*=texture2D(emissiveMap,printUV).rgb;',
      )
  }
  const tickets = new T.InstancedMesh(geo, mat, total)
  tickets.instanceMatrix.setUsage(T.DynamicDrawUsage)
  tickets.frustumCulled = false
  scene.add(tickets)
  const transform = new T.Object3D()
  const data = Array.from({ length: total }, (_, i) => {
    const deep = i > 70
    const z = deep ? 3 + rand() * 10 : 1.52 + rand() * 2.72
    const x = deep ? -0.95 + rand() * 5.1 : 2.53 + rand() * 1.63
    const y = i < 26 ? 1.7 + rand() * 0.98 : rand() ** 0.84 * (deep ? 3.67 : 2.48)
    return {
      x,
      y,
      z,
      size: 0.123 + rand() * 0.092,
      delay: rand() * 0.36,
      spin: rand() * 6.28,
      turn: rand() * 6.28,
    }
  })
  return (t, f, end, hits) => {
    const phase = T.MathUtils.smootherstep(f, 0.04, 1)
    air.value = 4.1 * t
    const urge = end < 0 ? 0 : T.MathUtils.smoothstep(end, 0, 1.56)
    mat.emissiveIntensity = 0.27 + 0.54 * phase + hits * 0.04
    tickets.visible = f > 0.02 && end < 1.56
    if (!tickets.visible) return
    for (let i = 0; i < total; i++) {
      const { x, y, z, size, delay, spin, turn } = data[i]
      const up = T.MathUtils.smoothstep(f, delay * 0.86, 0.64 + delay)
      const a = spin + phase * 2.4 + t * 0.36
      const lift = 0.02 + up * (y + 0.08 * Math.sin(a))
      const pull = urge ** (1.1 + delay * 3)
      const depth = z + pull * 17
      transform.position.set(
        x + 0.17 * up * Math.sin(a + turn) + pull * (2.3 + depth * 0.78 - x),
        lift + pull * (1.53 + depth * 0.39 - lift),
        10.26 - depth + 0.13 * up * Math.cos(a),
      )
      transform.rotation.set(
        -Math.PI / 2 + up * (1.24 + 0.76 * Math.cos(turn + 0.54 * t) + 5.3 * phase),
        turn + phase * 1.64 + 0.22 * Math.sin(a),
        0.65 * Math.sin(a) + spin + 0.11 * t + 4 * pull,
        'YXZ',
      )
      transform.scale.setScalar(size * up * (1 - 0.82 * pull))
      transform.updateMatrix()
      tickets.setMatrixAt(i, transform.matrix)
    }
    tickets.instanceMatrix.needsUpdate = true
  }
}
