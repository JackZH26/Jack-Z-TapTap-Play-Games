const translations = window.localText

const languages = ['zh-CN', 'en', 'ja']

let dict,
  lang = 'zh-CN'

const local = window.rideDictionaries

export const language = () => translations?.lang || lang

export function tr(key, n) {
  const id = 'title' === key ? '_meta.title' : 'ui.' + key
  return translations
    ? translations.t(id, {
        n,
      })
    : (('title' === key ? dict?._meta.title : dict?.ui[key])?.replace('{n}', n) ?? key)
}

export async function translate(notify) {
  async function apply(code) {
    if (translations) {
      await translations.setLocale(code)
    } else {
      dict = local ? local[code] : await fetch('./locales/' + code + '.json').then((res) => res.json())
      lang = code
    }
    refresh()
  }
  function refresh() {
    const code = language()
    document.documentElement.lang = code
    document.title = tr('title')
    document.querySelectorAll('[data-ui]').forEach((el) => (el.textContent = tr(el.dataset.ui)))
    document.querySelectorAll('[data-label]').forEach((el) => el.setAttribute('aria-label', tr(el.dataset.label)))
    document
      .querySelectorAll('.language')
      .forEach((el) => (el.textContent = 'zh-CN' === code ? 'EN' : 'en' === code ? 'JA' : 'ZH'))
    notify()
  }
  document
    .querySelectorAll('.language')
    .forEach(
      (el) => (el.onclick = () => apply(languages[(languages.indexOf(language()) + 1) % languages.length])),
    )
  if (translations) {
    translations.onLocaleChange(refresh)
    await translations.ready
    refresh()
  } else {
    const pref = new URLSearchParams(location.search).get('lang')
    await apply(languages.includes(pref) ? pref : 'zh-CN')
  }
}
