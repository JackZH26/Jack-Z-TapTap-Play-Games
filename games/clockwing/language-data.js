// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"score":"Score","retry":"Tap to retry","best":"Best {n}","friend":"Friend {n}","win":"Free at last!","lose":"Out of hearts","record":"{score} pts · Gold {hits} · {n}/18","early":"Early · Wait for teal","late":"Late · Wait for teal","heal":"Heart restored  +200","combo":"Gold ×{n}  +200","jump":"Jump  +100","garden":"Garden","gallery":"Star Hall","bell":"Belfry","gold":"Gold!","now":"Tap now!","start":"Tap in the teal arc","tip":"3 gold hits restore a heart","speed":"Watch for speed changes","aim":"Aim for the gold line","progress":"Jump {n}/18 · Gold streak {combo}"}},"zh-CN":{"ui":{"score":"得 分","retry":"点一下再飞","best":"最佳 {n}","friend":"好友 {n}","win":"飞出钟楼","lose":"发条停了","record":"{score} 分 · 金线 {hits} 次 · {n}/18","early":"早了  ·  等青弧","late":"晚了  ·  等青弧","heal":"修复一心  +200","combo":"金线 ×{n}  +200","jump":"飞渡  +100","garden":"翠庭","gallery":"星廊","bell":"朝钟","gold":"金线！","now":"现在点！","start":"转进青弧 · 点一下","tip":"连中三次金线补心","speed":"星廊 · 留意变速","aim":"朝钟 · 瞄准金线","progress":"飞渡 {n}/18 · 金线 {combo} 连"}}};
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
