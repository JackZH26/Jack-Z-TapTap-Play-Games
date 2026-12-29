// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"stage":{"canyon":{"name":"Redrock Canyon","goal":"Make a close pass"},"dunes":{"name":"Singing Dunes","goal":"Left fork, no crashes"},"marsh":{"name":"Sunken Grove","goal":"Deep water ≤ 105 m"},"maple":{"name":"Crimson Valley","goal":"Drift 30 m in one go"},"snow":{"name":"Frostpeak Pass","goal":"No crashes"},"rain":{"name":"Midnight Skyway","goal":"Shoulder ≤ 12 m"},"coast":{"name":"Sailboat Coast","goal":"Pass 3 blue gates"},"lava":{"name":"Lava Gorge","goal":"Avoid lava and crashes"},"sakura":{"name":"Blossom Ridge","goal":"Drift 80 m in total"},"port":{"name":"Neon Docks","goal":"Hit 3 boost pads"}},"tag":"TEN STAGES · ONE CUP","trial":"Time Trial","rally":"Start Rally","shuffle":"New Rally","takeover":"Drag to steer. Stars start at the next stage.","intro":"Drag to steer · Collect blue cans for Nitro","next":"Next","first":"First","storm":"Night Rain","clean":"Hide UI","pause":"Pause","mute":"Muted","sound":"Sound","switch":"Toggle sound","fuel":"Nitro","boost":"Nitro · Space","supply":"Nitro cans left: {n}","continue":"Resume","newRoute":"New route","same":"Retry route","retry":"Retry","book":"License","license":"Rally License","badge":"License {n}","select":"Choose a stage","back":"Back","recent":"Last route","challenge":"Race {stage}","legacy":"Classic 2,976 m best · {t} s","best":"Best {t} s","limit":"Limit {t} s","paint":"Paint · {paint}","unlock":"{n} ★ to unlock {paint}","all":"All paints unlocked","orange":"Ember","tide":"Tide","cherry":"Blossom","violet":"Voltage","sun":"Solar Gold","bronze":"Bronze","silver":"Silver","gold":"Gold","trialGoal":"★ Beat the clock　 ★★ {goal}","perfect":"★★★ Plus no crashes in ≤ {t} s","series":"Rally · Stage {n} / 6","penalty":"Crashes cost 0.65 s · Carry up to 3 s over","stock":"Store 3 cans · Tap Nitro or press Space","full":"Full rally","relay":"Relay","here":"Now","refill":"Collect blue cans for Nitro","gate":"Stage clear","bonus":"Clean relay +1 s","handOff":"Relay complete","can":"Nitro +1 · {n}/{max}","tankFull":"Nitro full","nitro":"Nitro boost","land":"Landed","hit":"Crash −0.65 s","pass":"Close pass boost","out":"Time up","pad":"Boost pad","ring":"Blue gate +1","heat":"Overheated","miss":"Missed","clear":"Safe pass","demo":"Demo","solo":"Solo","finish":"Cross the line","safeGate":"Clean stage +1 s","later":"Stars next stage","avoid":"Avoid lava","two":"Go for two","hurry":"Hurry","countdown":"Gold {t}s","forkLeft":"Keep left","split":"Fork ahead","hairpin":"Hairpin","left":"Left turn","right":"Right turn","line":"Finish","jump":"Jump","straight":"Straight","drift":"Drift {n} m","use":"Tap Nitro · Hold up to 3 cans","hold":"Hold to turn · Tap opposite to straighten","correct":"Tap opposite to straighten","passes":"Close pass {n}/1","missedLeft":"Missed left fork","crashes":"Crashes: {n}","takeLeft":"Left fork · Stay clean","water":"Deep water {n}/105 m","chain":"Drift {n}/30 m","noCrashes":"Stay clean","edge":"Shoulder {n}/12 m","blue":"Gates {n}/3","lava":"Lava hits: {n}","total":"Total drift {n}/80 m","pads":"Boost pads {n}/3","expired":"Time up · {n} m left","passed":"Passed","great":"Great","excellent":"Perfect","noCup":"Finished without a cup","rallyTitle":"Six-stage rally","relayTitle":"Relay · Full stages only","relayEnd":"Relay finish","newBest":"New personal best","routeBest":"Route best {t} s","routeRecord":"New route record","distance":"Drove {n} m after takeover","need":"{n} more ★ for {cup}","try":"Beat the clock / {goal}","aim":"Two stars · {goal}","actual":"Your run · {detail}","last":"One star left · {detail}","cleanRun":"Avoid all crashes","faster":"Cut {t} s","allThree":"Three stars · {goal}","nextRoute":"Perfect rally · Try a new route","retryRoute":"Retry for a full rally cup","master":"Rally master · All 30 stars","newPaint":"New paint · {paint} · Open License to equip","gain":"License +{n} ★","nextStage":"Next · {stage}","friend":"Following · {name} · {t} s","gl":"WebGL 2 is required to drive."}},"zh-CN":{"ui":{"stage":{"canyon":{"name":"赤喉峡谷","goal":"贴车超越 1 次"},"dunes":{"name":"鸣沙海","goal":"左岔 · 零碰撞"},"marsh":{"name":"沉木湿地","goal":"深水行驶 ≤ 105 m"},"maple":{"name":"绯红枫谷","goal":"连续漂移 30 m"},"snow":{"name":"霜冠雪岭","goal":"全段零碰撞"},"rain":{"name":"夜雨高架","goal":"压路肩 ≤ 12 m"},"coast":{"name":"白帆海岸","goal":"穿过 3 道蓝门"},"lava":{"name":"熔岩裂谷","goal":"避熔岩 · 零碰撞"},"sakura":{"name":"花见岭","goal":"累计漂移 80 m"},"port":{"name":"霓虹货港","goal":"命中 3 块加速带"}},"tag":"十境拉力","trial":"单段挑战","rally":"开始拉力","shuffle":"随机六段","takeover":"横拖转向 · 过闸开始评星","intro":"横拖转向 · 拾蓝罐，点氮气冲刺","next":"下段","first":"首段","storm":"雨夜","clean":"纯净","pause":"暂停","mute":"静音","sound":"有声","switch":"开关声音","fuel":"氮气","boost":"氮气加速 · 空格键","supply":"氮气加速，剩余 {n} 罐","continue":"继续","newRoute":"新路线","same":"原线重跑","retry":"重考","book":"驾驶执照","license":"十境驾驶执照","badge":"执照 {n}","select":"点击赛段选考","back":"返回","recent":"上局原线","challenge":"挑战 · {stage}","legacy":"经典 2,976 m 纪录 · {t} 秒","best":"单段纪录 {t} 秒","limit":"单段限时 {t} 秒","paint":"车漆 · {paint}","unlock":"再得 {n} ★ 解锁{paint}","all":"全涂装已解锁","orange":"烈橙","tide":"潮汐","cherry":"绯樱","violet":"电紫","sun":"日冕金","bronze":"铜杯","silver":"银杯","gold":"金杯","trialGoal":"★ 限时过闸　 ★★ {goal}","perfect":"★★★ 同时零碰撞 · ≤ {t} 秒","series":"随机六段 · {n} / 6","penalty":"碰撞扣 0.65 秒 · 过闸保留至多 3 秒","stock":"蓝罐最多存 3 个 · 点氮气或按空格冲刺","full":"全程","relay":"接力","here":"当前","refill":"拾取蓝罐补充氮气","gate":"过闸","bonus":"无碰撞接力 +1 s","handOff":"接力完成","can":"氮气 +1　{n}/{max}","tankFull":"氮气已满","nitro":"氮气冲刺","land":"落地","hit":"碰撞 −0.65 秒","pass":"贴车冲刺","out":"超时","pad":"命中加速带","ring":"蓝门 +1","heat":"过热减速","miss":"错过标记","clear":"安全通过","demo":"试驾","solo":"单段","finish":"冲过终点","safeGate":"无碰撞过闸 +1 s","later":"过闸后开始评星","avoid":"避开熔岩带","two":"冲二星","hurry":"抢时间","countdown":"冲金 {t}s","forkLeft":"走左岔","split":"左右分流","hairpin":"发夹弯","left":"左弯","right":"右弯","line":"终点","jump":"飞坡","straight":"直道","drift":"漂移 {n} m","use":"点氮气加速 · 最多存 3 罐","hold":"按住入弯 · 反向轻点收尾","correct":"反向轻点收尾","passes":"贴车超越 {n}/1","missedLeft":"错过左岔","crashes":"碰撞 {n} 次","takeLeft":"左岔 · 零碰撞","water":"深水 {n}/105 m","chain":"连漂 {n}/30 m","noCrashes":"保持零碰撞","edge":"压肩 {n}/12 m","blue":"穿蓝门 {n}/3","lava":"触碰熔岩 {n} 次","total":"累计漂移 {n}/80 m","pads":"加速带 {n}/3","expired":"超时 · 还差 {n} m","passed":"过关","great":"优秀","excellent":"完美","noCup":"冲线未夺杯","rallyTitle":"六段拉力","relayTitle":"接力 · 仅评完整赛段","relayEnd":"接力冲线","newBest":"刷新纪录","routeBest":"同线最佳 {t} 秒","routeRecord":"同线新纪录","distance":"接手行驶 {n} m","need":"还差 {n} ★ 拿{cup}","try":"限时过闸 / {goal}","aim":"二星目标 · {goal}","actual":"本段 {detail}","last":"还差一星 · {detail}","cleanRun":"需零碰撞","faster":"再快 {t} 秒","allThree":"三星达成 · {goal}","nextRoute":"全线三星 · 换条路线再战","retryRoute":"原线重跑可挑战全程奖杯","master":"十境大师 · 30 星集齐","newPaint":"新车漆 · {paint}　去执照换装","gain":"执照 +{n} ★","nextStage":"下一考 · {stage}","friend":"关注目标 · {name} · {t} 秒","gl":"需要 WebGL 2 才能驾驶"}}};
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
