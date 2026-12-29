// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"stage":"Lane ","steps":" moves","patrol":"Patrol","current":"Now ","week":"W","watch":"Patrol · ","gold":" Gold","album":"Stars · ","back":"Back to stars · Replay any week","night":"☾ Patrol · Four weeks","unlock":"Earn 36 stars to unlock Patrol","none":"New","assist":"Hint","silver":"Silver","award":"Gold","firefly":"Glow ","lane":"Lane ","count":" / 12","target":"Lit bird → gold","bird":"Tap a bird","land":"Tap a free spot","start":"Move birds to align lights","heavy":"Heavy birds pull lower","hintText":"A smaller gap is better","patrolNo":"☾ Patrol ","borrowed":"Hint used. Retry for gold.","goal":" moves, no hints for gold","align":"Align the lights","clear":"Clear the glow spot","under":"Land under the glow","stopped":"Clear skies ","lit":"Lit! ","lost":"Out of moves","par":" pts · Par ","arrows":"Check the arrows below each light","stars":"Stars ","next":"Next","guided":"Guided home","top":"Gold!","second":"Silver!","moves":" moves · ","noHint":" moves without hints for gold","patrolMenu":"Patrols","nextPatrol":"Next","enter":"☾ Patrol","sequence":"Visit glow spots in order","finish":"Now align all lanterns","friend":"Friend ","lanes":"Stars and lanes","retry":"Retry","book":"Star book","return":"Back","rank":"Board","again":"Retry","prev":"Previous lane","hint":"Hint","stepName":" moves","leftLabel":"Moves ","controls":"Move a bird to an empty spot with a drag or two taps"}},"zh-CN":{"ui":{"stage":"雨巷 ","steps":"步","patrol":"夜巡","current":"今周","week":"周","watch":"夜巡 · ","gold":" 金萤","album":"雨巷星册 · ","back":"返回星册 · 四周轮换，可补玩","night":"☾  追萤夜巡 · 四周萤历","unlock":"集满 36 星开启追萤夜巡","none":"未巡","assist":"借光","silver":"银萤","award":"金萤","firefly":"萤 ","lane":"第 ","count":" / 12 巷","target":"照亮的鸟 → 金圈","bird":"点小鸟飞到这里","land":"点空位让它落下","start":"挪鸟压线 · 灯入星环","heavy":"重鸟压得更深","hintText":"箭头数字越小越接近","patrolNo":"☾ 夜巡 ","borrowed":"借光 · 重试争金","goal":"步无提示得金","align":"齐点星灯收尾","clear":"先腾出萤火位","under":"落在萤火下","stopped":"雨停了 ","lit":"亮灯了 ","lost":"步数用完了","par":" 分 · 最短 ","arrows":"先看灯下的升降箭头","stars":"星册 ","next":"下一巷","guided":"借光归巢","top":"金萤归巢","second":"银萤归巢","moves":" 步 · ","noHint":" 步无提示得金萤","patrolMenu":"夜巡册","nextPatrol":"下一巡","enter":"☾ 追萤夜巡","sequence":"先依次落到萤火位","finish":"萤火已齐，再对准星灯","friend":"好友目标 ","lanes":"星册与选关","retry":"重试","book":"雨巷星册","return":"返回","rank":"榜单","again":"再试","prev":"上一巷","hint":"提示","stepName":" 步","leftLabel":"余 ","controls":"拖动小鸟或点两次挪到空位"}}};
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
