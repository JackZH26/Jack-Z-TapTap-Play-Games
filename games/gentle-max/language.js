import fallback from './fallback-en.js'

const translations = window.localText

export function tr(key, params) {
  const path = 'title' === key ? '_meta.title' : 'ui.' + key
  const value = translations?.t(path, params)
  if ('string' === typeof value && value !== path) {
    return value
  }
  const text = key.split('.').reduce((o, k) => o[k], fallback)
  return text.replace(/\{(\w+)\}/g, (_, name) => params[name])
}

export function localize(render) {
  const refresh = () => {
    document.title = tr('title')
    for (const el of document.querySelectorAll('[data-text]')) {
      el.textContent = tr(el.dataset.text)
    }
    for (const el of document.querySelectorAll('[data-label]')) {
      el.setAttribute('aria-label', tr(el.dataset.label))
    }
    document.getElementById('nitro').title = tr('boost')
    render()
  }
  translations?.onLocaleChange(refresh)
  refresh()
  translations?.ready.then(refresh, refresh)
}
