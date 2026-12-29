import * as T from 'three'
function randomSequence(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
}
const rand = randomSequence(71672)
export const rng = (a = 0, b = 1) => a + (b - a) * rand()
export const V = (...args) => new T.Vector3(...args)
export const tau = Math.PI * 2
const up = V(0, 1, 0)
const geo = {
  box: new T.BoxGeometry(1, 1, 1),
  post: new T.CylinderGeometry(1, 1, 1, 12),
  stem: new T.CylinderGeometry(0.74, 1, 1, 6, 1, true),
  rod: new T.CylinderGeometry(1, 1, 1, 6, 1, true),
  bead: new T.SphereGeometry(1, 6, 4),
  blob: new T.IcosahedronGeometry(1, 0),
  twig: new T.CylinderGeometry(0.56, 1, 1, 4, 1, true),
  urn: new T.CylinderGeometry(1, 0.68, 1, 16),
  tile: new T.CylinderGeometry(1, 1, 1, 8),
  cap: new T.CylinderGeometry(0.68, 1, 1, 12),
}
// A fluted canopy. Its lobes keep the pine silhouettes irregular from above.
const crown = new T.SphereGeometry(1, 8, 4)
const coords = crown.attributes.position
for (let j = 0; j < coords.count; j++) {
  const p = V().fromBufferAttribute(coords, j)
  const phi = Math.atan2(p.x, p.z)
  const q = Math.sin(phi * 7.0 + p.y * 0.4) * 0.13 + Math.cos(phi * 5.0) * 0.14
  coords.setXYZ(j, p.x * (1 + q), p.y + q * (1 - p.y * p.y) * 0.95, p.z * (1 + q))
}
crown.computeVertexNormals()
geo.crown = crown
export function workshop(scene, mobile = false) {
  const batches = new Map(),
    surfaces = [],
    stack = []
  let base = new T.Matrix4()
  const mat = new T.MeshLambertMaterial()
  const glow = new T.MeshBasicMaterial()
  glow.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 modelPos;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nmodelPos=position;')
    s.fragmentShader =
      'varying vec3 modelPos;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float f=length(modelPos.xy*vec2(1.05,1.40)+vec2(.01,.26));
      diffuseColor.rgb*=vec3(2.45,2.03,1.46)*(.26+exp(-3.*f*f));
      diffuseColor.rgb+=vec3(.25,.099,.015)*exp(-5.*f*f);
    `,
      )
  }
  const silk = new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.43 })
  const noise = new Uint8Array(512 * 512)
  for (let i = 0; i < noise.length; i++) noise[i] = rng() * 255
  const grain = new T.DataTexture(noise, 512, 512, T.RedFormat)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.magFilter = T.LinearFilter
  grain.generateMipmaps = true
  grain.minFilter = T.LinearMipMapLinearFilter
  grain.needsUpdate = true
  // World-anchored surface variation stays put through the whole orbit.
  mat.onBeforeCompile = (s) => {
    s.uniforms.pattern = { value: grain }
    s.vertexShader =
      'varying vec3 pWorld;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
       #include <project_vertex>
       vec4 w=vec4(transformed,1.);
       #ifdef USE_INSTANCING
       w=instanceMatrix*w;
       #endif
       pWorld=(modelMatrix*w).xyz;
    `,
      )
    s.fragmentShader =
      'uniform sampler2D pattern; varying vec3 pWorld;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
       #include <color_fragment>
       vec2 st=(pWorld.xz+vec2(.48,.94)*pWorld.y);
       float fine=texture2D(pattern,st*.126).r-.5;
       float m=texture2D(pattern,st*.0098).r-.5;
       float patches=texture2D(pattern,st*.0014).r-.5;
       diffuseColor.rgb*=1.+.24*fine+.13*m+.13*patches;
    `,
      )
  }
  function local(x, y, z, angle, s, fn) {
    stack.push(base)
    base = base
      .clone()
      .multiply(
        new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromAxisAngle(up, angle), V(s, s, s)),
      )
    fn()
    base = stack.pop()
  }
  const unit = new T.Quaternion(),
    tmp = new T.Matrix4(),
    rot = new T.Quaternion()
  const color = new T.Color()
  function part(type, c, x, y, z, w, h, d, q = unit, material = mat) {
    // Split dense tree batches into cells so the frustum can reject them.
    const tree = type === 'crown' || type === 'twig' || type === 'blob' || type === 'stem'
    const region = tree
      ? '_' + Math.floor((base.elements[12] + 8) / 16) + '_' + Math.floor((base.elements[14] + 8) / 16)
      : type === 'box' || type === 'post'
        ? '_' + Math.round(base.elements[12] / 32) + '_' + Math.round(base.elements[14] / 32)
        : ''
    const key = type + '_' + material.id + region
    if (!batches.has(key)) batches.set(key, { type, material, matrices: [], colors: [] })
    const b = batches.get(key)
    tmp.compose(V(x, y, z), q, V(w, h, d)).premultiply(base)
    tmp.toArray(b.matrices, b.matrices.length)
    color.set(c).toArray(b.colors, b.colors.length)
  }
  function box(c, x, y, z, w, h, d, material) {
    part('box', c, x, y, z, w, h, d, unit, material)
  }
  function round(c, x, y, z, r, h, r2 = r, type = 'bead', material) {
    part(type, c, x, y, z, r, h, r2, unit, material)
  }
  function post(c, x, y, z, r, h, type = 'post', material) {
    round(c, x, y, z, r, h, r, type, material)
  }
  function beam(c, a, b, r, type = 'rod', material) {
    const dv = V().subVectors(b, a),
      len = dv.length()
    if (len < 0.0001) return
    rot.setFromUnitVectors(up, dv.normalize())
    part(type, c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, len, r, rot, material)
  }
  function surface(vertices, indices, colours) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    g.applyMatrix4(base)
    surfaces.push(g)
  }
  function finish() {
    for (const b of batches.values()) {
      const n = b.colors.length / 3
      const mesh = new T.InstancedMesh(geo[b.type], b.material, n)
      mesh.instanceMatrix.array.set(b.matrices)
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(b.colors), 3)
      mesh.castShadow = mesh.receiveShadow = b.material !== glow
      scene.add(mesh)
    }
    const roofMat = mat.clone()
    roofMat.onBeforeCompile = mat.onBeforeCompile
    roofMat.vertexColors = true
    roofMat.side = T.DoubleSide
    // Split roof slopes into zones for frustum culling as the horse turns.
    const zones = new Map()
    for (const geom of surfaces) {
      geom.computeBoundingBox()
      const c = geom.boundingBox.getCenter(V()),
        key = [Math.round(c.x / 36), Math.round(c.z / 36)].join('/')
      if (!zones.has(key)) zones.set(key, [])
      zones.get(key).push(geom)
    }
    for (const surfaces of zones.values()) {
      const totals = surfaces.reduce(
        ([v, i], g) => [v + g.attributes.position.count, i + g.index.count],
        [0, 0],
      )
      const surfaceMesh = new T.BufferGeometry()
      for (const name of ['position', 'normal', 'color']) {
        const a = new Float32Array(totals[0] * 3)
        let p = 0
        for (const g of surfaces) {
          a.set(g.attributes[name].array, p)
          p += g.attributes[name].array.length
        }
        surfaceMesh.setAttribute(name, new T.BufferAttribute(a, 3))
      }
      const idx = new Uint32Array(totals[1])
      let vi = 0,
        j = 0
      for (const g of surfaces) {
        for (const k of g.index.array) idx[j++] = k + vi
        vi += g.attributes.position.count
      }
      surfaceMesh.setIndex(new T.BufferAttribute(idx, 1))
      const m = new T.Mesh(surfaceMesh, roofMat)
      m.castShadow = m.receiveShadow = true
      scene.add(m)
    }
    surfaces.length = 0
    batches.clear()
  }
  return { box, post, round, beam, part, surface, local, finish, glow, silk, mat, mobile }
}
