// Lightweight browser-only text resources. Both dictionaries are served with this game.
(() => {
  const dictionaries = {"en":{"ui":{"start":"Play Survival","cabinet":"Collection","help":"How to Play","cut":"Test Cut","again":"Play Again","next":"Next","spin":"Rotate","back":"Back","pause":"Pause","resume":"Resume","restart":"Restart","brandTop":"GADGET","brandBottom":"SLICE","canvas":"Swipe to slice gadgets","sound":"Sound","homeTip":"Slice the washer. Avoid black bombs.","running":"Hearts {lives} · Sliced {total}","avoid":"Avoid black bombs","paused":"Paused","learn":"Three hearts. Keep slicing!","cross":"Small gadgets fly up. Big ones fall.","danger":"Miss one and lose a heart. Bombs can appear twice in a row. Hit one and the run ends.","combo":"Score 1 per gadget. Slice 3 or more in a swipe for double base points.","bridge":"Hit the glow, then change direction to cut the copper link for 10 more.","rushTip":"Every 50 gadgets, three volleys come fast. Try for triples!","controls":"Start inside the screen and swipe through a gadget.","desktop":"Drag or press Space to slice, Enter to cut the link.","motion":"Less motion","credit":"Slice sounds include OtoLogic · CC BY 4.0","stats":"Best {best} · Most in one swipe {count}","opened":"Opened {count} / 30","view":"See Inside","inspect":"Try any gadget. Play Survival to earn Opened and Powered Down stamps.","power":"Powered Down","shell":"Opened","stopSpin":"Stop","miss":"Miss −1","noLives":"Out of hearts","exploded":"You hit a bomb","double":"{count} sliced ×2","off":"Power cut! +10","boom":"Boom!","cutHint":"Turn. Cut the link!","milestone":"{n} cut","rush":"Slice Rush","startHint":"Swipe the glow","name0":"Tumble Washer","inside0":"Copper coils · Steel drum","name1":"Iris Camera","inside1":"Lens stack · Image sensor","name2":"Sugar Cube Console","inside2":"Disc drive · Cooling fan","name3":"Twin Pad","inside3":"Stick mount · Rumble motor","name4":"Cream Keyboard","inside4":"Switches · Contact grid","name5":"Cloud Headphones","inside5":"Voice coils · Double pads","name6":"Ding Microwave","inside6":"Waveguide · Mesh window","name7":"Pearl Rice Cooker","inside7":"Inner pot · Heating plate","name8":"Pop Phone","inside8":"Display layers · Ribbon cable","name9":"Folding Laptop","inside9":"Twin fans · Hinge","name10":"Sunset TV","inside10":"Curved screen · Stereo speakers","name11":"Mint Fridge","inside11":"Coils · Insulation","name12":"Nap Handheld","inside12":"Contact pads · D-pad","name13":"Sleepy Speaker","inside13":"LED array · Sound chamber","name14":"Toaster","inside14":"Bread slots · Heating wires","name15":"Espresso Maker","inside15":"Pump · Brew head","name16":"Smoothie Blender","inside16":"Glass jug · High-speed rotor","name17":"Breeze Fan","inside17":"Blades · Stator","name18":"Jelly Watch","inside18":"Crown · Sensors","name19":"Orbit Bot","inside19":"Laser sensor · Wheel motors","name20":"Galaxy Projector","inside20":"Condenser · Optical engine","name21":"Instant Camera","inside21":"Film rollers · Lens barrel","name22":"Cassette Player","inside22":"Twin reels · Tape head","name23":"Turntable","inside23":"Tonearm · Belt pulley","name24":"Pebble Mouse","inside24":"Microswitch · Optical sensor","name25":"Hair Dryer","inside25":"Turbine · Heating coil","name26":"Whale Kettle","inside26":"Thermostat · Heat plate","name27":"Stone Oven","inside27":"Heating tubes · Double door","name28":"Dawn Radio","inside28":"Tuning coil · Speaker","name29":"Pocket Printer","inside29":"Ink cartridge · Feed rollers","name30":"Ink Bomb","name31":"Obsidian Bomb","name32":"Coal Bomb","name33":"Night Bomb","myShare":"You scored {points}","friendGoal":"Friend · {points}"}},"zh-CN":{"ui":{"start":"开始生存","cabinet":"拆机柜","help":"玩法","cut":"试切","again":"再切一局","next":"下一台","spin":"转动","back":"返回","pause":"暂停","resume":"继续","restart":"重开","brandTop":"毁灭吧！","brandBottom":"电子君！","canvas":"滑动切开电器","sound":"声音","homeTip":"划开洗衣机，避开黑色炸弹","running":"剩 {lives} 颗心 · {total} 台","avoid":"躲开黑色炸弹","paused":"暂停一下","learn":"三颗心，尽量多切","cross":"小件从下方飞起，大件从上方落下。","danger":"漏一台扣一颗心。黑色炸弹可能连出两波，切中立即结束。","combo":"每台 1 分，一划 3 台起基础分翻倍。","bridge":"划过光点后换向切铜桥，暴击再加 10 分。","rushTip":"每切开 50 台，连续抛出三组电器，试试一刀切三台！","controls":"从屏幕内侧起手，短划过电器就能切开。","desktop":"鼠标拖划或按空格横切，回车补刀。","motion":"减少动态","credit":"挥切混音含 OtoLogic · CC BY 4.0","stats":"最高 {best} 分 · 最多一划 {count} 台","opened":"已开壳 {count} / 30 款","view":"看剖面","inspect":"任选一台试切 · 生存局收集开壳与断电章","power":"断电","shell":"开壳","stopSpin":"停转","miss":"漏接 −1","noLives":"三颗心用完了","exploded":"切中了炸弹","double":"一划 {count} 台 ×2","off":"断电！ +10","boom":"炸了！","cutHint":"换方向，切铜桥","milestone":"{n} 台","rush":"狂切时刻","startHint":"从屏内划过亮点","name0":"滚滚洗衣机","inside0":"铜绕组 · 穿孔滚筒","name1":"光圈相机","inside1":"多层镜片 · 感光芯片","name2":"方糖游戏机","inside2":"光驱 · 散热风扇","name3":"双星手柄","inside3":"摇杆座 · 偏心马达","name4":"奶油键盘","inside4":"轴座 · 触点矩阵","name5":"云朵耳机","inside5":"音圈 · 双层耳垫","name6":"叮咚微波炉","inside6":"波导 · 金属网窗","name7":"珍珠电饭锅","inside7":"内胆 · 发热盘","name8":"啵啵手机","inside8":"屏幕夹层 · 排线","name9":"折页电脑","inside9":"双风扇 · 转轴","name10":"落日电视","inside10":"弧面屏 · 双扬声器","name11":"薄荷冰箱","inside11":"冷凝管 · 隔热层","name12":"午睡掌机","inside12":"导电胶 · 十字键","name13":"瞌睡音箱","inside13":"灯阵 · 共鸣腔","name14":"吐司机","inside14":"面包槽 · 发热丝","name15":"蒸汽咖啡机","inside15":"水泵 · 冲煮头","name16":"果昔搅拌机","inside16":"玻璃杯 · 高速转子","name17":"风铃台扇","inside17":"扇叶 · 定子","name18":"果冻手表","inside18":"表冠 · 传感器","name19":"星环扫地机","inside19":"激光头 · 双轮电机","name20":"银河投影仪","inside20":"聚光镜 · 光机","name21":"彩虹拍立得","inside21":"显影滚轮 · 镜筒","name22":"磁带随身听","inside22":"双卷盘 · 磁头","name23":"黑胶唱机","inside23":"唱臂 · 皮带轮","name24":"鹅卵石鼠标","inside24":"微动 · 光学引擎","name25":"暖风吹风机","inside25":"涡轮 · 发热环","name26":"小鲸电水壶","inside26":"温控片 · 导热底","name27":"岩烧烤箱","inside27":"发热管 · 双层门","name28":"拂晓收音机","inside28":"调频线圈 · 扬声器","name29":"口袋打印机","inside29":"墨盒 · 送纸辊","name30":"墨黑圆弹","name31":"曜石圆弹","name32":"炭黑圆弹","name33":"夜色圆弹","myShare":"本次贡献 {points} 分","friendGoal":"好友目标 {points}"}}};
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
