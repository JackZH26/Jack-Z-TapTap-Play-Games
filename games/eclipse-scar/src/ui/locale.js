export function localeTag(value) {
  const tag = typeof value === 'string' ? value.trim().replaceAll('_', '-') : ''
  return /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(tag) ? tag : ''
}
let request = ''
export function selectLocale(lang) {
  request = localeTag(lang)
  return request
}
export const pageLang = (lang) => request || lang || 'zh-CN'
export const useEnglish = (lang) => !!lang && !/^zh\b/i.test(lang)
export const translation = (key, fallback) => fallback
export const ui = translation
export const switchLanguage = selectLocale
