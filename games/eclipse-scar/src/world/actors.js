import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { clamp, delta } from '../game/dungeon.js'
import { unit } from '../game/foes.js'
import { weapons } from '../game/arsenal.js'
import { moves, models } from '../assets.js'
import { skinFit, fitGrip } from './rig.js'
import { wearable } from './wardrobe.js'
import { colourAt } from './clerestory.js'
import { createMantle } from './cloth.js'
import { vitrify } from './obsidian.js'
import { blazon, dissolving } from './fracture.js'
import { implement, reliquary } from './regalia.js'
import { restClip } from './bearing.js'
import { fingers } from './grip.js'
import { duelist } from './duelist.js'
import { createChoreography } from './kinetics.js'
import { v, destroy } from './geometry.js'

const pi = Math.PI,
  up = v(0, 1, 0),
  scratch = v(),
  guide = v()
const qa = new T.Quaternion(),
  qb = new T.Quaternion()
const norm = (t) => clamp(t, 0, 1)
const ease = (t) => {
  t = norm(t)
  return t * t * (3 - 2 * t)
}
const aim = v(),
  shoulder = v(),
  elbow = v(),
  wrist = v(),
  tip = v(),
  pole = v(),
  bend = v(),
  radial = v()
function localTurn(node, from, to) {
  if (from.lengthSq() < 1e-9 || to.lengthSq() < 1e-9) return
  qa.setFromUnitVectors(from.normalize(), to.normalize())
  node.parent.getWorldQuaternion(qb)
  qa.premultiply(qb.invert()).multiply(qb.invert())
  node.quaternion.premultiply(qa).normalize()
  node.updateMatrixWorld(true)
}
function bonesOf(model, side) {
  const get = (k) => model.getObjectByName('mixamorig' + side + k)
  return [get('Arm'), get('ForeArm'), get('Hand'), get('HandMiddle4')]
}
// Solve elbow in world space. Avoid the straight-arm singularity by keeping a real bend.
function reachArm(chain, goal, weight, guide) {
  const [upper, lower, hand] = chain
  if (!hand || !upper || !lower || weight < 0.001) return
  upper.getWorldPosition(shoulder)
  lower.getWorldPosition(elbow)
  hand.getWorldPosition(wrist)
  const a = shoulder.distanceTo(elbow),
    b = elbow.distanceTo(wrist)
  tip.copy(wrist).lerp(goal, weight)
  radial.subVectors(tip, shoulder)
  const d = clamp(radial.length(), Math.abs(a - b) + 0.002, a + b - 0.003)
  radial.normalize()
  const h = (a * a - b * b + d * d) / (2 * d)
  pole.subVectors(elbow, shoulder).addScaledVector(guide, 0.23 * a)
  pole.addScaledVector(radial, -pole.dot(radial))
  if (pole.lengthSq() < 0.000001) pole.crossVectors(radial, up)
  bend
    .copy(radial)
    .multiplyScalar(h)
    .addScaledVector(pole.normalize(), Math.sqrt(Math.max(0, a * a - h * h)))
  localTurn(upper, elbow.sub(shoulder), bend)
  lower.getWorldPosition(elbow)
  hand.getWorldPosition(wrist)
  localTurn(lower, wrist.sub(elbow), tip.sub(elbow))
}
// In pivot units the two palms share a single pole, with room to bend at both elbows.
function armLimit(chain, pivot, origin) {
  const [upper, lower, palm, finger] = chain
  pivot.worldToLocal(upper.getWorldPosition(origin))
  pivot.worldToLocal(lower.getWorldPosition(elbow))
  pivot.worldToLocal(palm.getWorldPosition(wrist))
  const reach = origin.distanceTo(elbow) + wrist.distanceTo(elbow)
  return (
    reach + (finger ? wrist.distanceTo(pivot.worldToLocal(finger.getWorldPosition(tip))) * 0.31 : 0) - 0.004
  )
}
function closePalm(chain, pivot, target, sign) {
  const [, , hand, finger] = chain
  if (!hand) return
  hand.getWorldPosition(wrist)
  const fingerLength = finger ? wrist.distanceTo(finger.getWorldPosition(tip)) * 0.41 : 0
  pivot.localToWorld(aim.copy(target))
  guide.set(sign * 0.85, -0.54, -0.83).applyQuaternion(pivot.getWorldQuaternion(qa))
  // Shorten the forearm target by the palm length, then rotate the wrist to the grip.
  chain[1].getWorldPosition(elbow)
  scratch.copy(aim).sub(elbow).setLength(-fingerLength).add(aim)
  reachArm(chain, scratch, 1, guide)
  if (!finger) return
  hand.getWorldPosition(wrist)
  finger.getWorldPosition(tip)
  localTurn(hand, tip.sub(wrist), aim.sub(wrist))
}
function bladeTrail(group) {
  // Two real socket samples per pose. Interpolate the ribbon in world space,
  // but erode it in seconds so the blade has the same reach at 30 and 120 Hz.
  const max = 42,
    span = 2,
    hist = Array.from({ length: max }, () => ({ lo: v(), hi: v(), stamp: -5, glint: 0 }))
  let count = 0,
    last = null,
    lifetime = 0.165,
    airborne = false,
    gesture = null
  const geom = new T.PlaneGeometry(1, 1, 1, (max - 1) * span),
    pos = geom.attributes.position,
    uv = geom.attributes.uv
  const mat = new T.ShaderMaterial({
    uniforms: {
      hue: { value: new T.Color(0xff4937) },
      ink: { value: 1 },
      chill: { value: 0 },
      steel: { value: -1 },
    },
    transparent: true,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `varying vec2 q;attribute float strength;varying float edge;
  void main(){q=uv;edge=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;varying float edge;uniform vec3 hue;uniform float ink,chill,steel;
  void main(){
   float d=clamp(q.x,0.,1.),a=clamp(q.y,0.,1.);
   float fringe=cos(29.*d+sin(12.*a)+a*3.);
   float grain=.5+.5*sin(d*163.+a*8.+fringe);
   float pulse=pow(d,2.)*.43+.125+.08*fringe;
   float hair=.4*pow(max(0.,cos(d*44.+sin(a*12.))),16.)+.23*pow(grain,24.);
   float line=smoothstep(.92,.998,d)+.48*pow(clamp(1.-abs(d-.805)*9.,0.,1.),5.);
   float outA=pow(a,1.23-.18*chill)*smoothstep(.01,.38,d)*min(1.,pulse+.49*line+hair)*ink;
   vec3 lit=mix(vec3(1.,.865,.718),vec3(.733,.93,1.34),chill);
   vec3 c=mix(hue,lit,clamp(line*.85+.19*a,0.,1.));
   // Extinguish broad facets first, keep the thin cutting edge hot.
   float flow=sin(7.91*d-3.12*a+.183*fringe);
   float filament=pow(max(0.,1.-abs(d-.677-.096*flow-.058*a)*12.36),3.);
   c+=chill*(.187*pow(a,1.73)*d+line*.319+.227*filament)*vec3(.266,.915,2.);
   if(steel>=0.){
    float dist=1.-d,aa=max(.014,.77*fwidth(d));
    float point=1.-smoothstep(.008,.019+aa,dist);
    float ridge=1.-smoothstep(.001,.009+aa,abs(dist-.073-.066*(1.-a)));
    float split=fract(.214*sin(7.*a+3.*d)+d*4.73-.117*a);
    float threads=pow(abs(2.*split-1.),21.);
    float dry=.74+.26*sin(42.*a+fringe+71.*dist);
    float silk=.29*exp(-4.*dist)+.12*threads*dry;
    float band=pow(smoothstep(.06,.99,a),.73)*smoothstep(.02,.82,d);
    float detail=smoothstep(.019,.53,a)*(.81*point+.51*ridge*dry);
    float speed=.19+.81*edge;
    c=hue*(.82+band*.66)+lit*(point+.37*ridge)*(.45+.72*a);
    outA=(silk*band+detail)*speed*ink;
   }
   gl_FragColor=vec4(c,outA);
  }`,
  })
  const power = new T.BufferAttribute(new Float32Array(pos.count), 1)
  geom.setAttribute('strength', power)
  power.setUsage(T.DynamicDrawUsage)
  pos.setUsage(T.DynamicDrawUsage)
  uv.setUsage(T.DynamicDrawUsage)
  const m = new T.Mesh(geom, mat)
  m.frustumCulled = false
  m.renderOrder = 10
  group.add(m)
  const mid = v(),
    tangent = v()
  return (weapon, now, strength, cold = false, vault = false, action = null) => {
    if (strength > 0.031 && weapon && weapon.visible) {
      const prior = hist[0]
      const tag = weapon.userData.key,
        hero = typeof tag === 'number'
      if (
        last !== weapon ||
        now - prior.stamp > 0.091 ||
        airborne !== vault ||
        now < prior.stamp ||
        gesture !== action
      )
        count = 0
      gesture = action
      last = weapon
      airborne = vault
      if (!count || now > prior.stamp + 0.003) {
        const item = hist.pop()
        weapon.updateWorldMatrix(true, false)
        const scale = weapon.scale.x
        weapon.localToWorld(item.lo.set(0, weapon.userData.start / scale, 0))
        weapon.localToWorld(item.hi.set(0, weapon.userData.end / scale, 0))
        if (vault) item.hi.lerp(item.lo, -0.184)
        if (tag === 2) item.lo.lerp(item.hi, 0.32)
        if (tag === 3) item.lo.lerp(item.hi, 0.57)
        if (count && item.hi.distanceToSquared(prior.hi) > 10) count = 0
        const speed = count ? item.hi.distanceTo(prior.hi) / (now - prior.stamp) : 0
        item.glint = norm(speed * 0.066) * Math.sqrt(strength)
        item.stamp = now
        hist.unshift(item)
        count = Math.min(max, count + 1)
      }
      lifetime = vault ? 0.186 : hero ? [0.139, 0.117, 0.187, 0.182][tag] : cold ? 0.191 : 0.162
      mat.uniforms.steel.value = hero ? tag : -1
      mat.uniforms.hue.value.set(cold ? 0x4f9eff : weapon.userData.tint)
      mat.uniforms.chill.value = cold ? 1 : 0
      mat.uniforms.ink.value = (vault ? 1.09 : cold ? 0.89 : 0.61) + strength * 0.51
    }
    while (count > 0 && now - hist[count - 1].stamp > lifetime) count--
    m.visible = count > 1
    if (!m.visible) return
    let j = 0
    for (let r = 0; r < count; r++) {
      const a = hist[r],
        b = hist[r + 1]
      const alpha = norm(1 - (now - a.stamp) / lifetime)
      for (let l = 0; l < 2; l++) {
        const side = l ? 'hi' : 'lo',
          point = a[side]
        pos.setXYZ(j + l, point.x, point.y, point.z)
        uv.setY(j + l, alpha)
        power.setX(j + l, a.glint)
        if (r + 1 < count) {
          mid.copy(point).lerp(b[side], 0.5)
          tangent
            .copy(mid)
            .sub(hist[Math.max(0, r - 1)][side])
            .addScaledVector(mid, 1)
            .sub(hist[Math.min(count - 1, r + 2)][side])
          mid.addScaledVector(tangent, 0.0625)
          pos.setXYZ(j + 2 + l, mid.x, mid.y, mid.z)
          uv.setY(j + 2 + l, 0.5 * (alpha + norm(1 - (now - b.stamp) / lifetime)))
          power.setX(j + 2 + l, 0.5 * (a.glint + b.glint))
        }
      }
      j += 4
    }
    geom.setDrawRange(0, (count - 1) * 12)
    pos.needsUpdate = uv.needsUpdate = power.needsUpdate = true
  }
}

