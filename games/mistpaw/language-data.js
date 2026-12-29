// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"controls":"Tap a lane to jump. Tap the bell to reveal the path.","progress":"Bridge {n}/8 · Steps: {steps}","bridge":"Bridge {n}/8","bell":"Bell ×{n}","miss":"Missed!","peak":"Summit!","clear":"Clear +{n}","look":"Look, then jump","memorize":"Near to far","step":"Step {n}/{max}","win":"All eight!","lose":"So close!","score":"{n} · Best {best}","retry":"Retry ↻","friend":"Friend {name}  {n}"}},"zh-CN":{"ui":{"controls":"点左中右跳跃，右上摇铃","progress":"雾桥 {n}/8 · {steps} 步","bridge":"雾桥  {n} / 8","bell":"铃 × {n}","miss":"踏空了","peak":"抵达云巅","clear":"过桥  +{n}","look":"看清再跳","memorize":"记住金爪 · 从近到远","step":"第 {n} 步   /   {max}","win":"八桥登顶","lose":"差一步！","score":"本局 {n}     最佳 {best}","retry":"再走一次  ↻","friend":"好友 {name}  {n}"}}};
  const choice = new URLSearchParams(location.search).get('lang') || navigator.language;
  const listeners = new Set();
  let lang = /^en/i.test(choice) && dictionaries.en ? 'en' : 'zh-CN';
  document.documentElement.lang = lang;
  function find(period, key) {
    return key.split('.').reduce((obj, name) => obj?.[name], dictionaries[period]);
  }
  function t(key, values = {}) {
    const value = find(lang, key) ?? find('zh-CN', key) ?? find('en', key) ?? key;
    return typeof value === 'string'
      ? value.replace(/\{(\w+)\}/g, (match, name) => values?.[name] ?? match)
      : value;
  }
  function applyDom(root = document) {
    if (!root?.querySelectorAll) root = document;
    root.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (k && t(k) !== k) el.textContent = t(k);
    });
  }
  function drawFitText(ctx, text, x, y, width) {
    ctx.fillText(String(text), x, y, width);
  }
  function setLocale(code) {
    lang = /^en/i.test(code) && dictionaries.en ? 'en' : 'zh-CN';
    document.documentElement.lang = lang;
    applyDom();
    listeners.forEach(fn => fn(lang));
    return Promise.resolve(lang);
  }
  window.localText = {
    get lang() { return lang; }, ready: Promise.resolve(),
    init() { return Promise.resolve(); }, t, setLocale, applyDom, drawFitText,
    onLocaleChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
  document.addEventListener('DOMContentLoaded', () => applyDom(), {once:true});
})();
