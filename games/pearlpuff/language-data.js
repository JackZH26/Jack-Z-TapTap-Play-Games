// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"controls":"Tap a lane or press A, S or D to fire a jet","tip":"Tap jets · Dodge spikes","bonus":"Low jump +{n}","drift":"Lead the pearl","best":"Best {n}","win":"All twelve!","fail":"Hit the reef!","summary":"{score} pts · Pearls: {n}","retry":"Retry","rank":"Leaderboard ›","record":"Best {n}","count":"Pearls {n}/12"}},"zh-CN":{"ui":{"controls":"点左中右三列喷水，也可以按 A S D","tip":"点三列喷水  ·  别碰红刺","bonus":"贴礁起跳  +{n}","drift":"游珠潮  ·  预判横移","best":"最佳  {n}","win":"满串归航","fail":"碰到刺礁了","summary":"{score} 分   ·   {n} 颗珍珠","retry":"再来一次","rank":"查看排行榜 ›","record":"个人最佳  {n}","count":"珍珠 {n}/12"}}};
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
