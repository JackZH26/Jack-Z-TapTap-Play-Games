const $ = (id) => document.getElementById(id)

const limit = (x, a, b) => Math.min(b, Math.max(a, x))

const pin = (el, x, y) => {
  el.style.left = x + 'px'
  el.style.top = y + 'px'
}

const point = (x, y) => 'translate(' + x + 'px,' + y + 'px)'

const angle = (x, y) => Math.atan2(y, x) + 'rad'

export function thumbPads(ping) {
  const pad = $('stick'),
    halo = $('sight'),
    tip = $('aimThumb'),
    abort = $('abort'),
    ui = $('game')
  let active
  function shift(j) {
    pad.style.transform = point(limit(j.x, j.left, j.right) - j.sx, limit(j.y, j.top, j.bottom) - j.sy)
  }
  return {
    moveStart: function moveStart(x, y, id) {
      const box = ui.getBoundingClientRect()
      const r = pad.getBoundingClientRect(),
        sx = box.left + pad.offsetLeft + r.width / 2,
        sy = box.top + pad.offsetTop + r.height / 2
      const inside = Math.hypot(x - sx, y - sy) <= r.width / 2 + 6
      const stick = {
        id,
        sx,
        sy,
        x: inside ? sx : x,
        y: inside ? sy : y,
        drag: !1,
        limit: Math.min(40, 0.326 * r.width),
        left: box.left + 24,
        right: box.left + 0.5 * box.width - 22,
        top: box.top + 48,
        bottom: box.bottom - 18,
      }
      pad.classList.add('held')
      shift(stick)
      return stick
    },
    steer: function steer(j, px, py) {
      const x = px - j.x,
        y = py - j.y,
        d = Math.hypot(x, y),
        r = j.limit,
        dead = Math.max(4, 0.128 * r)
      if (!j.drag && d < dead) {
        return
      }
      const raw = limit((d - dead) / (r - dead), 0, 1),
        k = raw * (1.32 - 0.32 * raw)
      const u = x / (d || 1),
        v = y / (d || 1)
      if (d > r) {
        j.x = px - r * u
        j.y = py - r * v
        shift(j)
      }
      pad.style.setProperty('--bearing', angle(x, y))
      pad.classList.toggle('moving', k > 0.01)
      pad.classList.toggle('running', k > 0.97)
      return [u * k, v * k]
    },
    home: function home() {
      pad.classList.remove('held', 'moving', 'running')
      pad.style.transform = ''
    },
    aimStart: function aimStart(p) {
      active = $('super' === p.kind ? 'energy' : 'attack')
      active.classList.remove('pop', 'denied')
      if (null == p.x) {
        return
      }
      const r = active.getBoundingClientRect(),
        box = ui.getBoundingClientRect()
      p.radius = limit(0.126 * box.height, 42, 64)
      p.pivotX = r.left + r.width / 2
      p.pivotY = r.top + r.height / 2
      p.cx = box.right - limit(0.087 * box.width, 37, 47)
      p.cy = Math.max(box.top + 68, $('attack').getBoundingClientRect().top - p.radius - 49)
      p.cr = limit(0.074 * box.height, 25, 32)
      pin(abort, p.cx, p.cy)
      abort.style.width = abort.style.height = 2 * p.cr + 'px'
      const border = 1.16 * p.radius + 5
      pin(halo, Math.min(p.pivotX, box.right + 10 - border), Math.min(p.pivotY, box.bottom + 10 - border))
      halo.style.width = halo.style.height = 2 * p.radius + 'px'
      abort.hidden = !1
    },
    aimMove: function aimMove(p, x, y) {
      const dx = x - p.x,
        dy = y - p.y,
        d = Math.hypot(dx, dy),
        k = Math.min(1, p.radius / (d || 1))
      const snap = d < (p.free ? 6 : 10)
      p.free = !snap
      p.dragged ||= p.free
      const cancel = p.dragged && Math.hypot(x - p.cx, y - p.cy) < p.cr + (p.cancel ? 11 : 4)
      if (cancel !== !!p.cancel) {
        p.cancel = cancel
        ping(cancel)
      }
      halo.hidden = snap
      tip.style.transform = point(dx * k, dy * k)
      halo.style.setProperty('--bearing', angle(dx, dy))
      ui.classList.toggle('cancel', cancel)
      return snap
        ? null
        : {
            dir: Math.atan2(dy / Math.sin(0.817), dx),
            reach: limit((d - 6) / (p.radius - 6), 0.1, 1),
          }
    },
    end: function end(cancel = !0) {
      halo.hidden = abort.hidden = !0
      ui.classList.remove('cancel')
      active && !cancel && active.classList.add('pop')
      active = null
    },
  }
}
