// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"r0":"Time Trial","r1":"Clean Run","r2":"No Jumps","r3":"Three Jumps","z0":"Rooftops","z1":"Liziba","z2":"Riverside","brake":"Brake","hit":"Impact  +1.50 s","fly":"Jump × {n}  Boost","pass":"Clean pass","continue":"Resume","touch":"Drag to steer · Swipe up to jump, down to brake","keys":"A / D steer · Space jumps · S brakes","rule1":"One hit ends the run","rule2":"Steer around every barrier","rule3":"Clear at least three low barriers","standard":"Back to time trial","restart":"Restart","weekly":"This week","switch":"Switch","stop":"Try again","crash":"Crash","hits":"Hits {n}","slow":"Brake early and aim for the gap","rail":"Guardrail hit. Ease off the turn sooner.","tall":"Follow the lights around high walls","late":"Too late. Swipe up at the stripes.","early":"Too early. Wait for the stripes.","low":"Jump or steer around low barriers","short":"Too few barriers left to reach three","recover":"Get back on","retry":"Try again","pause":"Pause","paused":"Paused","guide":"Drag or A / D to steer · Swipe down or S to brake","noJump":"Jump disabled","jumpGuide":"Swipe up or press Space to jump","pb":"Personal best","diff":"+{n} s off your best","clears":"Jumps {n}","penalty":"Penalty {n} s","goal1":"Try a clean run without jumping","goal2":"Next goal · No collisions","goal3":"Next goal · Clear three barriers","goal4":"Try a faster clean run","again":"Next lap","sound":"Unmute","mute":"Mute","left":"Keep left","right":"Keep right","stripes":"Low barrier · Watch for the stripes","now":"Jump now","count":"Jumps {n} / 3","error":"Could not load the street. Open in a WebGL 2 browser.","start":"Tap to ride","visit":"Liziba overlook","station":"Liziba Station","line":"Monorail · Line 2","replay":"Replay","back":"Back","loading":"Loading streets","boards":"Rankings","goals":"Awards","target":"Following · {n}","best":"Best {n}","solo":"Local times","noTime":"No finish yet","practice":"Practice · saved rides are unranked","lang":"Language","rider":"First-person bike ride","z3":"Quay","z4":"Crossing","z5":"Ferry","z6":"Climb","z7":"Arcade","z8":"Oldtown","z9":"Skyway","z10":"S-bends","z11":"Home","swipeUp":"Swipe up to jump","swipeDown":"Swipe down to brake"}},"zh-CN":{"ui":{"r0":"速降计时","r1":"零碰冲刺","r2":"禁跳走线","r3":"飞越三障","z0":"上城天台","z1":"穿楼街市","z2":"江岸长阶","brake":"刹车","hit":"碰撞  +1.50 秒","fly":"飞越 × {n}　加速","pass":"干净绕行","continue":"继续骑行","touch":"左右拖动转向　上滑起跳　下滑刹车","keys":"A / D 转向　空格起跳　S 刹车","rule1":"碰撞即止","rule2":"只能绕行","rule3":"飞越至少三道矮栏","standard":"回到速降计时","restart":"重新出发","weekly":"本周挑战","switch":"切换赛制","stop":"挑战中断","crash":"摔车了","hits":"碰撞 {n} 次","slow":"提前减速，向空侧转向","rail":"擦撞护栏，转向后及时松手","tall":"高挡板要从亮灯一侧绕过","late":"起跳偏晚，在双黄线附近上滑","early":"起跳太早，等双黄线再上滑","low":"碰到矮路障，可跳跃或绕行","short":"剩余矮栏不足，无法飞越三道","recover":"扶车继续","retry":"再次挑战","pause":"暂停","paused":"途中休息","guide":"左右拖动或 A / D 转向，下滑或 S 刹车","noJump":"本场禁止跳跃","jumpGuide":"上滑或按空格起跳","pb":"个人新纪录","diff":"距个人最佳 +{n} 秒","clears":"飞越 {n} 次","penalty":"罚时 {n} 秒","goal1":"下一次，试试零碰绕行","goal2":"下一次，试试全程零碰撞","goal3":"下一次，试试飞越三道矮栏","goal4":"下一次，挑战更快的无碰纪录","again":"再骑一圈","sound":"开启声音","mute":"静音","left":"靠左绕行","right":"靠右绕行","stripes":"前方矮栏，留意双黄线","now":"现在起跳","count":"飞越 {n} / 3","error":"街景加载失败，请使用支持 WebGL 2 的浏览器重新打开。","start":"点击出发","visit":"李子坝观景台","station":"李子坝站","line":"轨道交通 2 号线","replay":"重看进站","back":"返回骑行","loading":"正在加载街景","boards":"排行榜","goals":"成就","target":"关注目标 {n}","best":"最佳 {n}","solo":"本机纪录","noTime":"尚未完赛","practice":"读档练习，不计入排行榜","lang":"语言","rider":"第一视角骑行","z3":"滨江栈道","z4":"过江大桥","z5":"码头弯道","z6":"山城上坡","z7":"骑楼夜市","z8":"老街坡顶","z9":"云端高架","z10":"灯海连弯","z11":"天台冲线","swipeUp":"上滑起跳","swipeDown":"下滑刹车"}}};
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
