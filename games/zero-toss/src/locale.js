import english from './fallback-en.js'

import chinese from './fallback-zh.js'

const translations = window.localText

const bundle = () => ('zh-CN' === translations.lang ? chinese : english)

const ready = translations.init({
  fallback: bundle(),
})

export const i18n = {
  onLocaleChange(render) {
    translations.onLocaleChange(render)
    ready.then(render)
  },
  t(key, vars) {
    const text = translations.t(key)
    const [section, name] = key.split('.')
    const template = bundle()[section]?.[name]
    if (!template) {
      return translations.t(key, vars)
    }
    if ('en' !== translations.lang && 'zh-CN' !== translations.lang && text !== key) {
      return translations.t(key, vars)
    }
    const wrongLanguage =
      'zh-CN' === translations.lang
        ? !/[\u3400-\u9fff]/.test(text) && /[\u3400-\u9fff]/.test(template)
        : /[\u3400-\u9fff]/.test(text)
    return text === key || wrongLanguage
      ? template.replace(/\{(\w+)\}/g, (match, k) => vars?.[k] ?? match)
      : vars
        ? translations.t(key, vars)
        : text
  },
}

export const tr = (key, vars) => i18n.t('ui.' + key, vars)
