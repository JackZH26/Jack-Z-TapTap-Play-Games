import { t, onLanguage, labelFor } from './i18n.js'
const $ = (id) => document.getElementById(id)
let book = [],
  db,
  selected,
  failed = false
export const libraryReady = new Promise((ok) => {
  try {
    const request = indexedDB.open('Horizon.road.photos', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('shots', { keyPath: 'id' })
    request.onsuccess = () => {
      db = request.result
      const a = db.transaction('shots').objectStore('shots').getAll()
      a.onsuccess = () => {
        book = a.result.reverse()
        ok()
      }
      a.onerror = () => {
        failed = true
        ok()
      }
    }
    request.onerror = () => {
      failed = true
      ok()
    }
    request.onblocked = () => {
      failed = true
      ok()
    }
  } catch {
    failed = true
    ok()
  }
})
function caption(item) {
  const parts = String(item.label || '').split(/\s*\/\s*/)
  if (parts.length !== 3) return t('photo')
  return t('photoCaption', { who: labelFor(parts[2]), where: labelFor(parts[1]) })
}
function refresh() {
  $('strip').replaceChildren()
  for (let item of book) {
    let image = new Image()
    image.alt = caption(item)
    image.src = item.thumb
    image.onclick = () => preview(item)
    $('strip').append(image)
  }
  const extra = failed ? 'temporary' : null
  $('photos').textContent = book.length
    ? t('photos', { n: book.length }) + (extra ? ' · ' + t(extra) : '')
    : t('empty')
  $('filmroll').hidden = !book.length
}
export function snapshot(canvas, score, who, where) {
  let c = document.createElement('canvas')
  c.width = canvas.width
  c.height = canvas.height
  let g = c.getContext('2d'),
    w = c.width,
    h = c.height,
    u = Math.min(w, h) / 640
  g.drawImage(canvas, 0, 0)
  let m = g.createLinearGradient(0, h - 124 * u, 0, h)
  m.addColorStop(0, '#15132600')
  m.addColorStop(1, '#191126cc')
  g.fillStyle = m
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#ffefceaa'
  g.lineWidth = u * 2
  g.strokeRect(u * 13, u * 13, w - 26 * u, h - 26 * u)
  g.fillStyle = '#fff0d7'
  g.font = 'italic 900 ' + 32 * u + 'px Arial'
  g.fillText((score / 1000).toFixed(2) + ' KM', 34 * u, h - 55 * u)
  g.font = '600 ' + 18 * u + 'px system-ui'
  const label = t('photoCaption', { who: labelFor(who), where: labelFor(where) })
  g.fillText(label, 34 * u, h - 29 * u, w * 0.56)
  g.textAlign = 'right'
  g.font = '900 ' + 24 * u + 'px system-ui'
  g.fillText(t('title'), w - 33 * u, h - 32 * u, w * 0.31)
  let sm = document.createElement('canvas')
  sm.width = 216
  sm.height = 148
  let a = Math.max(216 / w, 148 / h)
  sm.getContext('2d').drawImage(c, (216 - w * a) / 2, (148 - h * a) / 2, w * a, h * a)
  let shot = {
    id: Date.now(),
    label,
    data: c.toDataURL('image/jpeg', 0.925),
    thumb: sm.toDataURL('image/jpeg', 0.83),
  }
  book.unshift(shot)
  let old = book.splice(20)
  try {
    if (db) {
      let tx = db.transaction('shots', 'readwrite'),
        s = tx.objectStore('shots')
      s.put(shot)
      for (let item of old) s.delete(item.id)
      tx.onabort = () => {
        failed = true
        refresh()
      }
    } else failed = true
  } catch {
    failed = true
  }
  refresh()
}
function preview(item) {
  selected = item
  $('print').src = item.data
  $('lightbox').hidden = false
  $('download').href = item.data
  $('download').download = 'Horizon-' + item.id + '.jpg'
  $('share').hidden = !navigator.share || !navigator.canShare
  $('caption').textContent =
    caption(item) + '　' + new Date(item.id).toLocaleDateString(document.documentElement.lang)
}
$('close').onclick = () => {
  $('lightbox').hidden = true
}
$('share').onclick = async () => {
  try {
    let blob = await (await fetch(selected.data)).blob()
    let files = [new File([blob], 'Horizon-' + selected.id + '.jpg', { type: 'image/jpeg' })]
    if (navigator.canShare({ files })) await navigator.share({ files })
    else $('download').click()
  } catch (e) {
    if (e.name !== 'AbortError') $('caption').textContent = t('photoHelp')
  }
}
onLanguage(() => {
  refresh()
  if (selected && !$('lightbox').hidden) preview(selected)
})
libraryReady.then(refresh)
