// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"pts":" pts","lost":"Cracked · Tap to restart","done":"All eight! · Play again","fired":"Fired · Tap for next","stop":"Lift now!","start":"Trace jade · Lift on red","cut":"Trim ","arrow":"Follow arrows","gold":"Aim for gold","best":"Best ","damage":"Damaged","fine":"Clean","quick":"Speed bonus","week":" · Weekly · ","clean":"No damage","foot":"Foot first","one":"One stroke","speed":"Under 12s","safe":"Clean · ","singleCut":" cut · ","strokes":" cuts · ","seconds":" s","friend":"Rival ","again":"Start over · Seals kept","newSeal":"New · ","high":"Best ","seal1":"Foot","seal2":"One","seal3":"Fast","form0":"Spring","form1":"Persimmon","form2":"Moon","form3":"Pine","form4":"Plum","form5":"Rouge","form6":"Peacock","form7":"Night","controls":"Drag along the curve or use WASD and Space."}},"zh-CN":{"ui":{"pts":" 分","lost":"削穿了 · 轻点重开一窑","done":"八器齐成 · 再烧一窑","fired":"出窑  ·  轻点做下一件","stop":"松手！ 别削穿","start":"沿青线慢削  ·  见红松手","cut":"修坯  ","arrow":"看箭头补刀","gold":"贴线变金","best":"最高  ","damage":"已伤坯","fine":"无损","quick":"快削加分","week":"  ·  本周 ","clean":"无损出窑","foot":"从底足起刀","one":"全程不抬刀","speed":"12 秒内完成","safe":"无损   ·   ","singleCut":" 刀   ·   ","strokes":" 刀   ·   ","seconds":" 秒","friend":"好友目标  ","again":"从第 1 件重来  ·  已得印记保留","newSeal":"新印 ","high":"最高 ","seal1":"足起","seal2":"一刀","seal3":"疾速","form0":"春水","form1":"柿红","form2":"月白","form3":"松烟","form4":"梅子","form5":"胭脂","form6":"孔雀","form7":"鎏夜","controls":"沿青线拖动修坯，或使用方向控制和空格"}}};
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
