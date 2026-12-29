import fallback from './fallback-en.js'

const translations = window.localText

const ready = translations.init({
  fallback,
})

export const i18n = {
  onLocaleChange(render) {
    translations.onLocaleChange(render)
    ready.then(render)
  },
  t(key, vars) {
    const text = translations.t(key, vars)
    if ('en' !== translations.lang || !/[\u3400-\u9fff]/.test(text)) {
      return text
    }
    const [section, name] = key.split('.')
    const template = fallback[section]?.[name]
    return template?.replace(/\{(\w+)\}/g, (match, k) => vars?.[k] ?? match) ?? text
  },
}

export const tr = (key, vars) => i18n.t('ui.' + key, vars)
