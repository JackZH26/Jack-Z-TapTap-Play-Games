// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"port":"Port ","alt":"/8 · Alt ","friend":"Rival ","best":"Best ","counter":"Port 0","fuel":"Fuel","help":"Hold to slow · Let go to fall","empty":"Out of fuel","slowing":"Braking","hold":"Hold!","fall":"Falling fast","wait":"Wait for the pad","thrust":"Thrust","coast":"Coasting","home":"All 8 ports!","landed":"Landed!","miss":"Missed pad","fast":"Too fast!","left":" pts · Fuel ","lights":"Wait for both green lights","early":"Brake earlier for green","next":"Tap to continue","retry":"Tap to retry","controls":"Tap and hold, click or use Space to brake."}},"zh-CN":{"ui":{"port":"月港 ","alt":"/8 · 高度 ","friend":"好友 ","best":"最佳 ","counter":"月港 0","fuel":"燃料","help":"按住减速  ·  松开下落","empty":"燃料耗尽","slowing":"制动中","hold":"按住！","fall":"下落加速","wait":"等月台对齐","thrust":"反推中","coast":"缓降","home":"八港归航","landed":"接驳成功","miss":"错过月台","fast":"着陆过快","left":" 分   ·   余油 ","lights":"等两端信标变绿再落下","early":"提前点火，让红箭头变绿","next":"点按飞往下一港","retry":"点按重新出发","controls":"按住屏幕、鼠标或空格减速"}}};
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
