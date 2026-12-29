// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"bags":"Load ","win":"On time!","lost":"Bags fell!","lift":"↑ Lift","back":"Center!","combo":"Spot on ×","caught":"Caught","balance":"Steady first","drag":"Slide wheel","steady":"Hold center!","incoming":"Catch at ★","unload":"Lift at ★","friend":"Friend ","best":"Best ","bagsUnit":" / 18   ","points":" pts","center":"Follow the pointer","retry":"Try again ›","controls":"Drag the wheel or press Left and Right"}},"zh-CN":{"ui":{"bags":"行李 ","win":"准点发车","lost":"行李滑落","lift":"↑ 卸","back":"快回白针","combo":"正中 ×","caught":"接稳","balance":"先稳住再追星","drag":"左右滑动金轮","steady":"回到白针，稳住！","incoming":"落箱前靠近金星","unload":"卸箱前靠近金星","friend":"好友 ","best":"最佳 ","bagsUnit":" 件  /  ","points":" 分","center":"倾斜时先回白针","retry":"再来一班  ›","controls":"左右移动金轮"}}};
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