// A second, depth-reversed draw uses the same skinned vertices as the player.
// Occluders render first, the silver echo renders over closer surfaces, then the
// visible player covers it. No extra framebuffer or world-space cutout is needed.
function echoThroughStone(model, grip) {
  let body
  model.traverse((o) => {
    if (o.isSkinnedMesh) body = o
  })
  if (!body) return
  const ghost = body.clone(false)
  ghost.name = 'Silver trace'
  ghost.castShadow = ghost.receiveShadow = ghost.frustumCulled = false
  const m = (ghost.material = new T.MeshBasicMaterial({
    color: 0xc6e7ff,
    depthFunc: T.GreaterDepth,
    depthWrite: false,
    side: T.FrontSide,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
  }))
  m.customProgramCacheKey = () => 'silver-sight'
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vIce; varying vec3 vEye;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   vIce=normalize(transformedNormal);vEye=-mvPosition.xyz;`,
      )
    shader.fragmentShader =
      'varying vec3 vIce; varying vec3 vEye;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float edge=pow(1.-clamp(abs(dot(normalize(vIce),normalize(vEye))),0.,1.),1.68);
   gl_FragColor=vec4(mix(vec3(.036,.118,.18),vec3(.63,1.28,1.49),edge),.42+.56*edge);`,
      )
  }
  fitGrip(ghost, grip)
  model.traverse((o) => {
    if (o.isGroup) o.renderOrder = 5
  })
  ghost.renderOrder = 19
  body.renderOrder = 20
  body.parent.add(ghost)
  return ghost
}
import { hail, beckon, presentArms } from './encounter.js'
function carried(e, model, pivot, group, grip) {
  const R = bonesOf(model, 'Right'),
    L = bonesOf(model, 'Left')
  if (!R[2]) return
  const pool = new Map(),
    trail = bladeTrail(group)
  const front = e.hero && fingers(R, pivot, -1),
    support = e.hero && fingers(L, pivot, 1)
  const direction = v(),
    hand = v(),
    base = v(),
    far = v(),
    r0 = v(),
    l0 = v()
  let last = null
  return (s, now, w, motion, pose) => {
    if (!pose?.body) return
    const tag = e.hero ? (motion?.tag ?? s.save.weapon) : e.arm || (e.boss ? e.model : e.kind)
    if (!pool.has(tag)) {
      const tool = implement(tag)
      if (e.hero) tool.renderOrder = 21
      pivot.add(tool)
      pool.set(tag, tool)
    }
    const tool = pool.get(tag)
    if (tool !== last) {
      if (last) last.visible = false
      last = tool
    }
    tool.visible = !e.hero || !s.fitting || !!motion
    if (!tool.visible) {
      grip.value = 0
      trail(null, now, 0)
      return
    }
    const lance = tag === 1 || tag === 'archer',
      hammer = tag === 2 || tag === 'bell'
    const great = tag === 'king' || tag === 'demon' || tag === 'elite'
    const vault = motion?.name === 'vault',
      bend = hail(e, s)
    const useBoth = lance || hammer || great
    grip.value = useBoth ? 1 : 0
    pivot.updateWorldMatrix(true, true)
    {
      const k = pose.body
      let angle = (k[7] * pi) / 180
      const r = armLimit(R, pivot, r0),
        l = armLimit(L, pivot, l0)
      // The authored grip is relative to the midpoint of the shoulders,
      // after the spine and weight transfer. Constrain both palms to the shaft.
      base.copy(r0).lerp(l0, 0.5)
      base.x += k[9] * 0.01
      base.y += k[10] * 0.01
      base.z += k[11] * 0.01
      const separation = lance ? 0.163 : great ? -0.095 : -0.116
      const floor = (tag === 2 ? 0.038 : 0.063) - (e.elevation || 0) / (e.height * 0.945)
      let elevation = (k[8] * pi) / 180
      if (bend > 0) {
        const r = Math.cos(elevation)
        direction.set(Math.sin(angle) * r, Math.sin(elevation), Math.cos(angle) * r)
        presentArms(direction, tag, bend, now)
        angle = Math.atan2(direction.x, direction.z)
        elevation = Math.asin(clamp(direction.y, -1, 1))
        base.y += bend * 0.102
        base.z += bend * 0.041
      }
      for (let j = 0; j < 5; j++) {
        elevation = Math.max(elevation, Math.asin(clamp((floor - base.y) / tool.userData.end, -1, 0)))
        const across = Math.cos(elevation)
        direction.set(Math.sin(angle) * across, Math.sin(elevation), Math.cos(angle) * across)
        base
          .sub(r0)
          .clampLength(0, r - 0.003)
          .add(r0)
        if (!useBoth) break
        far
          .copy(base)
          .addScaledVector(direction, separation)
          .sub(l0)
          .clampLength(0, l - 0.003)
          .add(l0)
        base.copy(far).addScaledVector(direction, -separation)
      }
      if (front) front(base)
      else closePalm(R, pivot, base, -1)
      if (!useBoth) {
        far.copy(r0).lerp(l0, 0.5)
        far.x += k[12] * 0.01
        far.y += k[13] * 0.01
        far.z += k[14] * 0.01
        far
          .sub(l0)
          .clampLength(0, l - 0.006)
          .add(l0)
      }
      if (support) support(far, useBoth ? 0 : 1)
      else closePalm(L, pivot, far, 1)
      hand.copy(base)
      // The blade cannot flip about its shaft at the vertical or the thrust.
      tool.rotation.set(pi / 2 - elevation, angle, 0, 'YXZ')
      const axe = tag === 'heavy',
        f = tag === 'demon' ? 0.5 : axe ? 0.46 : tag === 'dead' ? 0.18 : 0
      tool.rotateY(f * pi + pose.roll * 0.01)
    }
    tool.position.copy(hand)
    tool.userData.beat?.(pose)
    tool.material.userData.heat.value =
      0.79 + w * 1.12 + pose.flare * 1.68 + (e.hero && s.marks.length === 3 ? 0.42 : 0)
    tool.visible = !e.death || e.death < 0.48
    trail(
      tool,
      now,
      (tag === 'archer' ? 0 : pose.trail) * (s.save.motion === 0 ? 0.37 : 1),
      e.hero && (vault || tag === 1 || pose.counter > 0.12),
      vault,
      e.hero ? motion : null,
    )
    return tool
  }
}
function fabric(obj, hero, tail, lit) {
  const m = (obj.material = obj.material.clone())
  m.userData.contact = { value: 0 }
  m.userData.shade = { value: new T.Color(1, 1, 1) }
  m.userData.radiance = { value: new T.Color(0, 0, 0) }
  m.roughness = hero ? 0.69 : 0.75
  m.envMapIntensity = 0.76
  if (m.normalMap) m.normalScale.multiplyScalar(1.16)
  m.customProgramCacheKey = () => (hero ? 'silverskin3' : 'flesh3')
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      impact: m.userData.contact,
      glass: m.userData.shade,
      ember: m.userData.radiance,
    })
    if (hero) {
      shader.uniforms.tail = tail
      shader.uniforms.myHair = { value: m.map }
      shader.vertexShader =
        'varying vec3 weave;uniform vec3 tail;uniform sampler2D myHair;\n' +
        shader.vertexShader.replace(
          '#include <skinning_vertex>',
          `#include <skinning_vertex>
   vec3 colorHair=textureLod(myHair,uv,0.).rgb;
   // Carry the lock pattern through the bind pose so it follows the head
   // and the swinging tips without sliding across either surface.
   float part=smoothstep(.86,.982,position.y)*.33;
   weave=vec3(position.x*(1.+part)+.0039*sin(51.*position.y+position.x*23.)+.061*position.z,
    position.y, (1.-smoothstep(.103,.147,abs(position.x)))*smoothstep(.411,.57,position.y)*
    (1.-smoothstep(.016,.067,position.z))*(1.-smoothstep(-.011,.076,.84-position.y)*smoothstep(-.035,.0,position.z)));
   float lowHair=(1.-smoothstep(.64,.92,position.y))*smoothstep(.45,.57,position.y)*(1.-smoothstep(-.045,.012,position.z))*(1.-smoothstep(.085,.135,abs(position.x)));
   transformed+=tail*lowHair*smoothstep(.09,.33,min(colorHair.b,colorHair.g));`,
        )
    }
    shader.fragmentShader =
      (hero ? 'varying vec3 weave;\n' : '') +
      'uniform float impact;uniform vec3 glass;uniform vec3 ember;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    float facing=abs(dot(normal,normalize(vViewPosition)));
    float rim=pow(1.-clamp(facing,0.,1.),2.25);
    float relief=sqrt(clamp(dot(diffuseColor.rgb,vec3(.28,.58,.14)),0.,1.));
    vec3 pigment=diffuseColor.rgb;
    float recess=.66+.37*smoothstep(.022,.52,relief);
    float white=smoothstep(.335,.86,min(pigment.g,pigment.b));
    float crosslight=.51+.49*dot(normal,normalize(vec3(-.88,.51,.29)));
    vec3 edgeLight=mix(vec3(.255,.223,.16),vec3(.373,.539,.911),crosslight);
    vec3 tone=mix(vec3(1.),vec3(.584,.636,.757),white);
    outgoingLight=outgoingLight*glass*recess*tone+edgeLight*relief*rim+ember*(.97*rim+.06);
    outgoingLight+=vec3(.21,.26,.34)*smoothstep(.42,.918,crosslight)*pow(1.-facing,1.4)*(.49+.51*relief)*(1.-.62*white);
    ${
      hero
        ? `
    float mask=weave.z*smoothstep(.094,.391,min(pigment.g,pigment.b));
    float fw=fwidth(weave.x);
    float bands=.094*sin(379.*weave.x+weave.y*2.4)*(1.-smoothstep(.002,.009,fw))+
       .074*sin(839.*weave.x+1.6*sin(weave.y*37.))*(1.-smoothstep(.001,.0044,fw));
    vec3 tangent=dFdx(vViewPosition)*dFdy(weave.x)-dFdy(vViewPosition)*dFdx(weave.x);
    tangent/=max(length(tangent),.0000001);
    float gloss=dot(tangent,normalize(normalize(vViewPosition)+vec3(-.6,.74,.26)));
    float streak=pow(max(0.,1.-gloss*gloss),36.);
    vec3 steel=vec3(.637,.667,.731)+bands*1.49+vec3(.198,.186,.169)*streak;
    outgoingLight=mix(outgoingLight,outgoingLight*steel+vec3(.039,.047,.056)*streak,mask);
    `
        : ''
    }
    float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    if(peak>.55)outgoingLight*=(.55+.87*(1.-exp(-1.13*(peak-.55))))/peak;
    outgoingLight+=vec3(1.,.94,.82)*impact*(.095+.45*relief+rim*.4);
    #include <opaque_fragment>`,
      )
  }
  return m
}
// One draw call per actor for broad ambient occlusion plus ground contacts.
// Each foot is a capsule from the animated ankle to the base of the toes,
// with a radial falloff as it leaves the ground. Quadrupeds have four.
function baseShadow(e) {
  const uniforms = {
    soles: { value: Array.from({ length: 4 }, () => new T.Vector4()) },
    weights: { value: new Float32Array(4) },
    width: { value: e.kind === 'hound' ? 0.057 : e.boss ? 0.059 : 0.054 },
    shape: {
      value: new T.Vector2(
        e.kind === 'hound' ? 0.298 : e.object ? 0.231 : 0.333,
        e.kind === 'hound' ? 0.786 : e.object ? 0.231 : 0.326,
      ),
    },
    weight: { value: 1 },
  }
  const m = new T.Mesh(
    new T.PlaneGeometry(1.72, 1.72),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 q;
   void main(){q=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q;
   uniform vec4 soles[4];
   uniform float weights[4],weight,width;
   uniform vec2 shape;
   void main(){
    vec2 dist=q/shape;
    float ambient=.57*exp2(-2.76*dot(dist,dist));
    float contact=0.;
    for(int i=0;i<4;i++){
     if(weights[i]<.002)continue;
     vec2 ab=soles[i].zw-soles[i].xy;
     vec2 local=q-soles[i].xy;
     vec2 delta=local-ab*clamp(dot(local,ab)/max(.0001,dot(ab,ab)),0.,1.);
     float w=width*(1.87-.77*weights[i]);
     contact=max(contact,weights[i]*exp2(-1.17*dot(delta,delta)/(w*w)));
    }
    float penumbra=1.-(1.-ambient)*(1.-contact*.95);
    gl_FragColor=vec4(.005,.003,.009,penumbra*weight);
   }`,
    }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.006
  m.renderOrder = 1
  return m
}
function footfalls(model, shadow) {
  const legs = []
  model.traverse((o) => {
    if (!o.isBone || !/Foot/i.test(o.name)) return
    const toe = o.children.find((k) => /Toe/i.test(k.name))
    if (toe && legs.length < 4) legs.push([o, toe])
  })
  const { weights, soles } = shadow.material.uniforms
  const inv = new T.Matrix4(),
    a = v(),
    b = v()
  return (root, gone, flight) => {
    if (gone || flight > 0.73) {
      weights.value.fill(0)
      return
    }
    inv.copy(root.matrixWorld).invert()
    for (let i = 0; i < legs.length; i++) {
      const [foot, toe] = legs[i]
      foot.getWorldPosition(a).applyMatrix4(inv)
      toe.getWorldPosition(b).applyMatrix4(inv)
      soles.value[i].set(a.x, a.z, b.x, b.z)
      weights.value[i] = 1 - T.MathUtils.smoothstep(Math.min(b.y, a.y - 0.019), 0.017, 0.146)
    }
  }
}
export class Actor {
  constructor(e, active = false) {
    this.e = e
    this.incident = new T.Color(1, 1, 1)
    this.tones = []
    const group = (this.group = new T.Group()),
      root = (this.root = new T.Group()),
      pivot = (this.pivot = new T.Group())
    const shade = (this.shade = baseShadow(e))
    root.add(pivot, shade)
    group.add(root)
    this.angle = e.a
    this.run = 0
    this.mats = []
    this.act = {}
    if (!e.object) {
      const data = (this.source = models[e.model])
      if (!data) throw Error('Missing actor ' + e.model)
      const model = (this.model = clone(data.root)),
        mix = (this.mix = new T.AnimationMixer(model))
      const scale = 1 / data.size.y
      if (e.kind === 'hound') model.rotateY(Math.PI * 0.5)
      model.scale.multiplyScalar(scale)
      model.position.y -= data.box.min.y * scale
      const tail = { value: v(0, 0, 0) },
        grip = { value: 0 }
      model.traverse((o) => {
        if (!o.isMesh) return
        o.castShadow = o.receiveShadow = true
        o.frustumCulled = false
        o.geometry.userData.shared = true
        this.feet = skinFit(o)
        const skin = fabric(o, e.hero, tail)
        if (e.model === 'demon') vitrify(skin, scale)
        this.mats.push(skin)
        fitGrip(o, grip)
      })
      pivot.add(model)
      const fighter = !e.hero && e.kind !== 'keeper' && e.kind !== 'hound'
      const clips = fighter ? { idle: restClip(data) } : e.kind === 'keeper' ? { idle: moves.idle } : {}
      for (const [key, c] of Object.entries({ move: data.clip, ...clips })) {
        const a = (this.act[key] = mix.clipAction(c))
        a.play()
        a.weight = key === 'move' ? 1 : 0
        if (key !== 'idle' && key !== 'move') {
          a.loop = T.LoopOnce
          a.clampWhenFinished = true
          a.paused = true
        }
      }
      // Fit the skull and neck sockets before sampling the first walking pose.
      if (!fighter && !e.hero) mix.update(0)
      if (this.act.idle) this.act.idle.time = e.hero ? 0.22 : e.boss ? 0.8 : (e.id * 0.64) % 3.8
      if (!e.hero && e.kind !== 'keeper') {
        this.performance = createChoreography(e, model, pivot)
        this.delivery = model.getObjectByName(e.kind === 'hound' ? 'jaw' : 'mixamorigLeftHand')
      }
      this.steps = footfalls(model, shade)
      this.spine = model.getObjectByName('mixamorigSpine2')
      this.visage = model.getObjectByName('mixamorigHead')
      if (e.hero) {
        this.duel = duelist(e, pivot)
        this.delivery = model.getObjectByName('mixamorigLeftHand')
        this.shoes = ['Right', 'Left'].map((side) => model.getObjectByName('mixamorig' + side + 'ToeBase'))
      }
      this.cape = e.hero ? createMantle(pivot, model, tail) : null
      this.wear = e.hero ? wearable(model, pivot, grip) : null
      if (e.kind !== 'keeper') this.hold = carried(e, model, pivot, group, grip)
      if (active && e.hero) {
        this.ghost = echoThroughStone(model, grip)
        // Draw the mantle and weapon after the echo too. They must hide the
        // owner's back normally, even when several monsters stand in front.
        pivot.traverse((o) => {
          if (o.isGroup) o.renderOrder = 5
          if (o.isMesh && o !== this.ghost && !o.material.transparent) o.renderOrder = 20
        })
      }
    }
    if (!e.hero && e.kind !== 'keeper') {
      this.reg = reliquary(e, this.model)
      pivot.add(this.reg)
    }
  }
  frame(s, dt) {
    const { e, root, pivot, act } = this
    const t = s.clock,
      phase = e.phase || 1,
      dead = e.death || 0
    this.group.visible = (dead < 1.33 && e.spawn <= 0) || !!e.hero
    if (!this.group.visible) return
    const m = e.motion,
      elapsed = m ? s.time - m.start : 0
    const vault = m?.name === 'vault',
      hp = e.hit || 0
    const w = m ? (m.returning ? 1 : ease(elapsed / 0.088)) * ease((m.dur - elapsed) / 0.211) : 0
    const authored = this.performance,
      hero = this.duel
    const clock = (s.started === false && !s.won) || dead ? t : s.time
    const step = authored || hero ? Math.max(0, Math.min(0.096, clock - (this.poseTime ?? clock))) : dt
    this.poseTime = clock
    const a = hero ? hero.look(s, m) : e.a
    const turn = delta(this.angle, a) * (1 - Math.exp(-step * (hero ? (m ? 39 : 16) : w ? 36 : 17)))
    const bound =
      (hero
        ? m
          ? clamp(3.5 / m.wind, 11, 29)
          : 12
        : e.boss
          ? w
            ? 8.6
            : 6.3
          : e.kind === 'hound'
            ? 13.5
            : w
              ? 11
              : 8.9) * step
    this.angle += authored || hero ? clamp(turn, -bound, bound) : turn
    this.run += ((e.running ? 1 : 0) - this.run) * (1 - Math.exp(-step * 13.6))
    root.position.set(e.x, 0.1, e.z)
    root.scale.setScalar(e.height * (e.hero ? 0.91 : e.boss ? 0.945 : 1))
    root.rotation.y = this.angle
    const fall = ease(e.boss ? (dead - (s.room.id === 16 ? 0.391 : 0.091)) / 0.737 : dead / 0.77)
    pivot.rotation.set(e.kind === 'hound' ? 0 : -fall * 1.49, 0, e.kind === 'hound' ? fall * 1.36 : 0)
    pivot.position.y = -fall * 0.113 - Math.max(0, dead - 0.72) * 0.72 - (1 - ease(e.appear)) * 1.04
    this.shade.material.uniforms.weight.value =
      (norm(e.appear * 2) * (1 - fall * 0.79)) / (1 + (e.elevation || 0) * 0.682)
    if (!this.mix) {
      this.reg?.userData.tick?.(s, t, w, phase)
      return
    }
    let pose
    if (hero) {
      this.breathTime = this.breathTime == null ? clock : this.breathTime + step
      pose = hero.pose(s, step, this.angle, root.scale.y, this.breathTime)
      this.run = pose.run
    } else {
      authored?.restore(clock, dead, s.final)
      const move = act.move
      move.weight = act.idle ? this.run * (authored && m?.drive?.style !== 'stride' ? 1 - w : 1) : 1
      move.timeScale = (e.kind === 'hound' ? 1.49 : 0.93) * (0.031 + 0.969 * this.run)
      if (act.idle) {
        act.idle.weight = 1 - move.weight
        act.idle.timeScale = 0.85
      }
      this.mix.update(step * (e.cc > 0 ? 0.03 : 1))
      pose = authored?.pose(s, step, this.run, dead)
    }
    this.reg?.userData.tick?.(s, t, w, phase, pose)
    this.pose = pose
    const bow = hail(e, s)
    if (bow > 0) beckon(this, bow, t)
    if (!dead && e.appear >= 0.95) this.feet?.(root, pivot, step, this.run > 0.5, !!m, !!hero)
    if (vault || m?.drive) pivot.position.y += (e.elevation || 0) / root.scale.y
    if (pose?.landing) pivot.position.y += pose.landing / root.scale.y
    this.steps?.(root, dead, (e.elevation || 0) + (pose?.landing || 0))
    if (this.ghost) this.ghost.visible = !dead && !s.won && this.obscured
    this.cape?.(step, this.angle + (pose?.turn || 0) * 0.009, this.run, pose?.power || 0, pose)
    this.held = this.hold?.(s, clock, hero ? pose.power : w, m, pose)
    this.wear?.(s.save.kit, t, w)
    if (e.boss) {
      if (!this.residue) {
        const tint = e.arm ? new T.Color(e.tint) : blazon(s.room.id)
        this.residue = { value: new T.Vector4(tint.r, tint.g, tint.b, 0) }
        pivot.traverse((o) => {
          if (o.isMesh) dissolving(o, this.residue)
        })
      }
      const delay = s.room.id === 16 ? 0.376 : 0.014
      const f = dead > 0 ? norm((dead - delay) / 0.866) : 0
      this.residue.value.w = f
      if (f > 0.51 && !this.expired) {
        pivot.traverse((o) => {
          if (o.isMesh) o.castShadow = false
        })
        this.expired = true
      }
    }
    this.reg?.userData.fit?.(pivot, w)
    this.reg?.userData.clasps?.(this.group, t, s.save.motion !== 0, w, s)
    const glass = s.room.id === 4
    const red = glass ? Math.max(0, Math.sin(e.z * 0.59 + e.x * 0.27) * 0.62 + 0.25) : 0
    const cyan = glass ? 0.79 - red : 0
    const mist = e.cc > 0 || e.slow > 0
    for (const mat of this.mats) {
      const light = mat.userData
      if (light.kiln) {
        light.kiln.value.x = t
        light.kiln.value.y = 0.8 + phase * 0.194 + 0.224 * w + 0.268 * (pose?.flare || 0) + hp * 0.81
      }
      light.contact.value = norm(hp / 0.14) ** 1.4 * (e.boss ? 0.47 : 0.62)
      light.shade.value.setRGB(1 + red * 0.41 - cyan * 0.31, 1 + cyan * 0.19, 1 + cyan * 0.47 - red * 0.41)
      light.radiance.value
        .set(mist || vault ? 0x3aceff : e.hero ? weapons[pose.tag].tint : e.tint)
        .multiplyScalar(
          mist
            ? 1.04
            : hero
              ? 0.036 + 0.24 * pose.load + 0.41 * pose.flare
              : w * 0.33 + (e.boss ? 0.146 : 0.039),
        )
      if (e.kind === 'keeper') {
        const pulse = s.save.motion * 0.11 * Math.sin(t * 2.37)
        light.shade.value.setRGB(0.54, 0.68, 0.79)
        light.radiance.value.setRGB(0.08, 0.72 + pulse, 0.82 + pulse)
        mat.color.setHex(0xb7dfed)
        continue
      }
      light.shade.value.multiply(this.incident)
      mat.color
        .setHex(e.kind === 'elite' ? 0xffad78 : e.kind === 'witch' ? 0xc497e1 : 0xffffff)
        .multiplyScalar((e.hero ? 1.018 : e.boss ? 0.941 : 1.06) * (1 - fall * 0.92))
    }
  }
  dispose() {
    this.model?.traverse((m) => {
      if (m.skeleton && m !== this.ghost) m.skeleton.dispose()
      m.customDepthMaterial?.dispose()
    })
    this.mix?.stopAllAction()
    this.mix?.uncacheRoot(this.model)
    destroy(this.group)
  }
}
export class Actors {
  constructor(stage, visitors = false) {
    this.visitors = visitors
    this.stage = stage
    this.group = new T.Group()
    this.rows = new Map()
    this.retired = []
    if (!this.visitors) stage.activeCast = this
    stage.actors = this.group
    stage.current.scene.add(this.group)
  }
  frame(s, dt) {
    this.releaseOld()
    // A room preview never needs the dissolve programs. On the active path,
    // link the real armour and weapon variants away from the final wave.
    if (
      !this.visitors &&
      !this.primer &&
      !s.boss &&
      !s.won &&
      !s.failed &&
      s.wave >= 2 &&
      s.time > 2.5 &&
      this.stage.driver?.extensions?.has('KHR_parallel_shader_compile')
    ) {
      const e = unit({ ...s, rand: () => 0.5, en: [], seq: -3 }, 'boss', 0, -2.2)
      const actor = (this.primer = new Actor(e))
      actor.frame(s, 0)
      this.links = this.stage.primeGuard(actor.group)
    } else if (this.links?.length) {
      // Three releases linked shader handles on first uniform lookup. Finish
      // ready links even if the player restarts before a single boss draw.
      this.links = this.links.filter((p) => {
        if (!p.program) return false
        if (!p.isReady()) return true
        p.getUniforms()
        return false
      })
    }
    // Wait for one complete frame with the live actor. Its materials now
    // own the programs, so releasing the detached copy won't evict them.
    if (this.primer && this.rows.has(s.boss)) this.dropPrimer()
    const set = new Set(this.visitors ? s.en : [s.p, ...s.en])
    if (s.keeper && s.won) set.add(s.keeper)
    // Keep the opening portrait separate from combat, including the room RNG.
    // A guardian can only be targeted after the last band has fallen.
    if (
      !this.visitors &&
      s.room.boss &&
      !s.started &&
      !s.won &&
      !s.save.fails &&
      s.save.motion >= 0.78 &&
      s.clock < 2.15 &&
      !(this.stage.manual > 0)
    ) {
      if (!this.portrait) {
        const e = unit({ ...s, rand: () => 0.5, en: [], seq: -3 }, 'boss', 0, -2.2)
        e.appear = 1
        e.portrait = true
        this.portrait = e
      }
      set.clear()
      set.add(this.portrait)
    } else this.portrait = null
    for (const [e, a] of this.rows)
      if (!set.has(e)) {
        a.dispose()
        this.rows.delete(e)
      }
    for (const e of set) {
      let a = this.rows.get(e)
      if (!a || (!e.object && a.source !== models[e.model])) {
        const old = a
        a = new Actor(e, !this.visitors)
        const arrival = !old && this.inherit?.get(e)
        if (arrival) {
          // A turn can still be in flight when we upgrade the opening models.
          a.angle = arrival.a
          a.run = e.running ? 1 : 0
          if (a.act.move) a.act.move.time = (arrival.run % 1) * a.act.move.getClip().duration
        }
        if (old) {
          a.angle = old.angle
          a.run = old.run
          a.breathTime = old.breathTime
          for (const k in old.act) if (a.act[k]) a.act[k].time = old.act[k].time
          // Keep the program alive until the higher-detail skin has drawn once.
          old.group.removeFromParent()
          this.retired.push(old)
        }
        this.group.add(a.group)
        this.rows.set(e, a)
      }
      if (a.ghost) {
        const x = this.stage.camera.position.x - e.x,
          z = this.stage.camera.position.z - e.z
        const l = Math.hypot(x, z)
        a.obscured = s.en.some(
          (o) =>
            o.hp > 0 &&
            Math.hypot(o.x - e.x, o.z - e.z) < (o.boss ? 6 : 3.95) &&
            (o.x - e.x) * x + (o.z - e.z) * z > -0.17 * l &&
            Math.abs((o.x - e.x) * z - (o.z - e.z) * x) < (o.boss ? 3.56 : 1.27) * l,
        )
      }
      const mat = this.stage.current.mat?.userData
      if (mat?.transmission) {
        const [ambient, sun, bounce] = colourAt(mat.transmission.image.data, s.room, e, a.tones)
        const u = mat.u,
          rim = 0.783 + 0.229 * ambient,
          k = dt > 0 ? 1 - Math.exp(-dt * 13.4) : 1
        const K = u.uLamp.value,
          B = u.uIndirect.value
        a.incident.r += (rim + 0.81 * sun * K.r + 0.215 * bounce * B.r - a.incident.r) * k
        a.incident.g += (rim + 0.81 * sun * K.g + 0.215 * bounce * B.g - a.incident.g) * k
        a.incident.b += (rim + 0.81 * sun * K.b + 0.215 * bounce * B.b - a.incident.b) * k
      }
      a.frame(s, dt)
    }
    this.inherit = null
  }
  releaseOld() {
    while (this.retired.length) this.retired.pop().dispose()
  }
  dropPrimer() {
    this.primer?.dispose()
    this.primer = this.links = null
  }
  dispose() {
    this.releaseOld()
    this.dropPrimer()
    for (const a of this.rows.values()) a.dispose()
    if (this.stage.activeCast === this) this.stage.activeCast = null
    this.rows.clear()
    this.group.removeFromParent()
    if (this.stage.actors === this.group) this.stage.actors = null
  }
}
