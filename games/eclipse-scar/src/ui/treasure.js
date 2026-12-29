import { relics } from '../game/relics.js'
import { bytes } from '../stream.js'
import { tile } from './icons.js'
const ranks = []
relics
  .slice()
  .sort((a, b) => a.slot - b.slot || a.id - b.id)
  .forEach((r, n) => {
    ranks[r.id] = n
  })
const loads = []
function prepare(j) {
  if (loads[j]) return
  loads[j] = true
  const file = 'packs/treasure' + j + '.webp'
  bytes(file)
    .then((raw) => {
      const url = URL.createObjectURL(new Blob([raw], { type: 'image/webp' }))
      const css = document.createElement('style')
      css.textContent =
        '.tile.treasure' +
        j +
        '{background-image:url("' +
        url +
        '");background-size:500% 500%;background-position:var(--sprite)!important}'
      document.head.appendChild(css)
    })
    .catch(() => {
      loads[j] = false
    })
}
export function treasure(a, slot) {
  const n = ranks[a?.id]
  if (n == null) return tile(slot, true)
  const j = Math.floor(n / 25),
    x = (n % 5) * 25,
    y = (Math.floor(n / 5) % 5) * 25
  prepare(j)
  return (
    '<span aria-hidden="true" class="tile old treasure' +
    j +
    '" style="--sprite:' +
    x +
    '% ' +
    y +
    '%;background-position:' +
    ((slot % 4) * 100) / 3 +
    '% ' +
    ((slot >> 2) * 100) / 3 +
    '%"></span>'
  )
}
export const jewel = (a) => '<div class="glyph">' + treasure(a, a?.slot) + '</div>'
