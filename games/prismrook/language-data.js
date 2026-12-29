// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"lock":"Lock ","remain":"/12 · ","steps":" left","friend":"Pal ","best":"Best ","match":"Fit ","extra":"  Extra ","left":"Left ","par":" · Par ","perfect":"Perfect  +200","assist":"Guided  +75","win":"Open  +100","limit":"Too few moves. Retry.","hinted":"Follow the arrow for 75 pts","start":"Swipe to fill blue slots","peek":"Hold to see layers for free","remove":"Move stray gems to blue","stack":"Stack gems. Try a new axis.","done":"All 12 open!","success":"✦ Full sky ✦","again":"Hold to see layers","reset":"Reset","guide":"Guided","hint":"Hint","short":"Too few moves","fail":"Out of moves","unlocked":"Open ","score":"/12 · ","points":" pts","replay":"Play again","crest":"✧ Star Vault ✧","controls":"Rotate with a swipe or arrow key. Hold to see layers."}},"zh-CN":{"ui":{"lock":"星锁 ","remain":"/12 · 余 ","steps":" 步","friend":"好友 ","best":"最佳 ","match":"对位 ","extra":"　余石 ","left":"剩 ","par":" 步 · 最短 ","perfect":"完美对影  +200","assist":"引星  +75","win":"解锁  +100","limit":"步数不足 · 可重新挑战","hinted":"跟随亮箭头 · 本锁 75 分","start":"滑动或点箭头 · 宝石对准青孔","peek":"长按观察前后层 · 松开不扣步","remove":"移开多余红石 · 填满青孔","stack":"重叠只占一孔 · 换轴试试","done":"十二星归位","success":"✦　星图已满　✦","again":"再试一次 · 长按可看前后层","reset":"重开","guide":"引星中","hint":"提示","short":"步数不足","fail":"步数耗尽","unlocked":"解开 ","score":" 锁　·　","points":" 分","replay":"再开一匣","crest":"✧ 星匣对影 ✧","controls":"滑动星锁或使用方向键转动"}}};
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
