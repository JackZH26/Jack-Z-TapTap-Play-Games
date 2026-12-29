// Near and far fish share the same body stations and fin anchors. Based on
// Codevember 17's fish-geometry, fin kinematics and scale coordinates (MIT).
import { alarm, clockScene } from './encounters'
import * as T from 'three'
import { createFishGeometry } from './codevember/fish-geometry'
import { school, smooth, mix, orb, clamp } from './journey'

const TAU = Math.PI * 2
const schools = [
  ['garibaldi', 0xff8d18, 0x85281b, 0xfff5ba],
  ['senorita', 0x1fceec, 0x153b7b, 0xcaffff],
  ['blacksmith', 0xff5293, 0x71165e, 0xffdece],
  ['blacksmith', 0x88df49, 0x035652, 0xf6ffad],
]
function skin(i) {
  const [, flank, back, belly] = schools[i]
  const uniforms = {
    submerged: { value: 0 },
    time: { value: 0 },
    fade: { value: 1 },
    type: { value: i },
    surge: { value: 0 },
    mid: { value: new T.Color(flank) },
    topTone: { value: new T.Color(back) },
    bottomTone: { value: new T.Color(belly) },
  }
  const m = new T.ShaderMaterial({
    uniforms,
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: true,
    vertexShader: `
      attribute float part;
      attribute vec4 finMotion;
      attribute vec3 finAnchor;
      uniform float time,type,surge,submerged;
      varying vec3 N,P,pigment;
      varying vec2 st;
      varying float section,phase;
      void main(){
        float seed=float(gl_InstanceID)*2.39996+type*4.2;
        float beat=time*(5.2+.56*type+.56*sin(seed))+seed;
        float bend=sin(time*(1.25+.11*type)+seed*.83);
        float delay=3.9*position.x+beat+.53*bend;
        vec3 p=position;
        // Sculling fin rotates from its root, followed by an elastic fin tip.
        float swing=finMotion.x*(.38+.52*sin(beat*1.2-finMotion.y*.87));
        vec2 paddle=(p-finAnchor).xz;
        p.xz=finAnchor.xz+mat2(cos(swing),-sin(swing),sin(swing),cos(swing))*paddle;
        float hinge=finMotion.y*finMotion.z;
        p.z+=.019*hinge*sin(delay*1.42+uv.x*5.);
        float a=max(.0,.32-p.x);
        float swingTail=(.16+surge*.078)*a*a;
        // Each turn travels from snout to tail, with the fins still
        // attached to their local anchors. Use the derivative for shading.
        float flex=.34*bend+.09*sin(time*2.8+seed);
        p.z+=swingTail*sin(delay)+flex*p.x*p.x;
        p.y+=.012*cos(delay)+.016*hinge*sin(beat);
        float slope=3.9*swingTail*cos(delay)-2.*a*(.16+surge*.078)*sin(delay);
        vec3 n=normal;
        n.x-=n.z*(slope+2.*flex*p.x);
        mat4 mat=modelViewMatrix*instanceMatrix;
        vec4 eye=mat*vec4(p,1.);
        eye.xy+=submerged*vec2(.018*sin(eye.y*48.+2.*time+cos(eye.x)),.008*cos(eye.x*23.-time));
        N=normalize(mat3(mat)*n);P=eye.xyz;st=uv;section=part;pigment=color;phase=seed;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      uniform vec3 mid,topTone,bottomTone;
      uniform float time,fade,type,surge,submerged;
      varying vec3 N,P,pigment;
      varying vec2 st;
      varying float section,phase;
      float ridge(float x,float w){return exp(-x*x/(w*w));}
      float hash(vec2 p){return fract(sin(dot(p,vec2(17.71,67.31)))*3271.6);}
      void main(){
        vec3 n=normalize(N);vec3 V=normalize(-P);
        n=faceforward(n,-V,n);
        float h=st.y,u=st.x;
        float view=clamp(dot(n,V),0.,1.);
        float rim=pow(1.-view,2.5);
        float alpha=1.;
        vec3 L=normalize(vec3(-.42,.86,.54));
        float spec=pow(max(0.,dot(n,normalize(V+L))),37.);
        vec3 sk=mid;
        float sx=u*25.,sy=h*11.;
        float detail=1.-smoothstep(.44,1.15,max(fwidth(sx),fwidth(sy)));
        float stripe=0.;
        if(section<.5){
          sk=mix(bottomTone,mid,smoothstep(.06,.44,h));
          sk=mix(sk,topTone,smoothstep(.5,.99,h)*.89);
          float band=u+.094*pow(h-.54,2.)*4.;
          if(type<.5){
            float mark=min(abs(band-.34),abs(band-.74));
            sk=mix(sk,topTone,.90*(1.-smoothstep(.048,.068,mark)));
            sk=mix(sk,bottomTone,1.-smoothstep(.027,.042,mark));
          }else if(type<1.5){
            float side=h-.52-.13*sin(3.1*u);
            sk=mix(sk,topTone,.82*ridge(side,.126));
            stripe=ridge(side-.066,.04);
          }else if(type<2.5){
            float saddle=sin(19.*u+2.2*h);
            sk=mix(sk,topTone,.82*smoothstep(.09,.88,saddle)*smoothstep(.18,.76,h));
            stripe=ridge(saddle+.52,.135)*.5;
          }else{
            sk=mix(sk,topTone,.87*ridge(h-.47,.077));
            stripe=ridge(h-.67+.102*sin(3.14*u),.048);
          }
          float gill=u-.245-.043*sin(3.54*h);
          sk*=1.-.56*ridge(gill,.012)*smoothstep(.08,.22,h)*(1.-smoothstep(.66,.88,h));
          vec2 tile=vec2(sx+.5*mod(floor(sy),2.),sy);
          vec2 f=fract(tile)-vec2(.13,.50);
          float edge=length(f*vec2(1.,1.18))-.675;
          float flakes=detail*smoothstep(.01,.08,gill);
          sk*=1.+flakes*(.19*hash(floor(tile))-.32*ridge(edge,.081));
          sk+=flakes*ridge(edge-.079,.055)*(.25+spec)*bottomTone*.74;
          // Far LOD keeps the pupil even when the separate eye dome is culled.
          vec2 eye=(st-(type>.5&&type<1.5?vec2(.12,.59):vec2(.128,.642)))*vec2(2.3,.90);
          float r=length(eye);
          sk=mix(sk,vec3(1.,.65,.21),1.-smoothstep(.085,.11,r));
          sk=mix(sk,vec3(.006,.018,.037),1.-smoothstep(.059,.077,r));
          sk+=vec3(.95)*ridge(length(eye-vec2(.02,.035)),.023);
        }else if(section<5.5){
          float ray=.5+.5*cos(u*(section<1.5?116.:91.));
          sk=mix(topTone,mid,.64+ray*.31);
          sk=mix(sk,bottomTone,smoothstep(.73,1.,h)*.91);
          alpha=.54+.36*ray;
          stripe=ray*.36+h*.24;
        }else{
          sk=pigment;
          if(section<6.5){sk+=vec3(1.)*(spec*2.+.14*rim);stripe=.0;}
        }
        vec3 col=sk*(.63+.59*max(dot(n,L),0.)+.084*sin(phase));
        float caustic=sin(P.x*3.+time*1.7+sin(5.*P.y-time))+cos(P.y*4.-time+sin(2.1*P.x));
        col+=bottomTone*(.24*ridge(caustic,.13)+stripe*.67+spec*.89)*step(section,5.5);
        col+=mix(vec3(.26,.84,1.),bottomTone,.52)*rim*.37;
        col+=vec3(.08,.28,.25)*surge*rim;
        col=mix(col,vec3(.012,.21,.245),clamp((-P.z-10.)*.039,.0,.58));
        col=mix(col,col*vec3(.31,.66,.82)+vec3(.02,.104,.12),submerged);
        alpha*=1.-submerged*(.44+.125*sin(125.*P.y+time*2.+1.4*sin(P.x*6.)));
        gl_FragColor=vec4(col,fade*alpha);
        #include <colorspace_fragment>
      }`,
  })
  m.forceSinglePass = true
  return m
}
export function shoals(root, rand) {
  const transform = new T.Object3D()
  const groups = schools.map(([species], i) => {
    const material = skin(i)
    const list = []
    for (const near of [true, false]) {
      const n = near ? 4 : 18
      const g = createFishGeometry(species, near)
      // A longer swallowtail and high dorsal distinguish jade from coral.
      if (i === 3) {
        const p = g.attributes.position,
          f = g.attributes.part
        for (let j = 0; j < p.count; j++) {
          const w = Math.max(0, -p.getX(j) - 0.39)
          p.setXYZ(
            j,
            p.getX(j) - w * 0.6,
            p.getY(j) * (0.73 + w * 2.2 + (f.getX(j) === 2 ? 0.25 : 0)),
            p.getZ(j) * 0.79,
          )
        }
        g.computeVertexNormals()
      }
      const m = new T.InstancedMesh(g, material, n)
      m.renderOrder = near ? 5 : 4
      m.frustumCulled = false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      root.add(m)
      list.push({ m, near, n })
    }
    return { list, material, data: Array.from({ length: 39 }, () => [rand() * TAU, rand(), rand(), rand()]) }
  })
  return (d, t, ar, k) => {
    const nearTemple = d.c === 3,
      S = Math.min(1, ar)
    const bell = clockScene(d) ? alarm(d, ar) : null
    const touched = d.fish >= 0
    for (let index = 0; index < 4; index++) {
      const { list, material, data } = groups[index]
      const caught = d.fish === index
      const anchor = school(d, index)
      const rally = caught ? smooth(0, 0.68, d.st - (d.caughtAt || 0)) : 0
      const dive = smooth(0.02, 0.62, d.transition)
      const fade = k * (nearTemple && touched && !caught ? 0.29 : 1)
      const U = material.uniforms
      U.submerged.value = d.c === 1 ? 1 - smooth(0.14, 0.52, d.transition) : 0
      U.time.value = t
      U.fade.value = fade
      U.surge.value = rally
      const sign = index % 2 ? -1 : 1
      for (const { m, near, n } of list) {
        m.visible = fade > 0.012
        if (!m.visible) continue
        for (let j = 0; j < n; j++) {
          const id = near ? j : j + 4,
            [a, b, h, v] = data[id]
          const phi = a + t * (0.58 + v * 0.29)
          const leader = id === 0
          let x, y, z, tilt, turn
          let span = near ? (leader ? 0.179 : 0.072 + 0.025 * b) : 0.031 + 0.029 * b
          if (nearTemple) {
            // Array the followers behind a swimming leader, clear of the pupil.
            const side = id % 2 ? 1 : -1,
              row = Math.floor((id - 1) / 2)
            // Stagger three depth rows on each flank. On a narrow phone they
            // fan towards open water rather than stacking at the outside edge.
            const line = Math.floor((id - 4) / 6),
              rank = Math.floor((id - 4) / 2) % 3
            const dx = leader ? 0 : near ? -0.07 - 0.073 * row : -0.126 + 0.064 * rank - 0.021 * line
            const dy = leader
              ? 0
              : near
                ? side * (0.065 - 0.047 * row)
                : side * (0.098 + 0.032 * line + 0.009 * Math.cos(rank * 2 + line))
            x = anchor.x + ((dx * sign + (leader ? 0 : 0.012 * Math.sin(phi * 2))) * S) / ar
            y = anchor.y + (dy + (leader ? 0 : 0.009 * Math.cos(phi * 1.7))) * S
            z = leader ? 1.86 : near ? 0.17 - 1.8 * b : -2 - 5 * h
            const dart = Math.sin(phi * 1.32 - 0.71 * id)
            turn = (sign < 0 ? Math.PI : 0) + (leader ? 0.47 : 0.86) * dart + 0.17 * Math.cos(t * 2.26 + a)
            tilt = (leader ? 0.15 : 0.246) * Math.sin(phi * 1.81 + 0.37 * id)
            const awayX = ((x - d.x) * ar) / S,
              awayY = (y - d.y) / S
            const avoid = leader ? 0 : Math.exp(-53 * (awayX * awayX + awayY * awayY)) * (1 - rally)
            x += (0.052 * avoid * (awayX < 0 ? -1 : 1) * S) / ar
            y += 0.075 * avoid * (awayY < 0 ? -1 : 1) * S
            turn += 0.81 * avoid
            tilt -= 0.31 * avoid * sign
            if (caught) {
              const r = t * 1.18 + id * 2.39996 + 0.19 * Math.sin(phi)
              const sing = d.sungAt == null ? 0 : Math.max(0, 1 - (d.st - d.sungAt) * 1.65)
              const size =
                (0.11 + (0.115 * (id % 4)) / 3 + 0.008 * Math.sin(phi) + 0.079 * sing) * (1 - 0.88 * dive)
              const center = orb(d)
              const tx = mix(d.x, center.x, dive),
                ty = mix(d.y, center.y, dive)
              x = mix(x, tx + (Math.cos(r) * size * S) / ar, rally)
              y = mix(y, ty + Math.sin(r) * size * S * 0.72, rally)
              // Orbit tangentially in depth rather than sliding sideways.
              const facing = Math.atan2(-0.55 * Math.cos(r), -Math.sin(r))
              turn += rally * Math.atan2(Math.sin(facing - turn), Math.cos(facing - turn))
              tilt = mix(tilt, -0.46 * Math.cos(r), rally)
              z = mix(z, -1.55 + 2.6 * Math.sin(r), rally)
              span *= 1 - rally * (0.23 + 0.6 * dive)
            }
          } else {
            // A school crosses the lens at its own rate. Deflect around Peter.
            const f =
              (t * (0.051 + index * 0.006) +
                0.23 * index +
                d.travel * 0.061 +
                0.029 * (id % 8) +
                0.057 * (id % 3) +
                0.021 * Math.sin(phi)) %
              1
            x = sign > 0 ? f * 1.66 - 0.33 : 1.33 - f * 1.66
            y =
              0.225 +
              0.174 * index +
              0.083 * Math.sin(f * 6.28 + 0.53 * index) +
              0.041 * ((id % 3) - 1) +
              0.012 * Math.sin(phi)
            z = near ? -2.7 + 4 * b : -15 + 9 * b
            if (d.c === 1) {
              y = 0.65 + 0.128 * v
              span *= 0.64
            }
            const dx = ((x - d.x) * ar) / S,
              dy = (y - d.y) / S
            const avoid = Math.exp(-20 * (dx * dx + dy * dy))
            y += (dy < 0 ? -1 : 1) * 0.127 * avoid * S
            tilt =
              -0.145 * Math.cos(f * 6.28 + index * 0.53) +
              0.46 * avoid * (dy < 0 ? 1 : -1) +
              0.077 * Math.sin(phi)
            turn = (sign > 0 ? 0 : Math.PI) + 0.26 * Math.cos(phi) + 0.54 * avoid
            span *= 0.69
            // Each bell sends another school past the sleeping keeper.
            if (bell && index < 2) {
              const enter = smooth(0.24, 1.61, d.st - d.clockAt)
              const drift = smooth(0.04, 0.9, d.transition)
              const r = phi * 0.32 + index * Math.PI + id * 0.26 + t * 0.64
              const x0 = bell.face.x - (0.17 * S) / ar
              const y0 = bell.face.y + (index === 0 ? -0.314 : 0.227) * S
              const launch = smooth(0, 0.8, d.st - (d.struckAt ?? d.st)) * (d.beats > index ? 1 : 0)
              const tx = mix(x0 + ((0.19 * Math.cos(r) + launch * 0.34) * S) / ar, 0.5, drift)
              const ty = mix(y0 + 0.066 * Math.sin(r), 0.49, drift)
              x = mix(x, tx, enter)
              y = mix(y, ty, enter)
              turn = mix(turn, launch > 0.4 ? 0 : Math.PI + 0.49 * Math.cos(r), enter)
            }
          }
          const dist = 10 - z
          transform.position.set((x - 0.5) * ar * dist, (0.5 - y) * dist, z)
          transform.rotation.set((leader ? 0.13 : 0.29) * Math.sin(phi), turn, tilt, 'YXZ')
          const size = span * dist * S
          transform.scale.set(size, size * (leader ? 1 : 0.81 + 0.33 * v), size * (0.91 + 0.24 * h))
          transform.updateMatrix()
          m.setMatrixAt(j, transform.matrix)
        }
        m.instanceMatrix.needsUpdate = true
      }
    }
  }
}
