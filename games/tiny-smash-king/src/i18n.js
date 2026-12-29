import zh from '../locales/zh-CN.json'
import en from '../locales/en.json'

// Location names also identify saves, weekly routes and structural targets.
// Translate at the display boundary so a locale change never replaces a town.
for (const el of document.querySelectorAll('[data-copy]')) el.textContent = zh.ui[el.dataset.copy]
const original = new WeakMap()
const hasHan = /[\u3400-\u9fff]/
const number = /[0-9]+(?:[.,][0-9]+)*/g
const escape = (text) => text.replace(/[.*+?^$()|[\]\\]/g, '\\$&')
const ids = new Map(Object.entries(zh.ui).map(([id, text]) => [text, id]))
const patterns = [...ids.keys()].sort((a, b) => b.length - a.length)
const terms = new RegExp(
  patterns.map((text) => text.split('{n}').map(escape).join(number.source)).join('|'),
  'g',
)
const cache = new Map()
let english = false
export function tr(text) {
  if (!english || !hasHan.test(text)) return text
  return text.replace(terms, (part) => {
    const id = ids.get(part) || ids.get(part.replace(new RegExp(number.source), '{n}'))
    if (!id) return part
    if (!cache.has(id)) {
      cache.set(id, en.ui[id] ?? zh.ui[id])
    }
    const n = part.match(number)?.[0]
    return cache
      .get(id)
      .replace('{n}', n)
      .replace(/^1 posts/, '1 post')
      .replace(/^1 hits/, '1 hit')
  })
}
export const source = (el) => original.get(el.firstChild) ?? el.textContent
function translate(node, attribute = false) {
  const raw = attribute ? node.getAttribute('aria-label') : node.data
  if (!raw) return
  if (hasHan.test(raw)) original.set(node, raw)
  const src = original.get(node)
  if (!src) return
  const value = tr(src)
  if (value !== raw) {
    if (attribute) node.setAttribute('aria-label', value)
    else node.data = value
  }
}
function scan(node) {
  if (node.nodeType === 3) return translate(node)
  if (node.nodeType !== 1 || node.matches('script,style')) return
  if (node.hasAttribute('aria-label')) translate(node, true)
  for (let child = node.firstChild; child; child = child.nextSibling) scan(child)
}
function refresh() {
  const lang = new URLSearchParams(location.search).get('lang') || 'zh-CN'
  english = !/^zh/i.test(lang)
  document.documentElement.lang = english ? 'en' : 'zh-CN'
  cache.clear()
  scan(document.querySelector('title'))
  scan(document.body)
}
// Only visit new HUD text and labels, never scene updates or style changes.
// Source nodes disappear with their panels, including old leaderboard rows.
new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === 'attributes') translate(record.target, true)
    else for (const child of record.addedNodes) scan(child)
  }
}).observe(document.body, { childList: true, subtree: true, attributeFilter: ['aria-label'] })
refresh()
