import { filmClock } from './missionTime.js'

const clamp = (x) => Math.max(0, Math.min(1, x)),
  s = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

export function schedule(v) {
  let { id, number, stage3, pods, shuttle, r7, early, star, escape, petals } = v
  const rows = [],
    at = {}
  const add = (key, time, title) => {
    at[key] = time
    rows.push({
      time,
      title,
      key,
    })
  }
  add('depart', 0, '离开发射台')
  const side = pods.length > 0 && 'proton' !== id
  const onlyPods = shuttle || r7 || 'cz5b' === id
  escape && add('tower', 'cz2f' === id ? 3.84 : 'sls' === id ? 5.14 : 7.16, '逃逸塔抛离')
  59 === number && add('firstSix', 2.04, '首批助推器分离')
  side &&
    add(
      'pods',
      onlyPods ? 6 : 'cz2f' === id ? 4.86 : 'fh' === id ? 4.19 : 3.74,
      r7 ? '四枚侧体分离' : shuttle ? '侧助推器分离' : 'fh' === id ? '双侧芯分离' : '助推器分离',
    )
  star && add('flare', 6, '热分级 · 上级点火')
  shuttle ||
    early ||
    'cz5b' === id ||
    add(
      'core',
      star ? 6.53 : r7 ? 7.76 : 6,
      star ? '超重型助推器翻转' : 'fh' === id ? '中心芯级分离' : r7 ? '芯级分离' : '一、二级分离',
    )
  shuttle && add('tank', 8.37, 'shuttle' === id ? '外贮箱抛离' : '轨道器分离')
  if (petals.length) {
    let fair = early
      ? 7.45
      : r7
        ? 7.16
        : 'cz5' === id
          ? 4.98
          : 'cz5b' === id
            ? 7.57
            : 'cz2f' === id
              ? 7.49
              : ['ar5', 'atlas5', 'sls', 'h2', 'lvm'].includes(id)
                ? 5.04
                : 'proton' === id
                  ? 8.19
                  : 7.2
    add('fair', fair, '整流罩展开抛离')
  }
  stage3 && add('upper', 'saturn' === id ? 8.82 : 8.46, '二、三级分离')
  v.stage4 && add('fourth', 9.87, '三、四级分离')
  'cz5' === id && [91, 99].includes(number) && add('restart', 8.26, '滑行后 · 上面级再点火')
  const last = Math.max(...rows.map((r) => r.time))
  shuttle ||
    star ||
    add(
      'release',
      last + 1.9,
      26 === number
        ? '停泊轨道 · 模拟交付'
        : 48 === number
          ? '模拟交付 · 改写历史'
          : v.tower
            ? '船箭分离'
            : '载荷释放',
    )
  v.cargo?.userData.deploy && add('array', at.release + 1.42, '太阳翼展开')
  add(
    'end',
    Math.max(...rows.map((r) => r.time)) + 1.95,
    star ? '星舰亚轨道飞行' : shuttle ? '轨道器独立飞行' : '交付完成',
  )
  rows.sort((a, b) => a.time - b.time)
  return {
    rows,
    at,
    clock: filmClock(v, rows),
  }
}

export function cueAt(schedule, time) {
  return (
    schedule.rows.filter((r) => r.time <= time).at(-1) || {
      title: '点火 · 推力建立',
      key: 'ignite',
    }
  )
}

