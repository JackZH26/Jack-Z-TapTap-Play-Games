export function localize() {
  const translations = window.localText
  if (!translations) {
    return
  }
  const original = new WeakMap(),
    labels = new WeakMap()
  let translate = (s) => s
  function label(el) {
    labels.has(el) || labels.set(el, el.getAttribute('aria-label'))
    el.setAttribute('aria-label', translate(labels.get(el)))
  }
  function paint(root) {
    function text(node) {
      let pair = original.get(node)
      ;(pair && node.nodeValue === pair.out) ||
        (pair = {
          source: node.nodeValue,
        })
      const out = translate(pair.source)
      out !== node.nodeValue && (node.nodeValue = out)
      pair.out = out
      original.set(node, pair)
    }
    if (3 === root.nodeType) {
      return text(root)
    }
    if (1 !== root.nodeType || 'SCRIPT' === root.tagName) {
      return
    }
    root.hasAttribute('aria-label') && label(root)
    root.querySelectorAll('[aria-label]').forEach(label)
    let w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (w.nextNode()) {
      text(w.currentNode)
    }
  }
  const observer = new MutationObserver((rows) => {
    for (const r of rows) {
      if ('characterData' === r.type) {
        paint(r.target)
      } else {
        for (const el of r.addedNodes) {
          paint(el)
        }
      }
    }
  })
  let delay = 1000
  function install(source) {
    const map = new Map(Object.entries(source.ui).map(([k, v]) => [v, 'ui.' + k]))
    const pattern = new RegExp(
      Array.from(map.keys())
        .sort((a, b) => b.length - a.length)
        .map((x) => x.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&'))
        .join('|'),
      'gu',
    )
    function phrases(s) {
      let end = -1,
        previous = ''
      return s.replace(pattern, (x, at) => {
        const word = translations.t(map.get(x))
        const space =
          at === end && translations.lang.startsWith('en') && /[a-zA-Z.]$/.test(previous) && /^[A-Z]/.test(word)
        previous = word
        end = at + x.length
        return space ? ' ' + word : word
      })
    }
    function refresh() {
      const zh = translations.lang.startsWith('zh')
      translate = zh ? (s) => s : phrases
      document.documentElement.lang = translations.lang
      document.title = translations.t('_meta.title')
      paint(document.body)
      zh
        ? observer.disconnect()
        : observer.observe(document.body, {
            subtree: !0,
            characterData: !0,
            childList: !0,
          })
    }
    translations.onLocaleChange(refresh)
    refresh()
  }
  !(function load() {
    const source = fetch('./locales/zh-CN.json').then((r) => {
      if (!r.ok) {
        throw Error('Missing source phrases')
      }
      return r.json()
    })
    Promise.all([translations.ready, source]).then(
      ([, dict]) => install(dict),
      () => {
        setTimeout(load, delay)
        delay = Math.min(2 * delay, 30000)
      },
    )
  })()
}
