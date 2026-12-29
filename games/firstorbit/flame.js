import * as T from './three.js'

export function nozzles(v, noise) {
  const sources = []
  function jet(parent, x, y, z, r, kind, tint) {
    const material = new T.ShaderMaterial({
      uniforms: {
        spread: {
          value: 0,
        },
        age: {
          value: 0,
        },
        level: {
          value: 1,
        },
        cloud: {
          value: noise,
        },
        glow: {
          value: new T.Color(tint),
        },
      },
      vertexShader:
        '\n varying vec3 eyeDir; varying vec3 surfaceN; varying vec2 st;\n uniform float spread;\n void main(){\n  st=uv;\n  vec3 p=position;\n  float f=1.-uv.y;\n  p.xz*=1.+(.91+spread*3.3)*f-.29*sin(f*12.8)*exp(-3.2*f);\n  p.xz*=1.+smoothstep(.25,.99,f)*.28;\n  eyeDir=-(modelViewMatrix*vec4(p,1.)).xyz;surfaceN=normalMatrix*normal;\n  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);\n }',
      fragmentShader:
        '\n varying vec3 eyeDir; varying vec3 surfaceN; varying vec2 st;\n uniform sampler2D cloud;\n uniform vec3 glow;\n uniform float age,level,spread;\n float grain(vec2 p){return texture2D(cloud,p/128.).r;}\n void main(){\n  float f=1.-st.y;\n  float rim=abs(dot(normalize(eyeDir),normalize(surfaceN)));\n  vec2 flow=vec2(st.x*13.0,f*8.6-age*8.);\n  float n=.52*grain(flow)+.281*grain(flow*2.1)+.13*grain(flow*4.4)+.069*grain(flow*9.);\n  float soot=smoothstep(.17,.88,n);\n  float col=pow(smoothstep(.012,.937,rim),1.94);\n  float hot=col*(1.-smoothstep(.02,.514+.113*soot,f))*(1.-.51*spread);\n  float diamonds=pow(.5+.5*cos(31.*log(1.+f*3.8)-age*.94),3.);\n  float tail=1.-smoothstep(.106,.944+.052*soot,f+.49*(.42-n));\n  float alpha=tail*smoothstep(.018,.82,rim+.35*(n-.63))*(.22+.54*soot+.22*diamonds)+hot*.68;\n  vec3 fire=mix(glow,vec3(1.,.975,.88),smoothstep(.12,.82,hot+.22*diamonds));\n  gl_FragColor=vec4(fire,alpha*level);\n }',
      transparent: !0,
      blending: T.AdditiveBlending,
      depthWrite: !1,
      side: T.DoubleSide,
      toneMapped: !1,
    })
    const geo = new T.CylinderGeometry(r, 0.69 * r, 1, 24, 22, !0)
    const beam = new T.Mesh(geo, material)
    beam.position.set(x, y, z)
    parent.add(beam)
    beam.visible = !1
    sources.push({
      beam,
      y,
      kind,
      r,
    })
  }
  const { r, root, id, star, pods, shuttle, r7 } = v
  const colour = star
    ? 0x67b4ff
    : 'cz5' === id || 'cz5b' === id || 'sls' === id || 'ar5' === id
      ? 0x79b8ff
      : 0xff8c27
  if ('shuttle' !== id) {
    jet(root, 0, 0.01, 0, r * (star ? 1.04 : 0.79), 'base', colour)
  } else {
    for (let j of [-1, 0, 1]) {
      jet(root, 0.92 * j, 0.71, 4.21, 0.53, 'orb', 0x82b3ff)
    }
  }
  for (let [i, [pod]] of pods.entries()) {
    jet(
      pod,
      0,
      0,
      0,
      r7 ? 0.94 : Math.max(0.28, 0.76 * (v.w || 0.71)),
      59 === v.number && i % 3 === 0 ? 'late' : 'pod',
      0xff992e,
    )
  }
  v.early ||
    'cz5b' === id ||
    shuttle ||
    jet(root, 0, v.sep - 0.59, 0, r * (star ? 0.91 : 0.49), 'upper', 0x799aff)
  v.stage4 && jet(root, 0, 22.55, 0, 0.32 * r, 'fourth', 0xb3bfff)
  v.stage3 && jet(root, 0, v.mid - 0.72, 0, 0.35 * r, 'third', 0x95bcff)
  return (game, pose, t, alt) => {
    for (let { beam, y, kind, r } of sources) {
      let a = game?.film?.time ?? -2
      let force = Math.min(1, Math.max(0, 1.43 * (a + 1.08))),
        active = !!game && !!pose && force > 0
      if (active) {
        'pod' === kind && (active = 0 === pose.shed && 0 === pose.core && !(59 === v.number && a > 2.04))
        'late' === kind && (active = 0 === pose.shed && a > 1.92)
        'base' === kind && (active = !pose.core && !pose.external)
        'orb' === kind && (active = !pose.external)
        'upper' === kind && (active = (pose.core > 0.13 || pose.flipped) && !pose.extra)
        'third' === kind && (active = pose.extra > 0.12 && !pose.fourth)
        'fourth' === kind && (active = pose.fourth > 0.12)
        let cut = game.film.plan.at.restart
        cut && a > cut - 0.7 && a < cut && (active = !1)
        game.film.plan.at.release && a >= game.film.plan.at.release - 0.36 && (active = !1)
        !game.wait || (6 !== game.film.plan.at.core && 6 !== game.film.plan.at.flare) || (active = !1)
        game.done && !game.ok && (active = !1)
      }
      beam.visible = !!active
      if (active) {
        let h = (8.4 + 5.8 * r) * (1 + 0.033 * Math.sin(34 * t) + 0.019 * Math.sin(77 * t)) * force
        beam.position.y = y - 0.5 * h
        beam.scale.set(1, h, 1)
        let u = beam.material.uniforms
        u.age.value = 0.83 * t
        u.spread.value = alt
        u.level.value = force * (0.82 - 0.42 * alt)
      }
    }
  }
}
