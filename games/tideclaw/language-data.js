// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"controls":"Drag or use the arrow keys to catch gold stars","success":"Tide cleared","retry":"Retry","wave":"Wave {n}","drift":"Aim at the end of the trail","perfect":"Perfect ","miss":"Miss −1","ouch":"Sting −1","win":"Tide cleared!","lost":"Tide over","score":"{n} pts","best":"You {n} · Best {best}","rank":"Leaderboard","start":"◀ Catch stars · Dodge spikes ▶","combo":"Streak ×{n} · Best {best}"}},"zh-CN":{"ui":{"controls":"左右拖动或用方向键接住金海星","success":"守潮成功","retry":"再守一潮","wave":"第 {n} 波","drift":"弯潮  ·  看虚线末端","perfect":"正中 ","miss":"漏接 −1","ouch":"刺伤 −1","win":"满潮归航","lost":"潮水退了","score":"{n} 分","best":"亲手 {n}   ·   最佳 {best}","rank":"查看榜单","start":"◀  横移接金星 · 避紫刺  ▶","combo":"连夹 × {n}   ·   最佳 {best}"}}};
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
