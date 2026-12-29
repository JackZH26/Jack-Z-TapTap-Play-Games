import { transfer, relay } from './transfer.js'

import { base, cells, clamp, g, instruments, load, type } from './rules.js'

const $ = (id) => document.getElementById(id)

const PACK_ORBS = new Set(['orb1', 'orb2', 'orb3', 'orb4', 'orb5'])

const url = (name) =>
  window.assets?.[name + '.webp'] || (PACK_ORBS.has(name) ? 'packs/' : 'assets/') + name + '.webp'

const fade = (v, a, b) => clamp((v - a) / (b - a), 0, 1)

const vertical = (p) => 2 === g(p)[3] && p.rot % 2 === 1

async function image(name) {
  const img = new Image()
  img.src = url(name)
  await img.decode()
  return img
}

export async function view(redraw) {
  const canvas = $('world'),
    ctx = canvas.getContext('2d', {
      alpha: !1,
    })
  const [carrier, loads, ground, earth, starter] = await Promise.all(
    ['carrier', 'loads', 'port', 'limb', 'orb0'].map(image),
  )
  const photos = Array.from(
    {
      length: 7,
    },
    (_, i) => url('unit' + i),
  )
  let scale,
    cx,
    cy,
    roll,
    ghost,
    art,
    items = []
  function stationImage(level) {
    const name = 'orb' + level
    art?.name !== name &&
      (art = {
        name,
      })
    const current = art
    if ('orb0' === name || current.image || current.loading || current.failed || document.hidden) {
      return current.image || starter
    }
    window.assets
    current.loading = !0
    const request = image(name)
    request
      .then((img) => {
        current.image = img
      })
      .catch((error) => {
        current.failed = 'AbortError' !== error.name
      })
      .finally(() => {
        current.loading = !1
        art === current && redraw()
      })
    return starter
  }
  function local(x, y) {
    const a = (x - cx) / scale,
      b = (y - cy) / scale
    return [a * Math.cos(roll) + b * Math.sin(roll), b * Math.cos(roll) - a * Math.sin(roll)]
  }
  function nearest(x, y) {
    const [a, b] = local(x, y)
    return Math.abs(a) < 360 && Math.abs(b) < 144 ? Math.floor((a + 360) / 180) + (b >= 0 ? 4 : 0) : -1
  }
  function mark(p, color) {
    const [x, y] = base(p),
      tall = vertical(p)
    const w = 2 !== g(p)[3] || tall ? 172 : 352,
      h = tall ? 280 : 136
    ctx.strokeStyle = color
    ctx.lineWidth = 7
    ctx.strokeRect(180 * x - w / 2, 144 * y - h / 2 - 53 * p.z, w, h)
  }
  function deck(s, sel, m, curve, move, preview) {
    const rise = 112 * curve.lift - 74 * curve.lower + 239 * curve.slide
    ctx.drawImage(carrier, -600, -420)
    ctx.save()
    ctx.translate(0, -rise)
    if (curve.lift > 0) {
      ctx.fillStyle = '#161e22'
      ctx.fillRect(-353, -142, 706, 286)
      ctx.fillStyle = '#525e61'
      ctx.fillRect(-354, 140, 708, 15)
      ctx.fillStyle = '#ff8548'
      for (let x = -344; x < 330; x += 66) {
        ctx.fillRect(x, 144, 29, 7)
      }
    }
    items = s.list.slice().sort((a, b) => a.y - b.y || a.z - b.z)
    for (const p of items) {
      const [x, y] = base(p),
        id = type(p),
        tile = vertical(p) ? 7 + (id - 1) / 2 : id
      const dx = 180 * x + 31 * (p.slip || 0),
        dy = 144 * y - 53 * p.z
      ctx.save()
      if (move?.id === p.id) {
        ctx.translate(0, -(preview ? 50 : 48 * move.up))
        if (preview) {
          ctx.globalAlpha = 0.46
        } else {
          const grab = dy - 100 - 1420 * move.grip
          ctx.fillStyle = '#869290'
          for (const x of [dx - 66, dx + 66]) {
            ctx.fillRect(x, -2400, 5, 2400 + grab)
          }
          ctx.fillStyle = '#ff8b4c'
          ctx.fillRect(dx - 80, grab, 160, 16)
        }
      }
      ctx.fillStyle = '#08132188'
      ctx.fillRect(dx - 79, dy - 62, 158, 130)
      ctx.drawImage(loads, (tile % 4) * 420, 360 * Math.floor(tile / 4), 420, 360, dx - 210, dy - 245, 420, 360)
      ctx.restore()
      p.id !== (preview ? move?.id : sel) || 't' in s || mark(p, preview ? '#ff7146' : '#dcff45')
    }
    if (curve.capture > 0 && curve.release < 1) {
      const y = -196 - 1520 * (1 - curve.capture + curve.release)
      for (const x of [-342, 342]) {
        ctx.fillStyle = '#9db1b5'
        ctx.fillRect(x - 4, -2650, 8, 2650 + y)
        ctx.fillStyle = '#2e3940'
        ctx.fillRect(x - 9, y, 18, 345)
        ctx.fillStyle = '#e7924a'
        ctx.fillRect(x - 14, y + 318, 28, 30)
      }
      ctx.fillStyle = '#343e45'
      ctx.fillRect(-364, y, 728, 29)
      ctx.fillStyle = '#ec994d'
      for (let x = -351; x < 340; x += 55) {
        ctx.fillRect(x, y + 4, 33, 20)
      }
    }
    ctx.restore()
    ghost && mark(ghost, '#ff7548')
    ctx.textAlign = 'center'
    ctx.font = 'bold 37px Arial'
    for (const [i, label] of [m.alt.toFixed(1), m.roll.toFixed(1) + '°', Math.round(m.speed)].entries()) {
      const x = 219 * (i - 1) + 23
      ctx.fillStyle = '#131b19'
      ctx.fillRect(x - 77, 199, 154, 65)
      ctx.fillStyle = 2 === i ? '#def546' : Math.abs(m.roll) > m.limit && 1 === i ? '#ff7146' : '#c6dfcc'
      ctx.fillText(label, x, 245, 148)
    }
    ctx.fillStyle = s.lock > 0 ? '#dafa34' : '#ff7146'
    ctx.fillRect(260 * (s.trim || 0) - 46, 274, 92, 9)
  }
  let lockRect
  return {
    flat: !0,
    draw: function draw(s, sel, done, now, tour, pan = 0, preview = !1) {
      const w = innerWidth,
        h = innerHeight,
        d = Math.min(devicePixelRatio, 1.5, Math.sqrt(900000 / (w * h)))
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
        canvas.width = Math.round(w * d)
        canvas.height = Math.round(h * d)
      }
      ctx.setTransform(d, 0, 0, d, 0, 0)
      const arrival = s.arrival || 0,
        curve = transfer(arrival),
        wide = curve.wide,
        move = relay(s, preview)
      const angle =
        ('t' in s ? s.angle : 0.48 * (preview && move ? move.remaining : load(s.list)).bias) * (1 - curve.settle)
      const m = instruments(s, angle),
        t = m.travel
      const { right = 0, top = 0, bottom = 0 } = window.portSafe || {}
      const header = document.querySelector('header'),
        foot = $('t' in s ? 'flight' : 'dock')
      const lo = header.hidden ? top : header.getBoundingClientRect().bottom
      const hi = foot.hidden ? h - bottom : foot.getBoundingClientRect().top
      't' in s && null == s.ok && hi > lo && (lockRect = [(lo + hi) / (2 * h), (hi - lo) / h])
      const blend = s.ok && lockRect ? 1 - curve.center : 0
      const span = blend ? (hi - lo) * (1 - blend) + lockRect[1] * h * blend : hi - lo
      cx = (w - right) * (0.5 + 0.041 * pan)
      cy = blend
        ? 0.5 * (h + top - bottom) * (1 - blend) + lockRect[0] * h * blend
        : (lo + hi) / 2 - pan * span * 0.026
      scale = Math.min((w - right) / 1120, Math.max(120, span) / 740) * (1 - 0.053 * pan)
      roll = (angle * Math.PI) / 180
      const space = fade(t, 0.035, 0.36),
        size = 1.18 * Math.max(w, h)
      ctx.drawImage(earth, (w - size) / 2, (h - size) / 2 + 0.08 * (t - 1) * size, size, size)
      if (space < 1) {
        const r = (1.12 * Math.max(h, (w * ground.height) / ground.width)) / (1 + 0.1 * space),
          q = (r * ground.width) / ground.height
        ctx.globalAlpha = 1 - space
        ctx.drawImage(ground, (w - q) / 2 - 0.031 * w * pan, (h - r) / 2 + 0.021 * h * pan, q, r)
        ctx.globalAlpha = 1
      }
      const level = Math.max(s.r, 31 - Math.clz32(done))
      const port = t > 0.18 || arrival ? stationImage(level) : null
      if (port && t > 0.55) {
        const a = fade(t, 0.55, 1),
          z = (Math.min(w - right, 1.35 * span) * (1.5 - 0.44 * wide)) / (tour?.zoom || 1)
        ctx.save()
        ctx.translate(cx, cy - (1 - a) * h * 0.79 - (1 - wide) * z * 0.245 + (tour?.tilt || 0) * z * 0.42)
        ctx.rotate(0.35 * (tour?.yaw || 0) + 0.18 * (0.85 - arrival))
        ctx.globalAlpha = a
        ctx.drawImage(port, -z / 2, -z / 2, z, z)
        ctx.restore()
      }
      if (wide < 1) {
        ctx.save()
        ctx.globalAlpha = 1 - wide
        ctx.translate(cx, cy)
        ctx.scale(scale, scale)
        for (const x of [-434, -397, 397, 434]) {
          ctx.fillStyle = '#1b2429'
          ctx.fillRect(x - 7, -h / scale, 14, (2 * h) / scale)
          ctx.fillStyle = '#879593'
          ctx.fillRect(x - 5, -h / scale, 4, (2 * h) / scale)
          ctx.fillStyle = '#f07540'
          for (let y = 360 * -Math.ceil(h / scale / 360) + ((28500 * t) % 360); y < h / scale; y += 360) {
            ctx.fillRect(x - 8, y, 16, 26)
          }
        }
        ctx.rotate(roll)
        ctx.scale(1 - wide, 1 - wide)
        deck(s, sel, m, curve, move, preview)
        ctx.restore()
      }
    },
    photos,
    pick: function pick(x, y) {
      const i = nearest(x, y)
      return items.findLast((p) => cells(p).includes(i))?.id
    },
    nearest,
    highlight: (p) => {
      ghost = p
    },
    resumeArtwork() {
      art && (art.failed = !1)
      redraw()
    },
  }
}
