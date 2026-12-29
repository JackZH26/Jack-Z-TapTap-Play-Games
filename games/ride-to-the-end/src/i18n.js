import zh from './text/zh-CN.json'
import en from './text/en.json'
import './english.css'

const query = new URLSearchParams(location.search).get('lang')
const listeners = new Set()
const title = document.getElementById('cover')
const masthead = document.createElement('div')
masthead.id = 'masthead'
masthead.setAttribute('aria-hidden', 'true')
title.after(masthead)
function fit() {
  const { x, y, width, height } = title.getBoundingClientRect()
  const w = Math.min(width, height * 0.75)
  Object.assign(masthead.style, {
    fontSize: w * 0.12 + 'px',
    width: w * 0.599 + 'px',
    height: w * 0.412 + 'px',
    left: x + (width - w) / 2 + 'px',
    top: y + (height - (w * 4) / 3) / 2 + 'px',
  })
}
new ResizeObserver(fit).observe(title)
title.addEventListener('load', fit)
window.addEventListener('resize', fit)
const english = () => /^en(?:-|$)/i.test(query || '')
export function t(key, args = {}) {
  return ((english() ? en : zh)[key] ?? key).replace(/\{(\w+)\}/g, (all, k) => args[k] ?? all)
}
export function onLanguage(fn) {
  listeners.add(fn)
}
export const skyName = (id) => t('sky' + id)
export const species = (id) => t('animal' + id)
// Legacy photo captions and stamp names stay readable in both languages.
const legacy = new Map()
for (const labels of [zh, en])
  for (const [key, value] of Object.entries(labels)) {
    if (/^(sky|animal|stamp)\d+$/.test(key)) legacy.set(value, key)
  }
export const labelFor = (value) => (legacy.has(value) ? t(legacy.get(value)) : value)
export const stamps = Array.from({ length: 7 }, (_, i) => zh['stamp' + i])
function refresh() {
  document.documentElement.lang = english() ? 'en' : 'zh-CN'
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n.slice(3))
  for (const el of document.querySelectorAll('[data-i18n-aria]'))
    el.setAttribute('aria-label', t(el.dataset.i18nAria.slice(3)))
  title.alt = t('title')
  document.getElementById('print').alt = t('photo')
  masthead.replaceChildren(
    ...t('heading')
      .toUpperCase()
      .split('\n')
      .map((line) => {
        const b = document.createElement('b')
        b.textContent = line
        return b
      }),
  )
  fit()
  for (const fn of listeners) fn()
}
refresh()
