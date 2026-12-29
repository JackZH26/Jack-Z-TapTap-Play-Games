import { pairs } from './phrases.js'

const translations = window.localText

const originals = new WeakMap(),
  outputs = new WeakMap(),
  cjk = /[一-龥]/

const dictionary = new Map()

const find = new RegExp(
  pairs
    .map(([source]) => source)
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&'))
    .join('|'),
  'g',
)

let enabled = !1

export function ui(text) {
  if (!enabled || !cjk.test(text)) {
    return text
  }
  const place = /^\s*(并列)?第\s*(\d+)\s*名\s*$/.exec(text)
  if (place) {
    const key = place[1] ? 'ui.tiedPlacement' : 'ui.placement'
    const value = translations.t(key, {
      rank: place[2],
    })
    return value === key || ('en' === translations.lang && value === text.trim())
      ? (place[1] ? 'Tied #' : 'Place #') + place[2]
      : value
  }
  return text
    .replace(find, (s) => dictionary.get(s))
    .replace(/；/g, '. ')
    .replace(/。/g, '.')
    .replace(/，/g, ', ')
    .replace(/ +([.·])/g, ' $1')
    .trim()
}

function translate(node) {
  const text = node.nodeValue
  if (!text) {
    return
  }
  let original = originals.get(node)
  if (text !== outputs.get(node)) {
    if (!cjk.test(text)) {
      originals.delete(node)
      outputs.delete(node)
      return
    }
    originals.set(node, (original = text))
  }
  if (void 0 === original) {
    return
  }
  const value = ui(original)
  outputs.set(node, value)
  text !== value && (node.nodeValue = value)
}

function attributes(el) {
  for (const key of ['aria-label', 'alt', 'title']) {
    const attr = el.getAttributeNode(key)
    attr && translate(attr)
  }
}

function localize(root) {
  if (root.nodeType === Node.TEXT_NODE) {
    translate(root)
    return
  }
  if (root.nodeType !== Node.ELEMENT_NODE || root.matches('script,style,canvas:not([aria-label])')) {
    return
  }
  attributes(root)
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = nodes.nextNode(); n; n = nodes.nextNode()) {
    n.parentElement.matches('script,style') || translate(n)
  }
  for (const el of root.querySelectorAll('[alt],[aria-label],[title]')) {
    attributes(el)
  }
}

function render() {
  enabled = 'zh-CN' !== translations.lang
  if (enabled) {
    for (const [source, key, english] of pairs) {
      const value = translations.t('ui.' + key)
      dictionary.set(
        source,
        value === 'ui.' + key || ('en' === translations.lang && value === source) ? english : value,
      )
    }
  }
  document.documentElement.lang = translations.lang
  localize(document.querySelector('title'))
  localize(document.body)
}

const observer = new MutationObserver((records) => {
  for (const record of records) {
    if ('attributes' === record.type) {
      attributes(record.target)
    } else {
      for (const node of record.addedNodes) {
        localize(node)
      }
    }
  }
})

observer.observe(document.body, {
  subtree: !0,
  childList: !0,
  attributes: !0,
  attributeFilter: ['alt', 'aria-label', 'title'],
})

render()

translations.onLocaleChange(render)

translations.ready.then(render, render)
