import * as T from 'three'
// Ribbons follow the animated head via damped springs.
export function createMantle(group, model, tail) {
  const head = model.getObjectByName('mixamorigHead'),
    neck = model.getObjectByName('mixamorigNeck')
  const N = 13,
    root = new T.Vector3(),
    back = new T.Vector3(),
    vec = new T.Vector3()
  const heading = new Float32Array(N + 1),
    speed = new Float32Array(N + 1)
  const orient = new T.Quaternion(),
    local = new T.Quaternion(),
    offset = new T.Vector3()
  let valid = false,
    flow = 0,
    wind = 0,
    bias = 0,
    flick = 0
  const strips = []
  // One disjoint indexed surface for the locks. Twelve different bends,
  // one draw in the colour, reflection, shadow and silhouette passes.
  const meshes = []
  function sheet(width, n, coats, mat) {
    const count = coats?.length || 1,
      span = (n + 1) * (N + 1),
      tint = new T.Color()
    const geom = new T.BufferGeometry(),
      indices = [],
      uv = [],
      colors = []
    const pos = new T.BufferAttribute(new Float32Array(span * count * 3), 3).setUsage(T.DynamicDrawUsage)
    for (let k = 0; k < count; k++) {
      const base = k * span
      if (coats) tint.setHex(coats[k])
      for (let y = 0; y <= N; y++)
        for (let x = 0; x <= n; x++) {
          uv.push(x / n, 1 - y / N)
          if (coats) colors.push(tint.r, tint.g, tint.b)
          if (y < N && x < n) {
            const a = base + y * (n + 1) + x,
              b = a + n + 1
            indices.push(a, b, a + 1, b, b + 1, a + 1)
          }
        }
      strips.push({ n, r: coats ? k : -1, pos, base, width: coats ? width + (0.011 * (k % 4)) / 3 : width })
    }
    geom.setIndex(indices)
    geom.setAttribute('position', pos)
    geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (coats) geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const mesh = new T.Mesh(geom, mat)
    mesh.frustumCulled = false
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    meshes.push(geom)
    group.add(mesh)
  }
  function shade(material, hair) {
    material.customProgramCacheKey = () => (hair ? 'filament' : 'fabric')
    material.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec2 detail;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ndetail=uv;')
      const fx = hair
        ? `
    float q=detail.x+.008*sin(detail.y*16.);
    float detailWeight=1.-smoothstep(.009,.068,fwidth(q));
    float tex=.84+detailWeight*(.116*sin(q*44.)+.071*cos(q*77.));
    vec3 T=dFdx(vViewPosition)*dFdy(detail.x)-dFdy(vViewPosition)*dFdx(detail.x);
    T/=max(length(T),1e-7);
    float strand=dot(T,normalize(normalize(vViewPosition)+vec3(-.49,.73,.38)));
    float band=pow(max(0.,1.-strand*strand),29.);
    outgoingLight*=tex*(.67+.33*sin(detail.x*3.14));
    outgoingLight+=vec3(.082,.117,.182)*band;
    float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    if(peak>.24)outgoingLight*=(.24+.35*(1.-exp(-2.4*(peak-.24))))/peak;`
        : `
    float fold=detail.x*5.+detail.y*.37;
    float d=min(detail.x,1.-detail.x);
    float strand=sin(332.*detail.x+detail.y*27.)*sin(464.*detail.y);
    float satin=.76+.15*sin(6.28*fold)+.06*sin(12.56*fold)+.04*strand;
    outgoingLight*=satin*(.47+.52*smoothstep(.02,.74,detail.y));
    vec2 p=(detail-vec2(.5,.428))*vec2(1.,1.72);
    float r=length(p);
    float ang=atan(p.y,p.x);
    float fw=min(.035,max(.003,fwidth(r)));
    float edgeDist=min(abs(d-.028),abs(d-.054)+.004);
    float hem=.108+abs(p.x)*.108+.015*cos(detail.x*82.);
    float pattern=min(edgeDist,abs(detail.y-hem));
    float ink=1.-smoothstep(.004,.006+fw,pattern);
    float curve=min(abs(r-.143),abs(r-.115)+.004);
    float rays=abs(fract(.5+ang*3.81972)-.5)*.052;
    float longRay=.184+.079*pow(.5+.5*cos(ang*8.),3.);
    float halo=1.-smoothstep(.003,.004+fw,curve);
    halo+=smoothstep(.14,.153,r)*(1.-smoothstep(longRay-fw,longRay+fw,r))*(1.-smoothstep(.003,.007+fw*.33,rays));
    float star=abs(p.x)*1.6+abs(p.y)*.69;
    halo+=1.-smoothstep(.037,.04+fw,star);
    halo+=smoothstep(.152,.18,r)*(1.-smoothstep(.378,.399,r))*(1.-smoothstep(.003,.008+fw,abs(p.x)));
    float moon=smoothstep(.09,.095+fw,length(p+vec2(.032,.015)))*(1.-smoothstep(.096,.103+fw,r));
    float facing=abs(dot(normal,normalize(vViewPosition)));
    vec3 thread=vec3(.511,.264,.087)*(.54+.37*pow(1.-facing,1.4)+.13*strand+.08*sin(61.*detail.x));
    float threadMask=clamp(.76*ink+halo+moon,0.,1.)*(.8+.2*satin);
    outgoingLight=mix(outgoingLight,thread,threadMask);
    outgoingLight+=vec3(.114,.015,.024)*pow(1.-facing,2.45);`
      s.fragmentShader =
        'varying vec2 detail;\n' +
        s.fragmentShader.replace('#include <opaque_fragment>', fx + '\n#include <opaque_fragment>')
    }
    return material
  }
  const silk = new T.MeshStandardMaterial({
    color: 0x750d18,
    side: T.DoubleSide,
    roughness: 0.67,
    metalness: 0.04,
  })
  sheet(0.285, 42, null, shade(silk, false))
  const strand = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.44,
    metalness: 0.11,
    emissive: 0x111019,
  })
  sheet(
    0.01,
    4,
    Array.from({ length: 12 }, (_, j) => [0xd6d2cc, 0xf4f0ef, 0xb3b3bb, 0xd5d8dd][j % 4]),
    shade(strand, true),
  )
  function update(dt, theta, moving, cast, pose) {
    dt = Math.min(dt, 0.035)
    wind += dt
    if (!valid) {
      heading.fill(theta)
      valid = true
    }
    flow += (moving - flow) * (1 - Math.exp(-dt * 6.2))
    bias += ((pose?.side || 0) - bias) * (1 - Math.exp(-dt * 9.5))
    const lift = (pose?.flare || 0) * 0.34 + (pose?.air || 0) * 0.53 + cast * 0.11
    flick += (lift - flick) * (1 - Math.exp(-dt * (lift > flick ? 16 : 6.4)))
    for (let k = 0; k < 3; k++)
      for (let j = 0; j <= N; j++) {
        const h = dt / 3,
          delta = (j ? heading[j - 1] : theta) - heading[j],
          a = Math.atan2(Math.sin(delta), Math.cos(delta))
        speed[j] += (a * 2350 - speed[j] * 78) * h
        heading[j] += speed[j] * h
      }
    const drift = Math.sin(heading[6] - theta)
    tail.value.set(
      -0.111 * drift + 0.019 * Math.sin(wind * 3) - 0.083 * bias,
      0.066 * flow + 0.083 * flick,
      -0.105 * flow - 0.039 * flick - 0.011 * Math.sin(wind * 2.7),
    )
    // Getters update ancestors.
    if (head && neck) {
      group.worldToLocal(head.getWorldPosition(root))
      group.getWorldQuaternion(local).invert()
      head.getWorldQuaternion(orient).premultiply(local)
      group.worldToLocal(neck.getWorldPosition(back))
    } else {
      root.set(0, 0.91, 0)
      back.set(0, 0.83, 0)
    }
    for (const { n, r, pos, base, width } of strips) {
      let hair = r >= 0,
        u = hair ? (r - 5.5) / 5.5 : 0
      vec.copy(hair ? root : back)
      if (hair) vec.add(offset.set(u * 0.029, 0.043, -0.054).applyQuaternion(orient))
      else {
        vec.y -= 0.018
        vec.z -= 0.092
      }
      const length = hair ? 0.368 + 0.089 * Math.cos(r * 7.49) : 0.619
      for (let j = 0; j <= N; j++) {
        let a = j / N,
          turn = heading[Math.floor(j * (hair ? 0.8 : 0.64))] - theta
        let bend =
          bias * a * 0.76 +
          (hair ? 0.68 : 0.48) * Math.sin(turn) * Math.min(a * 2, 1) +
          u * a * 0.246 +
          (hair ? 0.18 : 0.127) * Math.sin(6 * a - 3 * wind + u * 2)
        let sweep =
          0.225 +
          0.67 * flow +
          0.54 * Math.exp(-6 * a) +
          0.106 * a * Math.sin(6 * wind - 7 * a + u * 2) +
          (hair ? 0.132 + 0.205 * (1 - flow) + 0.078 * Math.sin(5 * a + u * 3) : 0) +
          flick * (0.31 + 0.69 * a)
        const sb = Math.sin(bend),
          cb = Math.cos(bend),
          ss = Math.sin(sweep)
        if (j > 0) {
          vec.x -= (sb * ss * length) / N
          vec.z -= (cb * ss * length) / N
          vec.y -= (Math.cos(sweep) * length) / N
        }
        for (let i = 0; i <= n; i++) {
          let v = i / n - 0.5,
            spread = width * v * (hair ? 1 - a ** 2.2 : 1 + 0.72 * a)
          const z = hair
            ? 0.005 * Math.cos(v * 5)
            : 0.023 * Math.sin(27 * v + 6 * a + wind * 2) * (0.54 + a) +
              0.008 * Math.sin(v * 43 - 5 * a + wind * 3) +
              0.081 * v * v * Math.sin(7 * a - 3 * wind)
          const hem = hair
            ? 0.009 * Math.sin(u * 4 + a * 9)
            : a ** 7 * (0.042 * Math.sin(i * 1.22) + 0.018 * Math.cos(i * 2) + 0.038 * Math.sin(i * 0.33))
          pos.setXYZ(base + j * (n + 1) + i, vec.x + spread * cb, vec.y + hem, vec.z - spread * sb + z)
        }
      }
    }
    for (const geometry of meshes) {
      geometry.attributes.position.needsUpdate = true
      geometry.computeVertexNormals()
    }
  }
  return update
}
