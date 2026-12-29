// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"arena":"Happy Dodgeball at Tide Court","court":"3v3 dodgeball court","surface":"Drag to move. Swipe to dodge. Hold and release to throw. Tap to catch.","settings":"Settings","back":"Back to match","sea":"Surf","sun":"Sun","again":"Play again","incoming":"Incoming","pass":"Pass","passLabel":"Pass to a teammate","sound":"Sound","left":"Pass button on the left","motion":"Reduce motion","how":"How to play","serve":"{who} serves","hit":"{who} hits {other}","caught":"{who} makes a catch","saved":"{who} saves {other}","turnover":"Time up · Turnover","gold":"Tie · Sudden death","skim":"Close dodge!","final":"Match over","endRound":"End of round {n}","victory":"{team} wins the match","roundWin":"{team} wins the round","stats":"Cindy · Hits {hits} · Catches {catches} · Saves {saves}","ended":"Full time","sudden":"Sudden death","air":"Ball in flight","assist":"Passing","play":"In play","ot":"OT","round":"Round {n}","out":"Waiting for a catch","clock":"Throw in {time}","aim":"Aim · Release to throw","raise":"Hold · Drag to aim","inbound":"Tap Pass from the sideline","dodge":"Tap to catch · Swipe to dodge","move":"Drag to move · Swipe to dodge","release":"Hold · Release to throw","name0":"Cindy","name1":"Reef","name2":"Lulu","name3":"Pip","name4":"Ray","name5":"Xian","guide0":"Play as Cindy with two AI teammates against three AI opponents. Rounds last 50 seconds. Win two to take the match. Catch an opponent’s throw to bring back a teammate.","guide1":"Drag sideways to move. Swipe to dodge. Hold the ball, drag to aim and release to throw. Pull down to cancel. Tap to catch. Tap Pass for an open teammate or drag left or right on the button to choose one.","guide2":"Move with A/D. Hold Shift and move to dodge. Use Space to charge or catch. Aim with the arrow keys. Press E to pass or S to cancel.","yourBall":"Your ball · Hold to aim","holder":"{who} has the ball","you":"You","youPass":"Your sideline pass"}},"zh-CN":{"ui":{"arena":"欢乐躲避球，潮线球场","court":"三对三躲避球场","surface":"拖动横移，快速横划闪身，按住松开投球，轻点接球","settings":"比赛设置","back":"返回比赛","sea":"浪尖","sun":"落日","again":"再打一场","incoming":"来球","pass":"传球","passLabel":"传球给队友","sound":"比赛声音","left":"左手传球键","motion":"减少动态效果","how":"操作说明","serve":"{who} 发球","hit":"{who} 命中 {other}","caught":"{who} 接杀","saved":"{who} 接杀 · {other} 归场","turnover":"控球到时 · 交换球权","gold":"平局加时 · 下一球决胜","skim":"擦身闪过","final":"全场结束","endRound":"第 {n} 局结束","victory":"{team}赢下比赛","roundWin":"{team}拿下这一局","stats":"Cindy · 命中 {hits}　接杀 {catches}　救回 {saves}","ended":"比赛结束","sudden":"一球决胜","air":"球在空中","assist":"队友接应","play":"半场攻防","ot":"加时","round":"第 {n} 局","out":"边线待救援","clock":"控球 {time}","aim":"横拖瞄准 · 松手投","raise":"按住举球 · 横拖瞄准","inbound":"边线发球时，点「传球」","dodge":"轻点接杀，或横甩闪身","move":"横拖移动 · 快甩闪身","release":"按住举球 · 松手投","name0":"Cindy","name1":"阿礁","name2":"露露","name3":"小雀","name4":"阿曜","name5":"弦","guide0":"你操控 Cindy，与两名 AI 队友迎战三名 AI 对手。每局 50 秒，先赢两局获胜。接杀能救回一名队友。","guide1":"横拖移动，快速横甩闪身。持球按稳后左右瞄准，松手投球，下拉收球。空手轻点接杀。点「传球」找空位队友，向左或右拖可指定队友。","guide2":"键盘 A/D 移动，Shift 配合方向侧闪，空格蓄力或接球，蓄力时左右键瞄准，E 传球，S 收球。","yourBall":"你持球 · 按住瞄准","holder":"{who} 持球","you":"你","youPass":"轮到你边线发球"}}};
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
