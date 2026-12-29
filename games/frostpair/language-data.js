// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"track":"Trail ","moves":" moves","blocked":"Blocked · Try another way","undone":"Undone · One star","follow":"Follow gold · One star","dead":"Undo or restart","partial":"One star · Restart for three","mapTitle":"Trails · ","logo":"✦   FROST PAIR   ✦","par":" · Par ","friend":"Pal ","preview":"Demo · Stars not saved","end":"Final · ","win":"Both lit! ","wet":"Splash! Avoid red tiles","assist":"Assisted · One star","guide":"Swipe · Blue mirrors sideways","trees":"Use trees · Light both stars","play":"Play now","retry":"Retry","stars":"Stars","next":"Next","back":"Undo","select":"Trails · ★ ","map":"Map","undo":"Undo","hint":"Hint","reset":"Reset","controls":"Swipe or use the arrows to guide the foxes."}},"zh-CN":{"ui":{"track":"双径 ","moves":" 步","blocked":"这边走不通，换个方向","undone":"已撤步 · 本次一星","follow":"跟随金色方向 · 本次一星","dead":"这里无解，撤步或重来","partial":"接力通关一星 · 重来挑战三星","mapTitle":"雪径图   ","logo":"✦   雪 狐 双 径   ✦","par":" 步 · 最短 ","friend":"友 ","preview":"双灯齐明 · 试玩不计星","end":"终点 · ","win":"双灯齐明  ","wet":"裂冰落水 · 避开红叉","assist":"辅助中 · 通关可得一星","guide":"滑动橙狐 · 蓝狐左右相反","trees":"借树错步 · 同时踩亮同色灯","play":"亲自挑战","retry":"再试","stars":"看星图","next":"下一关","back":"退一步","select":"选关    ·    ★ ","map":"选关","undo":"撤步","hint":"提示","reset":"重来","controls":"滑动或用方向键指挥两只小狐狸"}}};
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
