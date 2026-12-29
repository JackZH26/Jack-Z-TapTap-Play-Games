// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"tip":"Antennae","pin":"Pin","spots":"One wing","admit":"Admit","reject":"Reject","ticket":"Ticket {n}/18","sunny":"Shift cleared","failed":"Shift lost","admitted":"Admitted   +{points}","spotted":"Caught   +{points}","match":"All match. Admit.","mismatch":"{part} differs. Reject.","check":"All 3 match. Tap Admit.","night":"Night watch","patrol":"Patrol","wrong":"Any mismatch? Reject.","friend":"Friend {name}","clear":"Shift complete","lost":"Shift over","best":"Your best {best} · Streak {chain}","again":"New shift","ranking":"View leaderboard","retry":"Press Space or tap to retry","completed":"Shift complete","mistakes":"Three mistakes","timeoutMatch":"Too late. All match.","timeoutMismatch":"Too late. Check {part}.","streak":"{phase}   ·   {count} in a row","split":"You {own} + Demo {demo}","paused":"Paused","aim":"Count the spots on one wing.","compare":"Compare shapes, then count spots.","risk":"Speed +{speed}   ·   Streak +{streak}","goal":"Weekly focus · this shift","targetRun":"Streak   {n} / 6","targetFakes":"Fakes caught   {n} / 5","targetSpeed":"Speed bonus   {n} / 500","targetPerfect":"Perfect run   {n} / 18","focusRun":"Check all three before admitting.","focusFakes":"Reject at the first mismatch.","focusSpeed":"Scan the shapes before the spots.","focusPerfect":"Protect your streak over speed.","pace":"The next 6 are faster","good":"All 18 correct","count":"Fakes {n}   ·   Speed +{speed}","bonus":"Each streak step adds 20, up to 100."}},"zh-CN":{"ui":{"tip":"触角","pin":"胸针","spots":"单翅","admit":"放行","reject":"退回","ticket":"验票 {n}/18","sunny":"放晴","failed":"失守","admitted":"准入   +{points}","spotted":"识破   +{points}","match":"三项相符，应放行","mismatch":"{part}不符，应退回","check":"三项都相符，点放行","night":"终夜","patrol":"巡夜","wrong":"有一处不同就退回","friend":"好友 {name}","clear":"夜关放晴","lost":"关卡失守","best":"亲手最佳 {best} · 连对 {chain}","again":"再值一班","ranking":"查看排行榜","retry":"按空格或轻点重试","completed":"值守完成","mistakes":"三次误判","timeoutMatch":"超时 · 三项相符，应放行","timeoutMismatch":"超时 · {part}不符，应退回","streak":"连对 × {count}   ◆   {phase}","split":"亲手 {own} + 演示 {demo}","paused":"已暂停","aim":"斑点只数一侧翅膀","compare":"先看形状，再数单翅斑点","risk":"快判 +{speed}   ·   连对 +{streak}","goal":"本周练习 · 本局进度","targetRun":"连续判对   {n} / 6","targetFakes":"识破假票   {n} / 5","targetSpeed":"快判加分   {n} / 500","targetPerfect":"全对挑战   {n} / 18","focusRun":"放行前核完三项，稳住连对","focusFakes":"看到第一处不同就退回","focusSpeed":"先扫轮廓，再数斑点","focusPerfect":"先保连对，再拼速度","pace":"接下来六张会加速","good":"十八张全部正确","count":"识伪 {n}   ·   快判 +{speed}","bonus":"连对每次多加 20，最多加 100"}}};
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
