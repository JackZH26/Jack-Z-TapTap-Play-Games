import { grid } from './grid.js'

export function streetMap(canvas, g) {
  const p = canvas.getContext('2d'),
    size = canvas.width,
    unit = size / (2 * grid.hardRadius)
  p.setTransform(unit, 0, 0, unit, size / 2, size / 2)
  function slab(x, y, w, h, c, r = 0) {
    p.fillStyle = c
    p.beginPath()
    p.roundRect(x - w, y - h, 2 * w, 2 * h, r)
    p.fill()
  }
  function spot(x, y, r, c) {
    p.beginPath()
    p.arc(x, y, r, 0, 2 * Math.PI)
    p.fillStyle = c
    p.fill()
  }
  const world = g.trail
  slab(0, 0, 23, 23, world ? '#426364' : '#e6bb8e')
  for (let j = -22; j <= 22; j += 2) {
    for (let i = -22; i <= 22; i += 2) {
      'X' !== world?.rows[j / 2 + 11][i / 2 + 11] &&
        slab(i, j, 0.961, 0.961, Math.abs(j) < 3 || Math.abs(i) < 3 ? '#fff2d1' : '#f9dcae', 0.09)
    }
  }
  for (let [list, color] of [
    [g.grass, '#6bb381'],
    [g.cotton, '#ea90ad'],
    [g.walls, '#87503f'],
  ]) {
    for (let b of list) {
      const k = world?.rows[(b.y - b.hy + 23) / 2][(b.x - b.hx + 23) / 2]
      'X' !== k && slab(b.x, b.y, b.hx - 0.04, b.hy - 0.04, '~' === k ? '#258fb5' : color, 0.14)
    }
  }
  for (let w of g.wells) {
    spot(w.x, w.y, w.r, '#fff7d7')
    spot(w.x, w.y, w.r - 0.25, w.on ? '#1caaa9' : '#8bb7b9')
  }
  for (let b of g.boxes) {
    slab(b.x, b.y, 0.847, 0.847, '#c5512b', 0.23)
    slab(b.x, b.y, 0.17, 0.84, '#ffe463')
    slab(b.x, b.y, 0.84, 0.17, '#ffe463')
  }
  let r = g.r
  p.beginPath()
  p.rect(-23, -23, 46, 46)
  p.rect(-r, -r, 2 * r, 2 * r)
  p.fillStyle = '#7f284c91'
  p.fill('evenodd')
  p.strokeStyle = '#fff'
  p.lineWidth = 0.42
  p.strokeRect(-r, -r, 2 * r, 2 * r)
  let { x, y } = g.me
  spot(x, y, 1.98, '#116ee044')
  spot(x, y, 1.37, '#fff')
  spot(x, y, 1.02, '#0e5fc8')
}
