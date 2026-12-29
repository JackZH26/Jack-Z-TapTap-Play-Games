import en from './fallback-en.js'

import zh from './fallback-zh.js'

const translations = window.localText

export const messagesReady = translations.init({
  fallback: en,
})

function borrowed() {
  const lang = translations.lang
  if ('zh-CN' !== lang && 'en' !== lang) {
    return null
  }
  const wanted = 'zh-CN' === lang ? zh : en
  return translations.t('_meta.title') === wanted._meta.title ? null : wanted
}

export function localizedTitle() {
  return borrowed()?._meta.title ?? translations.t('_meta.title')
}

export function translate(key, params) {
  const local = borrowed()?.ui[key]
  return null == local
    ? translations.t('ui.' + key, params)
    : local.replace(/\{(\w+)\}/g, (token, name) => params?.[name] ?? token)
}

export function refreshNames(list) {
  for (const item of list) {
    item.name = translate('name' + item.id)
    item.bomb || (item.inside = translate('inside' + item.id))
  }
}
