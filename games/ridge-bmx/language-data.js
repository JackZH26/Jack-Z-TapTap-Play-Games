// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"finish":"Ride over","intro":"Asteroid ride · {meters} m","area0":"Red Earth Forest","area1":"Limestone Quarry","area2":"Cloud Ridge","area3":"Snow Pass","unit":"m","result":"Score {score} · Best {best}","titleRide":"RIDGE RUSH  ·  MOTO","tips":"Swipe to steer · Up to jump · Down to slide","again":"Ride again","pause":"Pause","resume":"Resume","paused":"Paused"}},"zh-CN":{"ui":{"finish":"骑行结束","intro":"小行星巡骑 · {meters} 米","area0":"红土林场","area1":"灰岩采石场","area2":"云海山脊","area3":"积雪山口","unit":"米","result":"本局 {score} 星　·　最高 {best} 星","titleRide":"山野狂飙　·　MOTO","tips":"左右换线　上滑跳跃　下滑侧滑","again":"再骑一次","pause":"暂停","resume":"继续骑行","paused":"已暂停"}}};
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
