import * as T from 'three'

// Inverted skinned hulls use the same joints, positions and expression weights.
// Keep fine filaments, eyes, lips, freckles and trim out of the ink pass.
export function contour(root) {
  const tones = [
    [0x301726, 1.46, 0.87, 'Locks Crown Waves'],
    [0x703024, 1.39, 0.87, 'FBX_Face Complexion FBX_Body FBX_Hands'],
    [0x763b21, 1.27, 0.77, 'Hoodie Hood HoodRoll Sleeves CuffRib'],
    [0x102c43, 1.55, 0.84, 'Gator Paws JawSkin Snout Scutes Flukes Silks DivingSuit Sleeve Tights'],
    [0x571b32, 1.45, 0.85, 'ClockCase Boot Petals Epaulet'],
    [
      0x181934,
      1.37,
      0.93,
      'Glove Wrist Fingers Cargo Patch Patella Shank Greave Socket HighTops Sole Tread Undershirt',
    ],
  ]
  const viewport = new T.Vector2()
  const materials = tones.map(([color, width, opacity]) => {
    const mat = new T.MeshBasicMaterial({
      color,
      side: T.BackSide,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    })
    mat.onBeforeCompile = (s) => {
      s.uniforms.screenSize = { value: viewport }
      s.uniforms.inkWidth = { value: width }
      s.vertexShader =
        'uniform vec2 screenSize;uniform float inkWidth;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        // Normal reversal is already applied for BackSide. Project into CSS
        // pixels to preserve the contour through lens changes and rotation.
        vec3 n=-normalize(transformedNormal);
        vec2 dir=n.xy;
        if(isPerspectiveMatrix(projectionMatrix)){
          dir+=mvPosition.xy*n.z/max(.05,gl_Position.w);
        }
        float size=.685*screenSize.y*projectionMatrix[1][1]*length(modelViewMatrix[1].xyz)/max(.05,gl_Position.w);
        float weight=mix(.24,.71,smoothstep(32.,270.,size))+.38*smoothstep(400.,1670.,size);
        dir*=inversesqrt(max(dot(dir,dir),.36));
        gl_Position.xy+=2.*gl_Position.w*dir*weight*inkWidth/screenSize;
        gl_Position.z+=.00004*gl_Position.w;
      `,
        )
    }
    return mat
  })
  const children = []
  root.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return
    const index = tones.findIndex(([, , , names]) => names.split(' ').includes(mesh.name))
    if (index < 0) return
    const shell = new T.SkinnedMesh(mesh.geometry, materials[index])
    shell.name = 'Contour_' + mesh.name
    shell.bindMode = mesh.bindMode
    shell.bind(mesh.skeleton, mesh.bindMatrix)
    if (mesh.morphTargetInfluences) shell.morphTargetInfluences = mesh.morphTargetInfluences
    shell.frustumCulled = false
    shell.renderOrder = -2
    shell.onBeforeRender = (renderer) => renderer.getSize(viewport)
    children.push([mesh, shell])
  })
  for (const [mesh, shell] of children) mesh.add(shell)
  return children.length
}
