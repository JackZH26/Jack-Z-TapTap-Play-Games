import { useEnglish } from '../ui/locale.js'
import * as T from 'three'
import { getModel, models, sky, tex } from '../assets.js'
import { apse } from './chaplet.js'
import { Actor } from './actors.js'
import { Batch, TAU, v as v3, matBase, brass, dark, gold, destroy } from './geometry.js'
import { weapons } from '../game/arsenal.js'
import { bosses, clamp } from '../game/dungeon.js'
import { retainers, enemyList } from '../game/foes.js'

// The catalogue and battlefield share the renderer, rig, materials, weapon IK and trails.
// Never move the active player, finish a cooldown or roll a battle reward here.
const white = new T.Color(0xfff9eb)
function mottled(gold, metal) {
  const mat = matBase()
  mat.metalness = metal
  mat.side = T.DoubleSide
  mat.onBeforeCompile = (q) => {
    q.uniforms.patina = { value: tex.patina || tex.slate }
    q.uniforms.grain = { value: gold ? tex.brass : tex.marble }
    q.vertexShader =
      'varying vec3 motif;\n' +
      q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n motif=position;')
    q.fragmentShader =
      'varying vec3 motif;uniform sampler2D patina,grain;\n' +
      q.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec2 co=vec2(motif.x+.38*motif.y,motif.z+motif.y);
    vec3 m=texture2D(grain,co*.423).rgb;
    vec3 n=texture2D(patina,co*.295).rgb;
    float dark=mix(.46,.97,smoothstep(-.136,.11,motif.y));
    float glow=.3+1.13*dot(n,vec3(.4,.43,.17))+.73*dot(m,vec3(.4,.43,.17));
    diffuseColor.rgb*=vec3(glow)*dark;
    diffuseColor.rgb*=1.-.76*smoothstep(1.35,4.,length(motif.xz));
   `,
      )
  }
  return mat
}
function altar() {
  const b = new Batch()
  b.lathe(
    0,
    0.098,
    0,
    [
      [0.001, 0],
      [1.09, 0],
      [1.134, -0.025],
      [1.132, -0.055],
      [1.09, -0.071],
      [1.12, -0.12],
      [1.24, -0.175],
      [1.25, -0.21],
      [1.21, -0.27],
    ],
    0x383139,
    0,
    80,
  )
  for (const r of [0.76, 0.82, 1.046, 1.067, 1.106])
    b.ring(0, 0.1, 0, r, r === 0.76 ? 0.003 : 0.007, r < 1 ? brass : gold, 0, Math.PI * 0.5, 0, 0, 90)
  for (let i = 0; i < 96; i++) {
    const a = (i * TAU) / 96,
      large = i % 4 === 0,
      outer = i % 8 === 0
    b.with(0, 0, 0, a, () => {
      b.box(0, 0.102, 0.985, 0.008, 0.004, large ? 0.088 : 0.046, large ? gold : brass)
      if (large) b.rock(0, 0.102, 0.883, 0.023, 0.009, 0.059, outer ? gold : brass)
      if (outer) b.ring(0, 0.104, 0.55, 0.33, 0.004, 0x765430, 0, Math.PI / 2)
      b.box(0, -0.067, 1.197, 0.068, 0.053, 0.057, i % 2 ? brass : dark, 0, 0, -0.34)
    })
  }
  b.cyl(0, -0.32, 0, 8, 8, 0.16, 0x131018, 0, 48)
  b.cyl(0, 0.062, 0, 1.06, 1.06, 0.067, 0x29252e, 0, 80)
  for (let j = 0; j < 32; j++)
    b.with(0, 0, 0, (j * TAU) / 32, () => b.box(0, -0.239, 2.6, 0.012, 0.005, 2.73, brass))
  for (let i of [1.42, 1.46, 1.91, 2.05, 2.76, 3.94])
    b.ring(0, -0.234, 0, i, 0.008, brass, 0, Math.PI * 0.5, 0, 0, 128)
  return b.mesh(mottled(true, 0.55), false)
}
function vault() {
  const b = new Batch()
  for (let i = -6; i <= 6; i++) {
    b.with(0, 0, 0, ((i + 0.5) * TAU) / 18, () => {
      b.cyl(0, 2, -4.15, 0.347, 0.209, 5.9, 0x4b3b32, 0, 9)
      for (let j = 0; j < 10; j++) {
        const a = (j * TAU) / 10
        b.cyl(0.244 * Math.sin(a), 2, -4.15 + 0.244 * Math.cos(a), 0.061, 0.043, 4.8, 0x594332, 0, 8)
      }
      b.box(0.73, 2.2, -5.26, 1.64, 5, 0.18, 0x292131)
      for (let side of [-1, 1]) {
        b.curve(
          [
            v3(0, 1.6, -4.15),
            v3(0.033 * side, 2.48, -4.14),
            v3(side * 0.189, 2.98, -4.102),
            v3(side * 0.75, 3.47, -4.1),
          ],
          0.103,
          0x695137,
          0,
        )
      }
      for (let j = 0; j < 6; j++)
        b.cyl(
          0,
          0.12 + j * 0.086,
          -4.15,
          0.436 - 0.02 * j,
          0.391 - 0.02 * j,
          0.08,
          j % 2 ? 0x3b2a25 : 0x55412d,
        )
      for (let j = 0; j < 9; j++) {
        const x = (j - 4) * 0.096,
          h = 1.4 + 0.93 * Math.cos((j - 4) * 0.34)
        b.cyl(x, 0.62 + h * 0.5, -4.99, 0.034, 0.04, h, 0x392d27)
        b.rock(x, 0.62 + h, -4.99, 0.079, 0.152, 0.063, brass)
      }
    })
  }
  return b.mesh(mottled(false, 0.24), false)
}
function cinders() {
  const geo = new T.BufferGeometry(),
    arr = []
  for (let i = 1; i < 276; i++)
    arr.push(3.6 * Math.sin(i * 4.632), (((i * 73) % 277) / 277) * 3.63 - 0.5, 1.5 - ((i * 53) % 279) / 55)
  geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3))
  const mat = new T.PointsMaterial({
    color: 0xffc086,
    size: 0.015,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  return new T.Points(geo, mat)
}
function led(scene, x, y, z, col, strength) {
  const l = new T.DirectionalLight(col, strength)
  l.position.set(x, y, z)
  scene.add(l)
  return l
}
// A gallery presentation uses the same strike data, with flight height
// scaled to the plinth. No Raid ticks, hit claims or progress are generated.
const demonstrations = {
  severin: [
    ['cast', '宣誓', 'Vow'],
    ['slam', '十字审判', 'Cross'],
  ],
  bell: [
    ['slam', '鸣钟', 'Bell'],
    ['slam', '跃击', 'Vault', 'leap'],
    ['sweep', '横抡', 'Chime'],
  ],
  king: [
    ['lunge', '破阵突刺', 'Lunge', 'lunge'],
    ['sweep', '冠刃横斩', 'Crown'],
  ],
  mother: [
    ['cast', '引潮', 'Tide', 'drift'],
    ['cast', '涌浪', 'Surge'],
  ],
  demon: [
    ['sweep', '镰扫', 'Scythe'],
    ['sweep', '回镰', 'Return', 'return'],
    ['thrust', '裂地', 'Rift'],
    ['cast', '黑焰坠落', 'Descent', 'leap'],
  ],
  archer: [['thrust', '绷弦射击', 'Bolt']],
  hound: [['lunge', '扑咬', 'Pounce', 'pounce']],
  witch: [['cast', '引燃', 'Pyre']],
  heavy: [['slam', '断头劈', 'Cleave']],
  elite: [['slam', '斜斩回震', 'Reverb']],
  dead: [['sweep', '横劈', 'Swipe']],
}
export class Exhibit {
  constructor(driver) {
    this.gl = driver
    const scene = (this.scene = new T.Scene())
    scene.environment = sky
    scene.environmentIntensity = 0.44
    scene.background = new T.Color(0x10121b)
    scene.fog = new T.FogExp2(0x17131b, 0.055)
    this.camera = new T.PerspectiveCamera(27, 1, 0.1, 35)
    this.dust = cinders()
    this.apse = apse(scene)
    this.clock = 0
    this.target = 0.37
    this.yaw = 0.37
    this.zoom = 1
    this.elevation = 0.072
    this.ready = false
    this.tint = new T.Color(0xff724d)
    this.battle = { save: { weapon: 0 }, room: { id: 0 }, marks: [], clock: 0, time: 0 }
    this.actor = null
    scene.add(altar(), vault(), this.dust, new T.HemisphereLight(0xffefdc, 0x817894, 0.59))
    const key = (this.key = led(scene, 4.46, 4.21, 2.47, 0xffe3bf, 2.66))
    key.castShadow = true
    key.shadow.mapSize.setScalar(768)
    key.shadow.bias = -0.00043
    key.shadow.normalBias = 0.008
    Object.assign(key.shadow.camera, {
      left: -1.66,
      right: 1.66,
      top: 2.1,
      bottom: -1.51,
      near: 0.5,
      far: 14,
    })
    key.shadow.camera.updateProjectionMatrix()
    led(scene, -2.9, 3.2, 1.7, 0xacccff, 0.63)
    led(scene, 1.86, 2.54, -2.01, 0x94c4ff, 1.79)
    this.rim = led(scene, -1.32, 1.84, -4.49, 0xff6d3c, 5.12)
    this.light = new T.PointLight(0xff8057, 15, 6.4, 1.45)
    this.light.position.set(0, 1.19, -2.55)
    scene.add(this.light)
    this.jewelPoint = new T.Vector3()
    this.lastRect = new T.Vector4()
    this.oldColor = new T.Color()
  }
  bind(el, menu) {
    this.el = el
    this.menu = menu
    const hero = menu.page !== 'gallery',
      n = hero ? menu.w : menu.guardian
    const suit = menu.s.save.kit.slice(),
      item = menu.page === 'gear' ? menu.item : null
    if (item && menu.fitted) suit[item.slot] = item
    this.battle.save.kit = suit
    this.battle.fitting = !!item
    const guard = hero ? null : retainers[n - 20],
      profile = guard && enemyList[guard]
    const [model, , , height, tint] = hero
      ? ['argent', '', '', 2.09, weapons[n].tint]
      : guard
        ? [guard === 'hound' ? 'hound' : 'dead', '', '', guard === 'hound' ? 1.13 : 2.17, profile[6]]
        : bosses[n]
    const id = guard || model
    let captured = null
    el.onpointerdown = (e) => {
      if (captured || e.target.closest('button')) return
      this.dragged = true
      captured = { id: e.pointerId, x: e.clientX, y: e.clientY }
      el.setPointerCapture(e.pointerId)
      e.preventDefault()
    }
    el.onpointermove = (e) => {
      if (captured?.id !== e.pointerId) return
      this.target += ((e.clientX - captured.x) * 5.52) / Math.max(el.clientWidth, 230)
      this.elevation = clamp(this.elevation + (e.clientY - captured.y) * 0.003, -0.085, 0.4)
      captured.x = e.clientX
      captured.y = e.clientY
    }
    el.onlostpointercapture =
      el.onpointerup =
      el.onpointercancel =
        (e) => {
          if (captured?.id === e.pointerId) captured = null
        }
    el.onwheel = (e) => {
      e.preventDefault()
      this.zoom = clamp(this.zoom - e.deltaY * 0.001, 0.81, 1.8)
    }
    const bearing = item
      ? [0.205, -0.495, 0.11, 0.09, -0.79, Math.PI + 0.22][item.slot]
      : hero
        ? [0.136, -0.617, 0.11, 0.29][n]
        : guard
          ? guard === 'hound'
            ? 0.484
            : 0.276
          : model === 'severin'
            ? -0.047
            : model === 'demon'
              ? 0.145
              : model === 'king'
                ? -0.267
                : model === 'bell'
                  ? -0.214
                  : -0.198
    if (this.id === id && this.ready && this.actor) {
      if (hero && this.battle.save.weapon !== n) this.dragged = false
      if (!this.dragged) this.target = bearing
      this.tint.set(tint)
      this.battle.save.weapon = hero ? n : 0
      this.actor.e.motion = null
      this.ready = true
      el.dataset.ready = 'yes'
      return
    }
    this.actAt = -9
    this.demoIndex = 0
    this.id = id
    this.ready = false
    this.zoom = item ? 1.48 : 1
    const create = () => {
      if (this.el !== el || this.id !== id) return
      if (this.actor) {
        this.actor.dispose()
        this.actor = null
      }
      const e = {
        id: 1,
        hero,
        boss: !hero && !guard,
        model,
        kind: guard || (hero ? 'player' : 'boss'),
        height: hero || guard ? height : 2.09,
        tint,
        x: 0,
        z: 0,
        a: 0,
        appear: 1,
        hit: 0,
        dash: 0,
        spawn: 0,
        veil: !hero && !guard,
        phase: 1,
      }
      this.actor = new Actor(e)
      this.tint.set(tint)
      this.scene.add(this.actor.group)
      this.battle.save.weapon = hero ? n : 0
      this.dragged = false
      this.target = this.yaw = bearing
      this.elevation = 0.068
      this.ready = true
      el.dataset.ready = 'yes'
    }
    if (models[model]) create()
    else
      getModel(model)
        .then(create)
        .catch(() => {
          if (this.el !== el) return
          this.id = null
          el.querySelector('.preparing').textContent = useEnglish(menu.s.save.lang)
            ? 'Select again to retry'
            : '再次选择即可重试'
        })
  }
  play() {
    if (!this.ready) return
    const e = this.actor.e,
      w = this.battle.save.weapon
    this.actAt = this.clock
    if (e.hero) {
      this.actLength = 1.12
      e.motion = {
        name: ['spin', 'lance', 'smite', 'seal'][w],
        skill: true,
        a: e.a,
        tag: w,
        start: this.clock,
        dur: 1.12,
        wind: 0.5,
      }
      return
    }
    const entries = demonstrations[this.id],
      index = this.demoIndex++ % entries.length
    const [name, cn, en, style] = entries[index]
    const wind =
      e.kind === 'hound'
        ? 0.74
        : e.kind === 'archer'
          ? 1.22
          : e.kind === 'witch'
            ? 1.34
            : e.kind === 'heavy'
              ? 1.14
              : e.boss
                ? 1.128
                : 0.947
    const span =
      e.model === 'mother' || e.model === 'bell' || (e.model === 'demon' && name === 'cast')
        ? 2.91
        : e.kind === 'elite'
          ? 2.1
          : wind + 0.72
    this.actLength = span
    if (e.boss) e.phase = (e.phase % 3) + 1
    const reverse = style === 'return'
    e.motion = {
      name,
      returning: reverse,
      turn: reverse ? 1 : 0,
      start: this.clock,
      dur: span,
      wind,
      phase: e.phase,
    }
    if (style && !reverse) {
      const height = style === 'leap' ? 0.556 : style === 'pounce' ? 0.506 : 0.114
      e.motion.drive = {
        style,
        height,
        wind,
        delay: style === 'pounce' ? 0.407 : style === 'lunge' ? 0.83 : 0.206,
      }
    }
    const title = this.el.querySelector('[data-strike]')
    if (title) {
      const count = entries.length > 1 ? '  ' + (index + 1) + '/' + entries.length : ''
      const armor = this.en
        ? 'Armor ' + (3 - e.phase) + '/2'
        : e.phase === 1
          ? '全甲'
          : '卸甲 ' + (e.phase - 1) + '/2'
      title.textContent = (this.en ? en : cn) + count + (e.boss ? ' · ' + armor : '')
    }
  }
  draw(el, menu, dt) {
    if (this.el !== el) this.bind(el, menu)
    const gl = this.gl,
      cam = this.camera,
      t = (this.clock += dt)
    const r = el.getBoundingClientRect(),
      canvas = gl.domElement
    const rect = canvas.getBoundingClientRect(),
      sx = canvas.width / rect.width,
      sy = canvas.height / rect.height
    if (r.width <= 1 || r.height <= 1) return
    const x = Math.round((r.left - rect.left) * sx),
      y = Math.round((rect.bottom - r.bottom) * sy)
    const w = Math.round(r.width * sx),
      h = Math.round(r.height * sy)
    const background = gl.getClearColor(this.oldColor),
      view = gl.getViewport(this.lastRect)
    gl.info.reset()
    gl.setRenderTarget(null)
    gl.setClearColor(0x0c0b0f)
    gl.clear()
    gl.setClearColor(background)
    gl.setViewport(x, y, w, h)
    gl.setScissor(x, y, w, h)
    gl.setScissorTest(true)
    try {
      const hero = menu.page !== 'gallery'
      this.yaw += (this.target - this.yaw) * (1 - Math.exp(-dt * 17))
      this.en = useEnglish(menu.s.save.lang)
      if (this.actor) {
        this.actor.group.visible = this.ready
        if (this.ready) {
          const e = this.actor.e
          if (e.motion && t > e.motion.start + e.motion.dur) e.motion = null
          const move = e.motion?.drive
          const u = move ? clamp((t - e.motion.start - move.delay) / (move.wind - move.delay), 0, 1) : 0
          e.elevation = move ? move.height * 4 * u * (1 - u) : 0
          // Travel on the display plinth, in the model's own facing. The camera may
          // be rotated mid-action. Return to the origin before idle takes over.
          let travel = 0
          if (move) {
            const age = t - e.motion.start
            const lean = clamp(age / move.delay, 0, 1)
            const ease = u * u * (3 - 2 * u)
            const rest = clamp((age - move.wind - 0.125) / 0.52, 0, 1)
            const stride = move.style === 'pounce' ? 0.56 : move.style === 'drift' ? 0.32 : 0.39
            travel = stride * (1.64 * ease - 0.64 * lean * lean) * (1 - rest * rest * (3 - 2 * rest))
          }
          e.x = move?.style === 'drift' ? travel : 0
          e.z = e.x ? 0 : travel
          this.actor.group.rotation.y = this.yaw
          this.battle.time = this.battle.clock = t
          this.actor.frame(this.battle, dt)
        }
      }
      this.apse(t, h, this.tint)
      this.dust.rotation.y = t * 0.048
      this.dust.position.y = 0.26 * Math.sin(t * 0.28)
      this.rim.color.copy(this.tint).lerp(white, 0.13)
      this.light.color.copy(this.tint)
      this.light.intensity = 12.1 + 0.69 * Math.sin(t * 1.89) + (this.actor?.e.motion ? 7 : 0)
      const yaw = 0,
        elv = this.elevation
      const lead = (this.clock - (this.actAt ?? -9)) / this.actLength
      const action = lead >= 0 && lead < 1 ? Math.min(1, lead * 4, (1 - lead) * 3) : 0
      const room = action * (hero ? 0.56 : this.id === 'hound' ? 0.691 : 1.343)
      cam.aspect = r.width / r.height
      const dog = this.id === 'hound'
      const slot = menu.page === 'gear' ? menu.item?.slot : -1
      const bias =
        slot >= 0
          ? 0
          : dog
            ? 0.045
            : hero
              ? [0.22, 0.416, 0.31, 0.205][menu.w]
              : this.id === 'demon'
                ? 0.273
                : this.id === 'king'
                  ? 0.22
                  : 0.133
      const tall = (hero && menu.w === 3) || this.id === 'severin' || this.id === 'demon'
      const high = hero ? menu.w === 2 : this.id === 'king' || this.id === 'bell'
      const crop =
        slot >= 0
          ? 1 +
            [0.585, 0.989, 0.487, 0.439, 0.878, 0.51][slot] *
              clamp((this.zoom - 1) * 2.25, 0, 1) *
              (1 - action)
          : 1
      // Show the full swing even in close inspection, then restore the chosen zoom.
      const zoom = this.zoom - Math.max(0, this.zoom - 1) * action * (hero ? 0 : 0.94)
      const dist =
        (((dog
          ? 4.96
          : hero
            ? tall
              ? 6.3
              : high
                ? 6.76
                : menu.w === 1
                  ? 6.51
                  : 5.65
            : this.id === 'demon'
              ? 7.75
              : tall
                ? 7.26
                : high
                  ? 6.98
                  : 6.54) +
          room) *
          Math.max(1, (dog ? 0.97 : hero ? 0.689 : 0.787) / cam.aspect)) /
        (zoom * crop)
      const focus = clamp((this.zoom - 1) * 2.25, 0, 1) * (1 - action)
      let elev =
        slot >= 0
          ? 1.04 + ([1.145, 1.785, 1.494, 0.562, 1.215, 1.465][slot] - 1.04) * focus
          : (dog
              ? 0.814
              : hero
                ? high
                  ? 1.27
                  : tall || menu.w === 1
                    ? 1.178
                    : 1.04
                : this.id === 'demon'
                  ? 1.504
                  : tall || high
                    ? 1.31
                    : 1.17) +
            Math.max(0, zoom - 1) * (dog ? 0.331 : 0.52) +
            room * 0.145
      let offset = -bias * Math.cos(this.yaw) * (this.zoom > 1.2 ? 0.35 : 1) * (1 - 0.72 * action),
        depth = 0
      if (slot >= 0 && this.ready && focus) {
        const target = this.actor.model.getObjectByName(
          'mixamorig' + ['Hips', 'Head', 'Spine2', 'Hips', 'LeftHand', 'Spine2'][slot],
        )
        if (target) {
          const p = target.getWorldPosition(this.jewelPoint)
          const ideal = p.y + [-0.125, 0.045, -0.092, -0.706, 0.015, -0.077][slot]
          offset = p.x * focus
          depth = p.z * focus
          elev = 1.04 + (ideal - 1.04) * focus
        }
      }
      const text = el.querySelector('[data-magnify]')
      if (text && text.dataset.near !== String(this.zoom > 1.19)) {
        text.dataset.near = String(this.zoom > 1.19)
        text.textContent =
          this.zoom > 1.19
            ? useEnglish(menu.s.save.lang)
              ? 'Full'
              : '全身'
            : useEnglish(menu.s.save.lang)
              ? 'Zoom'
              : '近看'
      }
      cam.position.set(
        offset + Math.sin(yaw) * dist * Math.cos(elv),
        elev + Math.sin(elv) * dist,
        depth + Math.cos(yaw) * dist * Math.cos(elv),
      )
      cam.lookAt(offset, elev, depth)
      cam.updateProjectionMatrix()
      gl.render(this.scene, cam)
    } finally {
      gl.setScissorTest(false)
      gl.setViewport(view)
    }
  }
  dispose() {
    this.id = null
    this.el = null
    this.actor?.dispose()
    this.actor = null
    this.key.shadow.dispose()
    destroy(this.scene)
  }
}
