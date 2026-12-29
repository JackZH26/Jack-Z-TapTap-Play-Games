import { words } from './words.js'

const translations = window.localText

const local = () => (!translations || /^zh(?:-|$)/i.test(translations.lang) ? words.zh : words.en)

const ready = translations?.init({
  fallback: {
    ui: local(),
  },
})

const labels = Object.create(null)

const events = new Map(Object.entries(words.zh).map(([k, v]) => [v, k]))

export function t(key, args) {
  const s = labels[key] ?? local()[key]
  return args ? s.replace(/\{(\w+)\}/g, (token, field) => args[field] ?? token) : s
}

export const player = (i) => t('name' + i)

export const roleTip = (i) => t('style' + i)

export const reason = (text) => (events.has(text) ? t(events.get(text)) : text)

export function onLanguage(draw) {
  function refresh() {
    const base = local()
    for (const key of Object.keys(base)) {
      const id = 'ui.' + key
      const s = translations?.t(id)
      const opposite =
        ('en' === translations?.lang && s === words.zh[key]) ||
        ('zh-CN' === translations?.lang && s === words.en[key])
      labels[key] = s && s !== id && !opposite ? s : base[key]
    }
    document.documentElement.toggleAttribute('data-wide-text', base === words.en)
    for (const el of document.querySelectorAll('[data-word]')) {
      el.textContent = t(el.dataset.word)
    }
    for (const el of document.querySelectorAll('[data-aria]')) {
      el.setAttribute('aria-label', t(el.dataset.aria))
    }
    draw()
  }
  refresh()
  translations?.onLocaleChange(refresh)
  ready?.then(refresh)
}