export function pose(v, film, aspect, spin) {
  const {
    lower,
    upper,
    pods,
    root,
    star,
    radial,
    early,
    r7,
    escape,
    petals,
    stage3,
    cargo,
    orb,
    sep,
    mid,
    base,
    shuttle,
    id,
  } = v
  const t = film.time,
    A = film.plan.at,
    after = (key) => Math.max(0, t - (A[key] ?? 1e4))
  let core = after('core'),
    shed = after('pods'),
    extra = after('upper'),
    fair = after('fair'),
    release = after('release'),
    external = after('tank'),
    les = after('tower')
  let fourth = after('fourth')
  v.stage4 &&
    separateBody(stage3, 0, 21.72, fourth, 0.32 * fourth, -fourth * (3.1 + 4.2 * fourth), 0, 0.11 * fourth)
  let u = s(core / 1.5),
    q = s(extra / 1.55),
    end = s(release / 1.78)
  function separateBody(o, h, anchor, time, x, y, z, theta) {
    if (!o) {
      return
    }
    let c = Math.cos(theta),
      k = Math.sin(theta)
    o.rotation.z = theta
    o.position.x = x + anchor * k
    o.position.y = h + y + anchor * (1 - c)
    o.position.z = z
    o.visible = time < 3.7
  }
  let tankY = -external * (0.72 + 0.56 * external),
    tankX = -external * (1.4 + 0.34 * external)
  let flip = star ? 2.67 * s(core / 2.78) : -0.13 * core
  separateBody(
    lower,
    0,
    sep / 2,
    Math.max(core, external),
    star ? 4 * -core : tankX - 0.54 * core,
    tankY - core * (2.7 + 4.24 * core),
    -external * (2.55 + external),
    flip,
  )
  shuttle
    ? separateBody(upper, 0, 0, external, tankX, tankY, -external * (2.55 + external), 0)
    : star ||
      separateBody(
        upper,
        0,
        0.5 * (mid + sep),
        extra,
        0.46 * -extra,
        -extra * (3.2 + 4.9 * extra),
        0,
        0.14 * -extra,
      )
  if (orb) {
    orb.position.set(0, 11.1, 4.1)
    orb.rotation.y = 0.53 * s(external / 1.42)
  }
  escape && separateBody(escape, 29.54, 2, les, -les * (1.8 + 2 * les), les * (6 + 4 * les), 0, 0.3 * les)
  for (let [i, [o, origin, a]] of pods.entries()) {
    const shed = 59 === v.number && i % 3 !== 0 ? after('firstSix') : after('pods')
    if ('proton' === id) {
      o.position.copy(origin).applyQuaternion(lower.quaternion).add(lower.position)
      o.visible = lower.visible
      o.quaternion
        .copy(lower.quaternion)
        .multiply(new lower.quaternion.constructor().setFromAxisAngle(root.up, a - Math.PI / 2))
      continue
    }
    const releaseSpeed = r7 ? 4.3 : 'fh' === id ? 2.62 : 3.6,
      rad = shed * (releaseSpeed + 1.42 * shed)
    const angle = r7 ? 0.055 - 0.48 * shed : 'fh' === id ? 1.91 * s(shed / 2.76) : -0.29 * shed
    const pivot = r7 ? 0.48 * sep : 6
    o.rotation.z = angle
    let travel = rad + pivot * (Math.sin(angle) - (r7 ? 0.055 : 0))
    o.position.set(
      origin.x + Math.sin(a) * travel,
      -shed * (1.85 + 3.34 * shed) + pivot * (1 - Math.cos(angle)),
      origin.z + Math.cos(a) * travel,
    )
    o.visible = shed < 3.34
  }
  for (let [o, k] of petals) {
    let delta = fair * (3.72 + 1.42 * fair)
    separateBody(o, base, 2.52, fair, k * delta, -fair * (1.08 + 2.4 * fair), 0, -k * fair * 0.87)
  }
  if (cargo) {
    cargo.position.set(0.36 * release, base + release * (1.16 + 0.38 * release), 0)
    cargo.rotation.y = 0.38 * Math.min(1.4, release)
    cargo.userData.deploy?.(s(after('array') / 1.48))
  }
  const age = film.elapsed || 0
  let inclination = -0.215 * s((age - 37) / 41) - 0.924 * s((age - 63) / 114) - 0.312 * s((age - 153) / 103)
  v.star && (inclination -= 0.203 * s((age - 125) / 46))
  let facing = 0.27 + 0.19 * s((age - 13.2) / 18) + spin
  orb && (facing = 0.76 - 0.55 * s(external))
  star && (facing = 0.27 + 0.23 * u + spin)
  root.rotation.order = 'ZYX'
  root.rotation.y = facing
  root.rotation.z = inclination
  let follow = 16.43 + 0.51 * sep * u + 0.5 * (mid - sep) * q
  orb && (follow -= 4.6 * s(external))
  release > 0 && (follow += (cargo.position.y + 1.4 - follow) * end)
  let span = 43 + 3 * s(t / 3) - u * sep * 0.81 - q * (mid - sep) * 0.69
  ;(early || 'cz5b' === id) && (span -= 12 * s(fair / 1.65))
  fair > 0 && !u && !shuttle && (follow += (25 - follow) * s(fair / 1.52))
  ;(early || 'cz5b' === id) && (follow += 3.9 * s(fair / 1.55))
  t > 5.4 && r7 && (span += 5 * Math.sin(Math.PI * s((t - 5.4) / 2.56)))
  span += end * ((v.cargo?.userData.deploy ? 9.5 : 10.4) - span)
  span *= Math.max(1, (0.94 + 0.18 * s(t / 5)) / aspect)
  let retreat = s((age - 4) / 19),
    close = 1 - retreat
  let framing = close * Math.max(15.4, 13.8 / aspect) + retreat * span
  let offset = follow * -Math.sin(inclination),
    target = follow * Math.cos(inclination)
  target = target * (1 - close) + 5.6 * close
  shuttle && (offset += 1.4 * s(external))
  return {
    core,
    shed,
    fair,
    extra,
    release,
    external,
    flipped: star && after('flare') > 0,
    fourth,
    thrustBase: fourth > 0 ? 23.14 : extra > 0 ? mid : core > 0 ? sep : 0,
    target,
    offset,
    span: framing,
    pitch: 0.182 * s((age - 21) / 91) - 0.119,
    alt: s((age - 17) / 152),
  }
}
